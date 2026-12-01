import type { NodeFn } from "anda";
import type { Console } from "../ports";
import type { M3udState } from "../state";
import type { PromptOutcome } from "../types";

type PromptResolveNode = NodeFn<M3udState, Console, PromptOutcome>;

export const promptResolveNode =
  (): PromptResolveNode => async (state, env) => {
    const yes = await env.confirm(
      "Some URLs require resolution. Proceed? (y/n)",
    );
    return [state, yes ? "Yes" : "No"];
  };
