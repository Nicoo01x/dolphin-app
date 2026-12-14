"use client";

import { usePageComments } from "@dolphin/cloud-client";
import { errorMessage } from "@dolphin/i18n/errors";
import type { PageCommentUser } from "@dolphin/shared/page-comments";
import { CommentProvider } from "@dolphin/ui/page-comments";
import { toast } from "@dolphin/ui/sonner";
import type { ReactNode } from "react";

interface PageCommentsShellProps {
	pageId: string;
	version: number;
	user: PageCommentUser;
	pageOwnerId?: string | null;
	readOnly?: boolean;
	children: ReactNode;
}

export function PageCommentsShell({
	pageId,
	version,
	user,
	pageOwnerId,
	readOnly,
	children,
}: PageCommentsShellProps) {
	const store = usePageComments({
		pageId,
		version,
		user,
		onError: (error) => toast.error(errorMessage(error)),
	});

	return (
		<CommentProvider
			user={user}
			store={store}
			pageOwnerId={pageOwnerId}
			{...(readOnly ? { enabled: false } : {})}
		>
			{children}
		</CommentProvider>
	);
}
