import { createFileRoute } from "@tanstack/react-router";
import { TowerView } from "./components/TowerView";

export const Route = createFileRoute("/_authenticated/_dashboard/tower/")({
	component: TowerView,
});
