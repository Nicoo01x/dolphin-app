import { app } from "electron";
import { env } from "main/env.main";

const PRODUCT_NAME = "Dolphin";

/** Swaps the product name for the display name and keeps any suffix ("Canary", a dev workspace). */
export function toAppDisplayName(appName: string, displayName: string): string {
	if (!appName.startsWith(PRODUCT_NAME)) return appName;
	return displayName + appName.slice(PRODUCT_NAME.length);
}

export function getProductDisplayName(): string {
	return env.DESKTOP_DISPLAY_NAME;
}

export function getAppDisplayName(): string {
	return toAppDisplayName(app.name, env.DESKTOP_DISPLAY_NAME);
}
