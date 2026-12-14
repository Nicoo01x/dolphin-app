import { Button } from "@dolphin/ui/button";
import { Trans } from "@lingui/react/macro";

interface RestorePlanButtonProps {
	planName: string | null;
	isRestoring: boolean;
	onRestore: () => void;
}

export function RestorePlanButton({
	planName,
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
			) : planName ? (
				<Trans>Keep {planName}</Trans>
			) : (
				<Trans>Restore plan</Trans>
			)}
		</Button>
	);
}
