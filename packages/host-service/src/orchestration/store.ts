import {
	type OrchestrationMode,
	type OrchestrationPlan,
	parseOrchestrationPlan,
} from "@dolphin/shared/orchestration";
import { eq } from "drizzle-orm";
import type { HostDb } from "../db";
import { hostSettings, orchestrationPlans, workspaces } from "../db/schema";

const HOST_SETTINGS_ID = 1;

export type PlanStatus = "suggested" | "applied" | "dismissed";

export interface StoredPlan {
	projectId: string;
	plan: OrchestrationPlan;
	status: PlanStatus;
	edited: boolean;
	fingerprint: string;
	analyzedAt: number;
}

export function readOrchestrationMode(db: HostDb): OrchestrationMode {
	return (
		db
			.select({ mode: hostSettings.orchestrationMode })
			.from(hostSettings)
			.where(eq(hostSettings.id, HOST_SETTINGS_ID))
			.get()?.mode ?? "off"
	);
}

export function writeOrchestrationMode(
	db: HostDb,
	mode: OrchestrationMode,
): void {
	db.insert(hostSettings)
		.values({ id: HOST_SETTINGS_ID, orchestrationMode: mode })
		.onConflictDoUpdate({
			target: hostSettings.id,
			set: { orchestrationMode: mode },
		})
		.run();
	// Auto means "do it for me": what was only waiting for a yes starts to apply.
	if (mode === "auto") {
		db.update(orchestrationPlans)
			.set({ status: "applied" })
			.where(eq(orchestrationPlans.status, "suggested"))
			.run();
	}
}

export function readUseCodex(db: HostDb): boolean {
	return (
		db
			.select({ useCodex: hostSettings.orchestrationUseCodex })
			.from(hostSettings)
			.where(eq(hostSettings.id, HOST_SETTINGS_ID))
			.get()?.useCodex ?? false
	);
}

export function writeUseCodex(db: HostDb, useCodex: boolean): void {
	db.insert(hostSettings)
		.values({ id: HOST_SETTINGS_ID, orchestrationUseCodex: useCodex })
		.onConflictDoUpdate({
			target: hostSettings.id,
			set: { orchestrationUseCodex: useCodex },
		})
		.run();
}

function toStoredPlan(
	row: typeof orchestrationPlans.$inferSelect,
): StoredPlan | null {
	const plan = parseOrchestrationPlan(row.planJson);
	if (!plan) return null;
	return {
		projectId: row.projectId,
		plan,
		status: row.status,
		edited: row.edited,
		fingerprint: row.fingerprint,
		analyzedAt: row.analyzedAt,
	};
}

export function readStoredPlan(
	db: HostDb,
	projectId: string,
): StoredPlan | null {
	const row = db
		.select()
		.from(orchestrationPlans)
		.where(eq(orchestrationPlans.projectId, projectId))
		.get();
	return row ? toStoredPlan(row) : null;
}

export function writeStoredPlan(db: HostDb, stored: StoredPlan): void {
	const values = {
		planJson: JSON.stringify(stored.plan),
		status: stored.status,
		edited: stored.edited,
		fingerprint: stored.fingerprint,
		analyzedAt: stored.analyzedAt,
	};
	db.insert(orchestrationPlans)
		.values({ projectId: stored.projectId, ...values })
		.onConflictDoUpdate({ target: orchestrationPlans.projectId, set: values })
		.run();
}

export function setPlanStatus(
	db: HostDb,
	projectId: string,
	status: PlanStatus,
): void {
	db.update(orchestrationPlans)
		.set({ status })
		.where(eq(orchestrationPlans.projectId, projectId))
		.run();
}

/** The plan a workspace's new chats start with, or null when none applies. */
export function activeWorkspacePlan(
	db: HostDb,
	workspaceId: string,
): { projectId: string; plan: OrchestrationPlan } | null {
	if (readOrchestrationMode(db) === "off") return null;
	const projectId = db
		.select({ projectId: workspaces.projectId })
		.from(workspaces)
		.where(eq(workspaces.id, workspaceId))
		.get()?.projectId;
	if (!projectId) return null;
	const stored = readStoredPlan(db, projectId);
	return stored?.status === "applied" ? { projectId, plan: stored.plan } : null;
}
