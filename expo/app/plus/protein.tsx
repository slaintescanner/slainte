import AsyncStorage from "@react-native-async-storage/async-storage";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { MemberScreen } from "@/components/MemberScreen";
import { Input } from "@/components/ui/Input";
import { tick } from "@/lib/haptics";
import {
  calculateProtein,
  DEFAULT_PREFS,
  GOAL_ORDER,
  GOALS,
  gramsFor,
  MEAL_FOODS,
  MEAL_OPTIONS,
  parsePrefs,
  parseWeight,
  type ProteinPrefs,
  type WeightUnit,
} from "@/lib/protein";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

const KEY = "slainte.protein.v1";
const UNITS: WeightUnit[] = ["kg", "lb"];

function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="mx-margin mb-item px-inset text-[15px] font-semibold text-muted-foreground">
      {children}
    </Text>
  );
}

function Segments<T extends string | number>({ options, value, label, onChange }: { options: readonly T[]; value: T; label: (o: T) => string; onChange: (o: T) => void }) {
  return (
    <View accessibilityRole="radiogroup" className="flex-row gap-inline rounded-control bg-muted p-inline">
      {options.map((o) => {
        const on = o === value;
        return (
          <Pressable
            key={o}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={label(o)}
            onPress={() => {
              if (on) return;
              tick();
              onChange(o);
            }}
            className={on ? "min-h-[44px] min-w-[52px] flex-1 items-center justify-center rounded-control bg-primary" : "min-h-[44px] min-w-[52px] flex-1 items-center justify-center rounded-control active:bg-secondary"}
          >
            <Text className={on ? "text-[15px] font-bold text-primary-foreground" : "text-[15px] font-semibold text-foreground"}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Calculator() {
  const c = useThemeColors();
  const [prefs, setPrefs] = useState<ProteinPrefs>(DEFAULT_PREFS);
  const [read, setRead] = useState(false);

  // Last time's weight and goal are kept on this phone only.
  useEffect(() => {
    let on = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => on && setPrefs(parsePrefs(raw)))
      .catch(() => {})
      .finally(() => on && setRead(true));
    return () => {
      on = false;
    };
  }, []);

  const change = (patch: Partial<ProteinPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };

  const weight = parseWeight(prefs.weight, prefs.unit);
  const result = weight.ok ? calculateProtein(weight.kg, prefs.goal, prefs.meals) : null;

  return (
    <View>
      <View className="mb-group items-center gap-inline px-margin">
        {result ? (
          <>
            <View className="flex-row items-baseline gap-stack" accessible accessibilityLabel={`${result.target} grams of protein a day`}>
              <Text className="text-[64px] font-extrabold text-primary" style={{ lineHeight: 76, letterSpacing: -1.5, fontVariant: ["tabular-nums"] }}>
                {result.target}
              </Text>
              <Text className="text-[22px] font-bold text-primary">g a day</Text>
            </View>
            <Text className="text-center text-[17px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              Your range is {result.minimum} to {result.maximum} g
            </Text>
          </>
        ) : (
          <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
            {read ? weight.ok ? "" : weight.message : " "}
          </Text>
        )}
      </View>

      <Heading>Your weight</Heading>
      <View className="mx-margin mb-group flex-row items-center gap-item rounded-card bg-card p-inset">
        <Input
          className="min-w-0 flex-1 text-[17px]"
          value={prefs.weight}
          onChangeText={(text) => change({ weight: text.slice(0, 8) })}
          keyboardType="decimal-pad"
          inputMode="decimal"
          returnKeyType="done"
          placeholder={prefs.unit === "kg" ? "72" : "160"}
          placeholderTextColor={c.mutedForeground}
          accessibilityLabel={`Your weight in ${prefs.unit === "kg" ? "kilograms" : "pounds"}`}
        />
        <View className="w-[120px]">
          <Segments options={UNITS} value={prefs.unit} label={(u) => (u === "kg" ? "Kilograms" : "Pounds")} onChange={(unit) => change({ unit })} />
        </View>
      </View>

      <Heading>Your goal</Heading>
      <View accessibilityRole="radiogroup" className="mx-margin mb-group overflow-hidden rounded-card bg-card">
        {GOAL_ORDER.map((g, i) => {
          const on = g === prefs.goal;
          return (
            <Pressable
              key={g}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => {
                if (on) return;
                tick();
                change({ goal: g });
              }}
              className="min-h-[52px] flex-row items-center gap-item border-border px-inset active:bg-secondary"
              style={{ borderBottomWidth: i === GOAL_ORDER.length - 1 ? 0 : hairline }}
            >
              <Text className={on ? "flex-1 text-[17px] font-bold text-primary" : "flex-1 text-[17px] text-foreground"}>{GOALS[g].label}</Text>
              {on ? <SymbolView {...symbolProps("checkmark", { android: "check" })} tintColor={c.primary} size={18} /> : null}
            </Pressable>
          );
        })}
      </View>

      <Heading>Meals a day</Heading>
      <View className="mx-margin mb-group gap-item rounded-card bg-card p-inset">
        <Segments options={MEAL_OPTIONS} value={prefs.meals as (typeof MEAL_OPTIONS)[number]} label={(m) => `${m} meals a day`} onChange={(meals) => change({ meals })} />
        {result ? (
          <Text className="text-[17px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            About {result.perMeal} g of protein at each meal.
          </Text>
        ) : null}
      </View>

      {result ? (
        <>
          <Heading>{`${result.perMeal} g of protein is about`}</Heading>
          <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
            {MEAL_FOODS.map((f, i) => (
              <View
                key={f.food}
                className="min-h-[52px] flex-row items-center justify-between gap-inset border-border px-inset"
                style={{ borderBottomWidth: i === MEAL_FOODS.length - 1 ? 0 : hairline }}
              >
                <Text className="flex-1 text-[17px] text-foreground">{f.food}</Text>
                <Text className="text-[17px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
                  {gramsFor(result.perMeal, f.per100)} g
                </Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      <Text className="mx-margin px-inset text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
        A guide for healthy adults, not medical advice. Your weight stays on this phone.
      </Text>
    </View>
  );
}

// The site's protein calculator, as a Sláinte+ tool: weight and goal in, a daily protein target out.
export default function ProteinScreen() {
  return (
    <MemberScreen title="Protein calculator" lead="How much protein to aim for each day." back="Account">
      {() => <Calculator />}
    </MemberScreen>
  );
}
