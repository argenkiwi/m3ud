import { expect, test } from "bun:test";
import { extractMp3Url, isKhinsiderUrl } from "../src/utils/khinsider";

test("isKhinsiderUrl matches only game-soundtracks pages", () => {
  expect(
    isKhinsiderUrl("https://downloads.khinsider.com/game-soundtracks/album/x"),
  ).toBe(true);
  expect(isKhinsiderUrl("https://example.com/a.mp3")).toBe(false);
});

test("extractMp3Url skips links back to khinsider itself", () => {
  const html = `
    <link href="https://downloads.khinsider.com/game-soundtracks/album/x/01.mp3">
    <a href="https://cdn.example.com/x/01.mp3">download</a>`;
  expect(extractMp3Url(html)).toBe("https://cdn.example.com/x/01.mp3");
  expect(extractMp3Url("<p>nothing</p>")).toBeNull();
});
