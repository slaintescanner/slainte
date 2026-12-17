import { Text, View } from "react-native";

/** The centred page title and lead the site's signed-in pages open with. */
export function ScreenTitle({ title, lead }: { title: string; lead?: string | undefined }) {
  return (
    <View className="items-center gap-stack px-margin pb-group">
      <Text accessibilityRole="header" className="text-center text-[28px] font-extrabold text-primary" style={{ lineHeight: 34, letterSpacing: -0.4 }}>
        {title}
      </Text>
      {lead ? (
        <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
          {lead}
        </Text>
      ) : null}
    </View>
  );
}
