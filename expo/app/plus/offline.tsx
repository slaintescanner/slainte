import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { MemberNote, MemberScreen, MemberSkeleton } from "@/components/MemberScreen";
import { Button } from "@/components/ui/Button";
import { inTime } from "@/lib/in-time";
import { downloadPack, type PackOnServer, removePack, serverPack, useKeptPack } from "@/lib/offline-pack";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" });
const size = (bytes: number) => (bytes < 100000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1000000).toFixed(1)} MB`);

function Pack() {
  const kept = useKeptPack();
  const [server, setServer] = useState<PackOnServer | null | "loading" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setServer("loading");
    inTime(serverPack(), 15000)
      .then((p) => live && setServer(p))
      .catch(() => live && setServer("failed"));
    return () => {
      live = false;
    };
  }, [attempt]);

  const newer = server && typeof server === "object" && server.version > (kept?.version ?? 0) ? server : null;

  const download = async () => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    try {
      // The link lasts an hour, so a fresh one is asked for each time.
      const pack = await inTime(serverPack(), 15000);
      if (!pack) return setServer(null);
      await downloadPack(pack);
      setServer(pack);
    } catch {
      setProblem("The download did not finish. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (!kept && server === "loading") return <MemberSkeleton />;
  if (!kept && server === "failed") return <MemberNote text="The product pack could not be checked." onRetry={() => setAttempt((n) => n + 1)} />;
  if (!kept && !newer) return <MemberNote text="The product pack isn’t ready to download yet." />;

  return (
    <View className="mx-margin gap-item rounded-[28px] bg-card p-margin">
      {kept ? (
        <View className="gap-inline">
          <Text accessibilityRole="header" className="text-[20px] font-extrabold text-primary">
            Ready to scan offline
          </Text>
          <Text className="text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
            {`${kept.count.toLocaleString("en-IE")} products from ${day(kept.createdAt)}, ${size(kept.bytes)}.`}
          </Text>
        </View>
      ) : newer ? (
        <View className="gap-inline">
          <Text accessibilityRole="header" className="text-[20px] font-extrabold text-primary">
            Download the product pack
          </Text>
          <Text className="text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
            {`${newer.count.toLocaleString("en-IE")} products and their scores, ${size(newer.bytes)}. Scan as usual when there is no signal.`}
          </Text>
        </View>
      ) : null}
      {problem ? (
        <Text accessibilityLiveRegion="polite" className="text-[15px] text-foreground">
          {problem}
        </Text>
      ) : null}
      {newer ? (
        <Button className="min-h-[52px] rounded-full" disabled={busy} onPress={() => void download()}>
          {busy ? "Downloading" : kept ? `Update to ${day(newer.createdAt)}` : "Download"}
        </Button>
      ) : null}
      {kept ? (
        <Button variant="ghost" className="rounded-full" disabled={busy} onPress={() => void removePack()}>
          Remove from this phone
        </Button>
      ) : null}
    </View>
  );
}

export default function OfflineScreen() {
  return (
    <MemberScreen title="Offline Scanning" lead="Scan when you are not connected to the internet.">
      {() => <Pack />}
    </MemberScreen>
  );
}
