import {
	DOWNLOAD_URL_LINUX_X64,
	DOWNLOAD_URL_MAC_ARM64,
	DOWNLOAD_URL_WINDOWS_X64,
} from "@dolphin/shared/constants";
import { isLinuxDesktop } from "../isLinuxDesktop";

export type DesktopPlatform = "windows" | "mac" | "linux";

export function detectDesktopPlatform(
	userAgent: string | null,
): DesktopPlatform {
	if (isLinuxDesktop(userAgent)) return "linux";
	if (userAgent && /Macintosh|Mac OS X/i.test(userAgent)) return "mac";
	return "windows";
}

export const DOWNLOAD_URLS: Record<DesktopPlatform, string> = {
	windows: DOWNLOAD_URL_WINDOWS_X64,
	mac: DOWNLOAD_URL_MAC_ARM64,
	linux: DOWNLOAD_URL_LINUX_X64,
};
