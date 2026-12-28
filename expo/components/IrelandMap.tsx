import { useEffect, useId, useMemo } from "react";
import { Platform, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle, ClipPath, Defs, G, Image as Art, Path, Polyline, Rect, Text as Label } from "react-native-svg";

import { type Box, countyShapes, IRELAND_SIZE, LONG_WALKS, type Place, project } from "@/lib/ireland";
import { useReduceMotion } from "@/lib/motion";
import { mapColors as ink, space } from "@/lib/theme";

const sea = require("@/assets/walkmap/sea.webp");
const land = require("@/assets/walkmap/land.webp");
const art = {
  trees: { src: require("@/assets/walkmap/trees.webp"), ratio: 159 / 168 },
  pines: { src: require("@/assets/walkmap/pines.webp"), ratio: 157 / 168 },
  mountain: { src: require("@/assets/walkmap/mountain.webp"), ratio: 168 / 145 },
  cottage: { src: require("@/assets/walkmap/cottage.webp"), ratio: 168 / 152 },
  lighthouse: { src: require("@/assets/walkmap/lighthouse.webp"), ratio: 108 / 168 },
  tower: { src: require("@/assets/walkmap/tower.webp"), ratio: 109 / 168 },
  castle: { src: require("@/assets/walkmap/castle.webp"), ratio: 168 / 159 },
  dolmen: { src: require("@/assets/walkmap/dolmen.webp"), ratio: 168 / 133 },
} as const;

// Scenery sits where the real thing is: the Reeks, Poulnabrone, Hook Head and so on.
const SCENERY: readonly (Place & { kind: keyof typeof art; size?: number })[] = [
  { kind: "mountain", lat: 51.985, lng: -9.78, size: 1.25 },
  { kind: "mountain", lat: 53.5, lng: -9.83 },
  { kind: "mountain", lat: 54.02, lng: -9.4 },
  { kind: "mountain", lat: 55.02, lng: -8.12 },
  { kind: "mountain", lat: 52.96, lng: -6.48, size: 1.15 },
  { kind: "mountain", lat: 54.15, lng: -6.02 },
  { kind: "mountain", lat: 52.35, lng: -8.15 },
  { kind: "lighthouse", lat: 51.44, lng: -9.87 },
  { kind: "lighthouse", lat: 55.275, lng: -7.63 },
  { kind: "lighthouse", lat: 52.124, lng: -6.93 },
  { kind: "tower", lat: 53.326, lng: -7.99 },
  { kind: "tower", lat: 53.01, lng: -6.3 },
  { kind: "castle", lat: 52.52, lng: -7.89 },
  { kind: "castle", lat: 53.555, lng: -6.79 },
  { kind: "castle", lat: 55.19, lng: -6.58 },
  { kind: "dolmen", lat: 53.03, lng: -9.1 },
  { kind: "dolmen", lat: 52.837, lng: -6.88 },
  { kind: "cottage", lat: 52.14, lng: -10.15 },
  { kind: "cottage", lat: 54.82, lng: -8.35 },
  { kind: "cottage", lat: 53.95, lng: -7.2 },
  { kind: "cottage", lat: 52.7, lng: -9.42 },
  { kind: "trees", lat: 53.22, lng: -7.45 },
  { kind: "trees", lat: 52.08, lng: -8.6 },
  { kind: "trees", lat: 54.55, lng: -6.95 },
  { kind: "trees", lat: 53.72, lng: -8.5 },
  { kind: "trees", lat: 52.55, lng: -6.6 },
  { kind: "pines", lat: 54.8, lng: -6.35 },
  { kind: "pines", lat: 53.1, lng: -8.45 },
  { kind: "pines", lat: 52.22, lng: -7.45 },
  { kind: "pines", lat: 54.22, lng: -7.95 },
  { kind: "pines", lat: 51.85, lng: -9.0 },
  // Britain: Ben Nevis, the Cairngorms, Snowdon, the Lakes, the Pennines and the Brecon Beacons.
  { kind: "mountain", lat: 56.8, lng: -4.98, size: 1.25 },
  { kind: "mountain", lat: 57.07, lng: -3.67 },
  { kind: "mountain", lat: 58.1, lng: -4.9 },
  { kind: "mountain", lat: 53.07, lng: -4.02, size: 1.15 },
  { kind: "mountain", lat: 54.47, lng: -3.2 },
  { kind: "mountain", lat: 54.72, lng: -2.42 },
  { kind: "mountain", lat: 51.88, lng: -3.44 },
  { kind: "lighthouse", lat: 49.965, lng: -5.2 },
  { kind: "lighthouse", lat: 54.115, lng: -0.09 },
  { kind: "lighthouse", lat: 58.62, lng: -4.99 },
  { kind: "lighthouse", lat: 50.52, lng: -2.45 },
  { kind: "tower", lat: 56.33, lng: -3.31 },
  { kind: "tower", lat: 56.73, lng: -2.66 },
  { kind: "castle", lat: 55.95, lng: -3.2 },
  { kind: "castle", lat: 51.48, lng: -0.6 },
  { kind: "castle", lat: 52.28, lng: -1.58 },
  { kind: "castle", lat: 53.14, lng: -4.25 },
  { kind: "castle", lat: 55.61, lng: -1.72 },
  { kind: "dolmen", lat: 51.18, lng: -1.83 },
  { kind: "dolmen", lat: 52.0, lng: -4.77 },
  { kind: "cottage", lat: 51.83, lng: -1.8 },
  { kind: "cottage", lat: 54.3, lng: -2.05 },
  { kind: "cottage", lat: 57.3, lng: -6.25 },
  { kind: "cottage", lat: 50.6, lng: -3.9 },
  { kind: "trees", lat: 53.2, lng: -1.07 },
  { kind: "trees", lat: 50.87, lng: -1.6 },
  { kind: "trees", lat: 51.2, lng: 0.7 },
  { kind: "trees", lat: 52.6, lng: -2.85 },
  { kind: "trees", lat: 52.2, lng: 1.2 },
  { kind: "pines", lat: 55.2, lng: -2.6 },
  { kind: "pines", lat: 52.45, lng: 0.7 },
  { kind: "pines", lat: 55.05, lng: -4.4 },
  { kind: "pines", lat: 57.2, lng: -4.95 },
  { kind: "pines", lat: 56.6, lng: -3.9 },
];

const serif = Platform.select({ ios: "Georgia", android: "serif", default: "Georgia, 'Times New Roman', serif" });

/** Both islands with room for the four signs. */
export const ISLAND: Box = { x: -12, y: -10, w: IRELAND_SIZE.width + 24, h: IRELAND_SIZE.height + 34 };

const NAME_PT = 7;
// On the whole map a county is named only where its name fits inside it; the rest are a tap away.
function namedAt(u: number) {
  return countyShapes().filter((c) => c.name.length * 0.27 * NAME_PT * u <= c.room * 1.6);
}
// There, a piece of scenery gives way to a county's name; close up, every piece is drawn.
function sceneryClearOf(named: readonly { name: string; label: readonly [number, number] }[], u: number) {
  return SCENERY.filter((s) => {
    const [x, y] = project(s);
    return named.every((c) => Math.abs(x - c.label[0]) > (c.name.length * 0.27 * NAME_PT + 8) * u || y < c.label[1] - 5 * u || y > c.label[1] + 17 * u);
  });
}

let island: string | null = null;
const allLand = () => (island ??= countyShapes().map((s) => s.d).join(""));

// The soft ring that breathes around the walker's pin.
function Pulse({ left, top }: { left: number; top: number }) {
  const still = useReduceMotion();
  const beat = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    beat.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1, false);
    return () => {
      beat.value = 0;
    };
  }, [still, beat]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - beat.value), transform: [{ scale: 0.6 + 1.5 * beat.value }] }));
  if (still) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: "absolute", left: left - 14, top: top - 14, width: 28, height: 28, borderRadius: 14, backgroundColor: ink.gold }, ring]}
    />
  );
}

export type Chosen = { name: string; d: string; label: readonly [number, number] };

/** The painted map: sea, land, counties, scenery, the long walk and the walker's pin, inside one frame. */
export function MapScene({
  view,
  width,
  walkedIn,
  distanceM,
  chosen,
  onCounty,
  describe,
}: {
  view: Box;
  width: number;
  walkedIn: ReadonlySet<string>;
  distanceM: number;
  chosen?: Chosen | undefined;
  onCounty?: ((name: string) => void) | undefined;
  describe: string;
}) {
  // One point on screen in the map's own units, so lines and signs keep their size at any zoom.
  const u = view.w / width;
  // Each drawing names its own cut-outs: two maps on screen at once must not share them.
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const height = view.h / u;
  const walks = LONG_WALKS.map((w) => ({ walk: w, line: w.drawing(distanceM) }));
  const named = useMemo(() => (chosen ? [] : namedAt(u)), [chosen, u]);
  const scenery = useMemo(() => (chosen ? SCENERY : sceneryClearOf(named, u)), [chosen, named, u]);
  const everywhere = { x: view.x, y: view.y, width: view.w, height: view.h };
  const prop = chosen ? 40 : 15;

  const sign = (name: string, at: [number, number], dy: number, left = false) => {
    const w = (name.length * 6.6 + 18) * u;
    const h = 21 * u;
    const x = left ? at[0] - 9 * u - w : at[0] + 9 * u;
    const y = at[1] + dy * u - h / 2;
    return (
      <G key={name}>
        <Circle cx={at[0]} cy={at[1]} r={3.6 * u} fill={ink.paper} stroke={ink.ink} strokeWidth={1.4 * u} />
        <Rect x={x} y={y} width={w} height={h} rx={4 * u} fill={ink.sign} />
        <Rect x={x + 1.8 * u} y={y + 1.8 * u} width={w - 3.6 * u} height={h - 3.6 * u} rx={2.6 * u} fill="none" stroke={ink.paper} strokeWidth={0.9 * u} />
        <Label x={x + w / 2} y={y + h / 2 + 4 * u} fontSize={11.5 * u} fontFamily={serif} fontWeight="700" textAnchor="middle" fill={ink.paper}>
          {name}
        </Label>
      </G>
    );
  };

  const name = (text: string, at: readonly [number, number], size: number) => (
    <G key={text} {...(onCounty ? { onPress: () => onCounty(text) } : {})}>
      <Label x={at[0]} y={at[1] + size * 0.35 * u} fontSize={size * u} fontFamily={serif} fontWeight="700" textAnchor="middle" fill="none" stroke={ink.ink} strokeOpacity={0.55} strokeWidth={size * 0.22 * u} strokeLinejoin="round">
        {text}
      </Label>
      <Label x={at[0]} y={at[1] + size * 0.35 * u} fontSize={size * u} fontFamily={serif} fontWeight="700" textAnchor="middle" fill={ink.paper}>
        {text}
      </Label>
    </G>
  );

  return (
    <View accessible={!onCounty} accessibilityRole="image" accessibilityLabel={describe} className="overflow-hidden rounded-card" style={{ width, height, backgroundColor: ink.sea }}>
      <Svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} width={width} height={height}>
        <Defs>
          <ClipPath id={`island${id}`}>
            <Path d={allLand()} />
          </ClipPath>
          {chosen ? (
            <ClipPath id={`chosen${id}`}>
              <Path d={chosen.d} />
            </ClipPath>
          ) : null}
        </Defs>
        <Art href={sea} {...everywhere} preserveAspectRatio="xMidYMid slice" />
        <Path d={allLand()} fill="none" stroke={ink.shore} strokeOpacity={0.22} strokeWidth={9 * u} strokeLinejoin="round" />
        <Path d={allLand()} fill="none" stroke={ink.shore} strokeOpacity={0.4} strokeWidth={3.5 * u} strokeLinejoin="round" />
        <Art href={land} {...everywhere} preserveAspectRatio="xMidYMid slice" clipPath={`url(#island${id})`} />
        {countyShapes().map((s) => {
          const lit = chosen ? false : walkedIn.has(s.name);
          return (
            <Path
              key={s.name}
              d={s.d}
              fill={lit ? ink.walked : ink.unwalked}
              fillOpacity={lit ? 0.14 : chosen ? 0.8 : 0.7}
              stroke={ink.hedge}
              strokeOpacity={0.75}
              strokeWidth={0.9 * u}
              strokeLinejoin="round"
              {...(onCounty ? { onPress: () => onCounty(s.name) } : {})}
            />
          );
        })}
        {chosen ? (
          <>
            <Art href={land} {...everywhere} preserveAspectRatio="xMidYMid slice" clipPath={`url(#chosen${id})`} />
            {walkedIn.has(chosen.name) ? null : <Path d={chosen.d} fill={ink.unwalked} fillOpacity={0.45} />}
            <Path d={chosen.d} fill="none" stroke={ink.ink} strokeOpacity={0.3} strokeWidth={6 * u} strokeLinejoin="round" />
            <Path d={chosen.d} fill="none" stroke={ink.paper} strokeWidth={2.6 * u} strokeLinejoin="round" />
          </>
        ) : null}
        {walks.map(({ walk, line }) => (
          <G key={walk.island}>
            <Polyline points={line.ahead} fill="none" stroke={ink.paper} strokeWidth={2 * u} strokeDasharray={`${0.1 * u} ${5 * u}`} strokeLinecap="round" />
            {distanceM > 0 ? (
              <>
                <Polyline points={line.walked} fill="none" stroke={ink.ink} strokeOpacity={0.35} strokeWidth={5 * u} strokeLinecap="round" strokeLinejoin="round" />
                <Polyline points={line.walked} fill="none" stroke={ink.paper} strokeWidth={3 * u} strokeLinecap="round" strokeLinejoin="round" />
              </>
            ) : null}
          </G>
        ))}
        {scenery.map((s, i) => {
          const [x, y] = project(s);
          if (chosen && Math.abs(x - chosen.label[0]) < (chosen.name.length * 8 + 22) * u && Math.abs(y - 8 * u - chosen.label[1]) < 34 * u) return null;
          const piece = art[s.kind];
          const w = prop * (s.size ?? 1) * Math.min(1, piece.ratio) * u;
          const h = w / piece.ratio;
          return <Art key={i} href={piece.src} x={x - w / 2} y={y - h * 0.8} width={w} height={h} pointerEvents="none" />;
        })}
        {chosen
          ? name(chosen.name, chosen.label, Math.min(30, (width * 0.8) / (chosen.name.length * 0.54)))
          : named.map((c) => name(c.name, c.label, NAME_PT))}
        {walks.map(({ walk }) => {
          const first = walk.stops[0]!;
          const last = walk.stops[walk.stops.length - 1]!;
          const british = walk.island === "Britain";
          return (
            <G key={walk.island}>
              {sign(first.name, project(first), british ? 4 : 12, british)}
              {sign(last.name, project(last), -12, true)}
            </G>
          );
        })}
        {walks.map(({ walk, line }) => (
          <G key={walk.island}>
            <Circle cx={line.at[0]} cy={line.at[1] - 13 * u} r={11 * u} fill={ink.gold} fillOpacity={0.3} />
            <G transform={`translate(${line.at[0]} ${line.at[1]}) scale(${u})`}>
              <Path d="M0 0C-6.5 -8.5 -8.5 -11.5 -8.5 -14.5A8.5 8.5 0 1 1 8.5 -14.5C8.5 -11.5 6.5 -8.5 0 0Z" fill={ink.gold} stroke={ink.goldEdge} strokeWidth={1.2} />
              <Circle cx={0} cy={-14.5} r={3.4} fill={ink.paper} />
            </G>
          </G>
        ))}
      </Svg>
      {walks.map(({ walk, line }) => (
        <Pulse key={walk.island} left={(line.at[0] - view.x) / u} top={(line.at[1] - view.y) / u - 14.5} />
      ))}
    </View>
  );
}

/** Both islands, with the counties walked in brought to life and the long walk drawn as far as it has been walked. */
export function IrelandMap({ counties, distanceM, onCounty }: { counties: readonly string[]; distanceM: number; onCounty?: (name: string) => void }) {
  const names = [...counties].sort();
  // Sized in points: a drawing sized by percentage is cut short in some views.
  const width = Math.min(useWindowDimensions().width - 2 * space.margin, 420);
  return (
    <View className="mx-margin items-center">
      <MapScene
        view={ISLAND}
        width={width}
        walkedIn={new Set(counties)}
        distanceM={distanceM}
        onCounty={onCounty}
        describe={names.length ? `Map of Ireland and Britain. Counties you have walked in: ${names.join(", ")}.` : "Map of Ireland and Britain. No counties walked in yet."}
      />
    </View>
  );
}
