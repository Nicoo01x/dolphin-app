import type { Notice } from "@dolphin/chat/protocol";
import { cn } from "@dolphin/ui/utils";
import { useLingui } from "@lingui/react/macro";
import { HiArrowsRightLeft } from "react-icons/hi2";

type ModelSwitch = NonNullable<Notice["modelSwitch"]>;

function ModelSwitchNotice({ change }: { change: ModelSwitch }) {
	const { t } = useLingui();
	const { fromModel, toModel } = change;
	const why = (() => {
		switch (change.reason) {
			case "usage_limit":
				return t({ message: "it hit its usage limit" });
			case "auth":
				return t({ message: "its sign-in failed" });
			case "network":
				return t({ message: "its provider had trouble" });
			case "rate_limit":
				return t({ message: "the provider was limiting requests" });
			default:
				return t({ message: "it failed" });
		}
	})();

	return (
		<div className="flex items-start gap-1.5 break-words text-xs text-muted-foreground">
			<HiArrowsRightLeft aria-hidden className="mt-px size-3.5 shrink-0" />
			<p>
				{t({
					message: `Switched from ${fromModel} to ${toModel} because ${why}.`,
				})}
				{change.pricier && (
					<span className="text-foreground">
						{" "}
						{t({ message: "The new model costs more per token." })}
					</span>
				)}
			</p>
		</div>
	);
}

export function NoticeRow({ item }: { item: Notice }) {
	if (item.modelSwitch) return <ModelSwitchNotice change={item.modelSwitch} />;
	return (
		<div
			className={cn(
				"break-words text-xs",
				item.noticeKind === "error"
					? "text-destructive"
					: "text-muted-foreground",
			)}
		>
			{item.text ?? item.noticeKind}
		</div>
	);
}
