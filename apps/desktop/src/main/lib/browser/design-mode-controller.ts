import type {
	DesignModeCancelReason,
	DesignModeSelectionResult,
} from "shared/browser-design-mode";
import { clampDesignModePayload } from "./design-mode-payload";
import { buildDesignModeScript } from "./design-mode-script";

interface ActiveDesignModeOp {
	opId: string;
	resolve: (result: DesignModeSelectionResult) => void;
	/** Detach guest listeners; skips the teardown injection when the overlay
	 *  must stay visible (selection succeeded, or a new op reuses it). */
	cleanup: (preserveOverlay?: boolean) => void;
	/** Set when a newer op replaces this one so cleanup doesn't tear down the
	 *  freshly re-armed overlay out from under it. */
	skipTeardown?: boolean;
}

/** Hard timeout for an armed selection so an abandoned op can't hang forever. */
const DESIGN_MODE_OP_TIMEOUT_MS = 120_000;

type GuestClickResult =
	| { kind: "cancelled" }
	| { kind: "stopped" }
	| { kind: "unpicked"; pickId: number }
	| { kind: "picked"; pickId: number; rawPayload: unknown };

function asPickId(value: unknown): number | null {
	return typeof value === "number" && Number.isSafeInteger(value) && value > 0
		? value
		: null;
}

/** Classify what the guest's awaitClick script resolved with. A bare payload
 *  (no pick marker) comes from an older guest script and has pick id 0. */
export function classifyGuestClick(raw: unknown): GuestClickResult {
	if (typeof raw !== "object" || raw === null) {
		return { kind: "picked", pickId: 0, rawPayload: raw };
	}
	const record = raw as Record<string, unknown>;
	if (record.__dolphinDesignCancelled === true) return { kind: "cancelled" };
	if (record.__dolphinDesignStopped === true) return { kind: "stopped" };
	const unpicked = asPickId(record.__dolphinDesignUnpicked);
	if (unpicked !== null) return { kind: "unpicked", pickId: unpicked };
	const picked = asPickId(record.__dolphinDesignPick);
	if (picked !== null) {
		return { kind: "picked", pickId: picked, rawPayload: record.payload };
	}
	return { kind: "picked", pickId: 0, rawPayload: raw };
}

/**
 * Tracks at most one in-flight design-mode selection per browser pane. The
 * click is handled in-guest (Electron's before-input-event covers keyboard
 * only, not guest mouse events): the overlay's full-viewport hit-catcher
 * consumes the click and the awaitClick script resolves with the payload.
 */
export class DesignModeController {
	private readonly activeOps = new Map<string, ActiveDesignModeOp>();

	hasActiveOp(paneId: string): boolean {
		return this.activeOps.has(paneId);
	}

	cancel(paneId: string, reason: DesignModeCancelReason): void {
		const op = this.activeOps.get(paneId);
		// resolve() runs cleanup and deletes the map entry exactly once.
		op?.resolve({ opId: op.opId, kind: "cancelled", reason });
	}

	awaitSelection(
		paneId: string,
		opId: string,
		guest: Electron.WebContents,
	): Promise<DesignModeSelectionResult> {
		// One op per pane: a late click from a previous operation must not
		// resolve the wrong promise. The replaced op skips teardown so the
		// already-armed overlay survives for this op to reuse.
		const existing = this.activeOps.get(paneId);
		if (existing) {
			existing.skipTeardown = true;
			existing.resolve({
				opId: existing.opId,
				kind: "cancelled",
				reason: "user",
			});
		}

		return new Promise<DesignModeSelectionResult>((resolve) => {
			let settled = false;

			const settleOnce = (result: DesignModeSelectionResult): void => {
				if (settled) return;
				settled = true;
				clearTimeout(timeoutId);
				// Picked outlines stay up while the renderer shows the composer;
				// teardown happens on exit. A timeout keeps them too: the renderer
				// awaits again, or exits when nothing is picked.
				op.cleanup(result.kind !== "cancelled" || result.reason === "timeout");
				this.activeOps.delete(paneId);
				resolve(result);
			};

			const awaitGuestClick = async (): Promise<void> => {
				try {
					const click = classifyGuestClick(
						await guest.executeJavaScript(buildDesignModeScript("awaitClick")),
					);
					if (click.kind === "cancelled") {
						settleOnce({ opId, kind: "cancelled", reason: "user" });
						return;
					}
					if (click.kind === "stopped") {
						settleOnce({ opId, kind: "stopped" });
						return;
					}
					if (click.kind === "unpicked") {
						settleOnce({ opId, kind: "unpicked", pickId: click.pickId });
						return;
					}
					const payload = clampDesignModePayload(click.rawPayload);
					if (!payload) {
						settleOnce({
							opId,
							kind: "error",
							reason: "Guest returned an invalid payload",
						});
						return;
					}
					settleOnce({
						opId,
						kind: "selected",
						pickId: click.pickId,
						payload,
					});
				} catch (err) {
					settleOnce({
						opId,
						kind: "error",
						reason: err instanceof Error ? err.message : "Selection failed",
					});
				}
			};

			// Only real main-frame navigations cancel: subframe loads (iframe ads,
			// embeds) and same-document navigations (pushState/hash — routine on
			// SPA dev servers) leave the document and overlay intact.
			const handleNavigation = (
				_event: unknown,
				_url: unknown,
				isInPlace: boolean,
				isMainFrame: boolean,
			): void => {
				if (isMainFrame && !isInPlace) {
					settleOnce({ opId, kind: "cancelled", reason: "navigation" });
				}
			};

			const handleDestroyed = (): void => {
				settleOnce({ opId, kind: "cancelled", reason: "destroyed" });
			};

			const timeoutId = setTimeout(() => {
				settleOnce({ opId, kind: "cancelled", reason: "timeout" });
			}, DESIGN_MODE_OP_TIMEOUT_MS);
			// An armed selection must not keep the app alive after quit.
			timeoutId.unref?.();

			guest.on("did-start-navigation", handleNavigation);
			guest.on("destroyed", handleDestroyed);

			const cleanup = (preserveOverlay?: boolean): void => {
				try {
					guest.off("did-start-navigation", handleNavigation);
					guest.off("destroyed", handleDestroyed);
				} catch {
					// The guest may already be gone; cleanup is best-effort.
				}
				if (op.skipTeardown || preserveOverlay) return;
				try {
					if (!guest.isDestroyed()) {
						void guest.executeJavaScript(buildDesignModeScript("teardown"));
					}
				} catch {
					// Best-effort overlay removal.
				}
			};

			const op: ActiveDesignModeOp = { opId, resolve: settleOnce, cleanup };
			this.activeOps.set(paneId, op);
			void awaitGuestClick();
		});
	}
}
