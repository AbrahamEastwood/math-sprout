export function randomNumber(max, random = Math.random) {
  return Math.floor(random() * max) + 1;
}

export function randomNumberBetween(min, max, random = Math.random) {
  return Math.floor(random() * (max - min + 1)) + min;
}

export function randomChoice(values, random = Math.random) {
  return values[Math.floor(random() * values.length)];
}

export function isShapeFractionCorrect(selectedPartCount, totalPartCount, numerator, denominator) {
  return selectedPartCount === numerator && totalPartCount === denominator;
}

export function parseFractionAnswer(numerator, denominator) {
  if (!/^\d+$/.test(numerator) || !/^\d+$/.test(denominator)) return null;

  const parsedNumerator = Number(numerator);
  const parsedDenominator = Number(denominator);
  if (!Number.isSafeInteger(parsedNumerator) || parsedNumerator < 1) return null;
  if (!Number.isSafeInteger(parsedDenominator) || parsedDenominator < 1) return null;

  return `${parsedNumerator}/${parsedDenominator}`;
}

const MISSING_NUMBER_POSITIONS = ["left", "right", "result"];

export function createMissingNumberProblem(baseOperation, settings, random = Math.random) {
  const [left, right] = baseOperation.makeNumbers(settings, random);
  const result = baseOperation.calculate(left, right);
  const missingPosition = randomChoice(MISSING_NUMBER_POSITIONS, random);
  const leftText = missingPosition === "left" ? "_" : String(left);
  const rightText = missingPosition === "right" ? "_" : String(right);
  const resultText = missingPosition === "result" ? "_" : String(result);
  const answer =
    missingPosition === "left"
      ? left
      : missingPosition === "right"
        ? right
        : result;

  return {
    question: `${leftText} ${baseOperation.symbol} ${rightText} = ${resultText}`,
    answer,
    missingPosition,
  };
}

function createMissingNumberOperation(baseOperation) {
  return {
    baseOperation,
    isMissingNumber: true,
    makeProblem(settings, random = Math.random) {
      return createMissingNumberProblem(operations[baseOperation], settings, random);
    },
  };
}

export const operations = {
  fraction: {
    makeNumbers({}, random = Math.random) {
      const denominator = randomNumberBetween(2, 10, random);
      const numerator = randomNumberBetween(1, Math.min(denominator - 1, 10), random);
      const quotient = randomNumberBetween(1, Math.floor(100 / denominator), random);
      return [numerator, denominator, denominator * quotient];
    },
    calculate(numerator, denominator, wholeNumber) {
      return wholeNumber / denominator * numerator;
    },
    formatQuestion(numerator, denominator, wholeNumber) {
      return `What is ${numerator}/${denominator} of ${wholeNumber}?`;
    },
  },
  "shape-fraction": {
    makeNumbers({}, random = Math.random) {
      const denominator = randomNumberBetween(2, 10, random);
      const numerator = randomNumberBetween(1, denominator - 1, random);
      return [numerator, denominator];
    },
  },
  "colored-fraction": {
    makeNumbers({}, random = Math.random) {
      const denominator = randomNumberBetween(2, 10, random);
      const numerator = randomNumberBetween(1, denominator - 1, random);
      return [numerator, denominator];
    },
  },
  addition: {
    symbol: "+",
    makeNumbers({ maxResult, maxLeft, maxRight }, random = Math.random) {
      const first = randomNumber(Math.min(maxLeft, maxResult - 1), random);
      const second = randomNumber(Math.min(maxRight, maxResult - first), random);
      return [first, second];
    },
    calculate(first, second) {
      return first + second;
    },
  },
  subtraction: {
    symbol: "−",
    makeNumbers({ maxResult, maxLeft, maxRight }, random = Math.random) {
      const second = randomNumber(Math.min(maxRight, maxLeft), random);
      const first = randomNumberBetween(second, Math.min(maxLeft, second + maxResult), random);
      return [first, second];
    },
    calculate(first, second) {
      return first - second;
    },
  },
  multiplication: {
    symbol: "×",
    makeNumbers({ tables }, random = Math.random) {
      return [randomNumber(10, random), randomChoice(tables, random)];
    },
    calculate(first, second) {
      return first * second;
    },
  },
  division: {
    symbol: "÷",
    makeNumbers({ tables }, random = Math.random) {
      const divisor = randomChoice(tables, random);
      const quotient = randomNumber(10, random);
      return [divisor * quotient, divisor];
    },
    calculate(first, second) {
      return first / second;
    },
  },
  "missing-addition": createMissingNumberOperation("addition"),
  "missing-subtraction": createMissingNumberOperation("subtraction"),
  "missing-multiplication": createMissingNumberOperation("multiplication"),
  "missing-division": createMissingNumberOperation("division"),
};
