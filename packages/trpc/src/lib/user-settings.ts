import { db } from "@dolphin/db/client";
import { type ChatSendMode, userSettings } from "@dolphin/db/schema";
import { eq } from "drizzle-orm";

export interface UserSettings {
	experimentalChat: boolean;
	cloudOnboarded: boolean;
	chatSendMode: ChatSendMode;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
	experimentalChat: false,
	cloudOnboarded: false,
	chatSendMode: "steer",
};

export async function loadUserSettings(userId: string): Promise<UserSettings> {
	const row = await db.query.userSettings.findFirst({
		where: eq(userSettings.userId, userId),
		columns: {
			experimentalChat: true,
			cloudOnboarded: true,
			chatSendMode: true,
		},
	});
	return row ?? DEFAULT_USER_SETTINGS;
}

export async function acpChatEnabled(userId: string): Promise<boolean> {
	return (await loadUserSettings(userId)).experimentalChat;
}
