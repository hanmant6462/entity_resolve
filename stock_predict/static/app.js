// ============================================
// StockSage AI — Frontend Application
// ============================================

const API_BASE = '';
let lastSymbol = '';

// --- DOM Ready ---
document.addEventListener('DOMContentLoaded', () => {
    checkApiHealth();
    setupKeyboardShortcuts();
});

// --- API Health Check ---
async function checkApiHealth() {
    const dot = document.getElementById('apiStatus');
    const text = document.getElementById('apiStatusText');
    try {
        const res = await fetch(`${API_BASE}/hello`, { method: 'POST' });
        if (res.ok) {
            dot.className = 'status-dot online';
            text.textContent = 'API Online';
        } else {
            throw new Error('API returned non-OK');
        }
    } catch (e) {
        dot.className = 'status-dot offline';
        text.textContent = 'API Offline';
    }
}

// --- Keyboard Shortcuts ---
function setupKeyboardShortcuts() {
    const input = document.getElementById('stockInput');
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            analyzeStock();
        }
    });
}

// --- Set Symbol from Quick Picks ---
function setSymbol(symbol) {
    const input = document.getElementById('stockInput');
    input.value = symbol;
    input.focus();
    // Add a subtle flash animation
    input.style.borderColor = 'rgba(99, 102, 241, 0.5)';
    setTimeout(() => {
        input.style.borderColor = '';
    }, 300);
}

// --- Main Analysis Function ---
async function analyzeStock() {
    const input = document.getElementById('stockInput');
    const symbol = input.value.trim().toUpperCase();

    if (!symbol) {
        shakeInput(input);
        return;
    }

    lastSymbol = symbol;
    showLoading(symbol);
    hideError();
    hideResults();

    try {
        // Animate through loading steps
        await animateLoadingSteps();

        const res = await fetch(`${API_BASE}/advice?stock_symbol=${encodeURIComponent(symbol)}`, {
            method: 'POST'
        });

        if (!res.ok) {
            const errData = await res.json().catch(() => null);
            throw new Error(errData?.detail || `Server responded with ${res.status}`);
        }

        const data = await res.json();
        completeLoadingSteps();

        // Small delay for visual polish
        await sleep(600);

        hideLoading();
        displayResults(symbol, data.advice);

    } catch (err) {
        hideLoading();
        showError(err.message);
    }
}

// --- Display Results ---
function displayResults(symbol, adviceRaw) {
    const section = document.getElementById('resultsSection');

    // Update header
    document.getElementById('resultSymbol').textContent = symbol;
    document.getElementById('resultTimestamp').textContent =
        `Analyzed on ${new Date().toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        })} at ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;

    // Try to parse JSON from advice
    let advice = null;
    try {
        // Sometimes the API wraps response in markdown code block
        let cleaned = adviceRaw;
        if (typeof cleaned === 'string') {
            // Remove markdown code blocks if present
            cleaned = cleaned.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
            advice = JSON.parse(cleaned);
        } else {
            advice = cleaned;
        }
    } catch (e) {
        // If parsing fails, show raw response
        advice = null;
    }

    const recCard = document.getElementById('recommendationCard');
    const recValue = document.getElementById('recommendationValue');
    const recBadge = document.getElementById('recommendationBadge');

    if (advice && typeof advice === 'object') {
        // Structured response
        const rec = advice.recommendation || '—';
        recValue.textContent = rec;

        // Color the recommendation
        const recLower = rec.toLowerCase();
        recCard.classList.remove('buy', 'sell', 'hold');
        recBadge.classList.remove('buy', 'sell', 'hold');

        if (recLower.includes('buy')) {
            recCard.classList.add('buy');
            recBadge.classList.add('buy');
            recBadge.textContent = '↗ Bullish';
            recValue.style.color = 'var(--emerald)';
        } else if (recLower.includes('sell')) {
            recCard.classList.add('sell');
            recBadge.classList.add('sell');
            recBadge.textContent = '↘ Bearish';
            recValue.style.color = 'var(--rose)';
        } else {
            recCard.classList.add('hold');
            recBadge.classList.add('hold');
            recBadge.textContent = '→ Neutral';
            recValue.style.color = 'var(--amber)';
        }

        document.getElementById('amountValue').textContent = advice.amount || '—';
        document.getElementById('entryValue').textContent = advice.entry_timing || '—';
        document.getElementById('exitValue').textContent = advice.exit_timing || '—';
        document.getElementById('riskValue').textContent = advice.risk || '—';
    } else {
        // Raw text response
        recValue.textContent = 'See Details';
        recValue.style.color = 'var(--text-primary)';
        recBadge.textContent = 'AI Analysis';
        recBadge.className = 'recommendation-badge hold';
        recCard.classList.remove('buy', 'sell', 'hold');

        document.getElementById('amountValue').textContent = 'See raw response';
        document.getElementById('entryValue').textContent = 'See raw response';
        document.getElementById('exitValue').textContent = 'See raw response';
        document.getElementById('riskValue').textContent = adviceRaw || 'No data available';
    }

    // Raw response
    document.getElementById('rawResponse').textContent =
        typeof adviceRaw === 'string' ? adviceRaw : JSON.stringify(adviceRaw, null, 2);

    section.style.display = 'block';
}

// --- Loading Animation ---
function showLoading(symbol) {
    document.getElementById('loadingSymbol').textContent = symbol;
    document.getElementById('loadingSection').style.display = 'block';

    // Reset all steps
    for (let i = 1; i <= 4; i++) {
        const step = document.getElementById(`step${i}`);
        step.classList.remove('active', 'done');
    }
    document.getElementById('step1').classList.add('active');
}

function hideLoading() {
    document.getElementById('loadingSection').style.display = 'none';
}

async function animateLoadingSteps() {
    const delays = [1500, 1200, 1000, 800];
    for (let i = 1; i <= 4; i++) {
        await sleep(delays[i - 1]);
        const current = document.getElementById(`step${i}`);
        current.classList.remove('active');
        current.classList.add('done');
        if (i < 4) {
            const next = document.getElementById(`step${i + 1}`);
            next.classList.add('active');
        }
    }
}

function completeLoadingSteps() {
    for (let i = 1; i <= 4; i++) {
        const step = document.getElementById(`step${i}`);
        step.classList.remove('active');
        step.classList.add('done');
    }
}

// --- Error Handling ---
function showError(message) {
    document.getElementById('errorMessage').textContent = message;
    document.getElementById('errorSection').style.display = 'block';
}

function hideError() {
    document.getElementById('errorSection').style.display = 'none';
}

function retryAnalysis() {
    if (lastSymbol) {
        document.getElementById('stockInput').value = lastSymbol;
        analyzeStock();
    }
}

// --- Results Toggle ---
function hideResults() {
    document.getElementById('resultsSection').style.display = 'none';
}

// --- Input Shake Animation ---
function shakeInput(el) {
    el.style.animation = 'none';
    el.offsetHeight; // trigger reflow
    el.style.animation = 'shake 0.4s ease-in-out';
    el.style.borderColor = 'rgba(244, 63, 94, 0.5)';
    setTimeout(() => {
        el.style.animation = '';
        el.style.borderColor = '';
    }, 500);
}

// Add shake keyframes dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-6px); }
        40% { transform: translateX(6px); }
        60% { transform: translateX(-4px); }
        80% { transform: translateX(4px); }
    }
`;
document.head.appendChild(style);

// --- Utility ---
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
