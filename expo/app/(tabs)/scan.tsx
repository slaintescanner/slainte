import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";

import { Scanner } from "@/components/Scanner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { readable } from "@/lib/layout";
import { useTabInsets } from "@/lib/tab-insets";

function open(barcode: string) {
  router.push({ pathname: "/product/[barcode]", params: { barcode, scanned: "1" } });
}

export default function ScanScreen() {
  const pad = useTabInsets();
  const [typed, setTyped] = useState("");
  const digits = typed.replace(/\D/g, "");
  const valid = digits.length >= 6 && digits.length <= 14;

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
          <Button variant="tinted" className="mt-group" onPress={() => router.push("/search")}>
            Search by name instead
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
