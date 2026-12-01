import type { NodeFn } from "anda";
import type { Remote } from "../ports";
import type { M3udState } from "../state";
import type { ResolveOutcome } from "../types";
import { isKhinsiderUrl } from "../utils/khinsider";

type ResolveNode = NodeFn<M3udState, Remote, ResolveOutcome>;

export const resolveUrlsNode = (): ResolveNode => async (state, env) => {
  state.urls = await Promise.all(
    state.urls.map((url) =>
      isKhinsiderUrl(url) ? env.resolveTrack(url) : url,
    ),
  );
  return [state, "Resolved"];
};
