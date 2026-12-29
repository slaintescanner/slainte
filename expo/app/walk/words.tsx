import { useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Text, View } from "react-native";

import { Input } from "@/components/ui/Input";
import { CARD, cardEdge, HEADING, Note, Skeleton, SubHeader } from "@/components/walk/parts";
import { useWalkBarClearance } from "@/components/walk/WalkTabBar";
import { listMyIrishWords, type ListMyIrishWordsOutput } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { hairline, useAppColorScheme, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { dayText } from "@/lib/walk-format";

type Word = ListMyIrishWordsOutput["words"][number];
// Fadas are optional when searching: "boithrin" finds "bóithrín".
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// The Irish words unlocked by closing loops, newest first, with what each means and where it was unlocked.
export default function WalkWords() {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const clearance = useWalkBarClearance();
  const [words, setWords] = useState<Word[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const load = useCallback(() => {
    setFailed(false);
    listMyIrishWords()
      .then((r) => setWords(r.words))
      .catch(() => setFailed(true));
  }, []);
  useFocusEffect(load);

  const q = plain(query.trim());
  const shown = (words ?? []).filter((w) => !q || plain(w.word).includes(q) || plain(w.meaning).includes(q));
  const tint = scheme === "dark" ? "rgba(121,211,47,0.16)" : "#e6f6d5";

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <SubHeader title="My Irish words" />
        {failed && !words ? (
          <Note text="Your Irish words could not be loaded." action="Try again" onPress={load} />
        ) : !words ? (
          <Skeleton />
        ) : (
          <FlatList
            data={shown}
            keyExtractor={(w) => w.wordId}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingBottom: clearance, gap: 8 }}
            ListHeaderComponent={
              <View className="gap-item pb-stack">
                <View className="flex-row items-center gap-inset rounded-[20px] p-inset" style={{ backgroundColor: tint }}>
                  <Text testID="words-count" className={cn("text-[44px] font-extrabold", HEADING)} style={{ lineHeight: 52, fontVariant: ["tabular-nums"] }}>
                    {words.length}
                  </Text>
                  <View className="flex-1 border-border pl-inset" style={{ borderLeftWidth: hairline }}>
                    <Text className={cn("text-[20px] font-extrabold", HEADING)}>{words.length === 1 ? "Word collected" : "Words collected"}</Text>
                    <Text className="text-[15px] text-muted-foreground">Unlocked on your walks</Text>
                  </View>
                </View>
                {words.length > 4 ? (
                  <View className="flex-row items-center rounded-[14px] bg-card pl-item" style={{ borderWidth: hairline, borderColor: c.border }}>
                    <SymbolView {...symbolProps("magnifyingglass")} tintColor={c.mutedForeground} size={18} />
                    <Input accessibilityLabel="Search your words" value={query} onChangeText={setQuery} placeholder="Search your words" autoCorrect={false} className="flex-1 bg-transparent" />
                  </View>
                ) : null}
              </View>
            }
            renderItem={({ item, index }) => (
              <View className={cn(CARD, "gap-inline p-inset")} style={index === 0 && !q ? { backgroundColor: tint } : { ...cardEdge, borderColor: c.border }}>
                <Text className={cn("text-[24px] font-extrabold italic", HEADING)} style={{ lineHeight: 30 }}>
                  {item.word}
                </Text>
                <Text className="text-[17px] font-semibold text-foreground">{item.meaning}</Text>
                <Text className="text-[15px] text-foreground" style={{ lineHeight: 21 }}>
                  {item.sentence} <Text className="italic text-muted-foreground">{item.english}</Text>
                </Text>
                <Text className="text-[13px] text-muted-foreground">{item.place ? `${dayText(item.unlockedAt)}, ${item.place}` : dayText(item.unlockedAt)}</Text>
              </View>
            )}
            ListEmptyComponent={
              <Note text={words.length ? "None of your words match that." : "Close a loop on a walk, ending where you began, and an Irish word is yours to unlock. Each one you answer is kept here."} />
            }
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
