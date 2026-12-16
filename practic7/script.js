const display = document.getElementById('display');
const indicator = document.getElementById('indicator');

let currentInput = '0';      // Текущее отображаемое число/строка
let previousValue = null;    // Предыдущее значение для операции
let operator = null;         // Знак операции
let waitingForOperand = false; // Ожидание ввода второго числа
let memory = 0;              // Память (MRC, M+, M-)
let isOff = false;           // Флаг выключения

// Обновление экрана
function updateDisplay() {
    if (isOff) {
        display.value = '';
        indicator.textContent = '';
        return;
    }
    // Форматирование длинных чисел, чтобы влезали в экран
    let val = currentInput;
    if (val.length > 10 && !val.includes('e')) {
        let num = parseFloat(val);
        if (!isNaN(num)) {
            val = num.toPrecision(8);
        }
    }
    display.value = val;
    indicator.textContent = memory !== 0 ? 'M' : '';
}

// Ввод цифр и точки
function inputDigit(digit) {
    if (isOff) return;

    if (waitingForOperand) {
        currentInput = digit === '.' ? '0.' : digit;
        waitingForOperand = false;
    } else {
        if (digit === '.') {
            if (!currentInput.includes('.')) {
                currentInput += '.';
            }
        } else {
            if (currentInput === '0') {
                currentInput = digit;
            } else {
                currentInput += digit;
            }
        }
    }
    updateDisplay();
}

// Выбор операции (+, -, *, /)
function handleOperator(nextOperator) {
    if (isOff) return;
    const inputValue = parseFloat(currentInput);

    if (operator && waitingForOperand) {
        operator = nextOperator;
        return;
    }

    if (previousValue === null) {
        previousValue = inputValue;
    } else if (operator) {
        const result = calculate(previousValue, inputValue, operator);
        currentInput = String(result);
        previousValue = result;
    }

    waitingForOperand = true;
    operator = nextOperator;
    updateDisplay();
}

// Вычисление результата
function calculate(first, second, op) {
    switch (op) {
        case '+': return first + second;
        case '-': return first - second;
        case '*': return first * second;
        case '/':
            return second === 0 ? NaN : first / second;
        default: return second;
    }
}

// Кнопка "="
function evaluate() {
    if (isOff || operator === null || waitingForOperand) return;

    const inputValue = parseFloat(currentInput);
    let result = calculate(previousValue, inputValue, operator);

    if (isNaN(result) || !isFinite(result)) {
        currentInput = 'Ошибка';
        waitingForOperand = true;
        previousValue = null;
        operator = null;
        display.value = currentInput;
        // Автосброс при следующем вводе
        setTimeout(() => {
            if (currentInput === 'Ошибка') {
                currentInput = '0';
                updateDisplay();
            }
        }, 1500);
        return;
    }

    // Убираем погрешности плавающей точки
    currentInput = String(parseFloat(result.toPrecision(12)));
    previousValue = null;
    operator = null;
    waitingForOperand = true;
    updateDisplay();
}

// Очистка C/CE
document.getElementById('btn-c').addEventListener('click', () => {
    if (isOff) return;
    // Сбрасываем только текущий ввод (CE)
    if (!waitingForOperand && currentInput !== '0' && currentInput !== 'Ошибка' && !operator) {
        currentInput = '0';
    } else {
        // Полный сброс C
        currentInput = '0';
        previousValue = null;
        operator = null;
        waitingForOperand = false;
    }
    updateDisplay();
});

// Редактирование ввода: удаление последнего символа (←)
document.getElementById('btn-back').addEventListener('click', () => {
    if (isOff || waitingForOperand || currentInput === 'Ошибка') return;
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
});

// Изменение знака числа (±)
document.getElementById('btn-sign').addEventListener('click', () => {
    if (isOff || currentInput === '0' || currentInput === 'Ошибка') return;
    if (currentInput.startsWith('-')) {
        currentInput = currentInput.slice(1);
    } else {
        currentInput = '-' + currentInput;
    }
    updateDisplay();
});

// Квадратный корень (√)
document.getElementById('btn-sqrt').addEventListener('click', () => {
    if (isOff || currentInput === 'Ошибка') return;
    let val = parseFloat(currentInput);
    if (val < 0) {
        currentInput = 'Ошибка';
    } else {
        currentInput = String(parseFloat(Math.sqrt(val).toPrecision(12)));
    }
    waitingForOperand = true;
    updateDisplay();
});

// Обратное число (1/x)
document.getElementById('btn-inv').addEventListener('click', () => {
    if (isOff || currentInput === 'Ошибка') return;
    let val = parseFloat(currentInput);
    if (val === 0) {
        currentInput = 'Ошибка';
    } else {
        currentInput = String(parseFloat((1 / val).toPrecision(12)));
    }
    waitingForOperand = true;
    updateDisplay();
});

// Процент от числа (%)
document.getElementById('btn-percent').addEventListener('click', () => {
    if (isOff || currentInput === 'Ошибка') return;
    let val = parseFloat(currentInput);
    if (previousValue !== null && (operator === '+' || operator === '-')) {
        // Для сложения/вычитания: процент от предыдущего числа
        currentInput = String(parseFloat(((previousValue * val) / 100).toPrecision(12)));
    } else {
        // Для умножения/деления или просто числа: деление на 100
        currentInput = String(parseFloat((val / 100).toPrecision(12)));
    }
    waitingForOperand = false;
    updateDisplay();
});

// Память: M+
document.getElementById('btn-mp').addEventListener('click', () => {
    if (isOff || currentInput === 'Ошибка') return;
    memory += parseFloat(currentInput);
    waitingForOperand = true;
    updateDisplay();
});

// Память: M-
document.getElementById('btn-mm').addEventListener('click', () => {
    if (isOff || currentInput === 'Ошибка') return;
    memory -= parseFloat(currentInput);
    waitingForOperand = true;
    updateDisplay();
});

// Память: MRC (вызов и очистка)
let mrcPressed = false;
document.getElementById('btn-mrc').addEventListener('click', () => {
    if (isOff) return;
    if (mrcPressed) {
        memory = 0;
        mrcPressed = false;
    } else {
        currentInput = String(memory);
        waitingForOperand = true;
        mrcPressed = true;
    }
    updateDisplay();
});

// Кнопка OFF (выключение / включение)
document.getElementById('btn-off').addEventListener('click', () => {
    isOff = !isOff;
    if (isOff) {
        display.value = '';
        indicator.textContent = '';
    } else {
        currentInput = '0';
        previousValue = null;
        operator = null;
        waitingForOperand = false;
        updateDisplay();
    }
});

// Кнопка "="
document.getElementById('btn-equal').addEventListener('click', evaluate);

// Обработка цифр и операторов
document.querySelectorAll('[data-num]').forEach(btn => {
    btn.addEventListener('click', () => inputDigit(btn.dataset.num));
});

document.querySelectorAll('[data-op]').forEach(btn => {
    btn.addEventListener('click', () => handleOperator(btn.dataset.op));
});

// Поддержка клавиатуры 
window.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') inputDigit(e.key);
    if (e.key === '.') inputDigit('.');
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') handleOperator(e.key);
    if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); evaluate(); }
    if (e.key === 'Backspace') document.getElementById('btn-back').click();
    if (e.key === 'Escape') document.getElementById('btn-c').click();
});

// Инициализация
updateDisplay();