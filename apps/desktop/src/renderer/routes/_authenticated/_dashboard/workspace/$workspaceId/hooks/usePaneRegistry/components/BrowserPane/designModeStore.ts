import { i18n } from "@dolphin/i18n";
import { toast } from "@dolphin/ui/sonner";
import { msg } from "@lingui/core/macro";
import { useCallback, useSyncExternalStore } from "react";
import { electronTrpcClient } from "renderer/lib/trpc-client";
import type {
	DesignModePayload,
	DesignModeScreenshot,
} from "shared/browser-design-mode";

type DesignModePhase = "idle" | "selecting" | "confirming";

export interface DesignModeItem {
	/** Names the numbered outline in the guest. */
	pickId: number;
	payload: DesignModePayload;
}

interface DesignModeState {
	phase: DesignModePhase;
	/** Picked elements in pick order; non-empty while `phase === "confirming"`. */
	items: readonly DesignModeItem[];
	/** The guest overlay is armed and takes clicks. */
	picking: boolean;
}

const IDLE_STATE: DesignModeState = Object.freeze({
	phase: "idle" as const,
	items: Object.freeze([]) as readonly DesignModeItem[],
	picking: false,
});

type AwaitSelectionResult = Awaited<
	ReturnType<typeof electronTrpcClient.browser.designModeAwaitSelection.mutate>
>;

/**
 * Per-pane design-mode lifecycle: idle → selecting (overlay armed in the
 * guest, nothing picked) → confirming (one or more elements picked, composer
 * shown over the pane) → idle. While confirming, picking can stay on: each
 * click on the page adds an element, a click on a picked one drops it. Lives
 * outside React because the toolbar toggle and the pane body are separate
 * component trees that both need the same state, and the await runs across
 * renders.
 */
class DesignModeStoreImpl {
	private states = new Map<string, DesignModeState>();
	private listeners = new Map<string, Set<() => void>>();
	// Bumped on every start/exit so an in-flight await whose world changed
	// (cancelled, re-toggled, pane switched) drops its result on the floor.
	private generations = new Map<string, number>();
	private opCounter = 0;

	getState(paneId: string): DesignModeState {
		return this.states.get(paneId) ?? IDLE_STATE;
	}

	subscribe(paneId: string, listener: () => void): () => void {
		let set = this.listeners.get(paneId);
		if (!set) {
			set = new Set();
			this.listeners.set(paneId, set);
		}
		set.add(listener);
		return () => {
			set.delete(listener);
		};
	}

	private setState(paneId: string, state: DesignModeState): void {
		if (state.phase === "idle") {
			this.states.delete(paneId);
		} else {
			this.states.set(paneId, state);
		}
		const listeners = this.listeners.get(paneId);
		if (!listeners) return;
		for (const listener of listeners) listener();
	}

	private setItems(
		paneId: string,
		items: readonly DesignModeItem[],
		picking: boolean,
	): void {
		this.setState(paneId, {
			phase: items.length > 0 ? "confirming" : "selecting",
			items,
			picking,
		});
	}

	private bumpGeneration(paneId: string): number {
		const next = (this.generations.get(paneId) ?? 0) + 1;
		this.generations.set(paneId, next);
		return next;
	}

	toggle(paneId: string): void {
		if (this.getState(paneId).phase === "idle") {
			void this.start(paneId);
		} else {
			this.exit(paneId);
		}
	}

	/** Leave design mode: cancel any in-flight selection, tear down the guest
	 *  overlay, and reset to idle. Safe to call in any phase. */
	exit(paneId: string): void {
		this.bumpGeneration(paneId);
		electronTrpcClient.browser.designModeSet
			.mutate({ paneId, enabled: false })
			.catch(() => {});
		this.setState(paneId, IDLE_STATE);
	}

	/** Finish picking; the picked elements and their outlines stay. */
	stopPicking(paneId: string): void {
		const state = this.getState(paneId);
		if (state.phase !== "confirming" || !state.picking) return;
		this.setItems(paneId, state.items, false);
		electronTrpcClient.browser.designModeStopPicking
			.mutate({ paneId })
			.catch(() => {});
	}

	/** Go back to picking more elements after `stopPicking`. */
	resumePicking(paneId: string): void {
		const state = this.getState(paneId);
		if (state.phase === "idle" || state.picking) return;
		this.setItems(paneId, state.items, true);
		const generation = this.generations.get(paneId) ?? 0;
		void this.awaitPicks(paneId, generation);
	}

	/** Drop one picked element, from the composer's list. */
	unpick(paneId: string, pickId: number): void {
		const state = this.getState(paneId);
		if (state.phase !== "confirming") return;
		const items = state.items.filter((item) => item.pickId !== pickId);
		if (items.length === state.items.length) return;
		electronTrpcClient.browser.designModeUnpick
			.mutate({ paneId, pickId })
			.catch(() => {});
		this.setItems(paneId, items, state.picking);
		if (items.length === 0 && !state.picking) this.resumePicking(paneId);
	}

	private async start(paneId: string): Promise<void> {
		const generation = this.bumpGeneration(paneId);
		const superseded = () => this.generations.get(paneId) !== generation;
		this.setState(paneId, { phase: "selecting", items: [], picking: true });

		let setResult: { ok: boolean };
		try {
			setResult = await electronTrpcClient.browser.designModeSet.mutate({
				paneId,
				enabled: true,
			});
		} catch {
			setResult = { ok: false };
		}
		if (superseded()) return;
		if (!setResult.ok) {
			toast.error(
				i18n._(
					msg({
						message: "Couldn't start design mode on this page",
					}),
				),
			);
			this.setState(paneId, IDLE_STATE);
			return;
		}
		await this.awaitPicks(paneId, generation);
	}

	/** Await guest clicks until picking stops, the pane exits, or it fails. */
	private async awaitPicks(paneId: string, generation: number): Promise<void> {
		const superseded = () => this.generations.get(paneId) !== generation;
		while (!superseded()) {
			const opId = `design-${generation}-${++this.opCounter}`;
			let result: AwaitSelectionResult;
			try {
				result =
					await electronTrpcClient.browser.designModeAwaitSelection.mutate({
						paneId,
						opId,
					});
			} catch (error) {
				if (superseded()) return;
				toast.error(i18n._(msg({ message: "Design mode failed" })), {
					description: error instanceof Error ? error.message : undefined,
				});
				this.exit(paneId);
				return;
			}
			if (superseded()) return;
			if (!(await this.applyResult(paneId, result, superseded))) return;
		}
	}

	/** Returns whether to keep awaiting clicks. */
	private async applyResult(
		paneId: string,
		result: AwaitSelectionResult,
		superseded: () => boolean,
	): Promise<boolean> {
		switch (result.kind) {
			case "selected": {
				// Element screenshot is best-effort; the DOM/CSS payload alone is
				// still worth sending.
				let screenshot: DesignModeScreenshot | null = null;
				try {
					const captured =
						await electronTrpcClient.browser.designModeScreenshot.mutate({
							paneId,
							rect: result.payload.target.rectViewport,
						});
					screenshot = captured.screenshot;
				} catch {}
				if (superseded()) return false;
				const state = this.getState(paneId);
				const item = {
					pickId: result.pickId,
					payload: { ...result.payload, screenshot },
				};
				this.setItems(paneId, [...state.items, item], state.picking);
				return state.picking;
			}
			case "unpicked": {
				const state = this.getState(paneId);
				this.setItems(
					paneId,
					state.items.filter((item) => item.pickId !== result.pickId),
					state.picking,
				);
				return state.picking;
			}
			case "stopped": {
				const state = this.getState(paneId);
				if (state.items.length === 0) {
					this.exit(paneId);
				} else {
					this.setItems(paneId, state.items, false);
				}
				return false;
			}
			case "cancelled": {
				const state = this.getState(paneId);
				// A timed-out await keeps the outlines; await again while there
				// is a list to keep.
				if (result.reason === "timeout" && state.items.length > 0) {
					return state.picking;
				}
				// A newer await replaced this one; it owns the pane now.
				if (result.reason === "user" && state.items.length > 0) {
					return false;
				}
				this.exit(paneId);
				return false;
			}
			case "error": {
				toast.error(i18n._(msg({ message: "Design mode failed" })), {
					description: result.reason,
				});
				this.exit(paneId);
				return false;
			}
		}
	}
}

export const designModeStore = new DesignModeStoreImpl();

export function useDesignModeState(paneId: string): DesignModeState {
	return useSyncExternalStore(
		useCallback((cb) => designModeStore.subscribe(paneId, cb), [paneId]),
		useCallback(() => designModeStore.getState(paneId), [paneId]),
	);
}
