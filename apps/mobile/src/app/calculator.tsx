import { useReducer } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { CalculatorKey } from "@/components/calculator-key";
import {
  calculatorReducer,
  initialCalculatorState,
  type CalculatorOperator,
} from "@/domain/calculator";
import { colors } from "@/theme/colors";

const operatorLabels: Record<CalculatorOperator, string> = {
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷",
};

export default function CalculatorScreen() {
  const { width } = useWindowDimensions();
  const [state, dispatch] = useReducer(
    calculatorReducer,
    initialCalculatorState,
  );
  const compact = width < 380;
  const displayedValue = state.display.replace(".", ",");

  const operatorKey = (
    operator: CalculatorOperator,
    accessibilityLabel: string,
  ) => (
    <CalculatorKey
      label={operatorLabels[operator]}
      accessibilityLabel={accessibilityLabel}
      tone="operator"
      onPress={() => dispatch({ type: "operator", operator })}
    />
  );

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.calculator, compact ? styles.compact : {}]}>
        <View
          accessibilityLiveRegion="polite"
          accessibilityLabel={`Ergebnis ${displayedValue}`}
          style={styles.display}
        >
          <Text selectable style={styles.displayLabel}>
            {state.error ? "RECHENFEHLER" : "ERGEBNIS"}
          </Text>
          <Text
            selectable
            adjustsFontSizeToFit
            numberOfLines={1}
            style={[
              styles.displayValue,
              state.error ? styles.displayError : {},
            ]}
          >
            {displayedValue}
          </Text>
          <Text selectable style={styles.pending}>
            {state.pendingOperator
              ? `Operation ${operatorLabels[state.pendingOperator]}`
              : "Bereit"}
          </Text>
        </View>

        <View style={styles.keypad}>
          <View style={styles.row}>
            <CalculatorKey
              label="AC"
              accessibilityLabel="Alles löschen"
              tone="utility"
              onPress={() => dispatch({ type: "clear" })}
            />
            <CalculatorKey
              label="+/−"
              accessibilityLabel="Vorzeichen wechseln"
              tone="utility"
              onPress={() => dispatch({ type: "toggle-sign" })}
            />
            <CalculatorKey
              label="%"
              accessibilityLabel="Prozent"
              tone="utility"
              onPress={() => dispatch({ type: "percent" })}
            />
            {operatorKey("divide", "Geteilt durch")}
          </View>
          <View style={styles.row}>
            {["7", "8", "9"].map((digit) => (
              <CalculatorKey
                key={digit}
                label={digit}
                onPress={() => dispatch({ type: "digit", digit })}
              />
            ))}
            {operatorKey("multiply", "Mal")}
          </View>
          <View style={styles.row}>
            {["4", "5", "6"].map((digit) => (
              <CalculatorKey
                key={digit}
                label={digit}
                onPress={() => dispatch({ type: "digit", digit })}
              />
            ))}
            {operatorKey("subtract", "Minus")}
          </View>
          <View style={styles.row}>
            {["1", "2", "3"].map((digit) => (
              <CalculatorKey
                key={digit}
                label={digit}
                onPress={() => dispatch({ type: "digit", digit })}
              />
            ))}
            {operatorKey("add", "Plus")}
          </View>
          <View style={styles.row}>
            <CalculatorKey
              label="0"
              wide
              onPress={() => dispatch({ type: "digit", digit: "0" })}
            />
            <CalculatorKey
              label=","
              accessibilityLabel="Dezimalkomma"
              onPress={() => dispatch({ type: "decimal" })}
            />
            <CalculatorKey
              label="="
              accessibilityLabel="Ergebnis berechnen"
              tone="equals"
              onPress={() => dispatch({ type: "equals" })}
            />
          </View>
        </View>

        <Text selectable style={styles.footnote}>
          Reine lokale Berechnung · keine Geschäftsdaten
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
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  calculator: {
    width: "100%",
    maxWidth: 520,
    gap: 18,
    padding: 20,
    borderRadius: 30,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundRaised,
  },
  compact: {
    paddingHorizontal: 12,
  },
  display: {
    minHeight: 155,
    justifyContent: "flex-end",
    gap: 8,
    padding: 20,
    borderRadius: 24,
    borderCurve: "continuous",
    backgroundColor: colors.surface,
  },
  displayLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  displayValue: {
    color: colors.text,
    fontSize: 54,
    lineHeight: 60,
    fontWeight: "300",
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  displayError: {
    color: colors.danger,
    fontSize: 32,
  },
  pending: {
    minHeight: 17,
    color: colors.accent,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "right",
  },
  keypad: {
    gap: 10,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  footnote: {
    color: colors.textMuted,
    fontSize: 11,
    textAlign: "center",
  },
});
