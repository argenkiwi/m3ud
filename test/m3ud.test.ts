import { expect, test } from "bun:test";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ScriptedEnv } from "../src/env/scripted";
import { m3udGraph } from "../src/graph";
import { M3udState } from "../src/state";

const KHINSIDER =
  "https://downloads.khinsider.com/game-soundtracks/album/x/01.mp3";
const DIRECT = "https://example.com/02.mp3";

const run = (args: string[], env: ScriptedEnv) =>
  m3udGraph<ScriptedEnv>().run(new M3udState(args), env);

test("m3ud stops when the playlist argument is invalid", async () => {
  const env = new ScriptedEnv();
  const exit = await run(["list.txt"], env);

  expect(exit.lastNode).toBe("checkM3uFile");
  expect(exit.state.error).toBe("Not an .m3u file: list.txt");
  expect(env.log).toEqual(["! Not an .m3u file: list.txt"]);
});

test("m3ud resolves khinsider links, saves them, then downloads and saves a local playlist", async () => {
  const path = join("music", "Album.m3u");
  const env = new ScriptedEnv({
    playlist: `#EXTM3U\n${KHINSIDER}\n${DIRECT}\n`,
    answers: [true, true],
  });

  const exit = await run([path], env);

  const folder = join("music", "Album");
  const local = join(folder, "playlist.m3u");
  const files = ["01.mp3", "02.mp3"].map(
    (name) => pathToFileURL(resolve(folder, name)).href,
  );
  expect(exit.lastNode).toBe("saveLocalM3uFile");
  expect(exit.state.m3uFilePath).toBe(local);
  expect(exit.state.urls).toEqual(files);
  expect(exit.state.error).toBeNull();
  expect(env.log).toEqual([
    `URLs in ${path}:`,
    `  ${KHINSIDER}`,
    `  ${DIRECT}`,
    "? Some URLs require resolution. Proceed? (y/n)",
    `write ${path}: https://cdn.example.com/01.mp3 | ${DIRECT}`,
    `Saved ${path}:`,
    "  https://cdn.example.com/01.mp3",
    `  ${DIRECT}`,
    "? Proceed with download? (y/n)",
    `mkdir ${folder}`,
    `Downloading 2 file(s) to ${folder}...`,
    "download https://cdn.example.com/01.mp3",
    `download ${DIRECT}`,
    `remove ${path}`,
    `write ${local}: ${files.join(" | ")}`,
    `Saved ${local}:`,
    ...files.map((f) => `  ${f}`),
  ]);
});

test("m3ud stops without resolving when the user declines resolution", async () => {
  const env = new ScriptedEnv({ playlist: KHINSIDER, answers: [false] });

  const exit = await run(["Album.m3u"], env);

  expect(exit.lastNode).toBe("promptResolve");
  expect(exit.state.urls).toEqual([KHINSIDER]);
  expect(env.log.at(-1)).toBe("? Some URLs require resolution. Proceed? (y/n)");
});

test("m3ud skips resolution for direct links and stops when the user declines download", async () => {
  const env = new ScriptedEnv({ playlist: DIRECT, answers: [false] });

  const exit = await run(["Album.m3u"], env);

  expect(exit.lastNode).toBe("promptDownload");
  expect(exit.state.m3uFilePath).toBe("Album.m3u");
  expect(exit.state.urls).toEqual([DIRECT]);
  expect(env.log).toEqual([
    "URLs in Album.m3u:",
    `  ${DIRECT}`,
    "? Proceed with download? (y/n)",
  ]);
});
