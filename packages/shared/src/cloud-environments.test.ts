import { describe, expect, test } from "bun:test";
import { selectCloudEnvironment } from "./cloud-environments";

const withRepos = (id: string, name: string) => ({
	id,
	name,
	repositories: [{}],
});
const kian = withRepos(
	"11111111-1111-4111-8111-111111111111",
	"Kian's Dolphin",
);
const sara = withRepos("22222222-2222-4222-8222-222222222222", "Dolphin");
const empty = {
	id: "33333333-3333-4333-8333-333333333333",
	name: "Empty",
	repositories: [],
};

describe("selectCloudEnvironment", () => {
	test("finds an environment by id", () => {
		expect(selectCloudEnvironment([kian, sara], sara.id)).toBe(sara);
	});

	test("does not match a name", () => {
		expect(selectCloudEnvironment([kian, sara], "Dolphin")).toBeUndefined();
		expect(selectCloudEnvironment([kian, sara], "dolphin")).toBeUndefined();
	});

	test("nothing requested takes the only environment with repositories", () => {
		expect(selectCloudEnvironment([empty, kian], undefined)).toBe(kian);
	});

	test("nothing requested picks none among several", () => {
		expect(selectCloudEnvironment([kian, sara], undefined)).toBeUndefined();
	});
});
