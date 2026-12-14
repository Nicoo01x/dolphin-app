import { dbWs } from "@dolphin/db/client";
import { members, sessions, teamMembers } from "@dolphin/db/schema/auth";
import { and, eq, notInArray } from "drizzle-orm";

/**
 * Hands a guest's organizations to the account it signed in to. The guest row
 * stays: deleting a user cascades into content it created, so only its
 * memberships move and its sessions end.
 */
export async function linkGuestAccount({
	guestUserId,
	userId,
}: {
	guestUserId: string;
	userId: string;
}): Promise<void> {
	if (guestUserId === userId) return;

	await dbWs.transaction(async (tx) => {
		const ownOrganizationIds = (
			await tx
				.select({ organizationId: members.organizationId })
				.from(members)
				.where(eq(members.userId, userId))
		).map((row) => row.organizationId);
		const ownTeamIds = (
			await tx
				.select({ teamId: teamMembers.teamId })
				.from(teamMembers)
				.where(eq(teamMembers.userId, userId))
		).map((row) => row.teamId);

		await tx
			.update(members)
			.set({ userId })
			.where(
				ownOrganizationIds.length > 0
					? and(
							eq(members.userId, guestUserId),
							notInArray(members.organizationId, ownOrganizationIds),
						)
					: eq(members.userId, guestUserId),
			);
		await tx
			.update(teamMembers)
			.set({ userId })
			.where(
				ownTeamIds.length > 0
					? and(
							eq(teamMembers.userId, guestUserId),
							notInArray(teamMembers.teamId, ownTeamIds),
						)
					: eq(teamMembers.userId, guestUserId),
			);
		await tx.delete(sessions).where(eq(sessions.userId, guestUserId));
	});
}
