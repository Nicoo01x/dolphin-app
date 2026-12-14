import { describe, expect, test } from "bun:test";
import {
	DEFAULT_STATUSES,
	startedStatusProgress,
} from "./seed-default-statuses";

describe("DEFAULT_STATUSES", () => {
	test("is the Dolphin board, in order", () => {
		expect(DEFAULT_STATUSES.map(({ name, type }) => [name, type])).toEqual([
			["Ideas", "backlog"],
			["Para hacer", "unstarted"],
			["Haciendo", "started"],
			["Para revisar", "started"],
			["Hecho", "completed"],
			["Cancelada", "canceled"],
		]);
	});
});

describe("startedStatusProgress", () => {
	test("matches Linear's fill for one, two and three started states", () => {
		expect(startedStatusProgress(1)).toEqual([50]);
		expect(startedStatusProgress(2)).toEqual([50, 75]);
		expect(startedStatusProgress(3)).toEqual([25, 50, 75]);
	});

	test("spaces more states evenly below full", () => {
		expect(startedStatusProgress(4)).toEqual([20, 40, 60, 80]);
	});
});
