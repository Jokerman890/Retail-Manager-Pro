import { describe, expect, it } from "vitest";
import {
  calculatorReducer,
  initialCalculatorState,
  type CalculatorAction,
} from "@/domain/calculator";

function run(actions: CalculatorAction[]) {
  return actions.reduce(calculatorReducer, initialCalculatorState);
}

describe("calculatorReducer", () => {
  it("adds decimal values without floating-point display noise", () => {
    const result = run([
      { type: "digit", digit: "0" },
      { type: "decimal" },
      { type: "digit", digit: "1" },
      { type: "operator", operator: "add" },
      { type: "digit", digit: "0" },
      { type: "decimal" },
      { type: "digit", digit: "2" },
      { type: "equals" },
    ]);

    expect(result.display).toBe("0.3");
  });

  it("supports chained operations", () => {
    const result = run([
      { type: "digit", digit: "8" },
      { type: "operator", operator: "multiply" },
      { type: "digit", digit: "4" },
      { type: "operator", operator: "subtract" },
      { type: "digit", digit: "2" },
      { type: "equals" },
    ]);

    expect(result.display).toBe("30");
  });

  it("reports division by zero and recovers on the next digit", () => {
    const failed = run([
      { type: "digit", digit: "9" },
      { type: "operator", operator: "divide" },
      { type: "digit", digit: "0" },
      { type: "equals" },
    ]);

    expect(failed.error).toBe("division-by-zero");
    expect(failed.display).toBe("Nicht möglich");

    const recovered = calculatorReducer(failed, { type: "digit", digit: "7" });
    expect(recovered).toEqual({
      ...initialCalculatorState,
      display: "7",
    });
  });

  it("clears the complete calculation state", () => {
    const result = calculatorReducer(
      run([
        { type: "digit", digit: "4" },
        { type: "operator", operator: "add" },
      ]),
      { type: "clear" },
    );

    expect(result).toEqual(initialCalculatorState);
  });
});
