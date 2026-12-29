import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, Text, View } from "react-native";

import { Input } from "@/components/ui/Input";
import { ElevationChart } from "@/components/walk/drawings";
import { AccentButton, CARD, cardEdge, HEADING, IconButton, Note, OutlineButton, Stat, StatRow, SubHeader } from "@/components/walk/parts";
import { useWalkBarClearance } from "@/components/walk/WalkTabBar";
import { WalkMap } from "@/components/walk/WalkMap";
import { addWalkPhoto, ApiError, deleteWalk, deleteWalkPhoto, getWalk, type GetWalkOutput, renameWalk } from "@/lib/api.gen";
import { countyShapes } from "@/lib/ireland";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors, walkColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { dayText, kmText, minutesText, paceText, walkTitle } from "@/lib/walk-format";
import { MAX_WALK_PHOTOS, pickWalkPhotos, walkPhotosAvailable } from "@/lib/walk-photos";
import { distanceText, durationText } from "@/lib/walk-rule";
import { forgetWalk, loadWalks, rememberWalk } from "@/lib/walks";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

// One saved walk in full: its map and figures, each kilometre, the climb, the same route last time, its photos, and removing it.
export default function WalkDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useThemeColors();
  const clearance = useWalkBarClearance();
  const [walk, setWalk] = useState<GetWalkOutput | null>(null);
  const [state, setState] = useState<"loading" | "gone" | "failed" | "ready">("loading");
  const [naming, setNaming] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [asking, setAsking] = useState(false);
  const [removing, setRemoving] = useState(false);

  const load = useCallback(() => {
    if (!id) return;
    setState("loading");
    getWalk({ id })
      .then((w) => {
        setWalk(w);
        setState("ready");
      })
      .catch((e) => setState(e instanceof ApiError && e.status === 404 ? "gone" : "failed"));
  }, [id]);
  useEffect(() => {
    setWalk(null);
    setNaming(null);
    setNote(null);
    setAsking(false);
    setRemoving(false);
    load();
  }, [load]);

  const rename = () => {
    const title = naming?.trim();
    setNaming(null);
    if (!walk || !title || title === walkTitle(walk)) return;
    const before = walk;
    setWalk({ ...walk, title });
    renameWalk({ id: walk.id, title })
      .then((w) => rememberWalk(w))
      .catch(() => {
        setWalk(before);
        setNote("The new name could not be saved.");
      });
  };
  const addPhotos = async () => {
    if (!walk || adding) return;
    const picked = await pickWalkPhotos(MAX_WALK_PHOTOS - walk.photos.length).catch(() => null);
    if (!picked) return;
    setAdding(true);
    setNote(null);
    let missed = picked.skipped;
    const added: GetWalkOutput["photos"] = [];
    for (const p of picked.photos) {
      try {
        added.push(await addWalkPhoto({ walkId: walk.id, image: p.data }));
      } catch {
        missed++;
      }
    }
    setWalk((w) => (w ? { ...w, photos: [...w.photos, ...added] } : w));
    if (missed) setNote(`${missed === 1 ? "1 photo" : `${missed} photos`} could not be added. Check your connection and try again.`);
    setAdding(false);
  };
  const removePhoto = (photoId: string) => {
    if (!walk) return;
    const before = walk;
    setWalk({ ...walk, photos: walk.photos.filter((p) => p.id !== photoId) });
    deleteWalkPhoto({ id: photoId }).catch(() => {
      setWalk(before);
      setNote("That photo could not be removed.");
    });
  };
  const remove = () => {
    if (!walk) return;
    setRemoving(true);
    deleteWalk({ id: walk.id })
      .then(() => {
        forgetWalk(walk.id);
        loadWalks();
        if (router.canGoBack()) router.back();
        else router.replace("/walk/history");
        // Tabs keep this screen mounted, so it lets go of the walk that is gone.
        setWalk(null);
        setRemoving(false);
      })
      .catch(() => {
        setRemoving(false);
        setNote("This walk could not be deleted. Try again.");
      });
  };

  const irish = !!walk?.county && countyShapes().some((s) => s.name === walk.county && s.land === "Ireland");
  const slowest = walk ? Math.max(1, ...walk.splits.map((s) => s.s / (s.m / 1000))) : 1;
  const gap = walk?.previous ? walk.previous.movingS - walk.movingS : 0;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <SubHeader
          title="Walk analysis"
          right={
            walk ? (
              <IconButton
                label="Share this walk"
                icon={{ sf: "square.and.arrow.up" }}
                onPress={() => void Share.share({ message: `${walkTitle(walk)}: ${kmText(walk.distanceM)} in ${minutesText(walk.movingS)}, recorded with Sláinte.` }).catch(() => {})}
              />
            ) : undefined
          }
        />
        {!walk ? (
          state === "loading" ? (
            <View className="m-margin h-[240px] rounded-[20px] bg-muted" />
          ) : state === "gone" ? (
            <Note text="This walk is no longer here." />
          ) : (
            <Note text="This walk could not be loaded." action="Try again" onPress={load} />
          )
        ) : (
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingBottom: clearance, gap: 12 }}>
            {naming !== null ? (
              <Input accessibilityLabel="Name of this walk" autoFocus value={naming} onChangeText={setNaming} onBlur={rename} onSubmitEditing={rename} maxLength={60} returnKeyType="done" className={cn("rounded-[14px] text-[20px] font-bold", HEADING)} />
            ) : (
              <Pressable accessibilityRole="button" accessibilityHint="Renames this walk" onPress={() => setNaming(walkTitle(walk))} className="flex-row items-center gap-stack active:opacity-60">
                <Text className={cn("flex-1 text-[24px] font-extrabold", HEADING)} style={{ lineHeight: 30 }}>
                  {walkTitle(walk)}
                </Text>
                <SymbolView {...symbolProps("pencil")} tintColor={c.mutedForeground} size={16} />
              </Pressable>
            )}
            <Text className="-mt-stack text-[15px] text-muted-foreground">{walk.county ? `${dayText(walk.startedAt)}, ${irish ? "County " : ""}${walk.county}` : dayText(walk.startedAt)}</Text>
            <View className="h-[240px] overflow-hidden rounded-[20px]">
              <WalkMap stretches={[walk.path]} loop={walk.isLoop} label={`Map of ${walkTitle(walk)}`} />
            </View>

            <View className={cn(CARD, "gap-item p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
              <StatRow>{[<Stat key="d" value={distanceText(walk.distanceM)} label="Distance" />, <Stat key="t" value={durationText(walk.movingS)} label="Moving time" />]}</StatRow>
              <StatRow>{[<Stat key="p" value={paceText(walk.movingS, walk.distanceM)} label="Avg. pace" />, <Stat key="e" value={walk.elevationGainM === null ? "–" : `${walk.elevationGainM} m`} label="Elevation gain" />]}</StatRow>
              <View className="flex-row items-center justify-center gap-stack rounded-[14px] bg-secondary px-item py-stack">
                <SymbolView {...symbolProps("map")} tintColor={c.foreground} size={18} />
                <Text className="flex-1 text-center text-[15px] font-semibold text-foreground">
                  {walk.newGroundM >= 10 ? `${distanceText(walk.newGroundM)} of new ground explored` : "No new ground: all walked before"}
                  {walk.isLoop ? ". Loop closed" : ""}
                </Text>
              </View>
            </View>

            {walk.splits.length ? (
              <View className={cn(CARD, "gap-stack p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
                <View>
                  <Text accessibilityRole="header" className={cn("text-[20px] font-extrabold", HEADING)}>
                    Kilometre splits
                  </Text>
                  <Text className="text-[14px] text-muted-foreground">Pace per km</Text>
                </View>
                {walk.splits.map((s, i) => {
                  const pace = s.s / (s.m / 1000);
                  return (
                    <View key={i} className="min-h-[28px] flex-row items-center gap-item" accessible accessibilityLabel={`${s.m === 1000 ? `Kilometre ${i + 1}` : `Last ${distanceText(s.m)}`}, ${clock(pace)} per kilometre`}>
                      <Text className="w-[56px] text-[14px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                        {s.m === 1000 ? `${i + 1} km` : `${(s.m / 1000).toFixed(1)} km`}
                      </Text>
                      <View className="h-[12px] flex-1 justify-center">
                        <View className="h-[12px] rounded-full" style={{ width: `${Math.max(8, Math.round((pace / slowest) * 100))}%`, backgroundColor: walkColors.accent }} />
                      </View>
                      <Text className="w-[48px] text-right text-[14px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                        {clock(pace)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : null}

            {walk.elevation.length > 1 ? (
              <View className={cn(CARD, "gap-stack p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
                <Text accessibilityRole="header" className={cn("text-[20px] font-extrabold", HEADING)}>
                  Elevation
                </Text>
                <ElevationChart profile={walk.elevation} />
              </View>
            ) : null}

            {walk.previous ? (
              <View className={cn(CARD, "gap-inline p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
                <Text className={cn("text-[17px] font-bold", HEADING)}>Same route</Text>
                <Text className="text-[20px] font-extrabold" style={{ color: gap > 0 ? walkColors.loop : c.foreground }}>
                  {Math.abs(gap) < 5 ? "The same time as before" : `${clock(Math.abs(gap)).replace(":", " min ")} sec ${gap > 0 ? "quicker" : "slower"}`}
                </Text>
                <Text className="text-[14px] text-muted-foreground">
                  {dayText(walk.previous.startedAt)} it took {durationText(walk.previous.movingS)}
                </Text>
              </View>
            ) : null}

            <View className={cn(CARD, "gap-stack p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
              <Text accessibilityRole="header" className={cn("text-[20px] font-extrabold", HEADING)}>
                Photos
              </Text>
              {walk.photos.length ? (
                <View className="flex-row flex-wrap gap-stack">
                  {walk.photos.map((p, i) => (
                    <View key={p.id}>
                      <Image source={{ uri: p.url }} style={{ width: 96, height: 96, borderRadius: 12 }} contentFit="cover" accessibilityLabel={`Photo ${i + 1} of this walk`} />
                      <Pressable accessibilityRole="button" accessibilityLabel={`Remove photo ${i + 1}`} onPress={() => removePhoto(p.id)} className="absolute right-0 top-0 h-[44px] w-[44px] items-end p-[4px] active:opacity-60">
                        <View className="h-[24px] w-[24px] items-center justify-center rounded-full bg-card">
                          <SymbolView {...symbolProps("xmark")} tintColor={c.foreground} size={11} />
                        </View>
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : (
                <Text className="text-[15px] text-muted-foreground">No photos on this walk yet.</Text>
              )}
              {walkPhotosAvailable && walk.photos.length < MAX_WALK_PHOTOS ? (
                <OutlineButton className="min-h-[44px]" label={adding ? "Adding" : "Add photos"} icon={{ sf: "camera" }} disabled={adding} onPress={() => void addPhotos()} />
              ) : null}
            </View>

            {note ? <Text accessibilityLiveRegion="polite" className="text-[15px]" style={{ color: c.destructive }}>{note}</Text> : null}
            <AccentButton label="Walk this route again" icon={{ sf: "figure.walk" }} onPress={() => router.push({ pathname: "/walk/route/[id]", params: { id: walk.id } })} />
            {asking ? (
              <View className={cn(CARD, "gap-item p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
                <Text className="text-[17px] text-foreground" style={{ lineHeight: 23 }}>
                  Delete this walk, its photos and the ground it explored? This cannot be undone.
                </Text>
                <View className="flex-row gap-item">
                  <OutlineButton className="flex-1" danger label={removing ? "Deleting" : "Delete walk"} disabled={removing} onPress={remove} />
                  <OutlineButton className="flex-1" label="Keep it" disabled={removing} onPress={() => setAsking(false)} />
                </View>
              </View>
            ) : (
              <Pressable accessibilityRole="button" onPress={() => setAsking(true)} className="min-h-[44px] items-center justify-center active:opacity-60">
                <Text className="text-[16px]" style={{ color: c.destructive }}>Delete walk</Text>
              </Pressable>
            )}
          </ScrollView>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
