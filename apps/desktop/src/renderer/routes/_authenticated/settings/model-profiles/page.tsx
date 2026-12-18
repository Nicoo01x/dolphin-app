import { createFileRoute } from "@tanstack/react-router";
import { ModelProfilesSettings } from "./components/ModelProfilesSettings";

export const Route = createFileRoute(
	"/_authenticated/settings/model-profiles/",
)({
	component: ModelProfilesSettings,
});
