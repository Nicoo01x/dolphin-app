import { Trans, useLingui } from "@lingui/react/macro";
import {
	GUEST_NAME_MAX_LENGTH,
	parseGuestName,
} from "@dolphin/shared/guest-name";
import { Avatar } from "@dolphin/ui/atoms/Avatar";
import { Button } from "@dolphin/ui/button";
import { Input } from "@dolphin/ui/input";
import { Spinner } from "@dolphin/ui/spinner";
import { type FormEvent, useId, useRef, useState } from "react";
import { LuCamera } from "react-icons/lu";
import { cropAvatarImage } from "renderer/lib/avatarImage";

export interface GuestProfile {
	name: string;
	photo: string | null;
}

interface GuestProfileStepProps {
	isSubmitting: boolean;
	submitError: string | null;
	onSubmit: (profile: GuestProfile) => void;
	onBack: () => void;
}

export function GuestProfileStep({
	isSubmitting,
	submitError,
	onSubmit,
	onBack,
}: GuestProfileStepProps) {
	const { t } = useLingui();
	const nameId = useId();
	const errorId = useId();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [name, setName] = useState("");
	const [photo, setPhoto] = useState<string | null>(null);
	const [nameError, setNameError] = useState<string | null>(null);
	const [photoError, setPhotoError] = useState<string | null>(null);

	const handleFile = async (file: File | undefined) => {
		if (!file) return;
		setPhotoError(null);
		try {
			setPhoto(await cropAvatarImage(file));
		} catch {
			setPhotoError(t({ message: "That image couldn't be read. Try another." }));
		}
	};

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		const result = parseGuestName(name);
		if (!result.ok) {
			setNameError(
				result.reason === "empty"
					? t({ message: "Enter your name to continue." })
					: t({
							message: `Keep it to ${GUEST_NAME_MAX_LENGTH} characters or fewer.`,
						}),
			);
			return;
		}
		setNameError(null);
		onSubmit({ name: result.name, photo });
	};

	const error = nameError ?? photoError ?? submitError;
	const parsedName = parseGuestName(name);
	const avatarSeed = parsedName.ok ? parsedName.name : "";

	return (
		<form
			onSubmit={handleSubmit}
			noValidate
			className="flex w-full animate-in flex-col items-center fade-in slide-in-from-bottom-1 duration-300"
		>
			<button
				type="button"
				onClick={() => fileInputRef.current?.click()}
				disabled={isSubmitting}
				className="group relative rounded-full transition-transform duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.96] disabled:pointer-events-none"
				aria-label={
					photo
						? t({ message: "Change photo" })
						: t({ message: "Upload a photo" })
				}
			>
				<Avatar
					className="size-20"
					fullName={avatarSeed}
					image={photo}
				/>
				<span className="absolute right-0 bottom-0 flex size-7 items-center justify-center rounded-full bg-foreground text-background ring-2 ring-background transition-transform duration-150 ease-out group-hover:scale-110">
					<LuCamera className="size-3.5" aria-hidden="true" />
				</span>
			</button>
			<input
				ref={fileInputRef}
				type="file"
				accept="image/png,image/jpeg,image/webp"
				className="hidden"
				tabIndex={-1}
				onChange={(event) => {
					void handleFile(event.target.files?.[0]);
					event.target.value = "";
				}}
			/>
			<div className="mt-2 h-5">
				{photo ? (
					<button
						type="button"
						onClick={() => setPhoto(null)}
						disabled={isSubmitting}
						className="text-xs text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline"
					>
						<Trans>Use generated avatar</Trans>
					</button>
				) : (
					<span className="text-xs text-muted-foreground">
						<Trans>Photo optional</Trans>
					</span>
				)}
			</div>

			<label
				htmlFor={nameId}
				className="mt-5 self-start text-sm font-medium text-foreground"
			>
				<Trans>What's your name?</Trans>
			</label>
			<Input
				id={nameId}
				value={name}
				onChange={(event) => {
					setName(event.target.value);
					if (nameError) setNameError(null);
				}}
				placeholder={t({ message: "Your name" })}
				autoFocus
				autoComplete="name"
				maxLength={GUEST_NAME_MAX_LENGTH * 2}
				disabled={isSubmitting}
				aria-invalid={nameError ? true : undefined}
				aria-describedby={error ? errorId : undefined}
				className="mt-2"
			/>
			<p
				id={errorId}
				role={error ? "alert" : undefined}
				className="mt-2 min-h-4 self-start text-xs text-destructive"
			>
				{error}
			</p>

			<div className="mt-3 flex w-full flex-col gap-2">
				<Button type="submit" className="w-full" disabled={isSubmitting}>
					{isSubmitting ? <Spinner className="size-4" /> : null}
					<Trans>Continue</Trans>
				</Button>
				<Button
					type="button"
					variant="ghost"
					className="w-full text-muted-foreground"
					onClick={onBack}
					disabled={isSubmitting}
				>
					<Trans>Back</Trans>
				</Button>
			</div>
			<p className="mt-4 text-balance text-center text-xs text-muted-foreground">
				<Trans>Your profile stays on this device until you sign in.</Trans>
			</p>
		</form>
	);
}
