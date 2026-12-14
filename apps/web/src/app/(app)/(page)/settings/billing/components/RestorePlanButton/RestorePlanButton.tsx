"use client";

import { Button } from "@dolphin/ui/button";
import { Trans } from "@lingui/react/macro";

interface RestorePlanButtonProps {
	planLabel: string | null;
	isRestoring: boolean;
	onRestore: () => void;
}

export function RestorePlanButton({
	planLabel,
	isRestoring,
	onRestore,
}: RestorePlanButtonProps) {
	return (
		<Button
			variant="outline"
			size="sm"
			onClick={onRestore}
			disabled={isRestoring}
		>
			{isRestoring ? (
				<Trans>Restoring...</Trans>
			) : planLabel ? (
				<Trans>Keep {planLabel}</Trans>
			) : (
				<Trans>Restore plan</Trans>
			)}
		</Button>
	);
}
