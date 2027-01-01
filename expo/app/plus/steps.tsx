import { Image } from "expo-image";
import { Linking, Platform, Pressable, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { MemberScreen } from "@/components/MemberScreen";
import { Button } from "@/components/ui/Button";
import { tick } from "@/lib/haptics";
import { useSteps } from "@/lib/steps";
import { progress, roughKm, STEP_GOALS } from "@/lib/steps-rule";
import { hairline, useAppColorScheme, useThemeColors } from "@/lib/theme";

const SIZE = 232;
const STROKE = 16;

function Ring({ steps, goal }: { steps: number | null; goal: number }) {
  const c = useThemeColors();
  const r = (SIZE - STROKE) / 2;
  const round = 2 * Math.PI * r;
  const filled = steps === null ? 0 : progress(steps, goal);
  return (
    <View
      accessible
      accessibilityLabel={steps === null ? "Reading your steps" : `${steps.toLocaleString("en-IE")} steps today, goal ${goal.toLocaleString("en-IE")}`}
      className="items-center justify-center self-center"
      style={{ width: SIZE, height: SIZE }}
    >
      <Svg width={SIZE} height={SIZE} style={{ position: "absolute" }}>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={r} stroke={c.muted} strokeWidth={STROKE} fill="none" />
        {filled > 0 ? (
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={r}
            stroke={c.primary}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${round * filled} ${round}`}
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        ) : null}
      </Svg>
      {steps === null ? (
        <View className="h-[40px] w-[110px] rounded-full bg-muted" />
      ) : (
        <Text className="text-[52px] font-extrabold text-foreground" style={{ lineHeight: 62, letterSpacing: -1, fontVariant: ["tabular-nums"] }}>
          {steps.toLocaleString("en-IE")}
        </Text>
      )}
      <Text className="text-[15px] text-muted-foreground">of {goal.toLocaleString("en-IE")} steps</Text>
    </View>
  );
}

function Line({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View className="min-h-[52px] flex-row items-center justify-between gap-inset border-border px-inset" style={{ borderBottomWidth: last ? 0 : hairline }}>
      <Text className="text-[17px] text-foreground">{label}</Text>
      <Text className="flex-1 text-right text-[17px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
    </View>
  );
}

function Notice({ title, body, action, onPress }: { title: string; body: string; action?: string; onPress?: () => void }) {
  return (
    <View className="mx-margin gap-item rounded-[28px] bg-card p-margin">
      <Text accessibilityRole="header" className="text-[22px] font-extrabold text-primary">
        {title}
      </Text>
      <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
        {body}
      </Text>
      {action && onPress ? (
        <Button className="min-h-[52px] rounded-full" onPress={onPress}>
          {action}
        </Button>
      ) : null}
    </View>
  );
}

// The owner's signature from the opening film, closing the screen under the goal: a transparent
// PNG (1142 x 321) drawn in the intro green, so only dark mode tints it.
function Signature() {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  return (
    <Image
      source={require("../../assets/intro/slainte-wordmark.png")}
      accessibilityLabel="Sláinte"
      contentFit="contain"
      tintColor={scheme === "dark" ? c.foreground : undefined}
      style={{ width: 214, height: 60, alignSelf: "center", marginTop: 36, marginBottom: 12 }}
    />
  );
}

function Counter() {
  const { state, steps, goal, setGoal, allow } = useSteps();

  if (state === "unavailable") {
    return <Notice title="No step sensor here" body="Step counting uses the motion sensor in a phone, and this device does not have one Sláinte can read." />;
  }
  if (state === "ask") {
    return (
      <Notice
        title="Count your steps"
        body="Sláinte reads today's steps from this phone's motion sensor. Your steps stay on this phone, apart from this week's counts, which go with a message to Ask Sláinte so it can answer."
        action="Continue"
        onPress={() => void allow()}
      />
    );
  }
  if (state === "denied") {
    return (
      <Notice
        title="Steps are switched off"
        body="Sláinte is not allowed to read your steps. Turn on motion and fitness access for Sláinte in the phone's settings, then come back."
        action="Open settings"
        onPress={() => void Linking.openSettings().catch(() => {})}
      />
    );
  }

  const left = steps === null ? null : Math.max(0, goal - steps);
  return (
    <View>
      <Ring steps={state === "counting" ? steps : null} goal={goal} />
      <View className="mx-margin mb-group mt-group overflow-hidden rounded-card bg-card">
        <Line label="Distance" value={steps === null ? "" : `About ${roughKm(steps).toLocaleString("en-IE")} km`} />
        <Line label="To go" value={left === null ? "" : left === 0 ? "Goal reached" : `${left.toLocaleString("en-IE")} steps`} last />
      </View>
      <Text accessibilityRole="header" className="mx-margin mb-item px-inset text-[15px] font-semibold text-muted-foreground">
        Daily goal
      </Text>
      <View accessibilityRole="radiogroup" className="mx-margin mb-item flex-row gap-inline rounded-card bg-card p-inline">
        {STEP_GOALS.map((g) => {
          const on = g === goal;
          return (
            <Pressable
              key={g}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${g.toLocaleString("en-IE")} steps a day`}
              onPress={() => {
                if (on) return;
                tick();
                setGoal(g);
              }}
              className={on ? "min-h-[44px] flex-1 items-center justify-center rounded-control bg-primary" : "min-h-[44px] flex-1 items-center justify-center rounded-control active:bg-secondary"}
            >
              <Text className={on ? "text-[15px] font-bold text-primary-foreground" : "text-[15px] font-semibold text-foreground"} style={{ fontVariant: ["tabular-nums"] }}>
                {g.toLocaleString("en-IE")}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {Platform.OS === "android" ? (
        <Text className="mx-margin px-inset text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
          On this phone, steps are counted while Sláinte is open.
        </Text>
      ) : null}
      <Signature />
    </View>
  );
}

// Today's steps against a daily goal, read from the phone's own motion sensor. Part of Sláinte+.
export default function StepsScreen() {
  return (
    <MemberScreen title="Step counter" lead="Today's steps, from this phone." back="Account">
      {() => <Counter />}
    </MemberScreen>
  );
}
