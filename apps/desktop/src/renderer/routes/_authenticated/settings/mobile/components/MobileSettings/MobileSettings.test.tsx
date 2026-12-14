import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const { MobileSettings } = await import("./MobileSettings");
const { Route } = await import("../../page");
const MobilePage = Route.options.component as ComponentType;

test("marks mobile as beta and coming in a future version", () => {
	const html = renderToStaticMarkup(<MobileSettings />);
	expect(html).toContain("Beta");
	expect(html).toContain("coming in a future version");
	expect(html).not.toContain('id="mobile-remote-access"');
});

test("the route renders the mobile settings", () => {
	expect(renderToStaticMarkup(<MobilePage />)).toContain("Beta");
});
