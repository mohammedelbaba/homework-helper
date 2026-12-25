const NUMBER_PATTERN = '(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
const TERM_PATTERN = new RegExp(`([+-]?)(?:(${NUMBER_PATTERN})?x|(${NUMBER_PATTERN}))`, 'y');
const TOLERANCE = 1e-9;

function parseExpression(expression) {
  let coefficient = 0;
  let constant = 0;
  let cursor = 0;

  while (cursor < expression.length) {
    if (cursor > 0 && !/[+-]/.test(expression[cursor])) {
      throw new Error('Use + or - between terms, for example 2x + 6.');
    }

    TERM_PATTERN.lastIndex = cursor;
    const match = TERM_PATTERN.exec(expression);
    if (!match || match.index !== cursor) {
      throw new Error('Use terms like 2x, -x, or 6. Parentheses and other symbols are not supported yet.');
    }

    const sign = match[1] === '-' ? -1 : 1;
    if (match[3] !== undefined) {
      constant += sign * Number(match[3]);
    } else {
      coefficient += sign * (match[2] === undefined ? 1 : Number(match[2]));
    }
    cursor = TERM_PATTERN.lastIndex;
  }

  return { coefficient, constant };
}

function formatNumber(value) {
  if (Math.abs(value) < TOLERANCE) return '0';
  const rounded = Math.round(value * 1e9) / 1e9;
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function formatXTerm(coefficient) {
  if (Math.abs(coefficient - 1) < TOLERANCE) return 'x';
  if (Math.abs(coefficient + 1) < TOLERANCE) return '-x';
  return `${formatNumber(coefficient)}x`;
}

function formatSide(coefficient, constant) {
  const hasX = Math.abs(coefficient) >= TOLERANCE;
  const hasConstant = Math.abs(constant) >= TOLERANCE;
  if (!hasX) return formatNumber(constant);
  if (!hasConstant) return formatXTerm(coefficient);
  const sign = constant < 0 ? ' - ' : ' + ';
  return `${formatXTerm(coefficient)}${sign}${formatNumber(Math.abs(constant))}`;
}

function operationPhrase(coefficient, term = 'x') {
  if (coefficient < 0) return `add ${formatNumber(Math.abs(coefficient))}${term}`;
  return `subtract ${formatNumber(coefficient)}${term}`;
}

function makeStep(title, explanation, equation, simpler) {
  return { title, explanation, equation, simpler };
}

export function solveEquation(input) {
  const normalized = input.trim().toLowerCase().replace(/[−–]/g, '-').replace(/×/g, '*').replace(/\s+/g, '').replace(/\*/g, '');
  const equals = normalized.split('=');
  if (equals.length !== 2 || equals.some((part) => part.length === 0)) {
    throw new Error('Enter one equation with an equals sign, like 2x + 6 = 14.');
  }

  const left = parseExpression(equals[0]);
  const right = parseExpression(equals[1]);
  const coefficient = left.coefficient - right.coefficient;
  const value = right.constant - left.constant;
  const steps = [];

  if (Math.abs(left.constant) >= TOLERANCE) {
    steps.push(makeStep(
      'Move the constant away from x',
      `Subtract ${formatNumber(left.constant)} from both sides to undo the constant next to x. Whatever we do to one side, we do to the other so the equation stays balanced.`,
      `${formatSide(left.coefficient, 0)} = ${formatSide(right.coefficient, value)}`,
      `Get the plain number away from x. Do the same thing on each side so they stay equal.`
    ));
  } else {
    steps.push(makeStep(
      'Keep the x term on one side',
      'There is no constant next to x on the left, so it is already clear of extra numbers.',
      `${formatSide(left.coefficient, 0)} = ${formatSide(right.coefficient, right.constant)}`,
      'The x term is already by itself with no extra number beside it.'
    ));
  }

  if (Math.abs(right.coefficient) >= TOLERANCE) {
    steps.push(makeStep(
      'Bring the x terms together',
      `To leave x terms on just one side, ${operationPhrase(right.coefficient)} on both sides.`,
      `${formatSide(coefficient, 0)} = ${formatNumber(value)}`,
      'Put all the x terms on one side. Doing the same thing to both sides keeps the equation fair.'
    ));
  }

  if (Math.abs(coefficient) < TOLERANCE) {
    if (Math.abs(value) < TOLERANCE) {
      return { kind: 'all', steps, original: `${formatSide(left.coefficient, left.constant)} = ${formatSide(right.coefficient, right.constant)}` };
    }
    return { kind: 'none', steps, original: `${formatSide(left.coefficient, left.constant)} = ${formatSide(right.coefficient, right.constant)}` };
  }

  steps.push(makeStep(
    'Get x by itself',
    `Divide both sides by ${formatNumber(coefficient)}. Division undoes multiplication, leaving x alone.`,
    `x = ${formatNumber(value / coefficient)}`,
    'Undo the multiplication next to x by dividing both sides by that number.'
  ));

  return {
    kind: 'one',
    answer: value / coefficient,
    steps,
    original: `${formatSide(left.coefficient, left.constant)} = ${formatSide(right.coefficient, right.constant)}`,
    left,
    right
  };
}
