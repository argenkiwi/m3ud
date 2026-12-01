import { basename, dirname, extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { NodeFn } from "anda";
import type { Console, Files, Remote } from "../ports";
import type { M3udState } from "../state";
import type { DownloadOutcome } from "../types";

type DownloadNode = NodeFn<
  M3udState,
  Console & Files & Remote,
  DownloadOutcome
>;

export const downloadFilesNode = (): DownloadNode => async (state, env) => {
  const outputFolder = join(
    dirname(state.m3uFilePath),
    basename(state.m3uFilePath, extname(state.m3uFilePath)),
  );
  await env.mkdir(outputFolder);

  env.print(`Downloading ${state.urls.length} file(s) to ${outputFolder}...`);
  const paths = await Promise.all(
    state.urls.map((url) => env.download(url, outputFolder)),
  );

  await env.remove(state.m3uFilePath);

  state.m3uFilePath = join(outputFolder, "playlist.m3u");
  state.urls = paths.map((path) => pathToFileURL(resolve(path)).href);
  return [state, "Downloaded"];
};
