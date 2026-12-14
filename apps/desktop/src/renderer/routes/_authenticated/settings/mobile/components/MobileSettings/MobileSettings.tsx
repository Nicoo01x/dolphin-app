import { Badge } from "@dolphin/ui/badge";
import { Trans } from "@lingui/react/macro";

export function MobileSettings() {
	return (
		<div className="w-full max-w-4xl p-6">
			<div className="mb-3 flex items-center gap-2">
				<h2 className="text-xl font-semibold">
					<Trans>Mobile</Trans>
				</h2>
				<Badge variant="secondary">
					<Trans>Beta</Trans>
				</Badge>
			</div>
			<p className="max-w-md text-sm leading-relaxed text-muted-foreground">
				<Trans>
					The Dolphin app for your phone is coming in a future version.
				</Trans>
			</p>
		</div>
	);
}
