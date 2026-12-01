# Agent instructions

This is an Anda project: a program built as a graph of small, tested nodes, each returning an outcome that the graph routes to the next node. The `anda` package comes from `github:argenkiwi/anda-ts`; `../todo-ts` is the reference layout.

- **Layout.** `src/graph.ts` wires nodes with `defineGraph`; `src/nodes/*.ts` hold one `xNode()` factory each returning a `NodeFn`; `src/ports.ts` declares the side effects (`Console`, `Files`, `Remote`); `src/env/system.ts` implements them for real and `src/env/scripted.ts` for tests; `src/state.ts` is the shared state; `src/types.ts` the outcome unions.
- **Route every outcome.** Each node lists where every outcome leads (a node name or `END`). Keep loaders as `() => x.xNode()` under `import defer * as x`; never pass `x.xNode` directly, it defeats lazy loading.
- **Effects go through ports.** Nodes never call `fetch`, `node:fs` or stdin directly; add a method to a port and implement it in both envs.
- **Test first.** Test nodes with `ScriptedEnv` in `test/`, and whole paths through the graph in `test/m3ud.test.ts`.
- **Keep the spec true.** `specs/m3ud.md` describes the graph in plain language; change it in the same commit as the wiring.
- **Finish with** `bun run check && bun run lint && bun test`.
