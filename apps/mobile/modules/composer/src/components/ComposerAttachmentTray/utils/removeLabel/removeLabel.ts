import { i18n } from "@dolphin/i18n";
import { msg } from "@lingui/core/macro";
import type { ComposerAttachment } from "../../../../Composer.types";

export function removeLabel({
	kind,
	name,
}: Pick<ComposerAttachment, "kind" | "name">): string {
	if (name) return i18n._(msg({ message: `Remove ${name}` }));
	return kind === "image"
		? i18n._(msg({ message: "Remove image" }))
		: i18n._(msg({ message: "Remove attachment" }));
}
