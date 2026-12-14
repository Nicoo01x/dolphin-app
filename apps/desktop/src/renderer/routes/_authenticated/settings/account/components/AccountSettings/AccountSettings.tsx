import { errorMessage } from "@dolphin/i18n/errors";
import { ACCOUNT_DELETION_GRACE_DAYS } from "@dolphin/shared/constants";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@dolphin/ui/alert-dialog";
import { Avatar } from "@dolphin/ui/atoms/Avatar";
import { Button } from "@dolphin/ui/button";
import { Input } from "@dolphin/ui/input";
import { toast } from "@dolphin/ui/sonner";
import { Trans, useLingui } from "@lingui/react/macro";
import { useEffect, useState } from "react";
import { useSignOut } from "renderer/hooks/useSignOut";
import { apiTrpcClient } from "renderer/lib/api-trpc-client";
import { authClient } from "renderer/lib/auth-client";
import { cropAvatarImage, saveAvatarImage } from "renderer/lib/avatarImage";
import { electronTrpc } from "renderer/lib/electron-trpc";
import { isGuestUser } from "renderer/lib/guestAccount";
import { HighlightText } from "renderer/routes/_authenticated/settings/components/HighlightText";
import { useSettingsSearchQuery } from "renderer/stores/settings-state";
import {
	isItemVisible,
	SETTING_ITEM_ID,
	type SettingItemId,
} from "../../../utils/settings-search";
import { LeaderboardSection } from "./components/LeaderboardSection";
import { ProfileSkeleton } from "./components/ProfileSkeleton";

interface AccountSettingsProps {
	visibleItems?: SettingItemId[] | null;
}

export function AccountSettings({ visibleItems }: AccountSettingsProps) {
	const { t } = useLingui();
	const showProfile = isItemVisible(
		SETTING_ITEM_ID.ACCOUNT_PROFILE,
		visibleItems,
	);
	const showSignOut = isItemVisible(
		SETTING_ITEM_ID.ACCOUNT_SIGNOUT,
		visibleItems,
	);
	const showDelete = isItemVisible(
		SETTING_ITEM_ID.ACCOUNT_DELETE,
		visibleItems,
	);
	const showLeaderboard = isItemVisible(
		SETTING_ITEM_ID.ACCOUNT_LEADERBOARD,
		visibleItems,
	);

	const {
		data: session,
		isPending,
		refetch: refetchSession,
	} = authClient.useSession();
	const user = session?.user;
	const isGuest = isGuestUser(user);

	const [nameValue, setNameValue] = useState("");
	const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

	const signOut = useSignOut();
	const [isDeleting, setIsDeleting] = useState(false);

	const selectImageMutation = electronTrpc.window.selectImageFile.useMutation();

	async function handleDeleteAccount() {
		setIsDeleting(true);
		try {
			await apiTrpcClient.user.deleteAccount.mutate();
			await signOut();
		} catch (error) {
			toast.error(
				errorMessage(
					error,
					t({
						message: "Failed to delete account",
					}),
				),
			);
		} finally {
			setIsDeleting(false);
		}
	}

	useEffect(() => {
		if (!user) return;
		setNameValue(user.name ?? "");
		setAvatarPreview(user.image ?? null);
	}, [user]);

	async function handleAvatarUpload() {
		if (!user) return;

		try {
			const result = await selectImageMutation.mutateAsync();
			if (result.canceled || !result.dataUrl) return;

			const picked = await (await fetch(result.dataUrl)).blob();
			const url = await saveAvatarImage(await cropAvatarImage(picked), {
				allowInline: isGuest,
			});

			setAvatarPreview(url);
			await refetchSession();
			toast.success(t({ message: "Avatar updated!" }));
		} catch {
			toast.error(
				t({
					message: "Failed to update avatar",
				}),
			);
		}
	}

	async function handleNameBlur() {
		if (!user || nameValue === user.name) return;

		if (!nameValue) {
			setNameValue(user.name ?? "");
			return;
		}

		try {
			await apiTrpcClient.user.updateProfile.mutate({ name: nameValue });
			await refetchSession();
			toast.success(t({ message: "Name updated!" }));
		} catch {
			toast.error(
				t({
					message: "Failed to update name",
				}),
			);
			setNameValue(user.name ?? "");
		}
	}

	return (
		<div className="p-6 max-w-4xl w-full">
			<div className="mb-8">
				<h2 className="text-xl font-semibold">
					<Trans>Account</Trans>
				</h2>
				<p className="text-sm text-muted-foreground mt-1">
					<Trans>Manage your account settings</Trans>
				</p>
			</div>

			<div className="space-y-3">
				{showProfile &&
					(isPending && !user ? (
						<ProfileSkeleton />
					) : user ? (
						<>
							<SettingRow
								label={t({
									message: "Avatar",
								})}
								hint={t({
									message: "Recommended size 256×256.",
								})}
							>
								<button
									type="button"
									onClick={handleAvatarUpload}
									disabled={selectImageMutation.isPending}
									className="rounded-full transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-100"
									aria-label={t({
										message: "Change avatar",
									})}
								>
									<Avatar
										size="xl"
										fullName={user.name}
										image={avatarPreview}
									/>
								</button>
							</SettingRow>

							<SettingRow label={t({ message: "Name" })}>
								<Input
									value={nameValue}
									onChange={(e) => setNameValue(e.target.value)}
									onBlur={handleNameBlur}
									placeholder={t({
										message: "Your name",
									})}
									className="w-80"
								/>
							</SettingRow>

							{!isGuest && (
								<SettingRow
									label={t({
										message: "Email",
									})}
								>
									<Input
										value={user.email}
										readOnly
										className="w-80 opacity-60"
									/>
								</SettingRow>
							)}
						</>
					) : (
						<p className="text-sm text-muted-foreground">
							<Trans>Unable to load user info</Trans>
						</p>
					))}

				{showSignOut && isGuest && (
					<div className={showProfile ? "pt-5" : undefined}>
						<SettingRow
							label={t({
								message: "Sign in to sync",
							})}
							hint={t({
								message:
									"You're using a guest profile that lives only on this device.",
							})}
						>
							<AlertDialog>
								<AlertDialogTrigger asChild>
									<Button variant="outline">
										<Trans>Sign in</Trans>
									</Button>
								</AlertDialogTrigger>
								<AlertDialogContent>
									<AlertDialogHeader>
										<AlertDialogTitle>
											<Trans>Leave this guest profile?</Trans>
										</AlertDialogTitle>
										<AlertDialogDescription>
											<Trans>
												Signing in starts from your account. You can't come back
												to this guest profile afterwards, and its workspaces stay
												with it.
											</Trans>
										</AlertDialogDescription>
									</AlertDialogHeader>
									<AlertDialogFooter>
										<AlertDialogCancel>
											<Trans>Stay as guest</Trans>
										</AlertDialogCancel>
										<AlertDialogAction onClick={() => void signOut()}>
											<Trans>Continue to sign in</Trans>
										</AlertDialogAction>
									</AlertDialogFooter>
								</AlertDialogContent>
							</AlertDialog>
						</SettingRow>
					</div>
				)}

				{showSignOut && !isGuest && (
					<div className={showProfile ? "pt-5" : undefined}>
						<SettingRow
							label={t({
								message: "Sign out of this device",
							})}
							hint={t({
								message:
									"You'll need to sign in again to use Dolphin on this device.",
							})}
						>
							<Button
								variant="outline"
								onClick={async () => {
									await signOut();
									toast.success(
										t({
											message: "Signed out",
										}),
									);
								}}
							>
								<Trans>Sign out</Trans>
							</Button>
						</SettingRow>
					</div>
				)}

				{showLeaderboard && (
					<div className="pt-5">
						<LeaderboardSection />
					</div>
				)}

				{showDelete && (
					<div className="pt-5">
						<SettingRow
							label={t({
								message: "Delete account",
							})}
						>
							<AlertDialog>
								<AlertDialogTrigger asChild>
									<Button variant="destructive" disabled={isDeleting}>
										{isDeleting ? (
											<Trans>Deleting…</Trans>
										) : (
											<Trans>Delete account</Trans>
										)}
									</Button>
								</AlertDialogTrigger>
								<AlertDialogContent>
									<AlertDialogHeader>
										<AlertDialogTitle>
											<Trans>Delete account?</Trans>
										</AlertDialogTitle>
										<AlertDialogDescription>
											<Trans>
												All of your data will be permanently deleted after{" "}
												{ACCOUNT_DELETION_GRACE_DAYS} days. Sign back in before
												then to restore your account.
											</Trans>
										</AlertDialogDescription>
									</AlertDialogHeader>
									<AlertDialogFooter>
										<AlertDialogCancel>
											<Trans>Cancel</Trans>
										</AlertDialogCancel>
										<AlertDialogAction
											variant="destructive"
											onClick={handleDeleteAccount}
										>
											<Trans>Delete account</Trans>
										</AlertDialogAction>
									</AlertDialogFooter>
								</AlertDialogContent>
							</AlertDialog>
						</SettingRow>
					</div>
				)}
			</div>
		</div>
	);
}

interface SettingRowProps {
	label: string;
	hint?: string;
	children: React.ReactNode;
}

function SettingRow({ label, hint, children }: SettingRowProps) {
	const searchQuery = useSettingsSearchQuery();

	return (
		<div className="flex items-center justify-between gap-8">
			<div className="flex-1 min-w-0">
				<div className="text-sm font-medium">
					<HighlightText text={label} query={searchQuery} />
				</div>
				{hint && (
					<div className="text-xs text-muted-foreground mt-0.5">
						<HighlightText text={hint} query={searchQuery} />
					</div>
				)}
			</div>
			<div className="flex-shrink-0">{children}</div>
		</div>
	);
}
