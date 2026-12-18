import { createFileRoute } from "@tanstack/react-router";
import { OrchestrationSettings } from "./components/OrchestrationSettings";

export const Route = createFileRoute("/_authenticated/settings/orchestration/")(
	{ component: OrchestrationSettings },
);
