"use client";

import { LINK_PROTOCOL_SCHEME } from "@dolphin/shared/constants";
import { Button } from "@dolphin/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@dolphin/ui/tooltip";
import { useLingui } from "@lingui/react/macro";
import { AppWindow } from "lucide-react";

interface OpenInDolphinButtonProps {
	slug: string;
}

export function OpenInDolphinButton({ slug }: OpenInDolphinButtonProps) {
	const { t } = useLingui();
	const label = t({ message: "Open in Dolphin" });

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<Button
					asChild
					size="icon-sm"
					variant="ghost"
					aria-label={label}
					className="size-7 text-muted-foreground"
				>
					<a href={`${LINK_PROTOCOL_SCHEME}://pages/${slug}`}>
						<AppWindow className="size-3.5" />
					</a>
				</Button>
			</TooltipTrigger>
			<TooltipContent side="bottom">{label}</TooltipContent>
		</Tooltip>
	);
}
