import { createCommand } from "@dolphin/cli-framework";
import type { ApiClient } from "./api-client";
import type { DolphinConfig } from "./config";
import type { AuthSource } from "./resolve-auth";

export interface CliContext {
	api: ApiClient;
	config: DolphinConfig;
	bearer: string;
	authSource: AuthSource;
}

export const command = createCommand<CliContext>();
