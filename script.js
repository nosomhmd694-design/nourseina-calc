let currentInput = '';
let justCalculated = false;

function startApp() {
    const intro = document.getElementById('intro');
    const calc  = document.getElementById('calculator');

    intro.classList.add('exit');

    setTimeout(() => {
        intro.style.display = 'none';
        calc.classList.remove('hidden');
        calc.classList.add('enter');
    }, 700);
}

const resultDisplay    = document.getElementById('result');
const expressionDisplay = document.getElementById('expression');

document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const ripple = document.createElement('span');
    ripple.classList.add('ripple');

    const rect   = btn.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height);
    ripple.style.width  = ripple.style.height = size + 'px';
    ripple.style.left   = (e.clientX - rect.left  - size / 2) + 'px';
    ripple.style.top    = (e.clientY - rect.top   - size / 2) + 'px';

    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
});

function popResult() {
    resultDisplay.classList.remove('pop');
    void resultDisplay.offsetWidth; // reflow
    resultDisplay.classList.add('pop');
}

function flashResult() {
    resultDisplay.classList.remove('flash');
    void resultDisplay.offsetWidth;
    resultDisplay.classList.add('flash');
}

function appendToDisplay(value) {
    const operators = ['+', '-', '*', '/', '%'];

    if (justCalculated && !operators.includes(value)) {
        currentInput = '';
        expressionDisplay.textContent = '';
    }
    justCalculated = false;

    if (operators.includes(value) && currentInput !== '') {
        const lastChar = currentInput.slice(-1);
        if (operators.includes(lastChar)) {
            currentInput = currentInput.slice(0, -1);
        }
    }

    if (operators.includes(value) && currentInput === '' && value !== '-') return;

    if (value === '.') {
        const parts   = currentInput.split(/[\+\-\*\/\%]/);
        const lastPart = parts[parts.length - 1];
        if (lastPart.includes('.')) return;
    }

    currentInput += value;
    updateDisplay();
    popResult();
}

function updateDisplay() {
    if (currentInput === '') {
        resultDisplay.textContent = '0';
        resultDisplay.classList.remove('error');
        return;
    }

    let display = currentInput
        .replace(/\*/g, '×')
        .replace(/\//g, '÷');

    resultDisplay.textContent = display;
    resultDisplay.classList.remove('error');
}

function calculate() {
    if (currentInput === '') return;

    try {
        let expr = currentInput
            .replace(/\*/g, '×')
            .replace(/\//g, '÷');
        expressionDisplay.textContent = expr + ' =';

        let evalInput = currentInput.replace(/÷/g, '/').replace(/×/g, '*');
        evalInput = evalInput.replace(/(\d+(\.\d+)?)%/g, '($1/100)');

        const result = Function('"use strict"; return (' + evalInput + ')')();

        if (!isFinite(result)) throw new Error('Cannot divide by zero');

        const rounded = parseFloat(result.toFixed(10));
        resultDisplay.textContent = rounded;
        resultDisplay.classList.remove('error');
        currentInput   = String(rounded);
        justCalculated = true;

        flashResult();

    } catch (e) {
        resultDisplay.textContent = 'Error';
        resultDisplay.classList.add('error');
        currentInput   = '';
        justCalculated = false;
    }
}

function clearAll() {
    currentInput = '';
    expressionDisplay.textContent = '';
    resultDisplay.textContent = '0';
    resultDisplay.classList.remove('error', 'pop', 'flash');
    justCalculated = false;
}

function clearEntry() {
    currentInput = currentInput.slice(0, -1);
    updateDisplay();
    if (currentInput === '') resultDisplay.textContent = '0';
    popResult();
}

function toggleSign() {
    if (currentInput === '' || currentInput === '0') return;
    currentInput = currentInput.startsWith('-')
        ? currentInput.slice(1)
        : '-' + currentInput;
    updateDisplay();
    popResult();
}

document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') appendToDisplay(e.key);
    else if (e.key === '+') appendToDisplay('+');
    else if (e.key === '-') appendToDisplay('-');
    else if (e.key === '*') appendToDisplay('*');
    else if (e.key === '/') { e.preventDefault(); appendToDisplay('/'); }
    else if (e.key === '%') appendToDisplay('%');
    else if (e.key === '.') appendToDisplay('.');
    else if (e.key === 'Enter' || e.key === '=') calculate();
    else if (e.key === 'Backspace') clearEntry();
    else if (e.key === 'Escape') clearAll();
});
