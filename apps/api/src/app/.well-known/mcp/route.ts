import { COMPANY } from "@dolphin/shared/constants";
import { getRequestOrigin } from "@/lib/oauth-metadata";

export function GET(request: Request): Response {
	const origin = getRequestOrigin(request);

	return Response.json(
		{
			servers: [
				{
					name: "dolphin",
					description:
						"Dolphin MCP server — orchestrate parallel coding agents, workspaces, automations, and tasks.",
					url: `${origin}/mcp`,
					transport: "streamable-http",
					serverCard: `${origin}/.well-known/mcp/server-card.json`,
					authentication: {
						type: "oauth2",
						resourceMetadataUrl: `${origin}/.well-known/oauth-protected-resource`,
					},
					documentation: COMPANY.GITHUB_URL,
				},
				{
					name: "dolphin-docs",
					description:
						"Dolphin documentation over MCP — search and read docs pages.",
					url: COMPANY.GITHUB_URL,
					transport: "streamable-http",
					authentication: { type: "none" },
				},
			],
		},
		{
			headers: {
				"Access-Control-Allow-Origin": "*",
				"Cache-Control": "public, max-age=3600, s-maxage=3600",
			},
		},
	);
}
