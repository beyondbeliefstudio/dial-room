import { useRef } from "react";
import { useQuery } from "convex/react";
import type { FunctionReference, FunctionReturnType } from "convex/server";

/**
 * useQuery that keeps showing the last result while new arguments load, instead of flashing
 * back to a loading state. `hold` names what the result is about: the old result is only kept
 * while `hold` is unchanged (so a different prospect never shows the previous one's data).
 */
export function useStableQuery<Q extends FunctionReference<"query">>(
  query: Q,
  args: Q["_args"] | "skip",
  hold: string | null = "",
): FunctionReturnType<Q> | undefined {
  const result = useQuery(query, args as never) as FunctionReturnType<Q> | undefined;
  const last = useRef<{ hold: string | null; value: FunctionReturnType<Q> } | null>(null);
  if (args === "skip") return undefined;
  if (result !== undefined) {
    last.current = { hold, value: result };
    return result;
  }
  return last.current && last.current.hold === hold ? last.current.value : undefined;
}
