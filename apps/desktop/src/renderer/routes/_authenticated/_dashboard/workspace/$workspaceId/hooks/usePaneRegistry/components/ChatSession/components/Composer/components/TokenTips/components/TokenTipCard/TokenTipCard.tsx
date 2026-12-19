import { Button } from "@dolphin/ui/button";
import { Label } from "@dolphin/ui/label";
import { Switch } from "@dolphin/ui/switch";
import { Trans, useLingui } from "@lingui/react/macro";
import {
	type ReactNode,
	type Ref,
	useId,
	useImperativeHandle,
	useRef,
} from "react";
import { HiXMark } from "react-icons/hi2";
import {
	CORNER_CARD_CLASSNAME,
	DragDismissCard,
	type DragDismissCardHandle,
} from "renderer/components/DragDismissCard";

export interface TokenTipCardProps {
	ref?: Ref<DragDismissCardHandle>;
	/** What the tip is about, under the title. */
	description: ReactNode;
	children: ReactNode;
	action: string;
	actionDisabled?: boolean;
	onAction: () => void;
	tipsEnabled: boolean;
	onTipsEnabledChange: (enabled: boolean) => void;
	onDismissed: () => void;
}

export function TokenTipCard({
	ref,
	description,
	children,
	action,
	actionDisabled,
	onAction,
	tipsEnabled,
	onTipsEnabledChange,
	onDismissed,
}: TokenTipCardProps) {
	const { t } = useLingui();
	const titleId = useId();
	const tipsId = useId();
	const cardRef = useRef<DragDismissCardHandle>(null);
	const dismiss = () => cardRef.current?.dismiss();
	useImperativeHandle(ref, () => ({ dismiss }));

	return (
		<DragDismissCard
			ref={cardRef}
			aria-labelledby={titleId}
			onDismissed={onDismissed}
			className={CORNER_CARD_CLASSNAME}
		>
			<header className="flex items-start gap-2 px-5 pt-4">
				<div className="min-w-0 flex-1">
					<h2 id={titleId} className="text-balance font-semibold text-base">
						<Trans>Did you know you can spend fewer tokens?</Trans>
					</h2>
					<p className="mt-1 text-pretty text-muted-foreground text-xs">
						{description}
					</p>
				</div>
				<Button
					type="button"
					variant="ghost"
					size="icon-xs"
					className="-mr-2 rounded-full text-muted-foreground"
					aria-label={t({ message: "Close" })}
					onClick={dismiss}
				>
					<HiXMark />
				</Button>
			</header>

			<div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 pb-4">
				{children}
			</div>

			<footer className="flex items-center gap-1 px-3 pt-1 pb-3">
				<div className="flex min-w-0 flex-1 items-center gap-2 pl-2">
					<Switch
						id={tipsId}
						checked={tipsEnabled}
						onCheckedChange={onTipsEnabledChange}
					/>
					<Label htmlFor={tipsId} className="truncate font-normal text-xs">
						<Trans>Show tips</Trans>
					</Label>
				</div>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="rounded-full"
					onClick={dismiss}
				>
					<Trans>Not now</Trans>
				</Button>
				<Button
					type="button"
					size="sm"
					className="min-w-24 rounded-full active:scale-[0.97]"
					disabled={actionDisabled}
					onClick={() => {
						onAction();
						dismiss();
					}}
				>
					{action}
				</Button>
			</footer>
		</DragDismissCard>
	);
}
