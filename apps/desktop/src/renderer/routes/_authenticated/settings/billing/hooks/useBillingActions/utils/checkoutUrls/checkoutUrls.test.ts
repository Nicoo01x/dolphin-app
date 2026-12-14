import { describe, expect, test } from "bun:test";
import { checkoutUrls } from "./checkoutUrls";

describe("checkoutUrls", () => {
	test("tells the web pages which desktop, org and plan to return to", () => {
		expect(
			checkoutUrls({
				webUrl: "https://app.odolphin.tech",
				protocol: "dolphin",
				organizationId: "org-1",
				planId: "team_monthly",
			}),
		).toEqual({
			successUrl:
				"https://app.odolphin.tech/settings/billing?success=true&desktop_protocol=dolphin&desktop_organization=org-1&desktop_plan=team_monthly",
			cancelUrl:
				"https://app.odolphin.tech/settings/billing?canceled=true&desktop_protocol=dolphin",
		});
	});
});
