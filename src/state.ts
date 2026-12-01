export class M3udState {
  args: string[];
  m3uFilePath = "";
  urls: string[] = [];
  /** Why the program stopped early because of invalid input; null otherwise. */
  error: string | null = null;

  constructor(args: string[] = []) {
    this.args = args;
  }
}
