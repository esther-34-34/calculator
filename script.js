const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
let expression = '';
let lastWasOperator = false;

const functions = {
  clear() {
    expression = '';
    updateDisplay('0', '0');
  },
  backspace() {
    expression = expression.slice(0, -1);
    updateDisplay(expression || '0');
  },
  percent() {
    expression = wrapExpression(' / 100');
    compute();
  },
  square() {
    expression = wrapExpression(' ** 2');
    compute();
  },
  sqrt() {
    expression = wrapExpression('Math.sqrt(') + ')';
    compute();
  },
  power() {
    pushOperator('**');
  },
  sin() {
    pushFunction('Math.sin');
  },
  cos() {
    pushFunction('Math.cos');
  },
  tan() {
    pushFunction('Math.tan');
  },
  pi() {
    appendValue('Math.PI');
  },
  parenthesis() {
    appendValue(expression.includes('(') && !expression.includes(')') ? ')' : '(');
  },
  evaluate() {
    compute(true);
  },
};

function wrapExpression(suffix) {
  if (!expression) return '0' + suffix;
  return `(${expression})${suffix}`;
}

function appendValue(value) {
  if (lastWasOperator && value === '.') {
    expression += '0';
  }
  expression += value;
  lastWasOperator = false;
  updateDisplay(expression);
}

function pushOperator(operator) {
  if (!expression) {
    expression = operator === '-' ? '-' : '';
  } else if (lastWasOperator) {
    expression = expression.slice(0, -operator.length) + operator;
  } else {
    expression += operator;
  }
  lastWasOperator = true;
  updateDisplay(expression);
}

function pushFunction(fnName) {
  expression += `${fnName}(`;
  lastWasOperator = false;
  updateDisplay(expression);
}

function compute(showFinal = false) {
  try {
    const sanitized = expression
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-');

    const value = Function(`"use strict"; return (${sanitized})`)();
    const output = Number.isFinite(value) ? formatNumber(value) : 'Error';
    updateDisplay(expression || '0', output);
    if (showFinal) {
      expression = String(value === undefined || Number.isNaN(value) ? '' : value);
      lastWasOperator = false;
    }
  } catch (error) {
    updateDisplay(expression || '0', 'Error');
  }
}

function formatNumber(value) {
  if (Number.isInteger(value)) return value.toLocaleString();
  return value.toPrecision(12).replace(/(?:\.\d*?)(0+)$/, '').replace(/\.$/, '');
}

function updateDisplay(expr, result) {
  expressionEl.textContent = expr === undefined ? expression || '0' : expr;
  resultEl.textContent = result === undefined ? '0' : result;
}

document.querySelectorAll('.btn').forEach((button) => {
  button.addEventListener('click', () => {
    const action = button.dataset.action;
    const value = button.dataset.value;

    if (action) {
      functions[action]?.();
    } else if (value) {
      if ('+-*/**'.includes(value)) {
        pushOperator(value);
      } else {
        appendValue(value);
      }
    }
  });
});

updateDisplay('0', '0');
