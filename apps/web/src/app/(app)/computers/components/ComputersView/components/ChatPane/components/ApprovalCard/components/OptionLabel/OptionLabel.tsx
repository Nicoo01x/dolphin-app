import { Trans } from "@lingui/react/macro";

/** Agents write their options in English. The bare ones have words of ours; the rest say more than we know. */
export function OptionLabel({ label }: { label: string }) {
	switch (label.trim().toLowerCase()) {
		case "yes":
			return <Trans>Yes</Trans>;
		case "no":
			return <Trans>No</Trans>;
		default:
			return label;
	}
}
