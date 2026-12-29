import { Tabs } from "expo-router/js-tabs";
import { useEffect } from "react";
import { AppState, View } from "react-native";

import { Note, SubHeader } from "@/components/walk/parts";
import { WalkTabBar } from "@/components/walk/WalkTabBar";
import { useWalkOpen } from "@/lib/walk-open";
import { sendPendingWalks } from "@/lib/walk-session";
import { walkTabOf, walkTabs } from "@/lib/walk-tabs";
import { loadWalks } from "@/lib/walks";

// The walking section: its own five tabs, apart from the rest of Sláinte. The account says who it is open to.
export default function WalkLayout() {
  const { open, checking, failed, refresh } = useWalkOpen();

  // Walks finished without signal go to the account as soon as the section is open and the app comes forward.
  useEffect(() => {
    if (!open) return;
    const send = () => void sendPendingWalks().then((sent) => sent > 0 && loadWalks());
    send();
    const sub = AppState.addEventListener("change", (s) => s === "active" && send());
    return () => sub.remove();
  }, [open]);

  if (!open) {
    return (
      <View className="flex-1 bg-background">
        <SubHeader title="Walking" />
        {checking ? (
          <View className="mx-margin h-[120px] rounded-[20px] bg-muted" />
        ) : failed ? (
          <Note text="Walking could not be opened. Check your connection." action="Try again" onPress={refresh} />
        ) : (
          <Note text="Walking is not open yet." />
        )}
      </View>
    );
  }
  return (
    <Tabs backBehavior="history" screenOptions={{ headerShown: false }} tabBar={(props) => <WalkTabBar {...props} />}>
      {walkTabs.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.title }} />
      ))}
      {Object.keys(walkTabOf).map((name) => (
        <Tabs.Screen key={name} name={name} options={{ href: null }} />
      ))}
    </Tabs>
  );
}
