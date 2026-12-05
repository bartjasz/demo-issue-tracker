export type Operator = "+" | "-" | "*" | "/";

/**
 * Performs a basic arithmetic operation on two numbers.
 * Throws on division by zero, unknown operators and non-finite inputs.
 */
export function calc(a: number, op: Operator, b: number): number {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new TypeError("calc: operands must be finite numbers");
  }
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      if (b === 0) throw new RangeError("calc: division by zero");
      return a / b;
    default:
      throw new Error(`calc: unknown operator "${String(op)}"`);
  }
}
