import type { NodeFn } from "anda";
import type { Console, Files } from "../ports";
import type { M3udState } from "../state";
import type { CheckOutcome } from "../types";

type CheckNode = NodeFn<M3udState, Console & Files, CheckOutcome>;

export const checkM3uFileNode = (): CheckNode => async (state, env) => {
  const fail = (error: string): [M3udState, CheckOutcome] => {
    env.printError(error);
    state.error = error;
    return [state, "Invalid"];
  };

  const path = state.args[0];
  if (!path) return fail("Usage: m3ud <playlist.m3u>");
  if (!path.toLowerCase().endsWith(".m3u")) {
    return fail(`Not an .m3u file: ${path}`);
  }
  const isFile = await env.isFile(path);
  if (isFile === null) return fail(`File not found: ${path}`);
  if (!isFile) return fail(`Not a regular file: ${path}`);

  state.m3uFilePath = path;
  state.error = null;
  return [state, "Valid"];
};
