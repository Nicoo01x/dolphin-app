import { requireSession } from "../utils/requireSession";
import { ComputersView } from "./components/ComputersView";

export default async function ComputersPage() {
	const session = await requireSession();
	return (
		<ComputersView
			organizationId={session.session.activeOrganizationId ?? null}
		/>
	);
}
