import type { AppRouter } from "@dolphin/host-service";
import type { inferRouterOutputs } from "@trpc/server";

type RouterOutputs = inferRouterOutputs<AppRouter>;

export type Commit = RouterOutputs["git"]["listCommits"]["commits"][number];
export type Branch = RouterOutputs["git"]["listBranches"]["branches"][number];
