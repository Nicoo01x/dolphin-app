import {
	type RetentionItem,
	reapRetentionItem,
} from "@dolphin/trpc/cloud-workspace-retention";
import * as Sentry from "@sentry/nextjs";
import { handleCallback } from "@vercel/queue";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export const POST = handleCallback(async (item: RetentionItem) => {
	await reapRetentionItem(item);
	// Turbopack builds do not wrap route handlers, so nothing else flushes a failed item's event.
	await Sentry.flush(2_000);
});
