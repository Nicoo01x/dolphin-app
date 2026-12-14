import { describe, expect, it } from "bun:test";
import {
	pullRequestRefFromBareUrl,
	pullRequestRefFromUrl,
} from "./pullRequestRef";

const REF = { repoFullName: "Nicoo01x/dolphin-app", number: 8412 };

describe("pullRequestRefFromUrl", () => {
	it("reads the same pull request with or without www", () => {
		expect(
			pullRequestRefFromUrl(
				"https://www.github.com/Nicoo01x/dolphin-app/pull/8412",
			),
		).toEqual(REF);
		expect(
			pullRequestRefFromBareUrl(
				"https://www.github.com/Nicoo01x/dolphin-app/pull/8412",
			),
		).toEqual(REF);
		expect(
			pullRequestRefFromUrl(
				"https://github.com.evil.io/Nicoo01x/dolphin-app/pull/1",
			),
		).toBeNull();
	});
});
