import { Label } from "@dolphin/ui/label";
import { Trans, useLingui } from "@lingui/react/macro";
import { HighlightText } from "renderer/routes/_authenticated/settings/components/HighlightText";
import { useSettingsSearchQuery } from "renderer/stores/settings-state";
import { RemoteAccessSwitch } from "../RemoteAccessSwitch";

export function ExposeViaRelaySection() {
	const { t } = useLingui();
	const searchQuery = useSettingsSearchQuery();

	return (
		<div className="flex items-start justify-between gap-6">
			<div className="space-y-1 flex-1">
				<Label
					htmlFor="expose-host-service-via-relay"
					className="text-sm font-medium"
				>
					<HighlightText
						text={t({
							message: "Allow remote access to this device via relay",
						})}
						query={searchQuery}
					/>
				</Label>
				<p className="text-xs text-muted-foreground">
					<Trans>
						When off, nothing else can reach the files and tools on this device.
						You can still connect out to remote sandboxes from here.
					</Trans>
				</p>
			</div>
			<RemoteAccessSwitch id="expose-host-service-via-relay" />
		</div>
	);
}
