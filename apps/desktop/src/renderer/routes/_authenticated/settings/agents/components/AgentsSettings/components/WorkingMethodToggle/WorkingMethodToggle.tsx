import { errorMessage } from "@dolphin/i18n/errors";
import { toast } from "@dolphin/ui/sonner";
import { Switch } from "@dolphin/ui/switch";
import { Trans, useLingui } from "@lingui/react/macro";
import { electronTrpc } from "renderer/lib/electron-trpc";

/**
 * Global switch for the working method Dolphin writes into each agent's
 * instructions (read before changing, close with evidence). Off by default.
 */
export function WorkingMethodToggle() {
	const { t } = useLingui();
	const utils = electronTrpc.useUtils();
	const { data: enabled, isLoading } =
		electronTrpc.settings.getWorkingMethodEnabled.useQuery();
	const setEnabled = electronTrpc.settings.setWorkingMethodEnabled.useMutation({
		onMutate: async ({ enabled: next }) => {
			await utils.settings.getWorkingMethodEnabled.cancel();
			const previous = utils.settings.getWorkingMethodEnabled.getData();
			utils.settings.getWorkingMethodEnabled.setData(undefined, next);
			return { previous };
		},
		onError: (err, _vars, context) => {
			if (context?.previous !== undefined) {
				utils.settings.getWorkingMethodEnabled.setData(
					undefined,
					context.previous,
				);
			}
			toast.error(
				errorMessage(
					err,
					t({ message: "Could not change the working method" }),
				),
			);
		},
	});

	return (
		<div className="mt-3 rounded-md bg-muted/40 px-2.5 py-2">
			<div className="flex items-center justify-between gap-3">
				<label htmlFor="agents-working-method" className="text-xs font-medium">
					<Trans>Working method</Trans>
				</label>
				<Switch
					id="agents-working-method"
					checked={enabled ?? false}
					disabled={isLoading || setEnabled.isPending}
					onCheckedChange={(next) => setEnabled.mutate({ enabled: next })}
				/>
			</div>
			<p className="mt-1 text-[11px] leading-snug text-muted-foreground">
				<Trans>
					Every agent reads before it changes anything, asks only real decisions
					and closes with evidence. Applies to Claude, Codex and Gemini.
				</Trans>
			</p>
		</div>
	);
}
