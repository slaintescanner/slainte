import { Tabs } from "expo-router/js-tabs";

import { AppTabBar } from "@/components/AppTabBar";
import { tabs } from "@/lib/tabs";

// One bar for iPhone, Android and Quick view: the raised centre button is not something the system tab bars can draw.
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}>
      {tabs.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.title }} />
      ))}
    </Tabs>
  );
}
