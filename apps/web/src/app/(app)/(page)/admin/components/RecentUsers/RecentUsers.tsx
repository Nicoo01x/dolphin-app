import { formatRelativeTime } from "@dolphin/i18n/format";
import type { RouterOutputs } from "@dolphin/trpc";
import { Avatar } from "@dolphin/ui/atoms/Avatar";
import { Trans } from "@lingui/react/macro";

type RecentUser = RouterOutputs["admin"]["overview"]["recentUsers"][number];

export function RecentUsers({ users }: { users: RecentUser[] }) {
	return (
		<ul className="space-y-1 rounded-2xl bg-muted/40 p-2">
			{users.map((user) => (
				<li
					className="flex items-center gap-3 rounded-xl bg-background px-3 py-2"
					key={user.id}
				>
					<Avatar fullName={user.name} image={user.image} size="sm" />
					<div className="min-w-0 flex-1">
						<div className="truncate text-sm font-medium">{user.name}</div>
						<div className="truncate text-xs text-muted-foreground">
							{user.email ?? <Trans>Without an account</Trans>}
						</div>
					</div>
					<span className="shrink-0 text-xs text-muted-foreground">
						{formatRelativeTime(new Date(user.createdAt))}
					</span>
				</li>
			))}
		</ul>
	);
}
