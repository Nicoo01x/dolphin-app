import { DICTIONARY_MAX_ENTRIES } from "@dolphin/shared/voice";
import { Button } from "@dolphin/ui/button";
import { Input } from "@dolphin/ui/input";
import { Label } from "@dolphin/ui/label";
import { Trans, useLingui } from "@lingui/react/macro";
import { XIcon } from "lucide-react";
import { type FormEvent, useId, useRef, useState } from "react";
import { useSettings } from "renderer/stores/settings";
import { withOwnWord } from "./utils/withOwnWord";

/** Names that dictation should write the user's way. */
export function OwnWords() {
	const { t } = useLingui();
	const words = useSettings((state) => state.dictationDictionary);
	const updateSetting = useSettings((state) => state.update);
	const [word, setWord] = useState("");
	const [heard, setHeard] = useState("");
	const wordRef = useRef<HTMLInputElement>(null);
	const id = useId();
	const full = words.length >= DICTIONARY_MAX_ENTRIES;

	const add = (event: FormEvent) => {
		event.preventDefault();
		if (!word.trim()) return;
		updateSetting("dictationDictionary", withOwnWord(words, word, heard));
		setWord("");
		setHeard("");
		wordRef.current?.focus();
	};

	return (
		<div className="space-y-3">
			<form onSubmit={add} className="flex flex-wrap items-end gap-2">
				<div className="min-w-36 flex-1 space-y-1.5">
					<Label htmlFor={`${id}-word`} className="text-xs">
						<Trans>Word</Trans>
					</Label>
					<Input
						ref={wordRef}
						id={`${id}-word`}
						value={word}
						maxLength={80}
						disabled={full}
						spellCheck={false}
						autoComplete="off"
						onChange={(event) => setWord(event.target.value)}
					/>
				</div>
				<div className="min-w-36 flex-1 space-y-1.5">
					<Label htmlFor={`${id}-heard`} className="text-xs">
						<Trans>Heard as (optional)</Trans>
					</Label>
					<Input
						id={`${id}-heard`}
						value={heard}
						maxLength={200}
						disabled={full}
						spellCheck={false}
						autoComplete="off"
						onChange={(event) => setHeard(event.target.value)}
					/>
				</div>
				<Button
					type="submit"
					variant="secondary"
					disabled={full || !word.trim()}
				>
					<Trans>Add</Trans>
				</Button>
			</form>
			{full && (
				<p className="text-xs text-muted-foreground">
					<Trans>
						The list is full at {DICTIONARY_MAX_ENTRIES} words. Remove one to
						add another.
					</Trans>
				</p>
			)}
			{words.length > 0 && (
				<ul className="flex flex-wrap gap-1.5">
					{words.map((entry) => (
						<li
							key={entry.word}
							className="flex h-7 max-w-full items-center gap-1.5 rounded-md bg-accent pr-0.5 pl-2.5 text-sm"
						>
							<span className="truncate">{entry.word}</span>
							{entry.soundsLike.length > 0 && (
								<span className="truncate text-xs text-muted-foreground">
									{entry.soundsLike.join(", ")}
								</span>
							)}
							<button
								type="button"
								aria-label={t({ message: `Remove ${entry.word}` })}
								className="flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-background/60 hover:text-foreground"
								onClick={() =>
									updateSetting(
										"dictationDictionary",
										words.filter((other) => other.word !== entry.word),
									)
								}
							>
								<XIcon className="size-3.5" />
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
