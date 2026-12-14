export const env = {
	NODE_ENV: "development",
	NEXT_PUBLIC_API_URL: "https://api.dolphin.example",
	NEXT_PUBLIC_RELAY_URL: "https://relay.dolphin.example",
	NEXT_PUBLIC_REALTIME_URL: "https://realtime.dolphin.example",
	NEXT_PUBLIC_WEB_URL: "https://app.dolphin.example",
	NEXT_PUBLIC_MARKETING_URL: "https://dolphin.example",
	NEXT_PUBLIC_ADMIN_URL: "https://admin.dolphin.example",
	NEXT_PUBLIC_POSTHOG_KEY: "",
	NEXT_PUBLIC_POSTHOG_HOST: "https://posthog.dolphin.example",
	NEXT_PUBLIC_SENTRY_DSN_WEB: undefined,
	NEXT_PUBLIC_SENTRY_ENVIRONMENT: undefined,
} as const;
