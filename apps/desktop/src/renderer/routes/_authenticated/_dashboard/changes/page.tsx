import { createFileRoute } from "@tanstack/react-router";
import { ChangesOverview } from "./components/ChangesOverview";

export const Route = createFileRoute("/_authenticated/_dashboard/changes/")({
	component: ChangesOverview,
});
