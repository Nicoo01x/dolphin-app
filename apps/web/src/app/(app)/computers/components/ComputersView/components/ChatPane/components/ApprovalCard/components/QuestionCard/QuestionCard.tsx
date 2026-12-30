"use client";

import {
	answerText,
	isInvalidNumber,
	isPageAnswered,
	questionPages,
} from "@dolphin/chat/core";
import type {
	ApprovalRequest,
	Decision,
	FormField,
} from "@dolphin/chat/protocol";
import { useQuestionDraft } from "@dolphin/chat/react";
import { Button } from "@dolphin/ui/button";
import { cn } from "@dolphin/ui/utils";
import { Trans, useLingui } from "@lingui/react/macro";
import { Check, MessageCircleQuestion } from "lucide-react";
import { useId, useMemo } from "react";

export function QuestionCard({
	form,
	itemId,
	onRespond,
	sending,
	sessionId,
}: {
	form: NonNullable<ApprovalRequest["form"]>;
	itemId: string;
	onRespond: (decision: Decision) => Promise<void>;
	sending: boolean;
	sessionId: string;
}) {
	const { t } = useLingui();
	const headingId = useId();
	const pages = useMemo(() => questionPages(form.fields), [form.fields]);
	const { values, setValues } = useQuestionDraft(sessionId, itemId);
	const blocked = pages.some(
		(page) =>
			(page.field.required && !isPageAnswered(page, values)) ||
			isInvalidNumber(page.field, values[page.field.id]),
	);

	const choicesFor = (field: FormField) =>
		field.input === "boolean"
			? [
					{ value: "true", label: t({ message: "Yes" }) },
					{ value: "false", label: t({ message: "No" }) },
				]
			: (field.options ?? []);

	const isPicked = (field: FormField, value: string) => {
		const answer = values[field.id];
		return Array.isArray(answer) ? answer.includes(value) : answer === value;
	};

	const pick = (field: FormField, value: string) =>
		setValues((current) => {
			const answer = current[field.id];
			if (field.input === "multi") {
				const picked = Array.isArray(answer) ? answer : [];
				return {
					...current,
					[field.id]: picked.includes(value)
						? picked.filter((entry) => entry !== value)
						: [...picked, value],
				};
			}
			return { ...current, [field.id]: answer === value ? "" : value };
		});

	const type = (field: FormField, value: string) =>
		setValues((current) => ({ ...current, [field.id]: value }));

	const submit = () => {
		if (blocked) return;
		void onRespond({
			type: "form",
			values: Object.fromEntries(
				Object.entries(values)
					.map(([key, value]) => [
						key,
						typeof value === "string" ? value.trim() : value,
					])
					.filter(([, value]) => answerText(value) !== ""),
			),
		});
	};

	const textField = (field: FormField, label: string) => (
		<input
			aria-label={label}
			className="h-11 w-full rounded-2xl bg-background px-4 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
			inputMode={
				field.input === "integer"
					? "numeric"
					: field.input === "number"
						? "decimal"
						: undefined
			}
			onChange={(event) => type(field, event.target.value)}
			placeholder={label}
			value={answerText(values[field.id])}
		/>
	);

	return (
		<form
			aria-labelledby={headingId}
			className="flex flex-col gap-5 rounded-3xl bg-muted p-4"
			onSubmit={(event) => {
				event.preventDefault();
				submit();
			}}
		>
			<h3 className="flex items-start gap-2 font-medium text-sm" id={headingId}>
				<MessageCircleQuestion className="mt-0.5 size-4 shrink-0" />
				<span className="min-w-0 break-words">{form.message}</span>
			</h3>
			{pages.map(({ field, other }) => {
				const question = field.description ?? field.title;
				const choices = choicesFor(field);
				return (
					<fieldset className="flex min-w-0 flex-col gap-2" key={field.id}>
						{question && question !== form.message && (
							<legend className="mb-2 break-words text-sm">
								{question}
								{field.required && pages.length > 1 && (
									<span className="ml-1.5 text-muted-foreground">
										<Trans>Required</Trans>
									</span>
								)}
							</legend>
						)}
						{choices.map((choice) => {
							const picked = isPicked(field, choice.value);
							return (
								<button
									aria-pressed={picked}
									className={cn(
										"flex min-h-11 w-full items-center gap-3 rounded-2xl bg-background px-4 py-2.5 text-left text-sm outline-none transition focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.99]",
										picked && "ring-2 ring-foreground",
									)}
									key={choice.value}
									onClick={() => pick(field, choice.value)}
									type="button"
								>
									<span className="min-w-0 flex-1 break-words">
										<span className="block font-medium">{choice.label}</span>
										{"description" in choice && choice.description && (
											<span className="block text-muted-foreground text-xs">
												{choice.description}
											</span>
										)}
									</span>
									<Check
										className={cn("size-4 shrink-0", !picked && "opacity-0")}
									/>
								</button>
							);
						})}
						{choices.length === 0 &&
							textField(field, t({ message: "Your answer" }))}
						{other && textField(other, t({ message: "Another answer" }))}
					</fieldset>
				);
			})}
			<div className="flex justify-end gap-2">
				<Button
					className="h-11 rounded-full px-5"
					disabled={sending}
					onClick={() => void onRespond({ type: "decline" })}
					type="button"
					variant="ghost"
				>
					<Trans>Skip</Trans>
				</Button>
				<Button
					className="h-11 rounded-full px-5 transition active:scale-[0.98]"
					disabled={sending || blocked}
					type="submit"
				>
					<Trans>Send answer</Trans>
				</Button>
			</div>
		</form>
	);
}
