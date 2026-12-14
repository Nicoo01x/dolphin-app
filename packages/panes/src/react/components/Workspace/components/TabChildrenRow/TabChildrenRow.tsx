import { cn } from "@dolphin/ui/utils";
import { useLingui } from "@lingui/react/macro";
import { CornerDownRightIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { Tab } from "../../../../../types";
import { usePaneAppearance } from "../../../../hooks/usePaneAppearance";
import type { PaneRegistry } from "../../../../types";
import { useTabTitle } from "../../utils/useTabTitle";

interface TabChildrenRowProps<TData> {
	tab: Tab<TData>;
	tabs: Tab<TData>[];
	registry: PaneRegistry<TData>;
	children: ReactNode;
}

export function TabChildrenRow<TData>({
	tab,
	tabs,
	registry,
	children,
}: TabChildrenRowProps<TData>) {
	const { t } = useLingui();
	const isCards = usePaneAppearance() === "cards";
	const title = useTabTitle(tab, tabs, registry);
	return (
		<nav
			aria-label={t({ message: `Nested in ${title}` })}
			className={cn(
				"flex h-9 min-w-0 shrink-0 items-center gap-1 px-2 shadow-[inset_0_-1px_0_var(--border)] duration-150 ease-out animate-in fade-in slide-in-from-top-1 motion-reduce:animate-none",
				!isCards && "bg-muted/30 dark:bg-muted/20",
			)}
		>
			<div className="flex max-w-40 shrink-0 items-center gap-1.5 pr-1 text-[11px] text-muted-foreground">
				<CornerDownRightIcon className="size-3 shrink-0" />
				<span className="min-w-0 truncate">{title}</span>
			</div>
			<div className="hide-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
				{children}
			</div>
		</nav>
	);
}
