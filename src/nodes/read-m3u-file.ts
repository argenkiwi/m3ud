import type { NodeFn } from "anda";
import type { Console, Files } from "../ports";
import type { M3udState } from "../state";
import type { ReadOutcome } from "../types";
import { isKhinsiderUrl } from "../utils/khinsider";

type ReadNode = NodeFn<M3udState, Console & Files, ReadOutcome>;

export const readM3uFileNode = (): ReadNode => async (state, env) => {
  const content = await env.readText(state.m3uFilePath);
  const urls = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));

  env.print(`URLs in ${state.m3uFilePath}:`);
  for (const url of urls) env.print(`  ${url}`);

  state.urls = urls;
  return [state, urls.some(isKhinsiderUrl) ? "NeedsResolve" : "Direct"];
};
