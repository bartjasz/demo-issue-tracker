import { describe, expect, it } from "vitest";
import { calc, type Operator } from "./utils";

describe("calc", () => {
  it.each([
    [2, "+", 3, 5],
    [-4, "+", 1.5, -2.5],
    [10, "-", 4, 6],
    [4, "-", 10, -6],
    [6, "*", 7, 42],
    [-3, "*", 0, -0],
    [9, "/", 3, 3],
    [1, "/", 4, 0.25],
  ] as const)("%d %s %d = %d", (a, op, b, expected) => {
    expect(calc(a, op, b)).toBe(expected);
  });

  it("handles floating point results approximately", () => {
    expect(calc(0.1, "+", 0.2)).toBeCloseTo(0.3);
  });

  it("throws RangeError on division by zero", () => {
    expect(() => calc(1, "/", 0)).toThrow(RangeError);
  });

  it("throws on an unknown operator", () => {
    expect(() => calc(1, "%" as Operator, 2)).toThrow(/unknown operator/);
  });

  it.each([NaN, Infinity, -Infinity])("throws TypeError for non-finite operand %s", (bad) => {
    expect(() => calc(bad, "+", 1)).toThrow(TypeError);
    expect(() => calc(1, "+", bad)).toThrow(TypeError);
  });
});
