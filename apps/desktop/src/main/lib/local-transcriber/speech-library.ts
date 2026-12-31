import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const LIBRARIES: Record<string, { package: string; file: string }> = {
	"win32-x64": {
		package: "win32-x64-cpu-vulkan",
		file: "transcribe.dll",
	},
	"linux-x64": {
		package: "linux-x64-cpu-vulkan",
		file: "libtranscribe.so",
	},
	"linux-arm64": {
		package: "linux-arm64-cpu-vulkan",
		file: "libtranscribe.so",
	},
	"darwin-arm64": {
		package: "darwin-arm64-metal",
		file: "libtranscribe.dylib",
	},
	"darwin-x64": { package: "darwin-x64-cpu", file: "libtranscribe.dylib" },
};

/**
 * The speech engine built for this computer, or null when there is none. The
 * system loads it, and it cannot read inside the app's archive.
 */
export function findSpeechLibrary(
	appPath: string,
	host = `${process.platform}-${process.arch}`,
): string | null {
	const library = LIBRARIES[host];
	if (!library) return null;
	const name = `@transcribe-cpp/${library.package}`;
	const unpacked = appPath.replace(/app\.asar$/, "app.asar.unpacked");
	const packaged = join(unpacked, "node_modules", name, library.file);
	if (existsSync(packaged)) return packaged;
	try {
		// In development the package hangs from transcribe-cpp, not from the app.
		const fromApp = createRequire(join(appPath, "package.json"));
		const engine = createRequire(fromApp.resolve("transcribe-cpp"));
		const found = join(
			dirname(engine.resolve(`${name}/package.json`)),
			library.file,
		);
		return existsSync(found) ? found : null;
	} catch {
		return null;
	}
}
