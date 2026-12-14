import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { withStatusIcons } from "./withStatusIcons";

function render(children: Parameters<typeof withStatusIcons>[0]): string {
	return renderToStaticMarkup(<p>{withStatusIcons(children)}</p>);
}

describe("withStatusIcons", () => {
	test("replaces status emoji with icons and keeps the text", () => {
		const html = render("✅ Hecha, 🟡 PR abierto ⚪ Sin empezar ⏸️ wip");
		expect(html).toContain('data-status-icon="done"');
		expect(html).toContain('data-status-icon="progress"');
		expect(html).toContain('data-status-icon="pending"');
		expect(html).toContain('data-status-icon="paused"');
		expect(html).toContain("Hecha,");
		expect(html).not.toMatch(/✅|🟡|⚪|⏸/u);
	});

	test("leaves text without status emoji alone", () => {
		expect(render("Sin emojis 🎉")).toBe("<p>Sin emojis 🎉</p>");
	});

	test("handles strings mixed with elements", () => {
		const html = render(["✅ ", <code key="c">x</code>, " ❌"]);
		expect(html).toContain('data-status-icon="done"');
		expect(html).toContain('data-status-icon="failed"');
		expect(html).toContain("<code>x</code>");
	});
});
