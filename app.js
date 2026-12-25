import { solveEquation } from './solver.js';

const questionForm = document.querySelector('#question-form');
const questionInput = document.querySelector('#question-input');
const inputError = document.querySelector('#input-error');
const solutionSection = document.querySelector('#solution-section');
const answerBanner = document.querySelector('#answer-banner');
const stepsList = document.querySelector('#steps-list');
const checkCard = document.querySelector('#check-card');
const practiceCard = document.querySelector('#practice-card');
const practiceQuestion = document.querySelector('#practice-question');
const practiceForm = document.querySelector('#practice-form');
const practiceAnswer = document.querySelector('#practice-answer');
const practiceFeedback = document.querySelector('#practice-feedback');
let practiceSolution = null;

function addTextElement(parent, tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}

function renderSolution(solution) {
  solutionSection.hidden = false;
  stepsList.replaceChildren();
  answerBanner.replaceChildren();
  checkCard.replaceChildren();
  practiceCard.hidden = true;

  if (solution.kind === 'all' || solution.kind === 'none') {
    const hasAll = solution.kind === 'all';
    addTextElement(answerBanner, 'span', 'answer-label', 'WHAT THIS EQUATION TELLS US');
    addTextElement(answerBanner, 'span', 'answer-value', hasAll ? 'Every value of x works' : 'There is no solution');
    addTextElement(checkCard, 'span', 'check-icon', hasAll ? '✓' : 'i');
    addTextElement(checkCard, 'span', '', hasAll
      ? `${solution.original} stays true after the x terms and constants cancel.`
      : `${solution.original} would require two different values to be equal, so no value of x can make it true.`);
  } else {
    addTextElement(answerBanner, 'span', 'answer-label', 'THE ANSWER');
    addTextElement(answerBanner, 'span', 'answer-value', `x = ${formatAnswer(solution.answer)}`);

    solution.steps.forEach((step, index) => {
      const article = document.createElement('article');
      article.className = 'solution-step';
      const number = addTextElement(article, 'span', 'step-number', String(index + 1));
      number.setAttribute('aria-hidden', 'true');
      const content = document.createElement('div');
      addTextElement(content, 'h3', 'step-title', step.title);
      addTextElement(content, 'p', 'step-explanation', step.explanation);
      addTextElement(content, 'p', 'equation-line', step.equation);
      const toggle = document.createElement('button');
      toggle.className = 'text-button simple-toggle';
      toggle.type = 'button';
      toggle.textContent = 'Explain it more simply';
      const simple = addTextElement(content, 'p', 'simple-explanation', step.simpler);
      simple.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.addEventListener('click', () => {
        simple.hidden = !simple.hidden;
        toggle.setAttribute('aria-expanded', String(!simple.hidden));
        toggle.textContent = simple.hidden ? 'Explain it more simply' : 'Hide simpler explanation';
      });
      content.append(toggle);
      article.append(content);
      stepsList.append(article);
    });

    const leftValue = solution.left.coefficient * solution.answer + solution.left.constant;
    const rightValue = solution.right.coefficient * solution.answer + solution.right.constant;
    const isVerified = Math.abs(leftValue - rightValue) < 1e-7;
    addTextElement(checkCard, 'span', 'check-icon', isVerified ? '✓' : '!');
    const checkCopy = document.createElement('span');
    const checkTitle = document.createElement('strong');
    checkTitle.textContent = isVerified ? 'Quick check: ' : 'Check needed: ';
    checkCopy.append(checkTitle, document.createTextNode(`${solution.original} becomes ${formatAnswer(leftValue)} = ${formatAnswer(rightValue)} when x = ${formatAnswer(solution.answer)}. ${isVerified ? 'Both sides match, so the answer checks out.' : 'The two sides do not match; review the steps.'}`));
    checkCard.append(checkCopy);
    showPracticeProblem();
  }
  solutionSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function formatAnswer(number) {
  if (Math.abs(number) < 1e-9) return '0';
  const rounded = Math.round(number * 1e9) / 1e9;
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function showError(message) {
  inputError.textContent = message;
  inputError.hidden = false;
  questionInput.setAttribute('aria-invalid', 'true');
  solutionSection.hidden = true;
}

questionForm.addEventListener('submit', (event) => {
  event.preventDefault();
  inputError.hidden = true;
  questionInput.removeAttribute('aria-invalid');
  try {
    renderSolution(solveEquation(questionInput.value));
  } catch (error) {
    showError(error.message);
  }
});

document.querySelector('#example-button').addEventListener('click', () => {
  questionInput.value = '3x + 5 = 20';
  questionInput.focus();
});

function showPracticeProblem() {
  const coefficient = randomInteger(2, 6);
  const constant = randomInteger(1, 9);
  const answer = randomInteger(2, 9);
  const result = coefficient * answer + constant;
  practiceQuestion.textContent = `${coefficient}x + ${constant} = ${result}`;
  practiceSolution = answer;
  practiceAnswer.value = '';
  practiceFeedback.textContent = '';
  practiceFeedback.removeAttribute('data-state');
  practiceCard.hidden = false;
}

function randomInteger(minimum, maximum) {
  return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
}

practiceForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const rawAnswer = practiceAnswer.value.trim();
  if (!rawAnswer || !Number.isFinite(Number(rawAnswer))) {
    practiceFeedback.textContent = 'Enter a number for x, then check again.';
    practiceFeedback.dataset.state = 'wrong';
    return;
  }
  if (Math.abs(Number(rawAnswer) - practiceSolution) < 1e-9) {
    practiceFeedback.textContent = 'That’s right! You found x. Nice work.';
    practiceFeedback.dataset.state = 'correct';
  } else {
    practiceFeedback.textContent = 'Not quite—try undoing the addition first, then divide by the coefficient of x.';
    practiceFeedback.dataset.state = 'wrong';
  }
});

document.querySelector('#new-practice-button').addEventListener('click', showPracticeProblem);
