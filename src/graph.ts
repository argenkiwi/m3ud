import { defineGraph, END, node } from "anda";
import defer * as checkM3uFile from "./nodes/check-m3u-file";
import defer * as downloadFiles from "./nodes/download-files";
import defer * as promptDownload from "./nodes/prompt-download";
import defer * as promptResolve from "./nodes/prompt-resolve";
import defer * as readM3uFile from "./nodes/read-m3u-file";
import defer * as resolveUrls from "./nodes/resolve-urls";
import defer * as saveM3uFile from "./nodes/save-m3u-file";
import type { Console, Files, Remote } from "./ports";
import type { M3udState } from "./state";

export const m3udGraph = <E extends Console & Files & Remote>() =>
  defineGraph<M3udState, E>()({
    entry: "checkM3uFile",
    nodes: {
      checkM3uFile: node(() => checkM3uFile.checkM3uFileNode(), {
        Valid: "readM3uFile",
        Invalid: END,
      }),
      readM3uFile: node(() => readM3uFile.readM3uFileNode(), {
        NeedsResolve: "promptResolve",
        Direct: "promptDownload",
      }),
      promptResolve: node(() => promptResolve.promptResolveNode(), {
        Yes: "resolveUrls",
        No: END,
      }),
      resolveUrls: node(() => resolveUrls.resolveUrlsNode(), {
        Resolved: "saveM3uFile",
      }),
      // The same node under two names: where it continues differs.
      saveM3uFile: node(() => saveM3uFile.saveM3uFileNode(), {
        Saved: "promptDownload",
      }),
      promptDownload: node(() => promptDownload.promptDownloadNode(), {
        Yes: "downloadFiles",
        No: END,
      }),
      downloadFiles: node(() => downloadFiles.downloadFilesNode(), {
        Downloaded: "saveLocalM3uFile",
      }),
      saveLocalM3uFile: node(() => saveM3uFile.saveM3uFileNode(), {
        Saved: END,
      }),
    },
  });
