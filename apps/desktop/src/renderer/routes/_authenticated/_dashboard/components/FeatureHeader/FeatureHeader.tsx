import { Button } from "@dolphin/ui/button";
import { ButtonGroup } from "@dolphin/ui/button-group";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@dolphin/ui/dropdown-menu";
import { Trans, useLingui } from "@lingui/react/macro";
import type { ReactNode } from "react";
import { LuChevronDown, LuPlus, LuSparkles } from "react-icons/lu";

interface FeatureHeaderProps {
	title: ReactNode;
	onCreate: () => void;
	isCreating: boolean;
	showCreate?: boolean;
	createDescription?: ReactNode;
	primaryAction?: {
		label: ReactNode;
		onSelect: () => void;
		disabled: boolean;
	};
}

export function FeatureHeader({
	title,
	onCreate,
	isCreating,
	showCreate = true,
	createDescription,
	primaryAction,
}: FeatureHeaderProps) {
	const { t } = useLingui();
	return (
		<div className="flex flex-wrap items-center justify-between gap-3">
			<div className="flex items-center gap-1.5">
				<h1 className="font-semibold text-xl tracking-tight">{title}</h1>
			</div>
			{showCreate &&
				(primaryAction ? (
					<ButtonGroup>
						<Button
							size="sm"
							disabled={primaryAction.disabled}
							onClick={primaryAction.onSelect}
						>
							<LuPlus className="size-3.5" />
							{primaryAction.label}
						</Button>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									size="sm"
									className="px-2"
									aria-label={t({ message: "More create options" })}
								>
									<LuChevronDown className="size-3.5" />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end" sideOffset={6} className="w-64">
								<DropdownMenuItem
									className="items-start gap-2.5 p-2.5"
									disabled={isCreating}
									onSelect={onCreate}
								>
									<LuSparkles className="mt-0.5 size-4" />
									<span className="flex min-w-0 flex-col gap-0.5">
										<Trans>Create with AI</Trans>
										{createDescription && (
											<span className="text-xs text-muted-foreground">
												{createDescription}
											</span>
										)}
									</span>
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</ButtonGroup>
				) : (
					<Button size="sm" disabled={isCreating} onClick={onCreate}>
						<LuSparkles className="size-3.5" />
						<Trans>Create with AI</Trans>
					</Button>
				))}
		</div>
	);
}
