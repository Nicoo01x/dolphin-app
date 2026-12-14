import { Button } from "@dolphin/ui/button";
import { Label } from "@dolphin/ui/label";
import { Trans, useLingui } from "@lingui/react/macro";
import { RotateCcw, Type } from "lucide-react";
import { useId } from "react";
import { HighlightText } from "renderer/routes/_authenticated/settings/components/HighlightText";
import { useSettingsSearchQuery } from "renderer/stores/settings-state";
import type { FontInfo } from "../../hooks/useSystemFonts";
import { FontFamilyCombobox } from "../FontFamilyCombobox";
import { FontNotFoundBanner } from "../FontNotFoundBanner";

interface InterfaceTypographyCardProps {
	family: string | null;
	onChange: (family: string | null) => void;
	fonts: FontInfo[];
	fontsLoading: boolean;
}

export function InterfaceTypographyCard({
	family,
	onChange,
	fonts,
	fontsLoading,
}: InterfaceTypographyCardProps) {
	const { t } = useLingui();
	const searchQuery = useSettingsSearchQuery();
	const title = t({ message: "Interface typography" });
	const titleId = useId();

	return (
		<div className="p-4">
			<div className="mb-4 flex items-start justify-between gap-4">
				<div>
					<div className="flex items-center gap-2">
						<Type className="size-4 text-muted-foreground" />
						<h4 id={titleId} className="text-sm font-medium">
							<HighlightText text={title} query={searchQuery} />
						</h4>
					</div>
					<p className="mt-1 text-xs text-muted-foreground">
						<Trans>Font for menus, chat, the sidebar and settings.</Trans>
					</p>
				</div>
				{family && (
					<Button
						variant="ghost"
						size="sm"
						className="h-8 gap-1.5 px-2.5 text-xs text-muted-foreground"
						onClick={() => onChange(null)}
					>
						<RotateCcw className="size-3.5" />
						<Trans>Reset font</Trans>
					</Button>
				)}
			</div>

			<div className="max-w-sm space-y-1.5">
				<Label className="text-xs">
					<Trans>Font family</Trans>
				</Label>
				<FontFamilyCombobox
					value={family}
					defaultValue={t({ message: "System default" })}
					onValueChange={onChange}
					variant="interface"
					fonts={fonts}
					fontsLoading={fontsLoading}
					labelledBy={titleId}
				/>
				{family && (
					<FontNotFoundBanner
						fontFamily={family}
						className="rounded-md border-t-0"
					/>
				)}
			</div>
		</div>
	);
}
