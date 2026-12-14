import { getInitials } from "@dolphin/shared/names";

export function initials(name: string): string {
	return getInitials(name) || "?";
}
