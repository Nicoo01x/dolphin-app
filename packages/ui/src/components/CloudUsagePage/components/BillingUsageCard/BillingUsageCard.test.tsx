import { describe, expect, it } from "bun:test";
import { i18n, initI18n } from "@dolphin/i18n";
import { I18nProvider } from "@lingui/react";
import { renderToStaticMarkup } from "react-dom/server";
import { overviewArgs } from "../../fixtures";
import { BillingUsageCard } from "./BillingUsageCard";

initI18n("en");

describe("BillingUsageCard", () => {
	it("shows the usage figures without the usage pages: no link, the same card", () => {
		const { period } = overviewArgs("northwind");
		const html = renderToStaticMarkup(
			<I18nProvider i18n={i18n}>
				<BillingUsageCard period={period} ratePerGbHour={0.06} link={false} />
			</I18nProvider>,
		);
		expect(html).toContain("used");
		expect(html).toContain("Included with");
		expect(html.match(/Cloud usage/g)).toHaveLength(1);
	});
});
