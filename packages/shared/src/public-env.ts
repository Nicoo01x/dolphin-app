export const ENV_PREFIX = "DOLPHIN_";

/** What the platform sets in every box and terminal. */
export const IDENTITY_ENV_NAMES = [
	"TERMINAL_ID",
	"PANE_ID",
	"TAB_ID",
	"ORGANIZATION_ID",
	"WORKSPACE_ID",
	"WORKSPACE_NAME",
	"WORKSPACE_PATH",
	"ROOT_PATH",
	"SANDBOX_WORKSPACE_ID",
	"ENV",
	"HOST_AGENT_HOOK_URL",
	"HOME_DIR",
] as const;

/** Variables that terminals, agents and scripts may see. */
export const PUBLIC_ENV_NAMES = [
	...IDENTITY_ENV_NAMES,
	"API_KEY",
	"API_URL",
] as const;

export type PublicEnvName = (typeof PUBLIC_ENV_NAMES)[number];

/** The `DOLPHIN_` names a user value must not override. */
export const RESERVED_DOLPHIN_ENV_KEYS: readonly string[] =
	IDENTITY_ENV_NAMES.map((name) => `${ENV_PREFIX}${name}`);

type EnvSource = Record<string, string | undefined>;

/** The `DOLPHIN_` value when it is non-empty. */
export function readPublicEnv(
	name: PublicEnvName,
	env: EnvSource = process.env,
): string | undefined {
	return env[`${ENV_PREFIX}${name}`] || undefined;
}

export function publicEnvPair(
	name: PublicEnvName,
	value: string,
): Record<string, string> {
	return {
		[`${ENV_PREFIX}${name}`]: value,
	};
}
