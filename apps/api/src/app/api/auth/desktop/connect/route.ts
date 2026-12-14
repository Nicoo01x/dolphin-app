import { auth } from "@dolphin/auth/server";
import { env } from "@/env";
import { desktopConnect } from "./desktopConnect";

export function GET(request: Request) {
	return desktopConnect(request, {
		webUrl: env.NEXT_PUBLIC_WEB_URL,
		signInSocial: (input) => auth.api.signInSocial(input),
	});
}
