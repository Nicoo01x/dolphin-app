import { Children, Fragment, type ReactNode } from "react";
import { StatusIcon, type StatusIconKind } from "../../components/StatusIcon";

const EMOJI_KINDS: ReadonlyArray<readonly [string, StatusIconKind]> = [
	["✅", "done"],
	["✔", "done"],
	["☑", "done"],
	["❌", "failed"],
	["✖", "failed"],
	["⛔", "failed"],
	["⚠", "warning"],
	["🟡", "progress"],
	["🟠", "progress"],
	["🚧", "progress"],
	["🔄", "progress"],
	["🟢", "ok"],
	["🔴", "blocked"],
	["⚪", "pending"],
	["⚫", "pending"],
	["⬜", "pending"],
	["⏸", "paused"],
	["⏳", "waiting"],
	["⌛", "waiting"],
];

const KIND_BY_EMOJI = new Map(EMOJI_KINDS);

const STATUS_EMOJI = new RegExp(
	`(${EMOJI_KINDS.map(([emoji]) => emoji).join("|")})\\uFE0F?`,
	"gu",
);

function splitText(text: string, keyPrefix: string): ReactNode {
	STATUS_EMOJI.lastIndex = 0;
	if (!STATUS_EMOJI.test(text)) return text;
	STATUS_EMOJI.lastIndex = 0;
	const parts: ReactNode[] = [];
	let last = 0;
	for (const match of text.matchAll(STATUS_EMOJI)) {
		const index = match.index ?? 0;
		if (index > last) parts.push(text.slice(last, index));
		const kind = KIND_BY_EMOJI.get(match[1] ?? "");
		if (kind) parts.push(<StatusIcon key={`${keyPrefix}:${index}`} kind={kind} />);
		last = index + match[0].length;
	}
	if (last < text.length) parts.push(text.slice(last));
	return parts;
}

/** Draws the status emoji an agent writes as the app's own icons. */
export function withStatusIcons(children: ReactNode): ReactNode {
	if (typeof children === "string") return splitText(children, "s");
	if (!Array.isArray(children)) return children;
	return Children.map(children, (child, index) =>
		typeof child === "string" ? (
			<Fragment key={`t:${index}`}>{splitText(child, `t${index}`)}</Fragment>
		) : (
			child
		),
	);
}
