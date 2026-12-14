import { CLIError } from "@dolphin/cli-framework";
import { readPublicEnv } from "@dolphin/shared/public-env";

/** The id given, else the cloud workspace this runs in. */
export function cloudWorkspaceId(id: string | null | undefined): string {
	const resolved = id ?? readPublicEnv("SANDBOX_WORKSPACE_ID");
	if (!resolved) {
		throw new CLIError(
			"No cloud workspace",
			"Pass an id, or run this inside a cloud workspace",
		);
	}
	return resolved;
}
