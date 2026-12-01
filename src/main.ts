#!/usr/bin/env bun
import { SystemEnv } from "./env/system";
import { m3udGraph } from "./graph";
import { M3udState } from "./state";

export async function main() {
  const env = new SystemEnv();
  const state = new M3udState(process.argv.slice(2));

  try {
    const exit = await m3udGraph<SystemEnv>().run(state, env);
    if (exit.state.error) process.exitCode = 1;
  } catch (err) {
    console.error("Unexpected error:", err);
    process.exitCode = 1;
  }
}

if (import.meta.main) {
  await main();
}
