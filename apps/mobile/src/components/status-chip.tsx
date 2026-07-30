import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/theme/colors";

export function StatusChip({ label }: { label: string }) {
  return (
    <View
      accessibilityRole="text"
      style={styles.container}
    >
      <View style={styles.dot} />
      <Text selectable style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "flex-start",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: "rgba(104, 227, 148, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(104, 227, 148, 0.28)",
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: colors.accent,
  },
  label: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
});
