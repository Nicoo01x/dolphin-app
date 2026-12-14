export interface McpAuthServer {
	name: string;
	target: string;
}

// `<name>: <target> - <mark> <status>`. The name ends at the first ": " and
// the status at the last " - <mark> ", so names may hold colons and spaces.
const LINE = /^(.+?): (.+) - (\S) (.+)$/;

/** The servers that `claude mcp list` reports as needing authentication. */
export function parseMcpAuthList(output: string): McpAuthServer[] {
	const servers: McpAuthServer[] = [];
	const seen = new Set<string>();
	for (const raw of output.split(/\r?\n/)) {
		const match = LINE.exec(raw.trim());
		if (!match) continue;
		const [, name, target, mark, status] = match;
		if (!name || !target || mark !== "!" || !/needs auth/i.test(status ?? ""))
			continue;
		if (seen.has(name)) continue;
		seen.add(name);
		servers.push({ name, target: target.replace(/ \((HTTP|SSE)\)$/i, "") });
	}
	return servers;
}
