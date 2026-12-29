import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost, apiPut } from "@/lib/api-route";
import { IrishCollected, IrishQuestion, IrishReveal } from "@/lib/api-schemas/walks";
import { mustBeOpen } from "@/services/walks.server";

// The Irish word a closed loop unlocks. A walk gives at most one word, a word is offered to a
// person once in their life, skipped or not, and nothing here ever changes a walk or its figures.
export const Route = createFileRoute("/api/public/app/irish-words")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMyIrishWords",
        output: z.object({ words: z.array(IrishCollected) }),
        handler: async ({ supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const { irishWord } = await import("@/lib/irish-words");
          const { data, error } = await supabase
            .from("irish_words_seen")
            .select("word_id, walk_id, place, answered_at, created_at")
            .eq("user_id", userId)
            .in("outcome", ["correct", "wrong"])
            .order("answered_at", { ascending: false })
            .order("word_id")
            .limit(500);
          if (error) throw error;
          return {
            words: data.flatMap((r) => {
              const w = irishWord(r.word_id);
              return w
                ? [{ wordId: w.id, word: w.word, meaning: w.meaning, sentence: w.sentence, english: w.english, unlockedAt: new Date(r.answered_at ?? r.created_at).toISOString(), place: r.place, walkId: r.walk_id }]
                : [];
            }),
          };
        },
      }),
      apiPost({
        name: "nextIrishQuestion",
        input: z.object({ walkId: z.uuid() }),
        // Null when this walk unlocks nothing: not a loop, already answered or skipped, or no words are left.
        output: z.object({ question: IrishQuestion.nullable() }),
        handler: async ({ input, supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const { answersFor, irishWord, unseenWord } = await import("@/lib/irish-words");
          const walk = await supabase.from("walks").select("id, is_loop, place, county").eq("id", input.walkId).eq("user_id", userId).maybeSingle();
          if (walk.error) throw walk.error;
          if (!walk.data) throw apiError(404, "Walk not found");
          if (!walk.data.is_loop) return { question: null };
          const seen = await supabase.from("irish_words_seen").select("word_id, walk_id, outcome").eq("user_id", userId).limit(2000);
          if (seen.error) throw seen.error;
          const asQuestion = (id: string) => {
            const w = irishWord(id);
            return w ? { question: { wordId: w.id, word: w.word, answers: answersFor(w) } } : { question: null };
          };
          const mine = seen.data.find((r) => r.walk_id === input.walkId);
          // Asked again for the same walk: the same word while it is unanswered, nothing once it is settled.
          if (mine) return mine.outcome === "offered" ? asQuestion(mine.word_id) : { question: null };
          const word = unseenWord(new Set(seen.data.map((r) => r.word_id)), Math.floor(Math.random() * 1_000_000));
          if (!word) return { question: null };
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const made = await supabaseAdmin
            .from("irish_words_seen")
            .insert({ user_id: userId, word_id: word.id, walk_id: input.walkId, place: walk.data.place ?? walk.data.county });
          if (made.error) {
            if (made.error.code !== "23505") throw made.error;
            // Two requests raced: whichever word this walk was given is the one to ask.
            const won = await supabase.from("irish_words_seen").select("word_id, outcome").eq("user_id", userId).eq("walk_id", input.walkId).maybeSingle();
            if (won.error) throw won.error;
            return won.data?.outcome === "offered" ? asQuestion(won.data.word_id) : { question: null };
          }
          return asQuestion(word.id);
        },
      }),
      apiPut({
        name: "answerIrishQuestion",
        // `answer` is the meaning chosen; leave it out to skip.
        input: z.object({ walkId: z.uuid(), answer: z.string().max(120).optional() }),
        // Null after a skip: a skipped word is not revealed and not collected.
        output: z.object({ reveal: IrishReveal.nullable() }),
        handler: async ({ input, supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const { irishWord } = await import("@/lib/irish-words");
          const found = await supabase.from("irish_words_seen").select("word_id, outcome").eq("user_id", userId).eq("walk_id", input.walkId).maybeSingle();
          if (found.error) throw found.error;
          const word = found.data ? irishWord(found.data.word_id) : undefined;
          if (!found.data || !word) throw apiError(404, "No question for this walk");
          const reveal = (correct: boolean) => ({ reveal: { wordId: word.id, word: word.word, meaning: word.meaning, sentence: word.sentence, english: word.english, correct } });
          // Answered before: the first answer stands, so a retry cannot change it or count twice.
          if (found.data.outcome === "correct" || found.data.outcome === "wrong") return reveal(found.data.outcome === "correct");
          if (found.data.outcome === "skipped") return { reveal: null };
          const outcome = input.answer === undefined ? "skipped" : input.answer === word.meaning ? "correct" : "wrong";
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin
            .from("irish_words_seen")
            .update({ outcome, answered_at: new Date().toISOString() })
            .eq("user_id", userId)
            .eq("word_id", word.id)
            .eq("outcome", "offered");
          if (error) throw error;
          return outcome === "skipped" ? { reveal: null } : reveal(outcome === "correct");
        },
      }),
    ),
  },
});
