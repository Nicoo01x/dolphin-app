import { expect, test } from "bun:test";
import {
	formatReport,
	type SourceText,
	scanAnimationCost,
} from "./animation-guard";

const REPO_ROOT = Bun.fileURLToPath(
	new URL("../../../../../../", import.meta.url),
);
const GUARDED_DIRS = [
	"apps/desktop/src/renderer",
	"packages/ui/src",
	"packages/panes/src",
	"packages/chat-ui/src",
	"apps/web/src",
];
const GUARD_DIR = "apps/desktop/src/renderer/lib/animation-guard/";
// Windows runs out of file handles when every file opens at once.
const READERS = 64;

function scan(pattern: string): string[] {
	return [...new Bun.Glob(pattern).scanSync({ cwd: REPO_ROOT })]
		.map((path) => path.replaceAll("\\", "/"))
		.filter(
			(path) => !path.includes("node_modules/") && !path.startsWith(GUARD_DIR),
		);
}

async function read(paths: string[]): Promise<SourceText[]> {
	const files: SourceText[] = new Array(paths.length);
	let next = 0;
	const reader = async () => {
		while (next < paths.length) {
			const index = next++;
			const path = paths[index] as string;
			files[index] = {
				path,
				text: await Bun.file(`${REPO_ROOT}${path}`).text(),
			};
		}
	};
	await Promise.all(Array.from({ length: READERS }, reader));
	return files;
}

const isShipped = (path: string) => !/\.(test|spec|stories)\.tsx?$/.test(path);
const isGuarded = (path: string) =>
	GUARDED_DIRS.some((dir) => path.startsWith(`${dir}/`));

test("animations in the renderer and shared UI stay cheap", async () => {
	const context = await read([
		...scan("{apps,packages}/*/src/**/*.{ts,tsx,css}"),
		...scan("{apps,packages}/*/package.json"),
	]);
	const targets = context.filter(
		(file) => isGuarded(file.path) && isShipped(file.path),
	);
	const report = formatReport(scanAnimationCost(targets, context));
	if (report) console.error(report);
	expect(report).toBe("");
});
