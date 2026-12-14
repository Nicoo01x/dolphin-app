import { oauthProviderOpenIdConfigMetadata } from "@better-auth/oauth-provider";
import { auth } from "@dolphin/auth/server";

export const GET = oauthProviderOpenIdConfigMetadata(auth);
