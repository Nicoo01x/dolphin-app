import { describe, expect, test } from "bun:test";
import { buildStartHookEnv } from "./buildStartHookEnv";

const hostEnv = {
	HOME: "/home/ubuntu",
	PATH: "/usr/bin",
	NODE_EXTRA_CA_CERTS: "/etc/ssl/firewall.pem",
	PORT: "4879",
	NODE_ENV: "production",
	AUTH_TOKEN: "secret",
	HOST_SERVICE_SECRET: "secret",
	HOST_DB_PATH: "/var/lib/dolphin/host.db",
	ORGANIZATION_ID: "org-1",
	DOLPHIN_API_URL: "https://api.example.com",
	DOLPHIN_RUN_DIR: "/run/dolphin",
	DOLPHIN_HOST_RUN_MODE: "sandbox",
	DOLPHIN_SANDBOX_AGENT_PROMPT: "fix the avatar",
	DOLPHIN_SANDBOX_WORKSPACE_ID: "ws-1",
	DOLPHIN_SANDBOX_ORGANIZATION_ID: "org-1",
	DOLPHIN_SANDBOX_CREATOR_USER_ID: "user-1",
};

describe("buildStartHookEnv", () => {
	test("drops host-service runtime keys", () => {
		const env = buildStartHookEnv(hostEnv, {});
		for (const key of [
			"PORT",
			"NODE_ENV",
			"AUTH_TOKEN",
			"HOST_SERVICE_SECRET",
			"HOST_DB_PATH",
			"ORGANIZATION_ID",
			"DOLPHIN_API_URL",
			"DOLPHIN_RUN_DIR",
			"DOLPHIN_HOST_RUN_MODE",
			"DOLPHIN_SANDBOX_AGENT_PROMPT",
		]) {
			expect(env[key]).toBeUndefined();
		}
	});

	test("keeps the shell env, the sandbox identity and the firewall CA", () => {
		const env = buildStartHookEnv(hostEnv, {});
		expect(env.HOME).toBe("/home/ubuntu");
		expect(env.PATH).toBe("/usr/bin");
		expect(env.NODE_EXTRA_CA_CERTS).toBe("/etc/ssl/firewall.pem");
		expect(env.DOLPHIN_SANDBOX_WORKSPACE_ID).toBe("ws-1");
		expect(env.DOLPHIN_SANDBOX_ORGANIZATION_ID).toBe("org-1");
		expect(env.DOLPHIN_SANDBOX_CREATOR_USER_ID).toBe("user-1");
		expect(env.IS_SANDBOX).toBe("1");
	});

	test("omits the creator when the workspace has none", () => {
		const { DOLPHIN_SANDBOX_CREATOR_USER_ID: _, ...automationEnv } = hostEnv;
		const env = buildStartHookEnv(automationEnv, {});
		expect("DOLPHIN_SANDBOX_CREATOR_USER_ID" in env).toBe(false);
	});

	test("adds the managed env on top", () => {
		const env = buildStartHookEnv(hostEnv, { NEON_PROJECT_ID: "neon-1" });
		expect(env.NEON_PROJECT_ID).toBe("neon-1");
	});
});
