import { hostname } from "node:os";
import * as p from "@clack/prompts";
import { CLIError, string } from "@dolphin/cli-framework";
import { getHostId } from "@dolphin/shared/host-info";
import { command } from "../../lib/command";
import { env, isDesktopBundled } from "../../lib/env";
import { resolveAuth } from "../../lib/resolve-auth";
import { resolveOrganizationFromContext } from "../../lib/resolve-org";
import login from "../auth/login/command";
import start from "../start/command";
import { waitUntilOnline } from "./utils/waitUntilOnline";

const REMOTE_ACCESS_HINT =
	'In the Dolphin app, open Settings, Security and turn on "Allow remote access to this device via relay", then run `dolphin connect` again.';

const AUTH_OPTIONS = { useHostToken: false, allowSignedOut: true } as const;

/** Signing in, starting the host and checking the relay, so one command is enough to follow this machine from the web. */
export default command({
	sandbox: false,
	description: "Connect this computer so you can follow it from the web",
	skipMiddleware: true,
	options: {
		org: string().desc("Organization to register under (id, slug, or name)"),
	},
	run: async ({ options, signal }) => {
		let auth = await resolveAuth(undefined, AUTH_OPTIONS);
		if (auth.authSource === "signed_out") {
			await login.run({
				ctx: {} as never,
				args: {} as never,
				options: { organization: undefined, apiKey: undefined },
				signal,
			});
			auth = await resolveAuth(undefined, AUTH_OPTIONS);
			if (auth.authSource === "signed_out") {
				throw new CLIError("Not signed in", "Run `dolphin connect` again.");
			}
		}

		const organization = await resolveOrganizationFromContext(
			auth.api,
			auth.config.organizationId,
			options.org,
		);
		const hostId = getHostId();
		const isOnline = async () => {
			const hosts = await auth.api.host.list.query({
				organizationId: organization.id,
			});
			return hosts.some((host) => host.id === hostId && host.online);
		};

		if (!(await isOnline())) {
			// The app runs the host itself, so its CLI can only ask for the switch.
			if (isDesktopBundled()) {
				throw new CLIError(
					"Remote access is off on this computer",
					REMOTE_ACCESS_HINT,
				);
			}
			await start.run({
				ctx: auth,
				args: {} as never,
				options: {
					daemon: true,
					autoUpdate: undefined,
					port: undefined,
					org: organization.id,
				},
				signal,
			});
			if (!(await waitUntilOnline({ isOnline, signal }))) {
				throw new CLIError(
					"This computer is running Dolphin, but the web can't reach it yet",
					REMOTE_ACCESS_HINT,
				);
			}
		}

		const url = new URL("/computers", env.DOLPHIN_WEB_URL);
		url.searchParams.set("computer", hostId);
		p.log.success(
			`${hostname()} is connected. Follow it in ${organization.name} from ${url}`,
		);
		return {
			data: { hostId, organizationId: organization.id, url: url.toString() },
			message: "Connected",
		};
	},
});
