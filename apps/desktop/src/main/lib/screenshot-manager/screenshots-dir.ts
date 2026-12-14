import { join } from "node:path";

const DIR_NAME = "Dolphin Screenshots";

export function resolveScreenshotsDir(picturesDir: string): string {
	return join(picturesDir, DIR_NAME);
}
