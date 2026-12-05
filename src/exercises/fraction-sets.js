import { randomNumberBetween } from "./operations.js";

export function createFractionExercise(random = Math.random) {
  const columns = randomNumberBetween(2, 6, random);
  const rows = randomNumberBetween(2, 4, random);
  const numerator = randomNumberBetween(1, columns - 1, random);
  const mode = random() < 0.5 ? "color" : "identify";
  const totalObjects = columns * rows;
  const coloredObjects = numerator * rows;

  return {
    mode,
    rows,
    columns,
    numerator,
    denominator: columns,
    totalObjects,
    coloredObjects,
  };
}

export function isFractionAnswerCorrect(numerator, denominator, coloredObjects, totalObjects) {
  return (
    Number.isSafeInteger(numerator) &&
    Number.isSafeInteger(denominator) &&
    numerator > 0 &&
    denominator > 0 &&
    BigInt(numerator) * BigInt(totalObjects) === BigInt(denominator) * BigInt(coloredObjects)
  );
}
