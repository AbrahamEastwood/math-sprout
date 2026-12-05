import { describe, expect, it } from "vitest";
import {
  createMissingNumberProblem,
  isShapeFractionCorrect,
  operations,
  parseFractionAnswer,
  randomChoice,
  randomNumber,
  randomNumberBetween,
} from "./operations.js";

describe("random helpers", () => {
  it("generates values within the requested inclusive ranges", () => {
    expect(randomNumber(5, () => 0)).toBe(1);
    expect(randomNumber(5, () => 0.999)).toBe(5);
    expect(randomNumberBetween(3, 7, () => 0)).toBe(3);
    expect(randomNumberBetween(3, 7, () => 0.999)).toBe(7);
  });

  it("chooses an item from the supplied values", () => {
    expect(randomChoice(["a", "b"], () => 0)).toBe("a");
    expect(randomChoice(["a", "b"], () => 0.999)).toBe("b");
  });
});

describe("exercise operations", () => {
  it("generates proper fractions of whole numbers with exact answers", () => {
    expect(operations.fraction.calculate(3, 4, 12)).toBe(9);
    expect(operations.fraction.calculate(2, 8, 24)).toBe(6);
    expect(operations.fraction.formatQuestion(3, 4, 12)).toBe("What is 3/4 of 12?");

    const numbers = operations.fraction.makeNumbers({}, () => 0.999);
    expect(numbers).toEqual([9, 10, 100]);
    expect(operations.fraction.calculate(...numbers)).toBe(90);

    const lowNumbers = operations.fraction.makeNumbers({}, () => 0);
    expect(lowNumbers).toEqual([1, 2, 2]);
    expect(operations.fraction.calculate(...lowNumbers)).toBe(1);
  });

  it("generates proper shape fractions and validates both selected and total parts", () => {
    const numbers = operations["shape-fraction"].makeNumbers({}, () => 0.999);
    expect(numbers).toEqual([9, 10]);

    const lowNumbers = operations["shape-fraction"].makeNumbers({}, () => 0);
    expect(lowNumbers).toEqual([1, 2]);

    expect(isShapeFractionCorrect(3, 4, 3, 4)).toBe(true);
    expect(isShapeFractionCorrect(2, 4, 3, 4)).toBe(false);
    expect(isShapeFractionCorrect(3, 3, 3, 4)).toBe(false);
  });

  it("generates colored-shape fractions and parses exact numerator and denominator answers", () => {
    expect(operations["colored-fraction"].makeNumbers({}, () => 0)).toEqual([1, 2]);
    expect(operations["colored-fraction"].makeNumbers({}, () => 0.999)).toEqual([9, 10]);

    expect(parseFractionAnswer("3", "6")).toBe("3/6");
    expect(parseFractionAnswer("1", "2")).not.toBe(parseFractionAnswer("3", "6"));
    expect(parseFractionAnswer("", "6")).toBeNull();
    expect(parseFractionAnswer("3.5", "6")).toBeNull();
    expect(parseFractionAnswer("3", "0")).toBeNull();
  });

  it("keeps addition operands within their limits and the sum under maxResult", () => {
    const numbers = operations.addition.makeNumbers(
      { maxResult: 20, maxLeft: 10, maxRight: 10 },
      () => 0.999,
    );

    expect(numbers).toEqual([10, 10]);
    expect(operations.addition.calculate(...numbers)).toBe(20);
  });

  it("keeps subtraction non-negative and under maxResult", () => {
    const numbers = operations.subtraction.makeNumbers(
      { maxResult: 10, maxLeft: 20, maxRight: 20 },
      () => 0.999,
    );

    expect(numbers).toEqual([20, 20]);
    expect(operations.subtraction.calculate(...numbers)).toBe(0);
  });

  it("uses a selected table for multiplication", () => {
    const numbers = operations.multiplication.makeNumbers(
      { tables: [3, 5] },
      () => 0,
    );

    expect(numbers).toEqual([1, 3]);
    expect(operations.multiplication.calculate(...numbers)).toBe(3);
  });

  it("generates division questions with an exact answer", () => {
    const numbers = operations.division.makeNumbers(
      { tables: [2, 3] },
      () => 0.999,
    );

    expect(numbers).toEqual([30, 3]);
    expect(operations.division.calculate(...numbers)).toBe(10);
  });

  it("generates missing-number problems with any operand or result missing", () => {
    const additionSettings = { maxResult: 20, maxLeft: 10, maxRight: 10 };
    const sequence = (values) => {
      let index = 0;
      return () => values[index++];
    };

    expect(
      createMissingNumberProblem(operations.addition, additionSettings, sequence([0.7, 0.6, 0])),
    ).toEqual({
      question: "_ + 7 = 15",
      answer: 8,
      missingPosition: "left",
    });

    expect(
      operations["missing-addition"].makeProblem(additionSettings, sequence([0.7, 0.6, 0.5])),
    ).toEqual({
      question: "8 + _ = 15",
      answer: 7,
      missingPosition: "right",
    });

    expect(
      operations["missing-subtraction"].makeProblem(
        { maxResult: 10, maxLeft: 20, maxRight: 20 },
        sequence([0.999, 0.999, 0.999]),
      ),
    ).toEqual({
      question: "20 − 20 = _",
      answer: 0,
      missingPosition: "result",
    });

    expect(
      operations["missing-multiplication"].makeProblem(
        { tables: [3, 5] },
        sequence([0, 0, 0]),
      ),
    ).toEqual({
      question: "_ × 3 = 3",
      answer: 1,
      missingPosition: "left",
    });

    expect(
      operations["missing-division"].makeProblem(
        { tables: [2, 3] },
        sequence([0.999, 0.999, 0.5]),
      ),
    ).toEqual({
      question: "30 ÷ _ = 10",
      answer: 3,
      missingPosition: "right",
    });
  });
});
