import { z } from "zod";
import { protectedProcedure, router } from "../../index";
import { storePastedKey, sweepPastedKeys } from "./storage";

export const pastedKeysRouter = router({
	/**
	 * Keeps a key the user pasted into a chat in a private file and returns its
	 * path. The message carries that path, so the key itself never reaches the
	 * conversation, the agent's transcript or the database.
	 */
	store: protectedProcedure
		.input(z.object({ value: z.string().min(1).max(4096) }))
		.mutation(async ({ input }) => {
			await sweepPastedKeys();
			return { path: await storePastedKey(input.value) };
		}),
});
