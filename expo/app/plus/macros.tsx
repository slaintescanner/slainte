import AsyncStorage from "@react-native-async-storage/async-storage";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { Keyboard, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MemberScreen } from "@/components/MemberScreen";
import { Input } from "@/components/ui/Input";
import { getMyTargets, saveMyTargets } from "@/lib/api.gen";
import { tick } from "@/lib/haptics";
import { isBackendAvailable } from "@/lib/lovable-api";
import { ACTIVITIES, ACTIVITY_ORDER, BODY_GOAL_ORDER, BODY_GOALS, DEFAULT_MACRO_PREFS, type Details, type HeightUnit, type MacroPrefs, macroTargets, parseMacroPrefs, prefsFromAccount, readDetails, SEX_LABEL, SEXES } from "@/lib/macros";
import { gramsFor, MEAL_FOODS, MEAL_OPTIONS, type WeightUnit } from "@/lib/protein";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

const KEY = "slainte.macros.v1";
const OLD_PROTEIN_KEY = "slainte.protein.v1";
const WEIGHT_UNITS: WeightUnit[] = ["kg", "lb"];
const HEIGHT_UNITS: HeightUnit[] = ["cm", "ft"];
const number = (n: number) => n.toLocaleString("en-IE");
const tabular = { fontVariant: ["tabular-nums" as const] };

function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="mx-margin mb-item px-inset text-[15px] font-semibold text-muted-foreground">
      {children}
    </Text>
  );
}

function Segments<T extends string | number>({ options, value, text, label, onChange }: { options: readonly T[]; value: T | null; text?: (o: T) => string; label: (o: T) => string; onChange: (o: T) => void }) {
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
            <Text className={on ? "text-[15px] font-bold text-primary-foreground" : "text-[15px] font-semibold text-foreground"}>{text ? text(o) : o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** One line of the About you group: its name, then what the person fills in. */
function Field({ label, last, children }: { label: string; last?: boolean; children: React.ReactNode }) {
  return (
    <View className="min-h-[68px] flex-row items-center gap-item border-border px-inset py-stack" style={{ borderBottomWidth: last ? 0 : hairline }}>
      <Text className="w-[64px] text-[17px] text-foreground">{label}</Text>
      <View className="min-w-0 flex-1 flex-row items-center justify-end gap-item">{children}</View>
    </View>
  );
}

function Choices<T extends string>({ options, value, title, detail, onChange }: { options: readonly T[]; value: T; title: (o: T) => string; detail?: (o: T) => string; onChange: (o: T) => void }) {
  const c = useThemeColors();
  return (
    <View accessibilityRole="radiogroup" className="mx-margin mb-group overflow-hidden rounded-card bg-card">
      {options.map((o, i) => {
        const on = o === value;
        return (
          <Pressable
            key={o}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => {
              if (on) return;
              tick();
              onChange(o);
            }}
            className="min-h-[52px] flex-row items-center gap-item border-border px-inset py-stack active:bg-secondary"
            style={{ borderBottomWidth: i === options.length - 1 ? 0 : hairline }}
          >
            <View className="min-w-0 flex-1">
              <Text className={on ? "text-[17px] font-bold text-primary" : "text-[17px] text-foreground"}>{title(o)}</Text>
              {detail ? <Text className="text-[15px] text-muted-foreground">{detail(o)}</Text> : null}
            </View>
            {on ? <SymbolView {...symbolProps("checkmark", { android: "check" })} tintColor={c.primary} size={18} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

function Amount({ label, grams, last }: { label: string; grams: number; last?: boolean }) {
  return (
    <View className="min-h-[52px] flex-row items-center justify-between gap-inset border-border px-inset" style={{ borderBottomWidth: last ? 0 : hairline }}>
      <Text className="flex-1 text-[17px] text-foreground">{label}</Text>
      <Text className="text-[17px] font-bold text-primary" style={tabular}>
        {number(grams)} g
      </Text>
    </View>
  );
}

/** What the pinned line under the page says: the answer, or what is still missing. */
type Summary = { calories: number; protein: number; carbs: number; fat: number } | { message: string };

function Calculator({ onSummary, onAnswerEnd }: { onSummary: (s: Summary | null) => void; onAnswerEnd: (y: number) => void }) {
  const c = useThemeColors();
  const place = useRef({ top: 0, answer: 0 });
  const placed = () => onAnswerEnd(place.current.top + place.current.answer);
  const [prefs, setPrefs] = useState<MacroPrefs>(DEFAULT_MACRO_PREFS);
  const [read, setRead] = useState(false);
  // "saved" once the account holds these details, "failed" when the last try did not get through.
  const [account, setAccount] = useState<"idle" | "saved" | "failed">("idle");
  const pending = useRef<{ timer: ReturnType<typeof setTimeout>; details: Details } | null>(null);
  const live = useRef(true);

  const send = (details: Details) => {
    if (!isBackendAvailable()) return;
    saveMyTargets(details)
      .then(() => live.current && setAccount("saved"))
      .catch(() => live.current && setAccount("failed"));
  };

  // Saves a moment after the last change, so typing a weight sends one copy, not one per digit.
  const queue = (next: MacroPrefs) => {
    if (pending.current) clearTimeout(pending.current.timer);
    pending.current = null;
    const details = readDetails(next);
    if (!details.ok) return;
    const timer = setTimeout(() => {
      pending.current = null;
      send(details.value);
    }, 1200);
    pending.current = { timer, details: details.value };
  };

  // Last time's details come from this phone first, then from the account on a new phone.
  useEffect(() => {
    live.current = true;
    (async () => {
      let saved = DEFAULT_MACRO_PREFS;
      try {
        const [[, mine], [, old]] = (await AsyncStorage.multiGet([KEY, OLD_PROTEIN_KEY])) as [[string, string | null], [string, string | null]];
        saved = parseMacroPrefs(mine, old);
      } catch {
        // Nothing kept on this phone yet.
      }
      if (!live.current) return;
      setPrefs(saved);
      setRead(true);
      if (readDetails(saved).ok) {
        queue(saved);
        return;
      }
      if (!isBackendAvailable()) return;
      try {
        const { details } = await getMyTargets();
        const kept = details ? prefsFromAccount(details) : null;
        if (!kept || !live.current) return;
        setPrefs(kept);
        setAccount("saved");
        AsyncStorage.setItem(KEY, JSON.stringify(kept)).catch(() => {});
      } catch {
        // The calculator still works from what is typed here.
      }
    })();
    return () => {
      live.current = false;
      // Leaving the screen mid-wait still sends the last details.
      if (pending.current) {
        clearTimeout(pending.current.timer);
        send(pending.current.details);
        pending.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const change = (patch: Partial<MacroPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
    queue(next);
  };

  const details = readDetails(prefs);
  const targets = details.ok ? macroTargets(details.value) : null;
  const result = targets?.ok ? targets : null;

  const line = read ? (result ? `${result.calories}/${result.protein}/${result.carbs}/${result.fat}` : details.ok ? "Check your details to see your targets." : details.message) : null;
  useEffect(() => {
    if (line === null) onSummary(null);
    else if (result)
      onSummary({
        calories: result.calories,
        protein: result.protein,
        carbs: result.carbs,
        fat: result.fat,
      });
    else onSummary({ message: line });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line]);

  return (
    <View
      onLayout={(e) => {
        place.current.top = e.nativeEvent.layout.y;
        placed();
      }}
    >
      <Heading>About you</Heading>
      <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
        <Field label="Sex">
          <View className="w-[200px]">
            <Segments options={SEXES} value={prefs.sex} text={(s) => SEX_LABEL[s]} label={(s) => SEX_LABEL[s]} onChange={(sex) => change({ sex })} />
          </View>
        </Field>
        <Field label="Age">
          <Input className="w-[200px] text-[17px]" value={prefs.age} onChangeText={(t) => change({ age: t.replace(/[^\d]/g, "").slice(0, 3) })} keyboardType="number-pad" inputMode="numeric" returnKeyType="done" placeholder="34" placeholderTextColor={c.mutedForeground} accessibilityLabel="Your age in years" />
        </Field>
        <Field label="Height">
          <Input
            className="min-w-0 flex-1 text-[17px]"
            value={prefs.height}
            onChangeText={(t) => change({ height: t.slice(0, 8) })}
            keyboardType={prefs.heightUnit === "cm" ? "decimal-pad" : Platform.OS === "ios" ? "numbers-and-punctuation" : "default"}
            returnKeyType="done"
            placeholder={prefs.heightUnit === "cm" ? "178" : "5'10"}
            placeholderTextColor={c.mutedForeground}
            accessibilityLabel={`Your height in ${prefs.heightUnit === "cm" ? "centimetres" : "feet and inches"}`}
          />
          <View className="w-[112px]">
            <Segments options={HEIGHT_UNITS} value={prefs.heightUnit} label={(u) => (u === "cm" ? "Centimetres" : "Feet and inches")} onChange={(heightUnit) => change({ heightUnit })} />
          </View>
        </Field>
        <Field label="Weight" last>
          <Input className="min-w-0 flex-1 text-[17px]" value={prefs.weight} onChangeText={(t) => change({ weight: t.slice(0, 8) })} keyboardType="decimal-pad" inputMode="decimal" returnKeyType="done" placeholder={prefs.unit === "kg" ? "72" : "160"} placeholderTextColor={c.mutedForeground} accessibilityLabel={`Your weight in ${prefs.unit === "kg" ? "kilograms" : "pounds"}`} />
          <View className="w-[112px]">
            <Segments options={WEIGHT_UNITS} value={prefs.unit} label={(u) => (u === "kg" ? "Kilograms" : "Pounds")} onChange={(unit) => change({ unit })} />
          </View>
        </Field>
      </View>

      <View
        onLayout={(e) => {
          place.current.answer = e.nativeEvent.layout.y + e.nativeEvent.layout.height;
          placed();
        }}
      >
        <View className="mb-group items-center gap-inline px-margin">
          {result ? (
            <>
              <View className="flex-row items-baseline gap-stack" accessible accessibilityLabel={`${result.calories} calories a day`}>
                <Text className="text-[64px] font-extrabold text-primary" style={{ lineHeight: 76, letterSpacing: -1.5, ...tabular }}>
                  {number(result.calories)}
                </Text>
                <Text className="text-[22px] font-bold text-primary">kcal a day</Text>
              </View>
              <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23, ...tabular }}>
                {result.floored ? "This is the lowest Sláinte suggests. A GP or dietitian can guide anything lower." : prefs.goal === "maintain" ? "About what you burn on a typical day." : `You burn about ${number(result.maintenance)} kcal on a typical day.`}
              </Text>
            </>
          ) : (
            <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
              {read ? (details.ok ? "Check your details to see your targets." : details.message) : " "}
            </Text>
          )}
        </View>

        {result ? (
          <>
            <Heading>Each day</Heading>
            <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
              <Amount label="Protein" grams={result.protein} />
              <Amount label="Carbs" grams={result.carbs} />
              <Amount label="Fat" grams={result.fat} last />
            </View>
          </>
        ) : null}
      </View>

      <Heading>How active you are</Heading>
      <Choices options={ACTIVITY_ORDER} value={prefs.activity} title={(a) => ACTIVITIES[a].label} detail={(a) => ACTIVITIES[a].detail} onChange={(activity) => change({ activity })} />

      <Heading>Your goal</Heading>
      <Choices options={BODY_GOAL_ORDER} value={prefs.goal} title={(g) => BODY_GOALS[g]} onChange={(goal) => change({ goal })} />

      <Heading>Meals a day</Heading>
      <View className="mx-margin mb-group gap-item rounded-card bg-card p-inset">
        <Segments options={MEAL_OPTIONS} value={prefs.meals as (typeof MEAL_OPTIONS)[number]} label={(m) => `${m} meals a day`} onChange={(meals) => change({ meals })} />
        {result ? (
          <Text className="text-[17px] text-foreground" style={tabular}>
            About {number(result.perMeal.calories)} kcal and {result.perMeal.protein} g of protein at each meal.
          </Text>
        ) : null}
      </View>

      {result ? (
        <>
          <Heading>{`${result.perMeal.protein} g of protein is about`}</Heading>
          <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
            {MEAL_FOODS.map((f, i) => (
              <Amount key={f.food} label={f.food} grams={gramsFor(result.perMeal.protein, f.per100)} last={i === MEAL_FOODS.length - 1} />
            ))}
          </View>
        </>
      ) : null}

      <Text className="mx-margin px-inset text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
        A guide for healthy adults, not medical advice. {account === "failed" ? "Your details could not be saved to your account just now. They are kept on this phone." : "Your details are saved to your Sláinte account."}
      </Text>
    </View>
  );
}

// Calories, protein, carbs and fat for the day, as a Sláinte+ tool. It replaced the protein calculator.
export default function MacrosScreen() {
  const insets = useSafeAreaInsets();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [typing, setTyping] = useState(false);
  // True once the answer has scrolled off the top of the page.
  const [past, setPast] = useState(false);
  const answerEnd = useRef(Number.POSITIVE_INFINITY);

  useEffect(() => {
    const ios = Platform.OS === "ios";
    const shown = Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", () => setTyping(true));
    const hidden = Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", () => setTyping(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  // The answer sits under the details. While the keyboard covers it, or it has scrolled away,
  // the same answer stays in view here, so filling in the last field always shows a result.
  const pinned = summary && (typing || past) ? summary : null;

  return (
    <MemberScreen
      title="Calorie and macro calculator"
      lead="Your daily calories, protein, carbs and fat."
      back="Account"
      onScrollY={(y) => setPast(y > answerEnd.current)}
      footer={() =>
        pinned ? (
          <View testID="macro-summary" accessibilityLiveRegion="polite" className="border-border bg-card px-margin pt-stack" style={{ borderTopWidth: hairline, paddingBottom: typing ? 10 : insets.bottom + 10 }}>
            {"message" in pinned ? (
              <Text className="text-center text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
                {pinned.message}
              </Text>
            ) : (
              <View className="flex-row items-center gap-item">
                <Text className="text-[20px] font-extrabold text-primary" style={tabular}>
                  {number(pinned.calories)} kcal
                </Text>
                <Text className="min-w-0 flex-1 text-right text-[15px] text-foreground" style={{ lineHeight: 20, ...tabular }}>
                  Protein {number(pinned.protein)} g, carbs {number(pinned.carbs)} g, fat {number(pinned.fat)} g
                </Text>
              </View>
            )}
          </View>
        ) : null
      }
    >
      {() => (
        <Calculator
          onSummary={setSummary}
          onAnswerEnd={(y) => {
            answerEnd.current = y;
          }}
        />
      )}
    </MemberScreen>
  );
}
