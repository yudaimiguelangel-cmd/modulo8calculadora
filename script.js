class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.history = JSON.parse(localStorage.getItem('calculatorHistory')) || [];
        this.clear();
        this.updateHistory();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
    }

    delete() {
        if (this.currentOperand.length <= 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;

        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            this.currentOperand += number;
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;

        if (this.previousOperand !== '') {
            this.compute();
        }

        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '0';
    }

    compute() {
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;

        let result;
        switch (this.operation) {
            case '+': result = prev + current; break;
            case '-': result = prev - current; break;
            case '×': result = prev * current; break;
            case '÷': result = current === 0 ? 'Error' : prev / current; break;
            default: return;
        }

        // Guardar en historial
        const entry = `${prev} ${this.operation} ${current} = ${result}`;
        this.history.unshift(entry);
        if (this.history.length > 12) this.history.pop();
        localStorage.setItem('calculatorHistory', JSON.stringify(this.history));

        this.updateHistory();

        this.currentOperand = result.toString();
        this.operation = undefined;
        this.previousOperand = '';
    }

    getDisplayNumber(number) {
        const parts = number.toString().split('.');
        const int = parseFloat(parts[0]);

        if (isNaN(int)) return '';

        const formatted = int.toLocaleString('es');
        return parts[1] ? `${formatted}.${parts[1]}` : formatted;
    }

    updateDisplay() {
        this.currentOperandElement.textContent = this.getDisplayNumber(this.currentOperand);
        this.previousOperandElement.textContent = this.operation
            ? `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`
            : '';
    }

    updateHistory() {
        const list = document.querySelector('.history-list');
        list.innerHTML = '';

        this.history.forEach(item => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.textContent = item;
            list.appendChild(div);
        });
    }

    clearHistory() {
        this.history = [];
        localStorage.removeItem('calculatorHistory');
        this.updateHistory();
    }
}

// Inicialización
const prevEl = document.querySelector('.previous-operand');
const currEl = document.querySelector('.current-operand');
const calculator = new Calculator(prevEl, currEl);

// Números
document.querySelectorAll('.btn-number').forEach(btn => {
    btn.addEventListener('click', () => {
        calculator.appendNumber(btn.textContent);
        calculator.updateDisplay();
    });
});

// Operadores
document.querySelectorAll('.btn-operator').forEach(btn => {
    btn.addEventListener('click', () => {
        calculator.chooseOperation(btn.textContent);
        calculator.updateDisplay();
    });
});

// Igual
document.querySelector('.btn-equals').addEventListener('click', () => {
    calculator.compute();
    calculator.updateDisplay();
});

// AC
document.querySelector('.btn-clear').addEventListener('click', () => {
    calculator.clear();
    calculator.updateDisplay();
});

// DEL
document.querySelector('.btn-delete').addEventListener('click', () => {
    calculator.delete();
    calculator.updateDisplay();
});

// Limpiar historial
document.querySelector('.btn-clear-history').addEventListener('click', () => {
    calculator.clearHistory();
});

// TECLADO
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    }
    if (e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    }
    if (['+', '-', '*', '/'].includes(e.key)) {
        const op = e.key === '*' ? '×' : e.key === '/' ? '÷' : e.key;
        calculator.chooseOperation(op);
        calculator.updateDisplay();
    }
    if (e.key === 'Enter' || e.key === '=') {
        calculator.compute();
        calculator.updateDisplay();
    }
    if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
    }
    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }
});
