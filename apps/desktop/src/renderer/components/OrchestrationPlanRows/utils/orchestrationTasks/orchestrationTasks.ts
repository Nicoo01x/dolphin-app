import type { OrchestrationTask } from "@dolphin/shared/orchestration";
import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import type { IconType } from "react-icons";
import {
	HiOutlineBeaker,
	HiOutlineCodeBracket,
	HiOutlineDocumentText,
	HiOutlineEye,
	HiOutlineMagnifyingGlass,
	HiOutlineSquare2Stack,
} from "react-icons/hi2";

export const ORCHESTRATION_TASK_UI: Record<
	OrchestrationTask,
	{ label: MessageDescriptor; icon: IconType }
> = {
	code: { label: msg({ message: "Write code" }), icon: HiOutlineCodeBracket },
	tests: {
		label: msg({ message: "Run tests and builds" }),
		icon: HiOutlineBeaker,
	},
	explore: {
		label: msg({ message: "Search the code" }),
		icon: HiOutlineMagnifyingGlass,
	},
	mechanical: {
		label: msg({ message: "Repetitive edits" }),
		icon: HiOutlineSquare2Stack,
	},
	docs: {
		label: msg({ message: "Docs and commit messages" }),
		icon: HiOutlineDocumentText,
	},
	review: { label: msg({ message: "Review changes" }), icon: HiOutlineEye },
};
