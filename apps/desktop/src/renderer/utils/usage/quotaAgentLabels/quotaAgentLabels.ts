import type { UsageAccount } from "renderer/hooks/host-service/useHostUsageQuota";

export const QUOTA_AGENT_LABELS: Record<
	UsageAccount["agent"] | "dolphinagent",
	string
> = {
	claude: "Claude Code",
	codex: "Codex",
	grok: "Grok",
	agy: "Antigravity",
	opencode: "OpenCode",
	dolphinagent: "dolphinagent",
};
