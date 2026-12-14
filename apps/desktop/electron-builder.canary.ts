/**
 * Electron Builder Configuration - Canary Build
 *
 * Extends the base config with canary-specific overrides for internal testing.
 * Can be installed side-by-side with the stable release.
 *
 * @see https://www.electron.build/configuration/configuration
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Configuration } from "electron-builder";
import baseConfig, {
	displayName as baseDisplayName,
	toInstallerFileName,
} from "./electron-builder";
import pkg from "./package.json";
import { localizeMacDisplayName } from "./scripts/localize-display-name";
import { normalizeLinuxFileModes } from "./scripts/normalize-linux-file-modes";

const productName = `${pkg.productName} Canary`;
const displayName = `${baseDisplayName} Canary`;
const canaryMacIconPath = join(pkg.resources, "build/icons/icon-canary.icns");
const canaryLinuxIconPath = join(pkg.resources, "build/icons/icon-canary.png");
const canaryWinIconPath = join(pkg.resources, "build/icons/icon-canary.ico");

const config: Configuration = {
	...baseConfig,
	appId: "io.github.nicoo01x.dolphin.canary",
	productName,
	afterPack: async (context) => {
		await localizeMacDisplayName(displayName, productName)(context);
		await normalizeLinuxFileModes(context);
	},

	publish: {
		provider: "github",
		owner: "Nicoo01x",
		repo: "dolphin-app",
		releaseType: "prerelease",
	},

	dmg: {
		...baseConfig.dmg,
		title: displayName,
		artifactName: `${toInstallerFileName(displayName)}-\${version}-\${arch}.\${ext}`,
	},

	mac: {
		...baseConfig.mac,
		...(existsSync(canaryMacIconPath) ? { icon: canaryMacIconPath } : {}),
		artifactName: `Dolphin-Canary-\${version}-\${arch}.\${ext}`,
		extendInfo: {
			...baseConfig.mac?.extendInfo,
			CFBundleName: productName,
			CFBundleExecutable: productName,
			CFBundleDisplayName: productName,
		},
	},

	deb: {
		...baseConfig.deb,
		packageName: "dolphin-canary",
		artifactName: `dolphin-canary_\${version}_\${arch}.\${ext}`,
	},

	rpm: {
		artifactName: `dolphin-canary-\${version}.\${arch}.\${ext}`,
	},

	appImage: {
		artifactName: `dolphin-canary-\${version}-\${arch}.\${ext}`,
	},

	nsis: {
		...baseConfig.nsis,
		artifactName: `Dolphin-Canary-\${version}-\${arch}.\${ext}`,
	},

	linux: {
		...baseConfig.linux,
		...(existsSync(canaryLinuxIconPath) ? { icon: canaryLinuxIconPath } : {}),
		synopsis: `${pkg.description} (Canary)`,
		desktop: {
			...baseConfig.linux?.desktop,
			entry: { ...baseConfig.linux?.desktop?.entry, Name: displayName },
		},
		artifactName: `dolphin-canary-\${version}-\${arch}.\${ext}`,
	},

	win: {
		...baseConfig.win,
		...(existsSync(canaryWinIconPath) ? { icon: canaryWinIconPath } : {}),
		artifactName: `Dolphin-Canary-\${version}-\${arch}.\${ext}`,
	},
};

export default config;
