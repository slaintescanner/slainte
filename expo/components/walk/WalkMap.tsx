import { useMemo } from "react";

import { LiveMap } from "@/components/LiveMap";
import { useAppColorScheme } from "@/lib/theme";

import { WhenOpen } from "./parts";

/** One walk on the map, framed whole. It can be pinched and dragged, and nothing on it takes a tap. */
export function WalkMap({ stretches, loop, label, pad = 0 }: { stretches: number[][][]; loop: boolean; label: string; pad?: number }) {
  const scheme = useAppColorScheme();
  const state = useMemo(
    () => ({ scheme, walked: [], walks: [], pad, tap: false, counties: false, live: stretches, liveLoop: loop, me: null, frame: stretches.reduce((n, s) => n + s.length, 1) }),
    [scheme, stretches, loop, pad],
  );
  return (
    <WhenOpen>
      <LiveMap state={state} label={label} onEvent={() => {}} />
    </WhenOpen>
  );
}
