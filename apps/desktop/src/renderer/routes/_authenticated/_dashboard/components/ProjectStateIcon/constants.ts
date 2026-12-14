import type { TaskProjectState } from "@dolphin/db/schema";

export const PROJECT_STATES: TaskProjectState[] = [
	"planned",
	"started",
	"paused",
	"completed",
	"canceled",
];
