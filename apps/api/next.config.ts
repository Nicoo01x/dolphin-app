import { join } from "node:path";
import { withSentryConfig } from "@sentry/nextjs";
import { config as dotenvConfig } from "dotenv";
import type { NextConfig } from "next";
import { withWorkflow } from "workflow/next";

if (process.env.NODE_ENV !== "production") {
	dotenvConfig({
		path: join(process.cwd(), "../../.env"),
		override: true,
		quiet: true,
	});
}

const config: NextConfig = {
	// Self-hosted builds ship .next/standalone instead of the whole repo.
	...(process.env.NEXT_STANDALONE === "1" && {
		output: "standalone",
		outputFileTracingRoot: join(process.cwd(), "../.."),
	}),
	reactCompiler: true,
	typescript: { ignoreBuildErrors: true },
	// Compiles @lingui/core/macro, reached through @dolphin/shared, at build
	// time. Version must stay in lockstep with @lingui/core.
	experimental: {
		swcPlugins: [["@lingui/swc-plugin", {}]],
	},
};

export default withSentryConfig(withWorkflow(config), {
	org: "Nicoo01x",
	project: "api",
	silent: !process.env.CI,
	authToken: process.env.SENTRY_AUTH_TOKEN,
	widenClientFileUpload: true,
	tunnelRoute: "/monitoring",
	disableLogger: true,
	automaticVercelMonitors: true,
});
