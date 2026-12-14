import {
	type PageCommentUser,
	pageCommentUser,
} from "@dolphin/shared/page-comments";
import { useLingui } from "@lingui/react/macro";
import { useMemo } from "react";
import { useSession } from "@/lib/auth/client";

export function usePageCommentUser(): PageCommentUser {
	const { t } = useLingui();
	const { data: session } = useSession();

	return useMemo(
		() => pageCommentUser(session, t({ message: "You" })),
		[session, t],
	);
}
