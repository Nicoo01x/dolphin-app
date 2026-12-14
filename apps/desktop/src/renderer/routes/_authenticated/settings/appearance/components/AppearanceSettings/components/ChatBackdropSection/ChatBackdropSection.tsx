import { formatPercent } from "@dolphin/i18n/format";
import { Slider } from "@dolphin/ui/slider";
import { cn } from "@dolphin/ui/utils";
import { useLingui } from "@lingui/react/macro";
import { useId } from "react";
import {
	CHAT_BACKDROPS,
	chatBackdrop,
} from "renderer/assets/chat-backdrops/chat-backdrops";
import { HighlightText } from "renderer/routes/_authenticated/settings/components/HighlightText";
import {
	CHAT_BACKDROP_VEIL_MAX,
	CHAT_BACKDROP_VEIL_MIN,
	useChatBackdropId,
	useChatBackdropVeil,
	useSetChatBackdropId,
	useSetChatBackdropVeil,
} from "renderer/stores/chat-backdrop";
import { useSettingsSearchQuery } from "renderer/stores/settings-state";

const TILE_CLASS =
	"relative h-12 w-[72px] shrink-0 cursor-pointer overflow-hidden rounded-md outline-none transition-[box-shadow,opacity] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const SELECTED_TILE_CLASS =
	"ring-2 ring-foreground ring-offset-2 ring-offset-background";

export function ChatBackdropSection() {
	const { t } = useLingui();
	const searchQuery = useSettingsSearchQuery();
	const backdropId = useChatBackdropId();
	const veil = useChatBackdropVeil();
	const setBackdropId = useSetChatBackdropId();
	const setVeil = useSetChatBackdropVeil();
	const veilLabelId = useId();
	const selected = chatBackdrop(backdropId);
	const title = t({ message: "Chat background" });

	return (
		<div className="flex flex-col gap-4 p-4">
			<div className="min-w-0">
				<div className="text-sm font-medium">
					<HighlightText text={title} query={searchQuery} />
				</div>
				<div className="text-xs text-muted-foreground">
					<HighlightText
						text={t({
							message:
								"A painting behind the chat. The veil keeps the text readable.",
						})}
						query={searchQuery}
					/>
				</div>
			</div>
			<fieldset aria-label={title} className="flex flex-wrap gap-2.5 p-0.5">
				<button
					aria-pressed={!selected}
					className={cn(
						TILE_CLASS,
						"grid place-items-center bg-muted text-[11px] text-muted-foreground",
						!selected && SELECTED_TILE_CLASS,
					)}
					onClick={() => setBackdropId(null)}
					type="button"
				>
					{t({ message: "None" })}
				</button>
				{CHAT_BACKDROPS.map((backdrop) => {
					const isSelected = backdrop.id === selected?.id;
					return (
						<button
							aria-label={backdrop.title}
							aria-pressed={isSelected}
							className={cn(
								TILE_CLASS,
								isSelected
									? SELECTED_TILE_CLASS
									: "opacity-85 hover:opacity-100",
							)}
							key={backdrop.id}
							onClick={() => setBackdropId(backdrop.id)}
							title={`${backdrop.title} · ${backdrop.artist}, ${backdrop.year}`}
							type="button"
						>
							<img
								alt=""
								className="size-full object-cover object-[center_58%]"
								decoding="async"
								draggable={false}
								loading="lazy"
								src={backdrop.url}
							/>
						</button>
					);
				})}
			</fieldset>
			{selected ? (
				<div className="flex items-center gap-3">
					<span className="text-xs text-muted-foreground" id={veilLabelId}>
						{t({ message: "Veil" })}
					</span>
					<Slider
						aria-labelledby={veilLabelId}
						className="max-w-64"
						max={Math.round(CHAT_BACKDROP_VEIL_MAX * 100)}
						min={Math.round(CHAT_BACKDROP_VEIL_MIN * 100)}
						onValueChange={([value]) => {
							if (value !== undefined) setVeil(value / 100);
						}}
						step={1}
						value={[Math.round(veil * 100)]}
					/>
					<span className="w-9 text-right text-xs text-muted-foreground tabular-nums">
						{formatPercent(veil, { maximumFractionDigits: 0 })}
					</span>
				</div>
			) : null}
		</div>
	);
}
