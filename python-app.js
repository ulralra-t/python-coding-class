// ==========================================
// Python Execution with Skulpt
// ==========================================

// Configure Skulpt
function configureSkulpt() {
    Sk.configure({
        output: outFunc,
        read: builtinRead,
        __future__: Sk.python3
    });
}

// Output function for print() statements
function outFunc(text) {
    const outputElement = document.getElementById('output');
    if (outputElement) {
        outputElement.textContent += text;
    }
}

// Built-in read function for Skulpt
function builtinRead(x) {
    if (Sk.builtinFiles === undefined || Sk.builtinFiles["files"][x] === undefined) {
        throw "File not found: '" + x + "'";
    }
    return Sk.builtinFiles["files"][x];
}

// Run Python code
function runPythonCode() {
    const code = document.getElementById('code-editor').value;
    const outputElement = document.getElementById('output');

    // Clear previous output
    outputElement.textContent = '';
    outputElement.className = 'output-content';

    try {
        configureSkulpt();

        // Create a promise to run the code
        Sk.misceval.asyncToPromise(() => {
            return Sk.importMainWithBody("<stdin>", false, code, true);
        }).then(
            function (mod) {
                // Success - code ran without errors
                if (outputElement.textContent === '') {
                    outputElement.textContent = '✓ 코드가 성공적으로 실행되었습니다!\n(출력 결과가 없습니다)';
                }
            },
            function (err) {
                // Error occurred
                outputElement.className = 'output-content output-error';
                outputElement.textContent = '오류 발생:\n' + err.toString();
            }
        );
    } catch (e) {
        outputElement.className = 'output-content output-error';
        outputElement.textContent = '오류 발생:\n' + e.toString();
    }
}

// Reset code to initial state
function resetCode() {
    const editor = document.getElementById('code-editor');
    const initialCode = editor.getAttribute('data-initial-code');

    if (initialCode) {
        editor.value = initialCode;
    }

    // Clear output
    const outputElement = document.getElementById('output');
    if (outputElement) {
        outputElement.textContent = '';
        outputElement.className = 'output-content';
    }
}

// Save code to localStorage
function saveCode(lessonId) {
    const code = document.getElementById('code-editor').value;
    localStorage.setItem('python-lesson-' + lessonId, code);
}

// Load saved code from localStorage
function loadSavedCode(lessonId) {
    const savedCode = localStorage.getItem('python-lesson-' + lessonId);
    const editor = document.getElementById('code-editor');

    if (savedCode && editor) {
        editor.value = savedCode;
    }
}

// Initialize page
function initializePage() {
    const editor = document.getElementById('code-editor');

    if (editor) {
        // Store initial code
        editor.setAttribute('data-initial-code', editor.value);

        // Try to load saved code
        const lessonId = document.body.getAttribute('data-lesson-id');
        if (lessonId) {
            loadSavedCode(lessonId);
        }

        // Auto-save on code change (debounced)
        let saveTimeout;
        editor.addEventListener('input', function () {
            clearTimeout(saveTimeout);
            saveTimeout = setTimeout(() => {
                if (lessonId) {
                    saveCode(lessonId);
                }
            }, 1000);
        });

        // Allow Tab key in textarea
        editor.addEventListener('keydown', function (e) {
            if (e.key === 'Tab') {
                e.preventDefault();
                const start = this.selectionStart;
                const end = this.selectionEnd;
                this.value = this.value.substring(0, start) + '    ' + this.value.substring(end);
                this.selectionStart = this.selectionEnd = start + 4;
            }
        });
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializePage);
} else {
    initializePage();
}

// Handle input() function for user input
function handleInput(prompt) {
    return new Promise((resolve) => {
        const userInput = window.prompt(prompt || '입력하세요:');
        resolve(userInput || '');
    });
}

// Override Skulpt's input function
Sk.inputfun = function (prompt) {
    return new Promise((resolve) => {
        const outputElement = document.getElementById('output');
        if (outputElement) {
            outputElement.textContent += prompt + '\n';
        }

        const userInput = window.prompt(prompt || '입력하세요:');

        if (outputElement && userInput !== null) {
            outputElement.textContent += userInput + '\n';
        }

        resolve(userInput || '');
    });
};
