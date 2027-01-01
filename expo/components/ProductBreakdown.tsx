import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import type { GetProductOutput } from "@/lib/api.gen";
import { bandColor } from "@/lib/bands";
import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

type Product = NonNullable<GetProductOutput["product"]>;
type Breakdown = NonNullable<Product["breakdown"]>;
type View_ = Breakdown["views"][number];
type Row = View_["good"][number];

const concernBand = { none: "Excellent", low: "Good", moderate: "Poor", high: "Bad" } as const;

/** The site's risk dots: green, yellow, orange, red; grey for anything it does not know. */
export function concernColor(concern: string): string {
  return bandColor(concernBand[concern as keyof typeof concernBand] ?? null);
}

// The site's row icons, as the nearest system symbols.
const icons = {
  energy: symbolProps("flame", { android: "local_fire_department" }),
  sugars: symbolProps("cube", { android: "cookie" }),
  saturatedFat: symbolProps("drop", { android: "water_drop" }),
  fat: symbolProps("drop", { android: "water_drop" }),
  salt: symbolProps("fork.knife", { android: "soup_kitchen" }),
  fibre: symbolProps("leaf", { android: "eco" }),
  carbs: symbolProps("leaf", { android: "eco" }),
  protein: symbolProps("dumbbell", { android: "fitness_center" }),
  additives: symbolProps("flask", { android: "science" }),
  glutenFree: symbolProps("checkmark.seal", { android: "verified" }),
} as const;

function RowIcon({ name, size }: { name: string; size: number }) {
  const c = useThemeColors();
  const icon = icons[name as keyof typeof icons];
  if (!icon) return null;
  return <SymbolView {...icon} tintColor={c.mutedForeground} size={size} />;
}

/** Protein, carbs and fat at a glance, straight from the pack. */
function MacroStrip({ view }: { view: View_ }) {
  return (
    <View accessible accessibilityLabel={`${view.label}: ${view.macros.map((m) => `${m.label} ${m.value ?? "not listed"}`).join(", ")}`} className="flex-row gap-stack">
      {view.macros.map((m) => (
        <View key={m.key} className="flex-1 items-center gap-inline rounded-card bg-muted px-stack py-item">
          <View className="flex-row items-center gap-inline">
            <RowIcon name={m.key} size={15} />
            <Text className="text-[13px] font-semibold text-muted-foreground">{m.label}</Text>
          </View>
          {m.value === null ? (
            <Text className="text-[15px] font-semibold text-muted-foreground">Not listed</Text>
          ) : (
            <Text className="text-[22px] font-extrabold text-foreground" style={{ lineHeight: 27, fontVariant: ["tabular-nums"] }}>
              {m.value}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

function Line({ row, last }: { row: Row; last: boolean }) {
  return (
    <View
      accessible
      accessibilityLabel={`${row.label}, ${row.value}. ${row.verdict}${row.note ? `. ${row.note}` : ""}`}
      className="min-h-[52px] flex-row items-center gap-item border-border py-item"
      style={{ borderBottomWidth: last ? 0 : hairline }}
    >
      <RowIcon name={row.icon} size={22} />
      <View className="flex-1 gap-inline">
        <View className="flex-row flex-wrap items-center gap-stack">
          <Text className="text-[17px] font-bold text-foreground">{row.label}</Text>
          {row.note ? (
            <View className="rounded-full bg-[#48bb54]/15 px-[8px] py-[2px]">
              <Text className="text-[13px] font-bold text-[#1f7a2c] dark:text-[#8be093]">{row.note}</Text>
            </View>
          ) : null}
        </View>
        <Text className="text-[15px] text-muted-foreground">{row.verdict}</Text>
        {row.daily ? <Text className="text-[13px] text-muted-foreground">{row.daily}</Text> : null}
      </View>
      <Text className="text-[17px] font-bold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {row.value}
      </Text>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: concernColor(row.concern) }} />
    </View>
  );
}

// The site's inner boxes: a soft outline round each group of rows.
const box = "rounded-[16px] border border-border px-inset";

function Group({ title, tone, rows, empty }: { title: string; tone: "good" | "watch"; rows: Row[]; empty: string }) {
  return (
    <View className={`mt-item pt-item ${box}`}>
      <View style={{ borderBottomWidth: 2, borderBottomColor: tone === "good" ? "#48bb54" : "#fa8615", paddingBottom: 8 }}>
        <Text
          accessibilityRole="header"
          className={tone === "good" ? "text-[15px] font-bold text-[#1f7a2c] dark:text-[#8be093]" : "text-[15px] font-bold text-[#a85300] dark:text-[#ffb46b]"}
        >
          {title}
        </Text>
      </View>
      {rows.length === 0 ? <Text className="py-item text-[15px] text-muted-foreground">{empty}</Text> : rows.map((r, i) => <Line key={r.key} row={r} last={i === rows.length - 1} />)}
    </View>
  );
}

type AdditiveNote = NonNullable<Breakdown["additiveList"]>[number];

/** One additive in plain words: its name, what it does in the food, how much attention it deserves and why. */
function AdditiveCard({ item }: { item: AdditiveNote }) {
  const color = concernColor(item.concern);
  return (
    <View
      accessible
      accessibilityLabel={`${item.name}. ${item.level}${item.role ? `, ${item.role}` : ""}. ${[item.explanation, ...item.notes].join(" ")}`}
      className="gap-inline rounded-[12px] bg-background p-item"
      style={{ borderWidth: 1, borderColor: color }}
    >
      <Text className="text-[17px] font-bold text-foreground">{item.name}</Text>
      <View className="flex-row flex-wrap items-center gap-stack">
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
        <Text className="text-[13px] font-bold text-foreground">{item.level}</Text>
        {item.role ? <Text className="text-[13px] text-muted-foreground">{item.role}</Text> : null}
      </View>
      <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
        {item.explanation}
      </Text>
      {item.notes.map((note) => (
        <Text key={note} className="text-[13px] text-muted-foreground" style={{ lineHeight: 19 }}>
          {note}
        </Text>
      ))}
    </View>
  );
}

/** The Additives row. With additives on the label it is a button that opens an explanation of each one, as on the site. */
function Additives({ row, list, flagged }: { row: Row; list: AdditiveNote[]; flagged: Product["flagged"] }) {
  const c = useThemeColors();
  const [open, setOpen] = useState(false);
  if (list.length === 0) {
    return (
      <View className={`mt-item ${box}`}>
        <Line row={row} last />
        {flagged.map((f, i) => (
          <Flag key={`${f.name}-${i}`} flag={f} />
        ))}
      </View>
    );
  }
  return (
    <View className={`mt-item ${box}`}>
      <Pressable
        testID="additives-toggle"
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`Additives, ${row.value}. ${row.verdict}`}
        accessibilityHint={open ? "Hides the explanations" : "Explains each additive"}
        onPress={() => {
          tick();
          setOpen((v) => !v);
        }}
        className="flex-row items-center gap-stack active:opacity-60"
      >
        <View className="flex-1">
          <Line row={row} last />
        </View>
        <SymbolView {...symbolProps(open ? "chevron.up" : "chevron.down")} tintColor={c.mutedForeground} size={16} />
      </Pressable>
      {open ? (
        <View testID="additives-list" className="gap-stack pb-inset">
          {list.map((item) => (
            <AdditiveCard key={item.name} item={item} />
          ))}
        </View>
      ) : (
        flagged.map((f, i) => <Flag key={`${f.name}-${i}`} flag={f} />)
      )}
    </View>
  );
}

/**
 * The site's macro strip and "What's inside" for a food: the good, what to watch,
 * and the additives, read per 100 g or per serving when the pack states one.
 */
export function FoodBreakdown({ breakdown, summary, writing = false, flagged }: { breakdown: Breakdown; summary: string | null; /** The summary is being written for the first time. */ writing?: boolean; flagged: Product["flagged"] }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const key = chosen ?? breakdown.opens;
  const view = breakdown.views.find((v) => v.key === key) ?? breakdown.views[0];
  if (!view) return null;
  return (
    <View className="mt-inset gap-inset px-margin">
      <MacroStrip view={view} />
      {summary ? (
        <View testID="product-summary" className="rounded-card bg-muted p-inset">
          <Text className="text-[17px] text-foreground" style={{ lineHeight: 23 }}>
            {summary}
          </Text>
        </View>
      ) : writing ? (
        <View accessibilityLabel="Writing the summary" className="gap-2 rounded-card bg-muted p-inset">
          <View className="h-[14px] w-11/12 rounded-full bg-foreground/10" />
          <View className="h-[14px] w-2/3 rounded-full bg-foreground/10" />
        </View>
      ) : null}
      <View className="rounded-card border border-border bg-card p-inset">
        <View className="flex-row flex-wrap items-center justify-between gap-stack">
          <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground">
            What's inside
          </Text>
          {breakdown.views.length > 1 ? (
            <View accessibilityRole="radiogroup" className="flex-row rounded-full bg-muted p-[2px]">
              {breakdown.views.map((v) => {
                const on = v.key === view.key;
                return (
                  <Pressable
                    key={v.key}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    onPress={() => {
                      if (on) return;
                      tick();
                      setChosen(v.key);
                    }}
                    className={on ? "min-h-[44px] items-center justify-center rounded-full bg-foreground px-inset" : "min-h-[44px] items-center justify-center rounded-full px-inset active:opacity-60"}
                  >
                    <Text className={on ? "text-[13px] font-bold text-background" : "text-[13px] font-bold text-muted-foreground"}>{v.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <Text className="text-[13px] font-bold text-muted-foreground">{view.label}</Text>
          )}
        </View>
        {view.note ? <Text className="pt-inline text-[13px] text-muted-foreground">{view.note}</Text> : null}
        <Group title="The Good Stuff" tone="good" rows={view.good} empty="Nothing stands out here." />
        <Group title="Watch out for" tone="watch" rows={view.watch} empty="Nothing significant." />
        {breakdown.additives ? <Additives row={breakdown.additives} list={breakdown.additiveList ?? []} flagged={flagged} /> : null}
      </View>
    </View>
  );
}

const concernLabel: Record<string, string> = { high: "High concern", moderate: "Worth watching", low: "Low concern" };

export function Flag({ flag }: { flag: Product["flagged"][number] }) {
  return (
    <View className="flex-row gap-item py-stack">
      <View style={{ width: 10, height: 10, borderRadius: 5, marginTop: 7, backgroundColor: concernColor(flag.concern) }} />
      <View className="flex-1">
        <Text className="text-[17px] font-semibold text-foreground">{flag.name}</Text>
        <Text className="text-[13px] font-semibold text-muted-foreground">{concernLabel[flag.concern] ?? "Flagged"}</Text>
        <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
          {flag.note}
        </Text>
      </View>
    </View>
  );
}

/** Care and supplements: how many ingredients sit at each risk level, then the ones worth knowing. */
export function IngredientTally({ tally, flagged }: { tally: NonNullable<Product["tally"]>; flagged: Product["flagged"] }) {
  return (
    <View className="mx-margin mt-inset rounded-card border border-border bg-card p-inset">
      <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground">
        What's inside
      </Text>
      <Text className="pt-inline text-[15px] text-muted-foreground">
        {tally.total} ingredient{tally.total === 1 ? "" : "s"} on the label
      </Text>
      <View className="pt-stack">
        {tally.rows.map((r, i) => (
          <View key={r.label} className="min-h-[44px] flex-row items-center gap-item border-border" style={{ borderBottomWidth: i === tally.rows.length - 1 ? 0 : hairline }}>
            <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: concernColor(r.concern) }} />
            <Text className="flex-1 text-[17px] font-semibold text-foreground">{r.label}</Text>
            <Text className="text-[17px] font-bold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {r.count}
            </Text>
          </View>
        ))}
      </View>
      {flagged.length > 0 ? (
        <View className="mt-stack border-border pt-stack" style={{ borderTopWidth: hairline }}>
          {flagged.map((f, i) => (
            <Flag key={`${f.name}-${i}`} flag={f} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** The scorer's own reasons, as on the site. */
export function WhyScore({ why }: { why: NonNullable<Product["why"]> }) {
  return (
    <View className="mx-margin mt-item flex-row gap-item rounded-card border border-border bg-[#48bb54]/10 p-inset">
      <View className="h-[40px] w-[40px] items-center justify-center rounded-[12px] bg-[#48bb54]/20">
        <SymbolView {...symbolProps("sparkles", { android: "auto_awesome" })} tintColor="#48bb54" size={22} />
      </View>
      <View className="flex-1">
        <Text accessibilityRole="header" className="text-[17px] font-bold text-foreground">
          {why.title}
        </Text>
        <View className="gap-stack pt-stack">
          {why.reasons.map((r) => (
            <Text key={r} className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
              {r}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}
