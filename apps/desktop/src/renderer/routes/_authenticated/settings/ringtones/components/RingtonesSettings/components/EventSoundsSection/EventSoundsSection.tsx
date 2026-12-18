import { Label } from "@dolphin/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dolphin/ui/select";
import { Switch } from "@dolphin/ui/switch";
import { Trans, useLingui } from "@lingui/react/macro";
import { HiPlay } from "react-icons/hi2";
import { electronTrpcClient } from "renderer/lib/trpc-client";
import type { Ringtone } from "renderer/stores";
import {
	EVENT_SOUND_KINDS,
	type EventSoundKind,
	useEventSoundsStore,
} from "renderer/stores/event-sounds";

interface EventSoundsSectionProps {
	ringtones: Ringtone[];
	volume: number;
}

/** Optional per-event sounds: success, error and "needs you". */
export function EventSoundsSection({
	ringtones,
	volume,
}: EventSoundsSectionProps) {
	const { t } = useLingui();
	const enabled = useEventSoundsStore((state) => state.enabled);
	const sounds = useEventSoundsStore((state) => state.sounds);
	const setEnabled = useEventSoundsStore((state) => state.setEnabled);
	const setSound = useEventSoundsStore((state) => state.setSound);

	const labels: Record<EventSoundKind, { name: string; hint: string }> = {
		success: {
			name: t({ message: "Finished" }),
			hint: t({ message: "An agent completed its task" }),
		},
		error: {
			name: t({ message: "Failed" }),
			hint: t({ message: "An agent stopped with an error" }),
		},
		attention: {
			name: t({ message: "Needs you" }),
			hint: t({ message: "An agent is waiting for your answer" }),
		},
	};

	const preview = (ringtoneId: string) => {
		void electronTrpcClient.ringtone.stop
			.mutate()
			.catch(() => undefined)
			.then(() =>
				electronTrpcClient.ringtone.preview.mutate({ ringtoneId, volume }),
			)
			.catch((error: unknown) =>
				console.error("[event-sounds] preview failed:", error),
			);
	};

	return (
		<div>
			<div className="flex items-center justify-between">
				<div className="space-y-0.5">
					<Label htmlFor="event-sounds" className="text-sm font-medium">
						<Trans>A sound for each event</Trans>
					</Label>
					<p className="text-xs text-muted-foreground">
						<Trans>
							Tell finished, failed and waiting-for-you apart without looking.
						</Trans>
					</p>
				</div>
				<Switch
					id="event-sounds"
					checked={enabled}
					onCheckedChange={setEnabled}
				/>
			</div>

			{enabled && (
				<div className="mt-3 rounded-lg bg-muted/30 px-4 py-1 divide-y divide-border/60">
					{EVENT_SOUND_KINDS.map((kind) => (
						<div
							key={kind}
							className="flex items-center justify-between gap-6 py-2.5"
						>
							<div className="min-w-0">
								<div className="text-sm">{labels[kind].name}</div>
								<div className="text-xs text-muted-foreground">
									{labels[kind].hint}
								</div>
							</div>
							<div className="flex items-center gap-2">
								<Select
									value={sounds[kind]}
									onValueChange={(id) => setSound(kind, id)}
								>
									<SelectTrigger
										size="sm"
										className="w-44"
										aria-label={t({
											message: `Sound when ${labels[kind].name}`,
										})}
									>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{ringtones.map((ringtone) => (
											<SelectItem key={ringtone.id} value={ringtone.id}>
												{ringtone.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								<button
									type="button"
									onClick={() => preview(sounds[kind])}
									aria-label={t({ message: `Play ${labels[kind].name}` })}
									className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-accent active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									<HiPlay className="ml-0.5 h-3.5 w-3.5" />
								</button>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
