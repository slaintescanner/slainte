import { useEffect, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { answerIrishQuestion, type AnswerIrishQuestionOutput, nextIrishQuestion, type NextIrishQuestionOutput } from "@/lib/api.gen";
import { tick } from "@/lib/haptics";
import { READABLE_WIDTH } from "@/lib/layout";
import { useAppColorScheme, useThemeColors, walkColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { AccentButton, HEADING } from "./parts";

type Question = NonNullable<NextIrishQuestionOutput["question"]>;
type Reveal = NonNullable<AnswerIrishQuestionOutput["reveal"]>;

function WordPill({ word }: { word: string }) {
  const scheme = useAppColorScheme();
  return (
    <View className="rounded-[12px] px-item py-inline" style={{ backgroundColor: scheme === "dark" ? "rgba(121,211,47,0.22)" : "#dff5c8" }}>
      <Text className={cn("text-[28px] font-extrabold italic", HEADING)} style={{ lineHeight: 36 }}>
        {word}
      </Text>
    </View>
  );
}

/**
 * The Irish word a closed loop unlocks, offered once the walk is saved. It opens only when the
 * account has a word for this walk, and whatever happens here leaves the walk as it is.
 */
export function IrishWordSheet({ walkId, onClose }: { walkId: string; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const [question, setQuestion] = useState<Question | null>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let on = true;
    nextIrishQuestion({ walkId })
      .then((r) => on && (r.question ? setQuestion(r.question) : onClose()))
      .catch(() => on && onClose());
    return () => {
      on = false;
    };
    // The sheet belongs to one walk for its whole life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walkId]);

  const answer = (choice: string | undefined) => {
    if (busy) return;
    tick();
    setBusy(true);
    setFailed(false);
    answerIrishQuestion(choice === undefined ? { walkId } : { walkId, answer: choice })
      .then((r) => (r.reveal ? setReveal(r.reveal) : onClose()))
      .catch(() => (choice === undefined ? onClose() : setFailed(true)))
      .finally(() => setBusy(false));
  };

  if (!question) return null;
  return (
    <Modal transparent animationType="slide" visible onRequestClose={() => (reveal ? onClose() : answer(undefined))}>
      <View className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.35)" }}>
        <View testID="irish-word-sheet" className="w-full items-center gap-item self-center rounded-t-[28px] bg-card px-margin pt-margin" style={{ maxWidth: READABLE_WIDTH, paddingBottom: insets.bottom + 20 }}>
          {reveal ? (
            <>
              <WordPill word={reveal.word} />
              <Text className={cn("text-center text-[22px] font-bold", HEADING)}>{reveal.meaning}</Text>
              <View className="w-full items-center gap-inline rounded-[16px] bg-secondary p-inset">
                <Text className="text-[13px] font-semibold text-muted-foreground">In a sentence</Text>
                <Text className={cn("text-center text-[20px] font-bold", HEADING)} style={{ lineHeight: 26 }}>
                  {reveal.sentence}
                </Text>
                <Text className="text-center text-[15px] italic text-muted-foreground">{reveal.english}</Text>
              </View>
              <AccentButton label="Done" onPress={onClose} className="w-full" />
            </>
          ) : (
            <>
              <Text accessibilityRole="header" className={cn("text-center text-[28px] font-extrabold", HEADING)} style={{ lineHeight: 34 }}>
                Loop unlocked
              </Text>
              <Text className="text-center text-[17px] text-muted-foreground">A new Irish word awaits</Text>
              <View className="flex-row flex-wrap items-center justify-center gap-stack">
                <Text className={cn("text-[22px] font-bold", HEADING)}>What does</Text>
                <WordPill word={question.word} />
                <Text className={cn("text-[22px] font-bold", HEADING)}>mean?</Text>
              </View>
              <View className="w-full gap-stack">
                {question.answers.map((a, i) => (
                  <Pressable
                    key={a}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: busy }}
                    disabled={busy}
                    onPress={() => answer(a)}
                    className="min-h-[52px] items-center justify-center rounded-[16px] px-inset active:bg-secondary"
                    style={{ borderWidth: 1.5, borderColor: walkColors.accent, opacity: busy ? 0.6 : 1 }}
                  >
                    <Text className={cn("text-center text-[17px] font-bold", HEADING)}>
                      {"ABC"[i]}. {a}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {failed ? <Text className="text-center text-[15px]" style={{ color: c.destructive }}>That did not go through. Try again.</Text> : null}
              <Pressable accessibilityRole="button" disabled={busy} onPress={() => answer(undefined)} className="min-h-[44px] items-center justify-center px-inset active:opacity-60">
                <Text className="text-[16px] font-semibold text-muted-foreground underline">Skip for now</Text>
              </Pressable>
              <Text className="text-center text-[13px] italic text-muted-foreground">Your walk is already saved.</Text>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
