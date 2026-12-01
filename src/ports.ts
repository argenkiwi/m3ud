export interface Console {
  print(msg: string): void;
  printError(msg: string): void;
  /** Asks a yes/no question; end of input counts as "no". */
  confirm(question: string): Promise<boolean>;
}

export interface Files {
  /** True for a regular file, false for something else, null if missing. */
  isFile(path: string): Promise<boolean | null>;
  readText(path: string): Promise<string>;
  writeText(path: string, data: string): Promise<void>;
  mkdir(path: string): Promise<void>;
  remove(path: string): Promise<void>;
}

export interface Remote {
  /** Resolves a khinsider track page URL to its direct download link. */
  resolveTrack(url: string): Promise<string>;
  /** Downloads a URL into an existing directory; returns the file path. */
  download(url: string, dir: string): Promise<string>;
}
