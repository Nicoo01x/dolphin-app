import { Button } from "@dolphin/ui/button";
import { Progress } from "@dolphin/ui/progress";
import { cn } from "@dolphin/ui/utils";
import { Trans, useLingui } from "@lingui/react/macro";
import { CheckIcon, Trash2Icon } from "lucide-react";
import {
	type ElectronRouterOutputs,
	electronTrpc,
} from "renderer/lib/electron-trpc";
import { useSettings } from "renderer/stores/settings";

export type SpeechModelRow =
	ElectronRouterOutputs["dictation"]["models"]["models"][number];

const MEGABYTE = 1_000_000;

function megabytes(bytes: number): string {
	return Math.round(bytes / MEGABYTE).toLocaleString();
}

function ModelNote({ model }: { model: SpeechModelRow }) {
	const { state } = model;
	const count = model.languages.length;
	if (state.status === "downloading")
		return (
			<Trans>
				{megabytes(state.received)} of {megabytes(model.size)} MB
			</Trans>
		);
	if (state.status === "verifying") return <Trans>Checking the file…</Trans>;
	if (state.status === "failed") {
		switch (state.reason) {
			case "network":
				return (
					<Trans>The download was cut off. It continues from there.</Trans>
				);
			case "disk-full":
				return <Trans>There is not enough free space on the disk.</Trans>;
			case "corrupt":
				return <Trans>The file arrived damaged. Download it again.</Trans>;
			default:
				return <Trans>The download failed. Try again.</Trans>;
		}
	}
	return model.id === "canary-flash" ? (
		<Trans>
			The lightest. {count} languages, {megabytes(model.size)} MB.
		</Trans>
	) : model.id === "cohere-nano" ? (
		<Trans>
			Recommended. {count} languages, {megabytes(model.size)} MB.
		</Trans>
	) : (
		<Trans>
			{count} languages, {megabytes(model.size)} MB.
		</Trans>
	);
}

/** The models that transcribe on this computer: download, choose, delete. */
export function SpeechModels({ models }: { models: SpeechModelRow[] }) {
	const { t } = useLingui();
	const chosen = useSettings((state) => state.dictationModel);
	const updateSetting = useSettings((state) => state.update);
	const utils = electronTrpc.useUtils();
	const refresh = () => {
		void utils.dictation.models.invalidate();
	};
	const download = electronTrpc.dictation.downloadModel.useMutation({
		onSettled: refresh,
	});
	const cancel = electronTrpc.dictation.cancelModelDownload.useMutation({
		onSettled: refresh,
	});
	const remove = electronTrpc.dictation.removeModel.useMutation({
		onSettled: refresh,
	});
	const installed = models.filter(
		(model) => model.state.status === "installed",
	);
	// What main uses when the chosen one is not downloaded.
	const inUse =
		installed.find((model) => model.id === chosen)?.id ?? installed[0]?.id;

	return (
		<ul className="space-y-1">
			{models.map((model) => {
				const { state, name } = model;
				const active = model.id === inUse;
				return (
					<li
						key={model.id}
						className={cn(
							"rounded-md px-3 py-2.5 transition-colors",
							active ? "bg-accent" : "bg-muted/40",
						)}
					>
						<div className="flex min-h-7 items-center gap-2">
							<div className="min-w-0 flex-1">
								<p className="truncate text-sm">{name}</p>
								<p
									className={cn(
										"text-xs text-muted-foreground tabular-nums",
										state.status === "failed" && "text-destructive",
									)}
								>
									<ModelNote model={model} />
								</p>
							</div>
							{state.status === "installed" ? (
								<>
									{active ? (
										<span className="flex items-center gap-1.5 px-2 text-xs">
											<CheckIcon aria-hidden className="size-3.5" />
											<Trans>In use</Trans>
										</span>
									) : (
										<Button
											size="sm"
											variant="ghost"
											aria-label={t({ message: `Use ${name}` })}
											onClick={() => updateSetting("dictationModel", model.id)}
										>
											<Trans>Use</Trans>
										</Button>
									)}
									<Button
										size="icon"
										variant="ghost"
										className="size-8 text-muted-foreground"
										aria-label={t({ message: `Delete ${name}` })}
										disabled={remove.isPending}
										onClick={() => remove.mutate({ id: model.id })}
									>
										<Trash2Icon className="size-3.5" />
									</Button>
								</>
							) : state.status === "downloading" ? (
								<Button
									size="sm"
									variant="ghost"
									aria-label={t({ message: `Stop downloading ${name}` })}
									onClick={() => cancel.mutate({ id: model.id })}
								>
									<Trans>Cancel</Trans>
								</Button>
							) : state.status === "verifying" ? null : (
								<Button
									size="sm"
									variant="secondary"
									aria-label={t({ message: `Download ${name}` })}
									disabled={download.isPending}
									onClick={() => {
										if (!inUse) updateSetting("dictationModel", model.id);
										download.mutate({ id: model.id });
									}}
								>
									<Trans>Download</Trans>
								</Button>
							)}
						</div>
						{state.status === "downloading" && (
							<Progress
								className="mt-2 h-1"
								aria-label={t({ message: `Downloading ${name}` })}
								value={(state.received / model.size) * 100}
							/>
						)}
					</li>
				);
			})}
		</ul>
	);
}
