export type CalculatorOperator = "add" | "subtract" | "multiply" | "divide";

export type CalculatorState = {
  display: string;
  storedValue: number | null;
  pendingOperator: CalculatorOperator | null;
  replaceDisplay: boolean;
  error: "division-by-zero" | null;
};

export type CalculatorAction =
  | { type: "digit"; digit: string }
  | { type: "decimal" }
  | { type: "operator"; operator: CalculatorOperator }
  | { type: "equals" }
  | { type: "clear" }
  | { type: "toggle-sign" }
  | { type: "percent" };

export const initialCalculatorState: CalculatorState = {
  display: "0",
  storedValue: null,
  pendingOperator: null,
  replaceDisplay: false,
  error: null,
};

const MAX_DISPLAY_LENGTH = 12;

function parseDisplay(display: string): number {
  return Number(display);
}

function formatResult(value: number): string {
  if (!Number.isFinite(value)) return "0";

  const rounded = Math.round((value + Number.EPSILON) * 1_000_000_000) /
    1_000_000_000;
  const regular = String(rounded);

  if (regular.length <= MAX_DISPLAY_LENGTH) return regular;
  return rounded.toExponential(6);
}

function calculate(
  left: number,
  right: number,
  operator: CalculatorOperator,
): number | null {
  switch (operator) {
    case "add":
      return left + right;
    case "subtract":
      return left - right;
    case "multiply":
      return left * right;
    case "divide":
      return right === 0 ? null : left / right;
  }
}

export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState {
  if (action.type === "clear") return initialCalculatorState;

  if (state.error) {
    if (action.type === "digit") {
      return {
        ...initialCalculatorState,
        display: action.digit,
      };
    }
    return initialCalculatorState;
  }

  switch (action.type) {
    case "digit": {
      if (!/^\d$/.test(action.digit)) return state;
      if (state.replaceDisplay) {
        return {
          ...state,
          display: action.digit,
          replaceDisplay: false,
        };
      }
      if (state.display === "0") {
        return { ...state, display: action.digit };
      }
      if (state.display.replace("-", "").length >= MAX_DISPLAY_LENGTH) {
        return state;
      }
      return { ...state, display: `${state.display}${action.digit}` };
    }

    case "decimal":
      if (state.replaceDisplay) {
        return { ...state, display: "0.", replaceDisplay: false };
      }
      return state.display.includes(".")
        ? state
        : { ...state, display: `${state.display}.` };

    case "toggle-sign":
      return parseDisplay(state.display) === 0
        ? state
        : {
            ...state,
            display: state.display.startsWith("-")
              ? state.display.slice(1)
              : `-${state.display}`,
          };

    case "percent":
      return {
        ...state,
        display: formatResult(parseDisplay(state.display) / 100),
        replaceDisplay: true,
      };

    case "operator": {
      const currentValue = parseDisplay(state.display);
      if (
        state.storedValue !== null &&
        state.pendingOperator !== null &&
        !state.replaceDisplay
      ) {
        const result = calculate(
          state.storedValue,
          currentValue,
          state.pendingOperator,
        );
        if (result === null) {
          return {
            ...initialCalculatorState,
            display: "Nicht möglich",
            error: "division-by-zero",
          };
        }
        return {
          display: formatResult(result),
          storedValue: result,
          pendingOperator: action.operator,
          replaceDisplay: true,
          error: null,
        };
      }
      return {
        ...state,
        storedValue: currentValue,
        pendingOperator: action.operator,
        replaceDisplay: true,
      };
    }

    case "equals": {
      if (state.storedValue === null || state.pendingOperator === null) {
        return state;
      }
      const result = calculate(
        state.storedValue,
        parseDisplay(state.display),
        state.pendingOperator,
      );
      if (result === null) {
        return {
          ...initialCalculatorState,
          display: "Nicht möglich",
          error: "division-by-zero",
        };
      }
      return {
        display: formatResult(result),
        storedValue: null,
        pendingOperator: null,
        replaceDisplay: true,
        error: null,
      };
    }
  }
}
