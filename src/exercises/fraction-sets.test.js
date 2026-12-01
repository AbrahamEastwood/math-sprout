import { describe, expect, it } from "vitest";
import { createFractionExercise, isFractionAnswerCorrect } from "./fraction-sets.js";

describe("fraction set exercises", () => {
  it("creates an equal-row object set with a matching coloring target", () => {
    const exercise = createFractionExercise(() => 0);

    expect(exercise).toEqual({
      mode: "color",
      rows: 2,
      columns: 2,
      numerator: 1,
      denominator: 2,
      totalObjects: 4,
      coloredObjects: 2,
    });
    expect(exercise.coloredObjects / exercise.totalObjects)
      .toBe(exercise.numerator / exercise.denominator);
  });

  it("supports the 3/4 coloring example with 12 objects in three rows of four", () => {
    const values = [0.5, 0.5, 0.999, 0];
    const exercise = createFractionExercise(() => values.shift());

    expect(exercise).toEqual({
      mode: "color",
      rows: 3,
      columns: 4,
      numerator: 3,
      denominator: 4,
      totalObjects: 12,
      coloredObjects: 9,
    });
  });

  it("creates an identify exercise with a colored proper fraction", () => {
    const exercise = createFractionExercise(() => 0.999);

    expect(exercise).toEqual({
      mode: "identify",
      rows: 4,
      columns: 6,
      numerator: 5,
      denominator: 6,
      totalObjects: 24,
      coloredObjects: 20,
    });
  });

  it("accepts equivalent fractions for the colored-object count", () => {
    expect(isFractionAnswerCorrect(9, 12, 9, 12)).toBe(true);
    expect(isFractionAnswerCorrect(3, 4, 9, 12)).toBe(true);
    expect(isFractionAnswerCorrect(4, 5, 16, 20)).toBe(true);
    expect(isFractionAnswerCorrect(9, 11, 9, 12)).toBe(false);
    expect(isFractionAnswerCorrect(0, 0, 0, 0)).toBe(false);
    expect(isFractionAnswerCorrect(1, 0, 1, 2)).toBe(false);
  });
});
