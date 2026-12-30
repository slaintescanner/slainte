import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Text, View } from "react-native";

import { ProductRow, RowSkeleton } from "@/components/ProductRow";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { type SearchProductsOutput, searchProducts } from "@/lib/api.gen";
import { inTime } from "@/lib/in-time";
import { readable } from "@/lib/layout";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useThemeColors } from "@/lib/theme";

type Result = SearchProductsOutput["products"][number];
type State = { status: "idle" | "loading" | "failed" } | { status: "done"; products: Result[] };

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  // Opened from a shop page that could not be scored, with that product's name already typed.
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(q ?? "");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ status: "idle" });
  const term = query.trim();

  useEffect(() => {
    if (term.length < 2) {
      setState({ status: "idle" });
      return;
    }
    let live = true;
    setState({ status: "loading" });
    const timer = setTimeout(() => {
      inTime(searchProducts({ query: term }), 15000)
        .then((r) => live && setState({ status: "done", products: r.products }))
        .catch(() => live && setState({ status: "failed" }));
    }, 350);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [term, attempt]);

  const header = (
    <View className="px-margin pb-item">
      <Text accessibilityRole="header" className="mb-item text-[34px] font-extrabold text-foreground" style={{ lineHeight: 41, letterSpacing: -0.6 }}>
        Search
      </Text>
      <Input
        value={query}
        onChangeText={setQuery}
        placeholder="Product or brand"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
        accessibilityLabel="Search products"
      />
    </View>
  );

  const empty =
    state.status === "loading" ? (
      <View>
        <RowSkeleton />
        <RowSkeleton />
        <RowSkeleton />
        <RowSkeleton />
      </View>
    ) : state.status === "failed" ? (
      <View className="items-start gap-item px-margin pt-inset">
        <Text className="text-[17px] text-foreground">The search could not be completed.</Text>
        <Button variant="tinted" onPress={() => setAttempt((n) => n + 1)}>
          Try again
        </Button>
      </View>
    ) : state.status === "done" ? (
      <Text className="px-margin pt-inset text-[17px] text-muted-foreground">Nothing in the catalogue matches “{term}”. Try the brand, or scan the pack.</Text>
    ) : (
      <Text className="px-margin pt-inset text-[17px] text-muted-foreground">Look up any product by name, such as “Ballymaloe mayo” or “kombucha”.</Text>
    );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerBackTitle: "Back",
          headerShadowVisible: false,
          headerTintColor: c.primary,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      <FlatList
        className="bg-background"
        data={state.status === "done" ? state.products : []}
        keyExtractor={(p) => p.barcode}
        renderItem={({ item }) => <ProductRow product={item} />}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ ...readable, paddingTop: 8, paddingBottom: insets.bottom + 40 }}
      />
    </KeyboardAvoidingView>
  );
}
