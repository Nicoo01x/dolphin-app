import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dolphin/ui/select";
import { Switch } from "@dolphin/ui/switch";
import { Trans, useLingui } from "@lingui/react/macro";
import { useHotkeyDisplay } from "renderer/hotkeys";
import { electronTrpc } from "renderer/lib/electron-trpc";
import { SettingsSection } from "renderer/routes/_authenticated/settings/components/SettingsSection";
import {
	type DictationEngine,
	type DictationPolish,
	useSettings,
} from "renderer/stores/settings";
import { OwnWords } from "./components/OwnWords";
import { SettingRow } from "./components/SettingRow";
import { SpeechModels } from "./components/SpeechModels";

const DOWNLOAD_POLL_MS = 500;

function languageLabel(language: string, locale: string): string {
	const name =
		new Intl.DisplayNames([locale], { type: "language" }).of(language) ??
		language;
	return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
}

export function DictationSettings() {
	const { t, i18n } = useLingui();
	const enabled = useSettings((state) => state.dictationEnabled);
	const engine = useSettings((state) => state.dictationEngine);
	const language = useSettings((state) => state.dictationLanguage);
	const tidy = useSettings((state) => state.dictationRemoveFillers);
	const polish = useSettings((state) => state.dictationPolish);
	const updateSetting = useSettings((state) => state.update);
	const hotkey = useHotkeyDisplay("DICTATE").text;
	const { data } = electronTrpc.dictation.models.useQuery(undefined, {
		enabled,
		refetchInterval: (query) =>
			query.state.data?.models.some(
				({ state }) =>
					state.status === "downloading" || state.status === "verifying",
			)
				? DOWNLOAD_POLL_MS
				: false,
	});
	const languages = [
		...new Set(data?.models.flatMap((model) => model.languages)),
	]
		.map((code) => ({ code, label: languageLabel(code, i18n.locale) }))
		.sort((one, other) => one.label.localeCompare(other.label, i18n.locale));

	return (
		<SettingsSection title={t({ message: "Dictation" })}>
			<div className="rounded-lg border border-border overflow-hidden divide-y divide-border">
				<SettingRow
					htmlFor="dictation"
					title={t({ message: "Dictate in the composer" })}
					description={
						<Trans>
							Use the microphone button or {hotkey}. Press it to start and stop,
							or hold it while you speak.
						</Trans>
					}
					control={
						<Switch
							id="dictation"
							checked={enabled}
							onCheckedChange={(value) =>
								updateSetting("dictationEnabled", value)
							}
						/>
					}
				/>
				{enabled && (
					<>
						<SettingRow
							htmlFor="dictation-engine"
							title={t({ message: "Transcribe with" })}
							description={
								engine === "local" ? (
									<Trans>Your voice never leaves this computer.</Trans>
								) : engine === "chatgpt" ? (
									<Trans>
										Recordings go to ChatGPT with the account signed in to
										Codex.
									</Trans>
								) : (
									<Trans>
										This computer once a model is downloaded. Without one,
										ChatGPT through Codex.
									</Trans>
								)
							}
							control={
								<Select
									value={engine}
									onValueChange={(value) =>
										updateSetting("dictationEngine", value as DictationEngine)
									}
								>
									<SelectTrigger id="dictation-engine" className="w-[180px]">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="auto">
											<Trans>Automatic</Trans>
										</SelectItem>
										<SelectItem
											value="local"
											disabled={data?.supported === false}
										>
											<Trans>This computer</Trans>
										</SelectItem>
										<SelectItem value="chatgpt">ChatGPT</SelectItem>
									</SelectContent>
								</Select>
							}
						>
							{engine !== "chatgpt" && data?.supported && (
								<SpeechModels models={data.models} />
							)}
						</SettingRow>
						{engine !== "chatgpt" && languages.length > 0 && (
							<SettingRow
								htmlFor="dictation-language"
								title={t({ message: "Language you speak" })}
								description={
									<Trans>
										Choose one if the model mistakes it. Models that cannot
										detect it use the app's language.
									</Trans>
								}
								control={
									<Select
										value={language}
										onValueChange={(value) =>
											updateSetting("dictationLanguage", value)
										}
									>
										<SelectTrigger
											id="dictation-language"
											className="w-[180px]"
										>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="auto">
												<Trans>Detect</Trans>
											</SelectItem>
											{languages.map(({ code, label }) => (
												<SelectItem key={code} value={code}>
													{label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								}
							/>
						)}
						<SettingRow
							title={t({ message: "Your words" })}
							description={
								<Trans>
									Names that dictation should write your way, such as a project
									or a person.
								</Trans>
							}
						>
							<OwnWords />
						</SettingRow>
						<SettingRow
							htmlFor="dictation-fillers"
							title={t({ message: "Leave out filler words" })}
							description={
								<Trans>Drops um, uh and words repeated while thinking.</Trans>
							}
							control={
								<Switch
									id="dictation-fillers"
									checked={tidy}
									onCheckedChange={(value) =>
										updateSetting("dictationRemoveFillers", value)
									}
								/>
							}
						/>
						<SettingRow
							htmlFor="dictation-polish"
							title={t({ message: "Tidy with an agent" })}
							description={
								<Trans>
									Fixes punctuation and keeps only your final version when you
									correct yourself. It uses a little of your plan and takes a
									few seconds longer.
								</Trans>
							}
							control={
								<Select
									value={polish}
									onValueChange={(value) =>
										updateSetting("dictationPolish", value as DictationPolish)
									}
								>
									<SelectTrigger id="dictation-polish" className="w-[180px]">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="off">
											<Trans>Off</Trans>
										</SelectItem>
										<SelectItem value="claude">Claude</SelectItem>
										<SelectItem value="codex">Codex</SelectItem>
									</SelectContent>
								</Select>
							}
						/>
					</>
				)}
			</div>
		</SettingsSection>
	);
}
