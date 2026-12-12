export const EXERCISE_GROUPS = Object.freeze([
  Object.freeze({
    id: "addition-subtraction",
    exerciseTypes: Object.freeze([
      "addition",
      "missing-addition",
      "subtraction",
      "missing-subtraction",
    ]),
  }),
  Object.freeze({
    id: "multiplication-division",
    exerciseTypes: Object.freeze([
      "multiplication",
      "missing-multiplication",
      "division",
      "missing-division",
    ]),
  }),
  Object.freeze({
    id: "fractions",
    exerciseTypes: Object.freeze([
      "fraction",
      "shape-fraction",
      "colored-fraction",
      "object-fraction",
    ]),
  }),
]);

export function getSelectedExerciseTypes(selectedExerciseTypes, groupId = null) {
  const selected = new Set(selectedExerciseTypes);
  return EXERCISE_GROUPS
    .filter((group) => groupId === null || group.id === groupId)
    .flatMap((group) => group.exerciseTypes.filter((exerciseType) => selected.has(exerciseType)));
}
