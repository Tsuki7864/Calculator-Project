let firstOperand = '';
let secondOperand = '';
let currentOperator = null;
let shouldResetDisplay = false;

const display = document.getElementById('display');
const numberButtons = document.querySelectorAll('[data-number]');
const operatorButtons = document.querySelectorAll('[data-operator]');
const equalsButton = document.getElementById('equals');
const clearButton = document.getElementById('clear');
const decimalButton = document.getElementById('decimal');
const backspaceButton = document.getElementById('backspace');

const add = (a, b) => a + b;
const subtract = (a, b) => a - b;
const multiply = (a, b) => a * b;
const divide = (a, b) => b === 0 ? "Nice try, Copernicus!" : a / b;

function operate(operator, a, b) {
    a = parseFloat(a);
    b = parseFloat(b);
    
    switch (operator) {
        case '+': return add(a, b);
        case '-': return subtract(a, b);
        case '*': return multiply(a, b);
        case '/': return divide(a, b);
        default: return null;
    }
}

function appendNumber(number) {
    // If an operation just finished or an operator was clicked, fresh slate for typing
    if (display.textContent === '0' || shouldResetDisplay) {
        resetScreen();
    }
    display.textContent += number;
}

function resetScreen() {
    display.textContent = '';
    shouldResetDisplay = false;
}

function clear() {
    display.textContent = '0';
    firstOperand = '';
    secondOperand = '';
    currentOperator = null;
    shouldResetDisplay = false;
}

function appendDecimal() {
    if (shouldResetDisplay) resetScreen();
    // Prevent typing multiple decimals (Gotcha fix)
    if (display.textContent.includes('.')) return;
    if (display.textContent === '') display.textContent = '0';
    display.textContent += '.';
}

function handleBackspace() {
    if (shouldResetDisplay) return; // Don't delete results
    display.textContent = display.textContent.toString().slice(0, -1);
    if (display.textContent === '') display.textContent = '0';
}

function setOperation(operator) {
    // Gotcha: If an operator is clicked but there's an ongoing chain evaluation needed
    if (currentOperator !== null && !shouldResetDisplay) {
        evaluate();
    }
    
    firstOperand = display.textContent;
    currentOperator = operator;
    shouldResetDisplay = true; // Next digit pressed will clear the display for second number
}

function roundResult(number) {
    if (isNaN(number)) return number; // Handles the snarky error text
    // Round long decimals to prevent screen overflow
    return Math.round(number * 100000) / 100000;
}

function evaluate() {
    // Gotcha: Pressing = before an operator or second number is supplied
    if (currentOperator === null || shouldResetDisplay) return;
    
    secondOperand = display.textContent;
    const result = operate(currentOperator, firstOperand, secondOperand);
    
    display.textContent = roundResult(result);
    firstOperand = display.textContent; // Ready for chaining next math functions
    currentOperator = null;
    shouldResetDisplay = true; // Typing a digit next will clear everything out
}

numberButtons.forEach(button => {
    button.addEventListener('click', () => appendNumber(button.dataset.number));
});

operatorButtons.forEach(button => {
    button.addEventListener('click', () => setOperation(button.dataset.operator));
});

equalsButton.addEventListener('click', evaluate);
clearButton.addEventListener('click', clear);
decimalButton.addEventListener('click', appendDecimal);
backspaceButton.addEventListener('click', handleBackspace);

window.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
    if (e.key === '.') appendDecimal();
    if (e.key === '=' || e.key === 'Enter') {
        e.preventDefault(); // Stop enter key from re-triggering focused UI buttons
        evaluate();
    }
    if (e.key === 'Backspace') handleBackspace();
    if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') clear();
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        setOperation(e.key);
    }
});