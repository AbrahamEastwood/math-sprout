import { describe, expect, it } from "vitest";
import {
  formatResultQuestion,
  getAverageExerciseTime,
  getDisplayedResults,
} from "./results.js";

describe("session results helpers", () => {
  const results = [
    { isCorrect: true, duration: 1000 },
    { isCorrect: false, duration: 3000 },
    { isCorrect: false, duration: 2000 },
  ];

  it("filters to incorrect results only when requested", () => {
    expect(getDisplayedResults(results, false)).toEqual(results);
    expect(getDisplayedResults(results, true)).toEqual(results.slice(1));
  });

  it("calculates average time for all results, including the empty case", () => {
    expect(getAverageExerciseTime(results)).toBe(2000);
    expect(getAverageExerciseTime([])).toBe(0);
  });

  it("adds a missing answer prompt without duplicating question punctuation", () => {
    expect(formatResultQuestion("4 + 3")).toBe("4 + 3 = ?");
    expect(formatResultQuestion("_ + 7 = 15")).toBe("_ + 7 = 15");
    expect(formatResultQuestion("8 + 7 = _")).toBe("8 + 7 = _");
    expect(formatResultQuestion("Color 3/4 of the shape."))
      .toBe("Color 3/4 of the shape.");
  });
});
