const state = {
    score: 0,
    currentCorrect: "",
    isProcessing: false
};
// --- Utilities ---
// Decodes HTML entities like &quot; from the API response
function decodeHTML(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

// --- Game Logic ---
async function fetchNextQuestion() {
    state.isProcessing = true;
    const category = document.getElementById('category-select').value;
    const url = `https://opentdb.com/api.php?amount=1&category=${category}&type=multiple`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        renderQuestion(data.results[0]);
    } catch (err) {
        document.getElementById('question-text').innerText = "System Error: Connection Lost.";
    }
}

function renderQuestion(q) {
    const questionEl = document.getElementById('question-text');
    const grid = document.getElementById('answer-grid');
    
    state.currentCorrect = decodeHTML(q.correct_answer);
    questionEl.innerText = decodeHTML(q.question);
    
    const choices = [...q.incorrect_answers, q.correct_answer]
        .map(a => decodeHTML(a))
        .sort(() => Math.random() - 0.5);

    grid.innerHTML = choices.map(choice => `
        <button class="answer-btn" onclick="handleChoice(this, '${choice.replace(/'/g, "\\'")}')">
            ${choice}
        </button>
    `).join('');
    
    state.isProcessing = false;
    document.getElementById('progress-fill').style.width = '100%'; // Reset bar animation
}

window.handleChoice = (btn, selected) => {
    if (state.isProcessing) return;
    state.isProcessing = true;

    if (selected === state.currentCorrect) {
        state.score += 10;
        btn.classList.add('correct-flash');
        document.getElementById('score').innerText = state.score;
    } else {
        btn.classList.add('wrong-flash');
        // Briefly show the correct answer
        const buttons = document.querySelectorAll('.answer-btn');
        buttons.forEach(b => {
            if (b.innerText === state.currentCorrect) b.classList.add('correct-flash');
        });
    }

    // Wait 1.5 seconds before loading next question so user sees feedback
    setTimeout(() => {
        fetchNextQuestion();
    }, 1500);
};

// --- Event Listeners ---
document.getElementById('start-game-btn').addEventListener('click', () => {
    document.getElementById('setup-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    fetchNextQuestion();
});