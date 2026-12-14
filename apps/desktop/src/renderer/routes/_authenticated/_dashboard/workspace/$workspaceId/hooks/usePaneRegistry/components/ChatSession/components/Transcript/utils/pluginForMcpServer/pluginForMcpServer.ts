const DOLPHIN_AGENT_HARNESS = "dolphinagent-acp";

/** dolphinagent names a server's tools with `-` as `_`, so `google-calendar` is `mcp__google_calendar__*`. */
export function pluginForMcpServer<T extends { name: string }>(
	plugins: readonly T[],
	server: string,
	harness: string | undefined,
): T | undefined {
	const exact = plugins.find((plugin) => plugin.name === server);
	if (exact || harness !== DOLPHIN_AGENT_HARNESS) return exact;
	return plugins.find((plugin) => plugin.name.replaceAll("-", "_") === server);
}
