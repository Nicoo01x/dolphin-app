import { db } from "@dolphin/db/client";
import { connections, organizations } from "@dolphin/db/schema";
import { and, eq, isNull, notExists } from "drizzle-orm";

export async function trackTasksInDolphinWithoutLinear(
	organizationId: string,
): Promise<void> {
	await db
		.update(organizations)
		.set({ taskTracker: "dolphin" })
		.where(
			and(
				eq(organizations.id, organizationId),
				eq(organizations.taskTracker, "linear"),
				notExists(
					db
						.select({ id: connections.id })
						.from(connections)
						.where(
							and(
								eq(connections.organizationId, organizationId),
								eq(connections.connector, "linear"),
								isNull(connections.disconnectedAt),
							),
						),
				),
			),
		);
}
