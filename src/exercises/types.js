export const MISSING_NUMBER_EXERCISE_TYPES = Object.freeze([
  "missing-addition",
  "missing-subtraction",
  "missing-multiplication",
  "missing-division",
]);

export const LEADERBOARD_EXERCISE_TYPES = Object.freeze([
  "fraction",
  "shape-fraction",
  "colored-fraction",
  "object-fraction",
  "addition",
  "subtraction",
  "multiplication",
  "division",
]);

export const EXERCISE_TYPES = Object.freeze([
  ...LEADERBOARD_EXERCISE_TYPES,
  ...MISSING_NUMBER_EXERCISE_TYPES,
]);
