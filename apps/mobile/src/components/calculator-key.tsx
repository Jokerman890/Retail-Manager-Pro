import {
  Pressable,
  StyleSheet,
  Text,
  type ViewStyle,
} from "react-native";

import { colors } from "@/theme/colors";

type CalculatorKeyProps = {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  tone?: "number" | "utility" | "operator" | "equals";
  wide?: boolean;
};

export function CalculatorKey({
  label,
  accessibilityLabel = label,
  onPress,
  tone = "number",
  wide = false,
}: CalculatorKeyProps) {
  const backgroundColor = {
    number: colors.surface,
    utility: colors.surfaceStrong,
    operator: "#294D35",
    equals: colors.accent,
  }[tone];
  const textColor = tone === "equals" ? colors.accentInk : colors.text;

  const keyStyle = ({ pressed }: { pressed: boolean }): ViewStyle[] => [
    styles.key,
    wide ? styles.wide : {},
    { backgroundColor },
    pressed ? styles.pressed : {},
  ];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={keyStyle}
    >
      <Text selectable={false} style={[styles.label, { color: textColor }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  key: {
    flex: 1,
    minWidth: 64,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  wide: {
    flex: 2.08,
    alignItems: "flex-start",
    paddingLeft: 27,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
  label: {
    fontSize: 25,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});
