import type { Item, KnownItem } from "@dolphin/chat/protocol";
import { isKnownItem } from "@dolphin/chat/protocol";

type RowKind = KnownItem["kind"] | "unknown";

export function rowKindForItem(item: Item): RowKind {
	return isKnownItem(item) ? item.kind : "unknown";
}
