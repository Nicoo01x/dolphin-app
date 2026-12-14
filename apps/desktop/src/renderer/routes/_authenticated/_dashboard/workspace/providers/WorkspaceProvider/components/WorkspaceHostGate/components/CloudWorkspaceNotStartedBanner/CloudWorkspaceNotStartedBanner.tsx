import { errorMessage } from "@dolphin/i18n/errors";
import { Button } from "@dolphin/ui/button";
import { useLingui } from "@lingui/react/macro";
import { useSandboxAccess } from "renderer/routes/_authenticated/providers/SandboxAccessProvider";
import { CloudUsageBanner } from "../CloudUsageBanner";

export function CloudWorkspaceNotStartedBanner({
	error,
	retrying,
}: {
	error: unknown;
	retrying: boolean;
}) {
	const { t } = useLingui();
	const { wakeOpenWorkspace } = useSandboxAccess();
	return (
		<CloudUsageBanner
			tone="destructive"
			message={errorMessage(error)}
			actions={
				<Button
					size="sm"
					variant="ghost"
					disabled={retrying}
					onClick={() => wakeOpenWorkspace().catch(() => {})}
				>
					{retrying ? t({ message: "Retrying…" }) : t({ message: "Try again" })}
				</Button>
			}
		/>
	);
}
