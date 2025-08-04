// --- Calculator Logic ---
const display = document.getElementById('display');
let currentInput = '0';
let operator = null;
let previousInput = '';
let resetDisplay = false;

/**
 * Updates the calculator display with the current input.
 */
function updateDisplay() {
    display.textContent = currentInput;
}

/**
 * Appends a number or decimal point to the current input.
 * @param {string} number - The number or decimal point to append.
 */
function appendNumber(number) {
    if (resetDisplay) {
        currentInput = number;
        resetDisplay = false;
    } else if (currentInput === '0' && number !== '.') {
        // Replace initial '0' unless it's a decimal point
        currentInput = number;
    } else {
        currentInput += number;
    }
    updateDisplay();
}

/**
 * Sets the operator for the calculation. If an operator already exists,
 * it performs the pending calculation first.
 * @param {string} nextOperator - The operator to set (+, -, *, /).
 */
function chooseOperator(nextOperator) {
    // Prevent starting with an operator unless it's a negative sign
    if (currentInput === '0' && previousInput === '' && nextOperator !== '-') {
        return;
    }

    // If an operator is already set and we're not starting a new input,
    // calculate the pending operation.
    if (operator && !resetDisplay) {
        calculate();
    }
    previousInput = currentInput; // Store the current input as the first operand
    operator = nextOperator;      // Set the new operator
    resetDisplay = true;          // Prepare to clear the display for the next number
}

/**
 * Performs the calculation based on the stored operator and operands.
 */
function calculate() {
    let result;
    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);

    // If either operand is not a valid number, do nothing.
    if (isNaN(prev) || isNaN(current)) return;

    switch (operator) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '*':
            result = prev * current;
            break;
        case '/':
            // Handle division by zero
            if (current === 0) {
                currentInput = 'Error';
                operator = null;
                previousInput = '';
                resetDisplay = true;
                updateDisplay();
                return;
            }
            result = prev / current;
            break;
        default:
            return; // No operator set, do nothing.
    }
    currentInput = result.toString(); // Update current input with the result
    operator = null;                  // Clear the operator
    previousInput = '';               // Clear the previous input
    resetDisplay = true;              // Prepare for a new calculation or input
    updateDisplay();
}

/**
 * Resets all calculator state to its initial values.
 */
function clearCalculator() {
    currentInput = '0';
    operator = null;
    previousInput = '';
    resetDisplay = false;
    updateDisplay();
}

/**
 * Adds a decimal point to the current input if one doesn't already exist.
 */
function addDecimal() {
    if (resetDisplay) {
        currentInput = '0.'; // Start with "0." if display was reset
        resetDisplay = false;
    } else if (!currentInput.includes('.')) {
        currentInput += '.';
    }
    updateDisplay();
}

// Event Listeners for buttons
document.querySelectorAll('.calculator-button').forEach(button => {
    button.addEventListener('click', () => {
        const action = button.dataset.action; // Get the data-action attribute
        const value = button.textContent;      // Get the button's text content

        if (button.classList.contains('number')) {
            appendNumber(value);
        } else if (action === 'add' || action === 'subtract' || action === 'multiply' || action === 'divide') {
            chooseOperator(value);
        } else if (action === 'equals') {
            calculate();
        } else if (action === 'clear') {
            clearCalculator();
        } else if (action === 'decimal') {
            addDecimal();
        }
    });
});

updateDisplay(); // Initialize display when the script loads
