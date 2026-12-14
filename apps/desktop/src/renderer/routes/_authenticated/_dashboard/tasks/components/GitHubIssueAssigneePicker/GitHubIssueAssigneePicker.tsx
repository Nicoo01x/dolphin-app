import { Button } from "@dolphin/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
} from "@dolphin/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@dolphin/ui/popover";
import { cn } from "@dolphin/ui/utils";
import { Trans, useLingui } from "@lingui/react/macro";
import { useQuery } from "@tanstack/react-query";
import { type SyntheticEvent, useMemo, useState } from "react";
import {
	HiCheck,
	HiOutlineUserMinus,
	HiOutlineUserPlus,
} from "react-icons/hi2";
import { getHostServiceClientByUrl } from "renderer/lib/host-service-client";
import { useSetGitHubIssueAssignees } from "../../hooks/useSetGitHubIssueAssignees";
import { toggleAssignee } from "../../utils/githubIssueAssignees";
import { GitHubAuthorAvatar } from "../GitHubAuthorAvatar";

const MAX_STACKED_AVATARS = 3;

interface GitHubIssueAssigneePickerProps {
	hostUrl: string;
	projectId: string;
	issueNumber: number;
	assignees: string[];
	/** Show the logins next to the avatars, for roomy layouts. */
	showLogins?: boolean;
	className?: string;
}

function stopRowEvent(event: SyntheticEvent) {
	event.stopPropagation();
}

export function GitHubIssueAssigneePicker({
	hostUrl,
	projectId,
	issueNumber,
	assignees,
	showLogins = false,
	className,
}: GitHubIssueAssigneePickerProps) {
	const { t } = useLingui();
	const [open, setOpen] = useState(false);
	const setAssignees = useSetGitHubIssueAssignees({
		hostUrl,
		projectId,
		issueNumber,
	});

	const assignable = useQuery({
		queryKey: ["github", "assignableUsers", hostUrl, projectId],
		queryFn: () =>
			getHostServiceClientByUrl(hostUrl).github.listAssignableUsers.query({
				projectId,
			}),
		enabled: open,
		staleTime: 60_000,
		gcTime: 10 * 60_000,
	});

	const options = useMemo(() => {
		const assigned = new Set(assignees.map((login) => login.toLowerCase()));
		const others = (assignable.data ?? [])
			.map((user) => user.login)
			.filter((login) => !assigned.has(login.toLowerCase()));
		return [...assignees, ...others];
	}, [assignable.data, assignees]);

	const isAssigned = (login: string) =>
		assignees.some(
			(existing) => existing.toLowerCase() === login.toLowerCase(),
		);

	const triggerLabel =
		assignees.length === 0
			? t({ message: `Assign issue #${issueNumber}` })
			: t({
					message: `Assignees of issue #${issueNumber}: ${assignees.join(", ")}`,
				});
	const stacked = assignees.slice(0, MAX_STACKED_AVATARS);
	const overflow = assignees.length - stacked.length;

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				{assignees.length === 0 ? (
					<Button
						variant="ghost"
						size={showLogins ? "xs" : "icon-xs"}
						aria-label={triggerLabel}
						title={t({ message: "Assign" })}
						onClick={stopRowEvent}
						className={cn(
							"shrink-0 text-muted-foreground",
							!showLogins &&
								"opacity-60 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100",
							className,
						)}
					>
						<HiOutlineUserPlus className="size-3.5" />
						{showLogins && <Trans>Assign</Trans>}
					</Button>
				) : (
					<button
						type="button"
						aria-label={triggerLabel}
						title={assignees.join(", ")}
						onClick={stopRowEvent}
						className={cn(
							"flex h-7 shrink-0 items-center gap-1.5 rounded-md px-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring data-[state=open]:bg-accent",
							className,
						)}
					>
						<span className="flex items-center -space-x-1">
							{stacked.map((login) => (
								<GitHubAuthorAvatar
									key={login}
									login={login}
									className="ring-2 ring-background"
								/>
							))}
						</span>
						{overflow > 0 && <span className="tabular-nums">+{overflow}</span>}
						{showLogins && (
							<span className="max-w-60 truncate">{assignees.join(", ")}</span>
						)}
					</button>
				)}
			</PopoverTrigger>
			<PopoverContent
				align="end"
				className="w-64 p-0"
				onClick={stopRowEvent}
				onKeyDown={stopRowEvent}
			>
				<Command>
					<CommandInput placeholder={t({ message: "Assign to…" })} />
					<CommandList className="max-h-72">
						{assignable.isPending && assignees.length === 0 ? (
							<div className="px-3 py-6 text-center text-sm text-muted-foreground">
								<Trans>Loading people…</Trans>
							</div>
						) : (
							<CommandEmpty>
								<Trans>No people found.</Trans>
							</CommandEmpty>
						)}
						{assignees.length > 0 && (
							<>
								<CommandGroup>
									<CommandItem
										value="__unassign__"
										onSelect={() => {
											setOpen(false);
											setAssignees.mutate([]);
										}}
										className="gap-2"
									>
										<HiOutlineUserMinus className="size-4 text-muted-foreground" />
										<span className="flex-1 text-sm">
											<Trans>Unassign</Trans>
										</span>
									</CommandItem>
								</CommandGroup>
								<CommandSeparator />
							</>
						)}
						<CommandGroup>
							{options.map((login) => {
								const checked = isAssigned(login);
								return (
									<CommandItem
										key={login}
										value={login}
										aria-checked={checked}
										onSelect={() =>
											setAssignees.mutate(toggleAssignee(assignees, login))
										}
										className="gap-2"
									>
										<GitHubAuthorAvatar login={login} className="size-5" />
										<span className="flex-1 truncate text-sm">{login}</span>
										<HiCheck
											aria-hidden
											className={cn("size-3.5", !checked && "invisible")}
										/>
									</CommandItem>
								);
							})}
						</CommandGroup>
						{assignable.error instanceof Error && (
							<div className="border-t px-3 py-2 text-xs text-destructive select-text">
								{assignable.error.message}
							</div>
						)}
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
}
