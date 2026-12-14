import type { SQL } from "bun";

/**
 * Dolphin's onboarding starts agents in chat unless the person picks the
 * terminal. The local stack skips that step, so a person with no settings row
 * gets chat on here. A saved choice is kept. Returns how many people it set.
 */
export async function defaultToChat(db: SQL): Promise<number> {
	const rows = await db`
		insert into user_settings (user_id, experimental_chat)
		select u.id, true from auth.users u
		on conflict (user_id) do nothing
		returning user_id`;
	return rows.length;
}
