import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";

import { ProductRow, type RowProduct, RowSkeleton } from "@/components/ProductRow";
import { Scanner } from "@/components/Scanner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getProduct } from "@/lib/api.gen";
import { useScans } from "@/lib/history";
import { readable } from "@/lib/layout";
import { useTabInsets } from "@/lib/tab-insets";

// Real catalogue products shown until this phone has scans of its own.
const EXAMPLES = ["5099229003317", "5392001006354", "5099649004468"];
let exampleCache: RowProduct[] | null = null;

function open(barcode: string) {
  router.push({ pathname: "/product/[barcode]", params: { barcode } });
}

export default function ScanScreen() {
  const pad = useTabInsets();
  const { scans, loaded } = useScans();
  const [typed, setTyped] = useState("");
  const [examples, setExamples] = useState<RowProduct[] | null>(exampleCache);
  const digits = typed.replace(/\D/g, "");
  const valid = digits.length >= 6 && digits.length <= 14;
  const showExamples = loaded && scans.length === 0;

  useEffect(() => {
    if (!showExamples || exampleCache) return;
    let live = true;
    Promise.all(EXAMPLES.map((b) => getProduct({ barcode: b }).then((r) => r.product).catch(() => null))).then((found) => {
      const rows = found.filter((p) => p !== null);
      if (rows.length) exampleCache = rows;
      if (live) setExamples(rows);
    });
    return () => {
      live = false;
    };
  }, [showExamples]);

  const recent = scans.slice(0, 4);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingTop: pad.top + 12, paddingBottom: pad.bottom + 32 }}
      >
        <View className="px-margin">
          <Text accessibilityRole="header" className="text-[34px] font-extrabold text-foreground" style={{ lineHeight: 41, letterSpacing: -0.6 }}>
            Scan
          </Text>
          <Text className="mb-inset text-[15px] text-muted-foreground">Food, supplements and personal care.</Text>
          <Scanner onScan={open} />
          <View className="mt-inset flex-row items-center gap-stack">
            <Input
              className="flex-1"
              value={typed}
              onChangeText={setTyped}
              placeholder="Or type the barcode"
              keyboardType="number-pad"
              returnKeyType="done"
              accessibilityLabel="Barcode"
              onSubmitEditing={() => valid && open(digits)}
            />
            <Button disabled={!valid} className={valid ? "" : "opacity-40"} onPress={() => open(digits)}>
              Check
            </Button>
          </View>
        </View>

        <Text accessibilityRole="header" className="mb-stack mt-group px-margin text-[22px] font-bold text-foreground">
          {showExamples ? "Try one" : "Recent"}
        </Text>
        {!loaded || (showExamples && examples === null) ? (
          <>
            <RowSkeleton />
            <RowSkeleton />
            <RowSkeleton />
          </>
        ) : showExamples ? (
          examples && examples.length > 0 ? (
            examples.map((p) => <ProductRow key={p.barcode} product={p} />)
          ) : (
            <Text className="px-margin text-[15px] text-muted-foreground">Your scans will appear here.</Text>
          )
        ) : (
          recent.map((s) => <ProductRow key={s.barcode} product={s} />)
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
