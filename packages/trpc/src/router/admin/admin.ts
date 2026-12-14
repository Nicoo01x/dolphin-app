import { auth } from "@dolphin/auth/server";
import { db } from "@dolphin/db/client";
import {
	accounts,
	leaderboardDaily,
	leaderboardParticipants,
	organizations,
	users,
} from "@dolphin/db/schema";
import type { TRPCRouterRecord } from "@trpc/server";
import { and, count, desc, eq, gte, isNull, sql } from "drizzle-orm";
import { z } from "zod";

import { purgeAccount } from "../../lib/account-purge";
import { adminProcedure } from "../../trpc";

export const adminRouter = {
	/** Support's purge path for deletion requests made by email; the daily
	 * job covers requests made in the app. Does not refuse a user who is the
	 * only owner of a shared organization — that call is support's. */
	deleteUser: adminProcedure
		.input(z.object({ userId: z.string() }))
		.mutation(async ({ input }) => {
			await purgeAccount(input.userId);
			return { success: true };
		}),

	/** Sets an email+password credential on the signed-in admin's own account
	 * through Better Auth's hasher (scrypt, salted — never write the
	 * accounts.password column directly), so OAuth-only accounts can also
	 * sign in with a password (e.g. mobile dev builds where OAuth is
	 * unavailable).
	 *
	 * Hand-composed because Better Auth has no upsert for this:
	 * `auth.api.setPassword` throws PASSWORD_ALREADY_SET on existing
	 * credentials, and the admin plugin's `setUserPassword` is update-only
	 * (and we don't run that plugin). Both endpoints internally use exactly
	 * these `context.password.hash` + `internalAdapter` calls. */
	setMyPassword: adminProcedure
		.input(z.object({ password: z.string().min(8) }))
		.mutation(async ({ ctx, input }) => {
			const userId = ctx.session.user.id;
			const context = await auth.$context;
			const passwordHash = await context.password.hash(input.password);

			const credential = await db.query.accounts.findFirst({
				where: and(
					eq(accounts.userId, userId),
					eq(accounts.providerId, "credential"),
				),
			});
			if (credential) {
				await context.internalAdapter.updatePassword(userId, passwordHash);
			} else {
				await context.internalAdapter.createAccount({
					userId,
					providerId: "credential",
					accountId: userId,
					password: passwordHash,
				});
			}
			return { success: true };
		}),
	/** What the owner's panel shows: who uses Dolphin and how many tokens. */
	overview: adminProcedure.query(async () => {
		const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
		const weekAgoDay = weekAgo.toISOString().slice(0, 10);

		const [[userTotals], [organizationTotal], ranking, weekly, recentUsers] =
			await Promise.all([
				db
					.select({
						total: count(),
						guests: sql<number>`count(*) filter (where ${users.isAnonymous})`.mapWith(Number),
						newThisWeek: sql<number>`count(*) filter (where ${users.createdAt} >= ${weekAgo})`.mapWith(Number),
					})
					.from(users),
				db.select({ total: count() }).from(organizations),
				db
					.select({
						userId: leaderboardParticipants.userId,
						handle: leaderboardParticipants.handle,
						name: users.name,
						email: users.email,
						image: users.image,
						isGuest: users.isAnonymous,
						tokens: leaderboardParticipants.tokens,
						output: leaderboardParticipants.output,
						sessions: leaderboardParticipants.sessions,
						activeDays: leaderboardParticipants.activeDays,
						lastPublishedAt: leaderboardParticipants.lastPublishedAt,
					})
					.from(leaderboardParticipants)
					.innerJoin(users, eq(users.id, leaderboardParticipants.userId))
					.where(isNull(leaderboardParticipants.revokedAt))
					.orderBy(desc(leaderboardParticipants.tokens))
					.limit(100),
				db
					.select({
						userId: leaderboardDaily.userId,
						tokens: sql<number>`coalesce(sum(${leaderboardDaily.tokens}), 0)`.mapWith(Number),
					})
					.from(leaderboardDaily)
					.where(gte(leaderboardDaily.day, weekAgoDay))
					.groupBy(leaderboardDaily.userId),
				db
					.select({
						id: users.id,
						name: users.name,
						email: users.email,
						image: users.image,
						isGuest: users.isAnonymous,
						createdAt: users.createdAt,
					})
					.from(users)
					.orderBy(desc(users.createdAt))
					.limit(10),
			]);

		const weeklyByUser = new Map(weekly.map((row) => [row.userId, row.tokens]));
		return {
			users: {
				total: userTotals?.total ?? 0,
				guests: userTotals?.guests ?? 0,
				newThisWeek: userTotals?.newThisWeek ?? 0,
			},
			organizations: organizationTotal?.total ?? 0,
			ranking: ranking.map((row) => ({
				...row,
				email: row.isGuest ? null : row.email,
				tokensThisWeek: weeklyByUser.get(row.userId) ?? 0,
			})),
			recentUsers: recentUsers.map((row) => ({
				...row,
				email: row.isGuest ? null : row.email,
			})),
		};
	}),
} satisfies TRPCRouterRecord;
