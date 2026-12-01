import type { NodeFn } from "anda";
import type { Console, Files } from "../ports";
import type { M3udState } from "../state";
import type { SaveOutcome } from "../types";

type SaveNode = NodeFn<M3udState, Console & Files, SaveOutcome>;

export const saveM3uFileNode = (): SaveNode => async (state, env) => {
  await env.writeText(state.m3uFilePath, state.urls.join("\n"));
  env.print(`Saved ${state.m3uFilePath}:`);
  for (const url of state.urls) env.print(`  ${url}`);
  return [state, "Saved"];
};
