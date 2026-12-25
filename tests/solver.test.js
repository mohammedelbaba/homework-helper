import test from 'node:test';
import assert from 'node:assert/strict';
import { solveEquation } from '../solver.js';

test('solves the example and gives the key inverse-operation steps', () => {
  const result = solveEquation('2x + 6 = 14');
  assert.equal(result.kind, 'one');
  assert.equal(result.answer, 4);
  assert.deepEqual(result.steps.map((step) => step.equation), ['2x = 8', 'x = 4']);
});

test('combines x terms and constants from both sides', () => {
  const result = solveEquation('3x + 5 = x + 15');
  assert.equal(result.answer, 5);
  assert.deepEqual(result.steps.map((step) => step.equation), ['3x = x + 10', '2x = 10', 'x = 5']);
});

test('supports negative terms and an x coefficient of one', () => {
  assert.equal(solveEquation('-x - 3 = 5').answer, -8);
  assert.equal(solveEquation('x + 3 = 8').answer, 5);
});

test('identifies equations with no solution and infinitely many solutions', () => {
  assert.equal(solveEquation('2x + 3 = 2x + 7').kind, 'none');
  assert.equal(solveEquation('2x + 3 = 2x + 3').kind, 'all');
});

test('rejects malformed and unsupported questions clearly', () => {
  assert.throws(() => solveEquation('2x + = 6'), /Use terms like/);
  assert.throws(() => solveEquation('2x + 6'), /one equation with an equals sign/);
  assert.throws(() => solveEquation('2(x + 3) = 8'), /Parentheses and other symbols/);
});
