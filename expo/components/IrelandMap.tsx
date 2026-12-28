import { useWindowDimensions, View } from "react-native";
import Svg, { Circle, Path, Polyline } from "react-native-svg";

import { countyShapes, IRELAND_SIZE, project, ROUTE, routeProgress } from "@/lib/ireland";
import { space, useThemeColors } from "@/lib/theme";

const line = (places: readonly { lat: number; lng: number }[]) => places.map((p) => project(p).map((n) => n.toFixed(1)).join(",")).join(" ");

/** The island, with the counties walked in filled in and the long walk drawn as far as it has been walked. */
export function IrelandMap({ counties, distanceM }: { counties: readonly string[]; distanceM: number }) {
  const c = useThemeColors();
  const walkedIn = new Set(counties);
  const progress = routeProgress(distanceM);
  const [x, y] = project(progress.at);
  const names = [...walkedIn].sort();
  const box = { w: IRELAND_SIZE.width + 8, h: IRELAND_SIZE.height + 8 };
  // Sized in points: a drawing sized by percentage is cut short in some views.
  const width = Math.min(useWindowDimensions().width - 2 * space.margin, 420);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={names.length ? `Map of Ireland. Counties you have walked in: ${names.join(", ")}.` : "Map of Ireland. No counties walked in yet."}
      className="mx-margin items-center"
    >
      <Svg viewBox={`-4 -4 ${box.w} ${box.h}`} width={width} height={(width * box.h) / box.w}>
        {countyShapes().map((s) => (
          <Path key={s.name} d={s.d} fill={walkedIn.has(s.name) ? c.primary : c.muted} stroke={c.background} strokeWidth={0.9} strokeLinejoin="round" />
        ))}
        <Polyline points={line(ROUTE)} fill="none" stroke={c.mutedForeground} strokeWidth={1.4} strokeDasharray="1 4" strokeLinecap="round" />
        {progress.walked.length > 1 ? <Polyline points={line(progress.walked)} fill="none" stroke={c.foreground} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /> : null}
        {ROUTE.map((stop) => {
          const [sx, sy] = project(stop);
          return <Circle key={stop.name} cx={sx} cy={sy} r={2.6} fill={c.background} stroke={c.mutedForeground} strokeWidth={1.2} />;
        })}
        <Circle cx={x} cy={y} r={5} fill={c.foreground} stroke={c.background} strokeWidth={2} />
      </Svg>
    </View>
  );
}
