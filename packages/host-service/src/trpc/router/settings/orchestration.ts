import {
	ORCHESTRATION_MODELS,
	orchestrationAssignmentsSchema,
	orchestrationModeSchema,
} from "@dolphin/shared/orchestration";
import { TRPCError } from "@trpc/server";
import { isNull } from "drizzle-orm";
import { z } from "zod";
import { claudeInputRate } from "../../../chat-v3/modelRouting";
import { projects } from "../../../db/schema";
import { orchestrationAnalyses } from "../../../orchestration/service";
import {
	readOrchestrationMode,
	readStoredPlan,
	type StoredPlan,
	setPlanStatus,
	writeOrchestrationMode,
	writeStoredPlan,
} from "../../../orchestration/store";
import { getLocalProject } from "../../../projects/local-project-store";
import type { HostServiceContext } from "../../../types";
import { protectedProcedure, router } from "../../index";

const projectInput = z.object({ projectId: z.string() });

/** List price per input token, only to compare one model with another. */
function inputRates(): Record<string, number> {
	return Object.fromEntries(
		ORCHESTRATION_MODELS.flatMap((model) => {
			const rate = claudeInputRate(model);
			return rate === null ? [] : [[model, rate]];
		}),
	);
}

function toProjectStatus(projectId: string, stored: StoredPlan | null) {
	const { running, error } = orchestrationAnalyses.state(projectId);
	return {
		projectId,
		running,
		error,
		plan: stored
			? {
					summary: stored.plan.summary,
					assignments: stored.plan.assignments,
					status: stored.status,
					edited: stored.edited,
					analyzedAt: stored.analyzedAt,
				}
			: null,
	};
}

function requireProject(ctx: HostServiceContext, projectId: string): void {
	if (!getLocalProject(ctx.db, projectId)) {
		throw new TRPCError({
			code: "NOT_FOUND",
			message: "Project is not set up on this host",
		});
	}
}

export const orchestrationRouter = router({
	get: protectedProcedure.query(({ ctx }) => ({
		mode: readOrchestrationMode(ctx.db),
		rates: inputRates(),
		projects: ctx.db
			.select({ id: projects.id, name: projects.name })
			.from(projects)
			.where(isNull(projects.deletedAt))
			.all()
			.map(({ id, name }) => ({
				name,
				...toProjectStatus(id, readStoredPlan(ctx.db, id)),
			})),
	})),

	setMode: protectedProcedure
		.input(z.object({ mode: orchestrationModeSchema }))
		.mutation(({ ctx, input }) => {
			writeOrchestrationMode(ctx.db, input.mode);
			return { mode: input.mode };
		}),

	project: protectedProcedure
		.input(projectInput)
		.query(async ({ ctx, input }) => ({
			mode: readOrchestrationMode(ctx.db),
			rates: inputRates(),
			wantsAnalysis: await orchestrationAnalyses.wanted(
				ctx.db,
				input.projectId,
			),
			...toProjectStatus(
				input.projectId,
				readStoredPlan(ctx.db, input.projectId),
			),
		})),

	analyze: protectedProcedure
		.input(
			projectInput.extend({
				/** Name of the language the reasons are written in. */
				language: z.string().trim().min(1).max(40).optional(),
			}),
		)
		.mutation(({ ctx, input }) => {
			requireProject(ctx, input.projectId);
			void orchestrationAnalyses.start(
				ctx.db,
				input.projectId,
				input.language ?? "English",
			);
			return { running: true };
		}),

	accept: protectedProcedure
		.input(
			projectInput.extend({
				assignments: orchestrationAssignmentsSchema,
			}),
		)
		.mutation(({ ctx, input }) => {
			requireProject(ctx, input.projectId);
			const stored = readStoredPlan(ctx.db, input.projectId);
			if (!stored) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "This project has no recommendation yet",
				});
			}
			const changed =
				JSON.stringify(input.assignments) !==
				JSON.stringify(stored.plan.assignments);
			writeStoredPlan(ctx.db, {
				...stored,
				plan: { ...stored.plan, assignments: input.assignments },
				status: "applied",
				edited: stored.edited || changed,
			});
			return { status: "applied" as const };
		}),

	dismiss: protectedProcedure.input(projectInput).mutation(({ ctx, input }) => {
		setPlanStatus(ctx.db, input.projectId, "dismissed");
		return { status: "dismissed" as const };
	}),
});
