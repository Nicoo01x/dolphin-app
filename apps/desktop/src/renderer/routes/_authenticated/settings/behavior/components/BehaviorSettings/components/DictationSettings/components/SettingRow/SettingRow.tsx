import { Label } from "@dolphin/ui/label";
import type { ReactNode } from "react";
import { HighlightText } from "renderer/routes/_authenticated/settings/components/HighlightText";
import { useSettingsSearchQuery } from "renderer/stores/settings-state";

export function SettingRow({
	htmlFor,
	title,
	description,
	control,
	children,
}: {
	htmlFor?: string;
	title: string;
	description: ReactNode;
	control?: ReactNode;
	children?: ReactNode;
}) {
	const searchQuery = useSettingsSearchQuery();
	const text = <HighlightText text={title} query={searchQuery} />;
	return (
		<div className="space-y-3 p-4">
			<div className="flex items-center justify-between gap-6">
				<div className="min-w-0 space-y-0.5">
					{htmlFor ? (
						<Label htmlFor={htmlFor} className="text-sm font-medium">
							{text}
						</Label>
					) : (
						<h4 className="text-sm font-medium leading-none">{text}</h4>
					)}
					<p className="text-xs text-muted-foreground">{description}</p>
				</div>
				{control}
			</div>
			{children}
		</div>
	);
}
