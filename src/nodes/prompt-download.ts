import type { NodeFn } from "anda";
import type { Console } from "../ports";
import type { M3udState } from "../state";
import type { PromptOutcome } from "../types";

type PromptDownloadNode = NodeFn<M3udState, Console, PromptOutcome>;

export const promptDownloadNode =
  (): PromptDownloadNode => async (state, env) => {
    const yes = await env.confirm("Proceed with download? (y/n)");
    return [state, yes ? "Yes" : "No"];
  };
