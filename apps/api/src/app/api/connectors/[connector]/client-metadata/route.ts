import { getConnector } from "@dolphin/shared/connectors";
import { CANONICAL_URLS } from "@dolphin/shared/constants";
import { clientMetadataUrl, redirectUriFor } from "@dolphin/trpc/connectors";

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ connector: string }> },
) {
	const { connector: slug } = await params;
	if (!getConnector(slug)) {
		return Response.json({ error: "Unknown connector" }, { status: 404 });
	}

	return Response.json(
		{
			client_id: clientMetadataUrl(slug),
			client_name: "Dolphin",
			client_uri: CANONICAL_URLS.MARKETING,
			redirect_uris: [redirectUriFor(slug)],
			grant_types: ["authorization_code", "refresh_token"],
			response_types: ["code"],
			token_endpoint_auth_method: "none",
			application_type: "web",
		},
		{
			headers: {
				"cache-control": "public, max-age=3600",
				"content-type": "application/json",
			},
		},
	);
}
