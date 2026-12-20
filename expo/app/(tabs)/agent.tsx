import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import { ScreenTitle } from "@/components/ScreenTitle";
import { Button } from "@/components/ui/Button";
import { readable } from "@/lib/layout";
import { useTabInsets } from "@/lib/tab-insets";

// The assistant has no phone version yet, so this says so plainly instead of showing a chat that cannot answer.
export default function AgentScreen() {
  const pad = useTabInsets();
  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingTop: pad.top + 32, paddingBottom: pad.bottom + 32 }}
    >
      <ScreenTitle title="Ask Sláinte" lead="Ask about a scan or plan your weekly shop." />
      <View className="mx-margin items-center gap-item rounded-card bg-card p-margin">
        <View className="rounded-full bg-[#fa8615]/15 px-[12px] py-[5px]">
          <Text className="text-[13px] font-extrabold uppercase text-[#a85300] dark:text-[#ffb46b]" style={{ letterSpacing: 1.6 }}>
            Coming soon
          </Text>
        </View>
        <Text className="text-center text-[17px] text-foreground" style={{ lineHeight: 23 }}>
          The assistant is not in the app yet. When it is ready, it will open here.
        </Text>
        <Button variant="tinted" className="rounded-full" onPress={() => router.navigate("/scan")}>
          Scan a product
        </Button>
      </View>
    </ScrollView>
  );
}
