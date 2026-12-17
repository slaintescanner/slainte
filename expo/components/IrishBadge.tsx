import { Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { useThemeColors } from "@/lib/theme";

/** The site's small shamrock marking an Irish brand. */
export function IrishBadge() {
  const c = useThemeColors();
  return (
    <View accessible accessibilityLabel="Irish brand" className="flex-row items-center gap-inline self-start rounded-full bg-secondary px-[10px] py-[4px]">
      <Svg width={14} height={14} viewBox="0 0 24 24">
        <Circle cx={12} cy={7} r={4.2} fill={c.primary} />
        <Circle cx={7.2} cy={12.6} r={4.2} fill={c.primary} />
        <Circle cx={16.8} cy={12.6} r={4.2} fill={c.primary} />
        <Path d="M11.2 12h1.6c.3 3.6 1.3 6.6 3 9.2l-1.3.8c-1.9-2.9-3-6.2-3.3-10z" fill={c.primary} />
      </Svg>
      <Text className="text-[13px] font-bold text-primary">Irish</Text>
    </View>
  );
}
