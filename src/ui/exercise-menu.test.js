import { describe, expect, it } from "vitest";
import { EXERCISE_TYPES } from "../exercises/types.js";
import { EXERCISE_GROUPS, getSelectedExerciseTypes } from "./exercise-menu.js";

describe("exercise menu", () => {
  it("groups every supported exercise exactly once", () => {
    const groupedTypes = EXERCISE_GROUPS.flatMap((group) => group.exerciseTypes);

    expect(groupedTypes.sort()).toEqual([...EXERCISE_TYPES].sort());
    expect(new Set(groupedTypes).size).toBe(groupedTypes.length);
  });

  it("returns selected exercises in their menu group order", () => {
    expect(
      getSelectedExerciseTypes([
        "division",
        "missing-addition",
        "shape-fraction",
        "addition",
        "missing-division",
      ]),
    ).toEqual([
      "addition",
      "missing-addition",
      "division",
      "missing-division",
      "shape-fraction",
    ]);
  });

  it("limits a practice selection to the chosen exercise group", () => {
    expect(
      getSelectedExerciseTypes(
        ["division", "shape-fraction", "addition"],
        "fractions",
      ),
    ).toEqual(["shape-fraction"]);
  });
});
