import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { ReactNode } from "react";
import type { MenuParts } from "renderer/lib/menuParts";
import { WorkspaceSnoozeMenu } from "./WorkspaceSnoozeMenu";

afterEach(cleanup);

const Box = ({ children }: { children?: ReactNode }) => <div>{children}</div>;
const parts = {
	Item: ({
		children,
		onSelect,
	}: {
		children?: ReactNode;
		onSelect?: () => void;
	}) => (
		<button type="button" onClick={onSelect}>
			{children}
		</button>
	),
	Separator: () => <hr />,
	Sub: Box,
	SubTrigger: Box,
	SubContent: Box,
	Shortcut: Box,
	iconClassName: "",
} as unknown as MenuParts;

function open(isSnoozed: boolean) {
	const calls: string[] = [];
	const { container } = render(
		<WorkspaceSnoozeMenu
			parts={parts}
			isSnoozed={isSnoozed}
			onSnooze={(until) => calls.push(until === null ? "open-ended" : "timed")}
			onWake={() => calls.push("wake")}
		/>,
	);
	return { calls, items: [...container.querySelectorAll("button")] };
}

test("a snoozed workspace can wake up or change its time without waking", () => {
	const { calls, items } = open(true);
	for (const item of items) fireEvent.click(item);
	expect(calls[0]).toBe("wake");
	expect(calls.at(-1)).toBe("open-ended");
	expect(calls.filter((call) => call === "wake")).toHaveLength(1);
	expect(calls).toContain("timed");
});

test("a workspace that is not snoozed has nothing to wake", () => {
	const { calls, items } = open(false);
	for (const item of items) fireEvent.click(item);
	expect(calls).not.toContain("wake");
});
