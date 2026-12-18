import { randomUUID } from "node:crypto";
import {
	type EffectiveProfile,
	type ModelProfile,
	modelProfileConfigSchema,
	modelProfileNameSchema,
	parseModelProfileConfig,
	resolveEffectiveProfile,
} from "@dolphin/shared/model-profiles";
import { TRPCError } from "@trpc/server";
import { and, asc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import {
	hostSettings,
	modelProfiles,
	projects,
	workspaces,
} from "../../../db/schema";
import type { HostServiceContext } from "../../../types";
import { protectedProcedure, router } from "../../index";

const HOST_SETTINGS_ID = 1;

type Db = HostServiceContext["db"];

function readProfiles(db: Db): ModelProfile[] {
	return db
		.select()
		.from(modelProfiles)
		.orderBy(asc(modelProfiles.createdAt))
		.all()
		.map((row) => ({
			id: row.id,
			name: row.name,
			config: parseModelProfileConfig(row.configJson),
			createdAt: row.createdAt,
			updatedAt: row.updatedAt,
		}));
}

function readActiveProfileId(db: Db): string | null {
	return (
		db
			.select({ id: hostSettings.activeModelProfileId })
			.from(hostSettings)
			.where(eq(hostSettings.id, HOST_SETTINGS_ID))
			.get()?.id ?? null
	);
}

function writeActiveProfileId(db: Db, profileId: string | null): void {
	db.insert(hostSettings)
		.values({ id: HOST_SETTINGS_ID, activeModelProfileId: profileId })
		.onConflictDoUpdate({
			target: hostSettings.id,
			set: { activeModelProfileId: profileId },
		})
		.run();
}

function readProjectPin(db: Db, projectId: string | null): string | null {
	if (!projectId) return null;
	return (
		db
			.select({ id: projects.modelProfileId })
			.from(projects)
			.where(eq(projects.id, projectId))
			.get()?.id ?? null
	);
}

function assertNameFree(db: Db, name: string, exceptId?: string): void {
	const clash = readProfiles(db).find(
		(profile) =>
			profile.id !== exceptId &&
			profile.name.toLowerCase() === name.toLowerCase(),
	);
	if (clash) {
		throw new TRPCError({
			code: "CONFLICT",
			message: "A profile with that name already exists",
		});
	}
}

/** The profile a project's chats use, with where it came from. */
export function resolveProjectModelProfile(
	db: Db,
	projectId: string | null,
): EffectiveProfile {
	return resolveEffectiveProfile({
		profiles: readProfiles(db),
		activeProfileId: readActiveProfileId(db),
		projectProfileId: readProjectPin(db, projectId),
	});
}

/** Same, starting from a workspace (a project-less workspace has no pin). */
export function resolveWorkspaceModelProfile(
	db: Db,
	workspaceId: string,
): EffectiveProfile {
	const projectId =
		db
			.select({ projectId: workspaces.projectId })
			.from(workspaces)
			.where(eq(workspaces.id, workspaceId))
			.get()?.projectId ?? null;
	return resolveProjectModelProfile(db, projectId);
}

export const modelProfilesRouter = router({
	list: protectedProcedure.query(({ ctx }) => ({
		profiles: readProfiles(ctx.db),
		activeProfileId: readActiveProfileId(ctx.db),
	})),

	create: protectedProcedure
		.input(
			z.object({
				name: modelProfileNameSchema,
				config: modelProfileConfigSchema.optional(),
				/** Copy another profile's routing as the starting point. */
				copyFromId: z.string().optional(),
			}),
		)
		.mutation(({ ctx, input }) => {
			assertNameFree(ctx.db, input.name);
			const source = input.copyFromId
				? readProfiles(ctx.db).find((p) => p.id === input.copyFromId)
				: undefined;
			const config = input.config ?? source?.config ?? { agents: {} };
			const now = Date.now();
			const id = randomUUID();
			ctx.db
				.insert(modelProfiles)
				.values({
					id,
					name: input.name,
					configJson: JSON.stringify(config),
					createdAt: now,
					updatedAt: now,
				})
				.run();
			// The first profile someone makes is the one they mean to use.
			if (readProfiles(ctx.db).length === 1) writeActiveProfileId(ctx.db, id);
			return { id };
		}),

	update: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				name: modelProfileNameSchema.optional(),
				config: modelProfileConfigSchema.optional(),
			}),
		)
		.mutation(({ ctx, input }) => {
			if (input.name !== undefined)
				assertNameFree(ctx.db, input.name, input.id);
			const updated = ctx.db
				.update(modelProfiles)
				.set({
					...(input.name !== undefined ? { name: input.name } : {}),
					...(input.config !== undefined
						? { configJson: JSON.stringify(input.config) }
						: {}),
					updatedAt: Date.now(),
				})
				.where(eq(modelProfiles.id, input.id))
				.returning({ id: modelProfiles.id })
				.get();
			if (!updated) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Profile not found",
				});
			}
			return { id: updated.id };
		}),

	delete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(({ ctx, input }) => {
			ctx.db.transaction((tx) => {
				tx.delete(modelProfiles).where(eq(modelProfiles.id, input.id)).run();
				tx.update(projects)
					.set({ modelProfileId: null })
					.where(eq(projects.modelProfileId, input.id))
					.run();
				tx.update(hostSettings)
					.set({ activeModelProfileId: null })
					.where(eq(hostSettings.activeModelProfileId, input.id))
					.run();
			});
			return { id: input.id };
		}),

	setActive: protectedProcedure
		.input(z.object({ id: z.string().nullable() }))
		.mutation(({ ctx, input }) => {
			if (input.id && !readProfiles(ctx.db).some((p) => p.id === input.id)) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Profile not found",
				});
			}
			writeActiveProfileId(ctx.db, input.id);
			return { activeProfileId: input.id };
		}),

	setProjectPin: protectedProcedure
		.input(
			z.object({ projectId: z.string(), profileId: z.string().nullable() }),
		)
		.mutation(({ ctx, input }) => {
			if (
				input.profileId &&
				!readProfiles(ctx.db).some((p) => p.id === input.profileId)
			) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Profile not found",
				});
			}
			const updated = ctx.db
				.update(projects)
				.set({ modelProfileId: input.profileId })
				.where(
					and(eq(projects.id, input.projectId), isNull(projects.deletedAt)),
				)
				.returning({ id: projects.id })
				.get();
			if (!updated) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Project is not set up on this host",
				});
			}
			return { projectId: input.projectId, profileId: input.profileId };
		}),

	/** Effective routing for a project, or the host default without one. */
	resolve: protectedProcedure
		.input(z.object({ projectId: z.string().nullable() }))
		.query(({ ctx, input }) => ({
			...resolveProjectModelProfile(ctx.db, input.projectId),
			projectPinId: readProjectPin(ctx.db, input.projectId),
		})),
});
