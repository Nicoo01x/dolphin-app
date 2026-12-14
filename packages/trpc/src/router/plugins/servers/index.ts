import {
	type DolphinHostedPlugin,
	isDolphinHosted,
} from "@dolphin/shared/plugins";
import type { CallToolResult, Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ConnectionSecrets } from "../../../lib/connectors/upsert";
import { gmailServer } from "./gmail";
import { googleCalendarServer } from "./google-calendar";
import { slackServer } from "./slack";
import { ynabServer } from "./ynab";

export interface FirstPartyServer {
	getTools(): Tool[];
	callTool(
		name: string,
		args: Record<string, unknown>,
		credential: string,
	): Promise<CallToolResult>;
	credential(secrets: ConnectionSecrets): string;
}

export const FIRST_PARTY_SERVERS: Record<
	DolphinHostedPlugin,
	FirstPartyServer
> = {
	gmail: gmailServer,
	"google-calendar": googleCalendarServer,
	slack: slackServer,
	ynab: ynabServer,
};

export function firstPartyServer(name: string): FirstPartyServer | undefined {
	return isDolphinHosted(name)
		? FIRST_PARTY_SERVERS[name as DolphinHostedPlugin]
		: undefined;
}
