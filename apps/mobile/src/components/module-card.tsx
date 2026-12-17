import { Link, type Href } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";

import { colors } from "@/theme/colors";

type ModuleCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  status: string;
  href?: Href;
  accent?: "green" | "amber";
};

function CardContent({
  eyebrow,
  title,
  description,
  status,
  accent = "green",
}: Omit<ModuleCardProps, "href">) {
  const accentColor = accent === "amber" ? colors.warning : colors.accent;

  return (
    <>
      <View style={styles.topLine}>
        <Text selectable style={[styles.eyebrow, { color: accentColor }]}>
          {eyebrow}
        </Text>
        <Text selectable style={styles.status}>
          {status}
        </Text>
      </View>
      <Text selectable style={styles.title}>
        {title}
      </Text>
      <Text selectable style={styles.description}>
        {description}
      </Text>
      <View style={[styles.rule, { backgroundColor: accentColor }]} />
    </>
  );
}

export function ModuleCard({
  href,
  ...contentProps
}: ModuleCardProps) {
  const cardStyle = ({ pressed }: { pressed: boolean }): ViewStyle[] => [
    styles.card,
    pressed ? styles.cardPressed : {},
  ];

  if (!href) {
    return (
      <View style={[styles.card, styles.cardDisabled]}>
        <CardContent {...contentProps} />
      </View>
    );
  }

  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityHint={`Öffnet ${contentProps.title}`}
        style={cardStyle}
      >
        <CardContent {...contentProps} />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 170,
    padding: 20,
    gap: 10,
    borderRadius: 24,
    borderCurve: "continuous",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
  cardDisabled: {
    opacity: 0.66,
  },
  topLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  eyebrow: {
    flex: 1,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  status: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: "700",
  },
  title: {
    color: colors.text,
    fontSize: 23,
    lineHeight: 27,
    fontWeight: "900",
    letterSpacing: -0.6,
  },
  description: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  rule: {
    width: 36,
    height: 3,
    borderRadius: 999,
  },
});
