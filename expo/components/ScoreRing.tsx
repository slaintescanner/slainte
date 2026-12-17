import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { type Band, bandColor, bandInk } from "@/lib/bands";
import { useThemeColors } from "@/lib/theme";

/** The Sláinte Score as a ring filled to the score, in its band colour. */
export function ScoreRing({ score, band, size = 148 }: { score: number | null; band: Band | null; size?: number }) {
  const c = useThemeColors();
  const stroke = Math.round(size * 0.085);
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const filled = score === null ? 0 : Math.max(0.02, Math.min(1, score / 100));
  return (
    <View
      accessible
      accessibilityLabel={score === null ? "Not scored" : `Sláinte Score ${score} out of 100, ${band ?? ""}`}
      style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
    >
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.muted} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={bandColor(band)}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference * filled} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={{ fontSize: size * 0.36, lineHeight: size * 0.42, fontWeight: "800", color: c.foreground, fontVariant: ["tabular-nums"] }}>
        {score === null ? "?" : score}
      </Text>
    </View>
  );
}

/** The small score mark on a row. */
export function ScoreBadge({ score, band }: { score: number | null; band: Band | null }) {
  if (score === null) return null;
  return (
    <View
      accessible
      accessibilityLabel={`Score ${score}, ${band ?? ""}`}
      style={{ minWidth: 44, height: 32, borderRadius: 16, paddingHorizontal: 10, alignItems: "center", justifyContent: "center", backgroundColor: bandColor(band) }}
    >
      <Text style={{ fontSize: 15, fontWeight: "800", color: bandInk(band), fontVariant: ["tabular-nums"] }}>{score}</Text>
    </View>
  );
}
