import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import type { Console, Files, Remote } from "../ports";
import { downloadFile } from "../utils/download";
import { resolveKhinsiderUrl } from "../utils/khinsider";
import { confirm } from "../utils/prompt";

export class SystemEnv implements Console, Files, Remote {
  print(msg: string): void {
    console.log(msg);
  }

  printError(msg: string): void {
    console.error(msg);
  }

  confirm(question: string): Promise<boolean> {
    return confirm(question);
  }

  async isFile(path: string): Promise<boolean | null> {
    try {
      return (await stat(path)).isFile();
    } catch {
      return null;
    }
  }

  readText(path: string): Promise<string> {
    return readFile(path, "utf8");
  }

  writeText(path: string, data: string): Promise<void> {
    return writeFile(path, data);
  }

  async mkdir(path: string): Promise<void> {
    await mkdir(path, { recursive: true });
  }

  remove(path: string): Promise<void> {
    return rm(path);
  }

  resolveTrack(url: string): Promise<string> {
    return resolveKhinsiderUrl(url);
  }

  download(url: string, dir: string): Promise<string> {
    return downloadFile(url, dir);
  }
}
