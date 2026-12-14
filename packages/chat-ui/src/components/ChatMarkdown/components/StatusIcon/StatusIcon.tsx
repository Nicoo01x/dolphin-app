import { cn } from "@dolphin/ui/utils";
import {
	Circle,
	CircleCheck,
	CircleDashed,
	CircleDot,
	CirclePause,
	CircleX,
	Clock,
	type LucideIcon,
	TriangleAlert,
} from "lucide-react";

export type StatusIconKind =
	| "done"
	| "failed"
	| "warning"
	| "progress"
	| "ok"
	| "blocked"
	| "pending"
	| "paused"
	| "waiting";

const ICONS: Record<StatusIconKind, { icon: LucideIcon; className: string }> = {
	done: { icon: CircleCheck, className: "text-success" },
	failed: { icon: CircleX, className: "text-destructive" },
	warning: { icon: TriangleAlert, className: "text-warning" },
	progress: { icon: CircleDashed, className: "text-warning" },
	ok: { icon: CircleDot, className: "text-success" },
	blocked: { icon: CircleDot, className: "text-destructive" },
	pending: { icon: Circle, className: "text-muted-foreground" },
	paused: { icon: CirclePause, className: "text-link" },
	waiting: { icon: Clock, className: "text-muted-foreground" },
};

export function StatusIcon({ kind }: { kind: StatusIconKind }) {
	const { icon: Icon, className } = ICONS[kind];
	return (
		<Icon
			aria-hidden="true"
			className={cn(
				"inline-block size-[1.1em] shrink-0 -translate-y-px align-middle",
				className,
			)}
			data-status-icon={kind}
			strokeWidth={2.25}
		/>
	);
}
