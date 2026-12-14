import { Button } from "@dolphin/ui/button";
import { Spinner } from "@dolphin/ui/spinner";
import { Trans } from "@lingui/react/macro";
import { CircleCheck, PlugZap } from "lucide-react";

export type McpConnectState =
	| { kind: "idle" }
	| { kind: "unknown" }
	| { kind: "connecting" }
	| { kind: "connected" }
	| { kind: "failed"; message: string };

export function McpConnectRowView({
	label,
	state,
	onConnect,
	onCancel,
}: {
	label: string;
	state: McpConnectState;
	onConnect: () => void;
	onCancel: () => void;
}) {
	const connected = state.kind === "connected";
	return (
		<section
			aria-label={label}
			className="mt-1 mb-1.5 flex min-w-0 items-center gap-3 rounded-xl bg-muted/50 py-2 pr-2 pl-3"
		>
			<span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] text-foreground/70">
				{connected ? (
					<CircleCheck className="size-4 text-success" />
				) : (
					<PlugZap className="size-4" />
				)}
			</span>
			<div className="min-w-0 flex-1" aria-live="polite">
				<p className="truncate font-medium text-[13px] text-foreground">
					{connected ? (
						<Trans>{label} is connected</Trans>
					) : (
						<Trans>{label} needs to connect</Trans>
					)}
				</p>
				{state.kind === "connecting" ? (
					<p className="truncate text-[12px] text-muted-foreground">
						<Trans>Finish signing in in your browser</Trans>
					</p>
				) : state.kind === "failed" ? (
					<p
						className="select-text truncate text-[12px] text-destructive"
						role="alert"
						title={state.message}
					>
						{state.message}
					</p>
				) : state.kind === "unknown" ? (
					<p className="truncate text-[12px] text-muted-foreground">
						<Trans>Claude Code doesn't list it as waiting for a sign-in.</Trans>
					</p>
				) : null}
			</div>
			{state.kind === "connecting" ? (
				<div className="flex shrink-0 items-center gap-1">
					<Spinner className="size-3.5 text-muted-foreground" />
					<Button size="xs" variant="ghost" onClick={onCancel}>
						<Trans>Cancel</Trans>
					</Button>
				</div>
			) : connected ? null : (
				<Button
					size="xs"
					className="shrink-0"
					disabled={state.kind === "unknown"}
					onClick={onConnect}
				>
					{state.kind === "failed" ? (
						<Trans>Try again</Trans>
					) : (
						<Trans>Connect</Trans>
					)}
				</Button>
			)}
		</section>
	);
}
