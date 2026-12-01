import { join } from "node:path";
import type { Console, Files, Remote } from "../ports";

/** Plays back answers and a playlist, and records every effect in `log`. */
export class ScriptedEnv implements Console, Files, Remote {
  log: string[] = [];
  /** Written files, by path. */
  written = new Map<string, string>();
  isFileResult: boolean | null = true;
  playlist: string;
  private answers: boolean[];

  constructor(opts: { answers?: boolean[]; playlist?: string } = {}) {
    this.answers = [...(opts.answers ?? [])];
    this.playlist = opts.playlist ?? "";
  }

  print(msg: string): void {
    this.log.push(msg);
  }

  printError(msg: string): void {
    this.log.push(`! ${msg}`);
  }

  async confirm(question: string): Promise<boolean> {
    this.log.push(`? ${question}`);
    return this.answers.shift() ?? false;
  }

  async isFile(): Promise<boolean | null> {
    return this.isFileResult;
  }

  async readText(): Promise<string> {
    return this.playlist;
  }

  async writeText(path: string, data: string): Promise<void> {
    this.written.set(path, data);
    this.log.push(`write ${path}: ${data.replaceAll("\n", " | ")}`);
  }

  async mkdir(path: string): Promise<void> {
    this.log.push(`mkdir ${path}`);
  }

  async remove(path: string): Promise<void> {
    this.log.push(`remove ${path}`);
  }

  async resolveTrack(url: string): Promise<string> {
    return `https://cdn.example.com/${url.split("/").pop()}`;
  }

  async download(url: string, dir: string): Promise<string> {
    this.log.push(`download ${url}`);
    return join(dir, url.split("/").pop() ?? "");
  }
}
