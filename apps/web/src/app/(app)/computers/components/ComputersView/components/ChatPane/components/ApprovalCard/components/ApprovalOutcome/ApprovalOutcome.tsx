import type { ApprovalRequest } from "@dolphin/chat/protocol";
import { Trans } from "@lingui/react/macro";
import { OptionLabel } from "../OptionLabel";

export function ApprovalOutcome({ item }: { item: ApprovalRequest }) {
	if (item.status === "stale") return <Trans>Expired</Trans>;
	const { decision } = item;
	switch (decision?.type) {
		case "accept":
			return <Trans>Allowed</Trans>;
		case "accept_for_session":
			return <Trans>Allowed for session</Trans>;
		case "decline":
			return <Trans>Denied</Trans>;
		case "cancel":
			return <Trans>Canceled</Trans>;
		case "option": {
			const chosen = item.options?.find(
				(option) => option.optionId === decision.optionId,
			);
			return chosen ? (
				<OptionLabel label={chosen.label} />
			) : (
				<Trans>Answered</Trans>
			);
		}
		default:
			return <Trans>Answered</Trans>;
	}
}
