import { DEFAULT_LOCALE } from "@dolphin/i18n/locales";
import type { Messages } from "@lingui/core";

export function inlineMessages({
	locale,
	messages,
}: {
	locale: string;
	messages: Messages;
}): Messages | undefined {
	return locale === DEFAULT_LOCALE ? undefined : messages;
}
