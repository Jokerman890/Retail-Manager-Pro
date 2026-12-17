import { ScrollView, StyleSheet, Text, View } from "react-native";

import { ModuleCard } from "@/components/module-card";
import { StatusChip } from "@/components/status-chip";
import { colors } from "@/theme/colors";

export default function HomeScreen() {
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <View style={styles.hero}>
        <View style={styles.orbitLarge} />
        <View style={styles.orbitSmall} />
        <StatusChip label="MOBILE FOUNDATION" />
        <Text selectable style={styles.kicker}>
          RETAIL OPERATIONS
        </Text>
        <Text selectable style={styles.headline}>
          Klarer Betrieb.{`\n`}Saubere Grenzen.
        </Text>
        <Text selectable style={styles.heroCopy}>
          Die native App wächst neben der bestehenden Web-Kasse. Geschäftsdaten
          werden erst übernommen, wenn die gemeinsame Domäne geprüft und
          getestet ist.
        </Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text selectable style={styles.sectionTitle}>
          Startpunkt
        </Text>
        <Text selectable style={styles.sectionMeta}>
          1 Modul bereit
        </Text>
      </View>

      <View style={styles.grid}>
        <ModuleCard
          eyebrow="SOFORT NUTZBAR"
          title="Rechner"
          description="Native Grundrechenarten mit Dezimalwerten, Prozent und Fehlerbehandlung."
          status="Öffnen"
          href="/calculator"
        />
        <ModuleCard
          eyebrow="NÄCHSTER SCHRITT"
          title="Kasse"
          description="Checkout und Belege folgen erst nach einer geprüften gemeinsamen Transaktionsdomäne."
          status="Geplant"
          accent="amber"
        />
        <ModuleCard
          eyebrow="DATENGRENZE"
          title="Lager & Kunden"
          description="Noch keine lokalen Kopien oder erfundenen Synchronisationszustände."
          status="Geplant"
        />
      </View>

      <View style={styles.note}>
        <Text selectable style={styles.noteLabel}>
          AKTUELLER MODUS
        </Text>
        <Text selectable style={styles.noteTitle}>
          Lokal, ohne Geschäftsdaten
        </Text>
        <Text selectable style={styles.noteCopy}>
          Diese Foundation enthält keine Konten, PINs, Verkäufe oder
          Produktionsendpunkte. Das ist beabsichtigt.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingBottom: 48,
    gap: 24,
  },
  hero: {
    minHeight: 360,
    justifyContent: "flex-end",
    gap: 16,
    overflow: "hidden",
    padding: 24,
    borderRadius: 30,
    borderCurve: "continuous",
    backgroundColor: colors.backgroundRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  orbitLarge: {
    position: "absolute",
    width: 270,
    height: 270,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(104, 227, 148, 0.22)",
    top: -92,
    right: -72,
  },
  orbitSmall: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 999,
    backgroundColor: "rgba(104, 227, 148, 0.07)",
    top: -20,
    right: -12,
  },
  kicker: {
    color: colors.warning,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 2.2,
  },
  headline: {
    color: colors.text,
    fontSize: 44,
    lineHeight: 47,
    fontWeight: "900",
    letterSpacing: -1.8,
  },
  heroCopy: {
    maxWidth: 560,
    color: colors.textMuted,
    fontSize: 16,
    lineHeight: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 16,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
  },
  sectionMeta: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  grid: {
    gap: 14,
  },
  note: {
    gap: 8,
    padding: 22,
    borderRadius: 24,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(245, 201, 106, 0.32)",
    backgroundColor: "rgba(245, 201, 106, 0.07)",
  },
  noteLabel: {
    color: colors.warning,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  noteTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "800",
  },
  noteCopy: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
});
