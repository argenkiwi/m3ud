import { describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ScriptedEnv } from "../src/env/scripted";
import { checkM3uFileNode } from "../src/nodes/check-m3u-file";
import { downloadFilesNode } from "../src/nodes/download-files";
import { promptDownloadNode } from "../src/nodes/prompt-download";
import { promptResolveNode } from "../src/nodes/prompt-resolve";
import { readM3uFileNode } from "../src/nodes/read-m3u-file";
import { resolveUrlsNode } from "../src/nodes/resolve-urls";
import { saveM3uFileNode } from "../src/nodes/save-m3u-file";
import { M3udState } from "../src/state";

const K1 = "https://downloads.khinsider.com/game-soundtracks/album/x/01.mp3";
const K2 = "https://downloads.khinsider.com/game-soundtracks/album/x/02.mp3";

describe("checkM3uFileNode", () => {
  test("rejects a missing argument", async () => {
    const env = new ScriptedEnv();
    const [state, outcome] = await checkM3uFileNode()(new M3udState([]), env);
    expect(outcome).toBe("Invalid");
    expect(state.error).toBe("Usage: m3ud <playlist.m3u>");
    expect(env.log).toEqual(["! Usage: m3ud <playlist.m3u>"]);
  });

  test("rejects a non-m3u path", async () => {
    const env = new ScriptedEnv();
    const [state, outcome] = await checkM3uFileNode()(
      new M3udState(["list.txt"]),
      env,
    );
    expect(outcome).toBe("Invalid");
    expect(state.error).toBe("Not an .m3u file: list.txt");
  });

  test("rejects a missing file and a non-regular file", async () => {
    const env = new ScriptedEnv();
    env.isFileResult = null;
    let [state, outcome] = await checkM3uFileNode()(
      new M3udState(["a.m3u"]),
      env,
    );
    expect(outcome).toBe("Invalid");
    expect(state.error).toBe("File not found: a.m3u");

    env.isFileResult = false;
    [state, outcome] = await checkM3uFileNode()(new M3udState(["a.m3u"]), env);
    expect(outcome).toBe("Invalid");
    expect(state.error).toBe("Not a regular file: a.m3u");
  });

  test("accepts a regular .m3u file and stores its path", async () => {
    const env = new ScriptedEnv();
    const [state, outcome] = await checkM3uFileNode()(
      new M3udState(["A.M3U"]),
      env,
    );
    expect(outcome).toBe("Valid");
    expect(state.m3uFilePath).toBe("A.M3U");
    expect(state.error).toBeNull();
  });
});

describe("readM3uFileNode", () => {
  const run = async (playlist: string) => {
    const env = new ScriptedEnv({ playlist });
    const state = new M3udState();
    state.m3uFilePath = "a.m3u";
    const [next, outcome] = await readM3uFileNode()(state, env);
    return { env, next, outcome };
  };

  test("ignores blank and comment lines and prints the URLs", async () => {
    const { env, next, outcome } = await run(
      "#EXTM3U\r\n\r\n https://example.com/a.mp3 \n",
    );
    expect(next.urls).toEqual(["https://example.com/a.mp3"]);
    expect(outcome).toBe("Direct");
    expect(env.log).toEqual(["URLs in a.m3u:", "  https://example.com/a.mp3"]);
  });

  test("asks for resolution when a khinsider URL is present", async () => {
    const { outcome } = await run(`https://example.com/a.mp3\n${K1}\n`);
    expect(outcome).toBe("NeedsResolve");
  });
});

describe("prompt nodes", () => {
  test("promptResolve maps the answer to Yes/No", async () => {
    for (const [answer, expected] of [
      [true, "Yes"],
      [false, "No"],
    ] as const) {
      const env = new ScriptedEnv({ answers: [answer] });
      const [, outcome] = await promptResolveNode()(new M3udState(), env);
      expect(outcome).toBe(expected);
      expect(env.log).toEqual([
        "? Some URLs require resolution. Proceed? (y/n)",
      ]);
    }
  });

  test("promptDownload maps the answer to Yes/No", async () => {
    for (const [answer, expected] of [
      [true, "Yes"],
      [false, "No"],
    ] as const) {
      const env = new ScriptedEnv({ answers: [answer] });
      const [, outcome] = await promptDownloadNode()(new M3udState(), env);
      expect(outcome).toBe(expected);
      expect(env.log).toEqual(["? Proceed with download? (y/n)"]);
    }
  });
});

describe("resolveUrlsNode", () => {
  test("resolves only khinsider URLs and keeps order", async () => {
    const state = new M3udState();
    state.urls = [K1, "https://example.com/a.mp3", K2];
    const [next, outcome] = await resolveUrlsNode()(state, new ScriptedEnv());
    expect(outcome).toBe("Resolved");
    expect(next.urls).toEqual([
      "https://cdn.example.com/01.mp3",
      "https://example.com/a.mp3",
      "https://cdn.example.com/02.mp3",
    ]);
  });
});

describe("saveM3uFileNode", () => {
  test("overwrites the playlist with one URL per line", async () => {
    const env = new ScriptedEnv();
    const state = new M3udState();
    state.m3uFilePath = "a.m3u";
    state.urls = ["u1", "u2"];
    const [, outcome] = await saveM3uFileNode()(state, env);
    expect(outcome).toBe("Saved");
    expect(env.written.get("a.m3u")).toBe("u1\nu2");
    expect(env.log.slice(1)).toEqual(["Saved a.m3u:", "  u1", "  u2"]);
  });
});

describe("downloadFilesNode", () => {
  test("downloads next to the playlist and points state at the local copy", async () => {
    const env = new ScriptedEnv();
    const path = join("music", "Album.m3u");
    const state = new M3udState();
    state.m3uFilePath = path;
    state.urls = ["https://example.com/a.mp3", "https://example.com/b.mp3"];

    const [next, outcome] = await downloadFilesNode()(state, env);

    const folder = join("music", "Album");
    expect(outcome).toBe("Downloaded");
    expect(next.m3uFilePath).toBe(join(folder, "playlist.m3u"));
    expect(next.urls).toEqual(
      ["a.mp3", "b.mp3"].map((n) => pathToFileURL(resolve(folder, n)).href),
    );
    expect(env.log).toEqual([
      `mkdir ${folder}`,
      `Downloading 2 file(s) to ${folder}...`,
      "download https://example.com/a.mp3",
      "download https://example.com/b.mp3",
      `remove ${path}`,
    ]);
  });
});
