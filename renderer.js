document.addEventListener('DOMContentLoaded', () => {
    const charInput = document.getElementById('char-input');
    const generateBtn = document.getElementById('generate-btn');
    const btnText = document.querySelector('.btn-text');
    const spinner = document.querySelector('.spinner');
    const performanceWarning = document.getElementById('performance-warning');
    const resultsCounter = document.getElementById('results-counter');
    const resultsGrid = document.getElementById('results-output');
    const copyBtn = document.getElementById('copy-btn');
    const clearBtn = document.getElementById('clear-btn');
    const sidePanel = document.getElementById('side-panel');
    const menuToggleBtn = document.getElementById('menu-toggle-btn');

    let permutationWorker;
    let allPermutations = [];
    let virtualizer;

    // --- Utility Functions ---
    function getRandomColor() {
        let color;
        do {
            const h = Math.floor(Math.random() * 360);
            const s = Math.floor(Math.random() * 50) + 50; // 50-100% saturation
            const l = Math.floor(Math.random() * 40) + 40; // 40-80% lightness
            color = `hsl(${h}, ${s}%, ${l}%)`;
        } while (isRedOrBlack(color)); // Ensure color is not red or black
        return color;
    }

    function isRedOrBlack(hslColor) {
        const [h, s, l] = hslColor.match(/\d+/g).map(Number);
        const isRed = (h >= 340 || h <= 20) && s > 50 && l < 70;
        const isBlack = l < 15;
        return isRed || isBlack;
    }

    function getTextWidth(text, font) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        context.font = font;
        const metrics = context.measureText(text);
        return metrics.width;
    }


    // --- Side Panel Logic ---
    menuToggleBtn.addEventListener('click', () => {
        const isOpen = sidePanel.classList.toggle('open');
        menuToggleBtn.setAttribute('aria-expanded', isOpen);
    });

    // --- Worker Initialization ---
    function initializeWorker() {
        permutationWorker = new Worker('permutationWorker.js');
        permutationWorker.onmessage = function(event) {
            allPermutations = event.data;
            resultsCounter.textContent = `Unique Results: ${allPermutations.length}`;

            if (allPermutations.length > 0) {
                const longestPermutation = allPermutations.reduce((a, b) => a.length > b.length ? a : b);
                const font = `0.8rem 'Courier New', Courier, monospace`;
                const newWidth = getTextWidth(longestPermutation, font) + 20; // Add some padding
                resultsGrid.style.columnWidth = `${newWidth}px`;
            } else {
                resultsGrid.style.columnWidth = '160px'; // Reset to default
            }
            
            if (virtualizer) {
                virtualizer.updateItems(allPermutations);
            } else {
                virtualizer = createVirtualizer(resultsGrid, allPermutations);
            }

            generateBtn.disabled = false;
            spinner.style.display = 'none';
            btnText.style.display = 'inline';
        };
    }

    // --- Results Renderer ---
    function createVirtualizer(container, items) {
        const renderItems = () => {
            container.innerHTML = ''; // Clear previous results
            const fragment = document.createDocumentFragment();
            items.forEach(item => {
                const el = document.createElement('div');
                el.className = 'result-item';
                el.textContent = item;
                el.style.color = getRandomColor();
                fragment.appendChild(el);
            });
            container.appendChild(fragment);
        };

        renderItems();

        return {
            updateItems: (newItems) => {
                items = newItems;
                renderItems();
            },
            destroy: () => {
                container.innerHTML = '<p class="placeholder">Permutations will appear here...</p>';
            }
        };
    }

    initializeWorker();

    // --- Event Listeners ---
    charInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            generateBtn.click();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.shiftKey && event.ctrlKey && event.key.toLowerCase() === 'c') {
            copyBtn.click();
        }
    });

    charInput.addEventListener('input', () => {
        if (charInput.value.length > 9) {
            performanceWarning.style.display = 'block';
        } else {
            performanceWarning.style.display = 'none';
        }
    });

    generateBtn.addEventListener('click', () => {
        // Automatically hide the side panel
        if (sidePanel.classList.contains('open')) {
            sidePanel.classList.remove('open');
            menuToggleBtn.setAttribute('aria-expanded', 'false');
        }

        const inputString = charInput.value;
        if (!inputString) {
            allPermutations = [];
            if (virtualizer) virtualizer.destroy();
            resultsCounter.textContent = 'Unique Results: 0';
            return;
        }
        if (inputString.length === 1) {
            allPermutations = [inputString];
            if (virtualizer) {
                virtualizer.updateItems(allPermutations);
            } else {
                virtualizer = createVirtualizer(resultsGrid, allPermutations);
            }
            resultsCounter.textContent = 'Unique Results: 1';
            return;
        }

        generateBtn.disabled = true;
        btnText.style.display = 'none';
        spinner.style.display = 'block';
        
        allPermutations = [];
        if (virtualizer) virtualizer.destroy();
        resultsGrid.innerHTML = '<p class="placeholder">Generating...</p>';
        resultsCounter.textContent = 'Generating...';

        permutationWorker.postMessage(inputString);
    });

    copyBtn.addEventListener('click', () => {
        if (allPermutations.length > 0) {
            navigator.clipboard.writeText(allPermutations.join('\n')).then(() => {
                const originalText = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => {
                    copyBtn.textContent = originalText;
                }, 1500);
            }).catch(err => {
                console.error('Failed to copy text: ', err);
            });
        }
    });

    clearBtn.addEventListener('click', () => {
        charInput.value = '';
        allPermutations = [];
        if (virtualizer) {
            virtualizer.destroy();
            virtualizer = null;
        }
        resultsCounter.textContent = 'Unique Results: 0';
        performanceWarning.style.display = 'none';
        generateBtn.disabled = false;
        btnText.style.display = 'inline';
        spinner.style.display = 'none';
    });
});