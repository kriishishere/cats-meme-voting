// ============================================
// TIC TAC TOE GAME V2.0 - Progressive AI
// Enhanced with GSAP animations
// ============================================

console.log('[TICTACTOE] Game loaded at:', new Date().toISOString());

// Game State
const PLAYER = '🐱';
const AI = '🐾';
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = PLAYER;
let gameActive = true;
let playerScore = 0;
let aiScore = 0;
let drawScore = 0;
let difficulty = 1; // 1-5 difficulty levels
let winsAtCurrentLevel = 0;
const WINS_TO_LEVEL_UP = 3;

// Winning combinations
const WINNING_COMBOS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]              // Diagonals
];

// DOM Elements (updated for v2)
const cells = document.querySelectorAll('.cell');
const gameStatus = document.getElementById('gameStatus');
const playerScoreEl = document.getElementById('playerScore');
const aiScoreEl = document.getElementById('aiScore');
const drawScoreEl = document.getElementById('drawScore');
const restartBtn = document.getElementById('restartBtn');
const resetScoresBtn = document.getElementById('resetScoresBtn');
const difficultyBadge = document.getElementById('difficultyBadge');
const difficultyText = document.getElementById('difficultyText');
const progressBar = document.getElementById('progressBar');
const winsNeededEl = document.getElementById('winsNeeded');
const resultModal = document.getElementById('resultModal');
const resultIcon = document.getElementById('resultIcon');
const resultTitle = document.getElementById('resultTitle');
const resultMessage = document.getElementById('resultMessage');
const playAgainBtn = document.getElementById('playAgainBtn');
const gameBoard = document.getElementById('gameBoard');

// Difficulty names
const DIFFICULTY_NAMES = ['Easy', 'Medium', 'Hard', 'Expert', 'Master'];
const DIFFICULTY_ICONS = ['🌟', '⭐', '💫', '🔥', '👑'];

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initFloatingPaws();
    loadGameState();
    setupEventListeners();
    updateUI();
    animateBoardEntry();
});

// ============================================
// THEME TOGGLE
// ============================================

function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const theme = savedTheme || 'dark';

    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
}

function toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark');

    if (isDark) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
}

function setupEventListeners() {
    // Theme toggle
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

    cells.forEach(cell => {
        cell.addEventListener('click', () => handleCellClick(cell));
    });

    restartBtn?.addEventListener('click', restartGame);
    resetScoresBtn?.addEventListener('click', resetScore);
    playAgainBtn?.addEventListener('click', () => {
        resultModal.classList.remove('active');
        restartGame();
    });
}

function initFloatingPaws() {
    const container = document.getElementById('floatingPaws');
    if (!container) return;

    const pawEmojis = ['🐾', '🐱', '😺', '😸'];
    for (let i = 0; i < 10; i++) {
        const paw = document.createElement('div');
        paw.className = 'paw';
        paw.textContent = pawEmojis[Math.floor(Math.random() * pawEmojis.length)];
        paw.style.left = `${Math.random() * 100}%`;
        paw.style.animationDelay = `${i * 1.5}s`;
        paw.style.animationDuration = `${15 + Math.random() * 10}s`;
        container.appendChild(paw);
    }
}

// Helper to update game status properly
function updateGameStatus(icon, text, statusClass = '') {
    if (!gameStatus) return;

    const statusIcon = gameStatus.querySelector('.status-icon');
    const statusText = gameStatus.querySelector('.status-text');

    if (statusIcon && statusText) {
        statusIcon.textContent = icon;
        statusText.textContent = text;
    } else {
        // Fallback if structure is different
        gameStatus.innerHTML = `<span class="status-icon">${icon}</span><span class="status-text">${text}</span>`;
    }

    // Update status class
    gameStatus.classList.remove('win', 'lose', 'draw');
    if (statusClass) {
        gameStatus.classList.add(statusClass);
    }
}

// ============================================
// GAME LOGIC
// ============================================

function handleCellClick(cell) {
    const index = parseInt(cell.dataset.index);

    if (board[index] !== '' || !gameActive || currentPlayer !== PLAYER) {
        return;
    }

    makeMove(index, PLAYER);

    if (gameActive) {
        currentPlayer = AI;
        updateGameStatus('🐾', 'Cat AI thinking...');

        // AI makes move after a short delay
        setTimeout(() => {
            aiMove();
        }, 500 + Math.random() * 300);
    }
}

function makeMove(index, player) {
    board[index] = player;
    const cell = cells[index];
    cell.textContent = player;
    cell.classList.add('taken', player === PLAYER ? 'player' : 'ai');

    const winner = checkWinner();

    if (winner) {
        endGame(winner);
    } else if (board.every(cell => cell !== '')) {
        endGame('draw');
    }
}

function aiMove() {
    if (!gameActive) return;

    let move;

    // AI intelligence based on difficulty
    const smartMoveChance = getDifficultyChance();

    if (Math.random() < smartMoveChance) {
        // Smart move
        move = getBestMove();
    } else {
        // Random move
        move = getRandomMove();
    }

    if (move !== null) {
        makeMove(move, AI);

        if (gameActive) {
            currentPlayer = PLAYER;
            updateGameStatus('🐱', 'Your turn!');
        }
    }
}

function getDifficultyChance() {
    // Returns probability of making an optimal move
    switch (difficulty) {
        case 1: return 0.2;  // Easy: 20% smart moves
        case 2: return 0.4;  // Medium: 40% smart moves
        case 3: return 0.6;  // Hard: 60% smart moves
        case 4: return 0.8;  // Expert: 80% smart moves
        case 5: return 1.0;  // Master: 100% smart moves
        default: return 0.2;
    }
}

function getRandomMove() {
    const emptyCells = board.map((cell, i) => cell === '' ? i : null).filter(i => i !== null);
    if (emptyCells.length === 0) return null;
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function getBestMove() {
    // Try to win
    for (let combo of WINNING_COMBOS) {
        const move = getWinningMove(combo, AI);
        if (move !== null) return move;
    }

    // Block player from winning
    for (let combo of WINNING_COMBOS) {
        const move = getWinningMove(combo, PLAYER);
        if (move !== null) return move;
    }

    // Take center if available
    if (board[4] === '') return 4;

    // Take a corner
    const corners = [0, 2, 6, 8];
    const emptyCorners = corners.filter(i => board[i] === '');
    if (emptyCorners.length > 0) {
        return emptyCorners[Math.floor(Math.random() * emptyCorners.length)];
    }

    // Take any available edge
    return getRandomMove();
}

function getWinningMove(combo, player) {
    const [a, b, c] = combo;
    const values = [board[a], board[b], board[c]];
    const playerCount = values.filter(v => v === player).length;
    const emptyCount = values.filter(v => v === '').length;

    if (playerCount === 2 && emptyCount === 1) {
        if (board[a] === '') return a;
        if (board[b] === '') return b;
        if (board[c] === '') return c;
    }

    return null;
}

function checkWinner() {
    for (let combo of WINNING_COMBOS) {
        const [a, b, c] = combo;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            // Highlight winning cells
            cells[a].classList.add('win');
            cells[b].classList.add('win');
            cells[c].classList.add('win');
            return board[a];
        }
    }
    return null;
}

function endGame(result) {
    gameActive = false;

    if (result === PLAYER) {
        playerScore++;
        winsAtCurrentLevel++;
        updateGameStatus('🎉', 'You Win!', 'win');

        // Check for level up
        if (winsAtCurrentLevel >= WINS_TO_LEVEL_UP && difficulty < 5) {
            difficulty++;
            winsAtCurrentLevel = 0;
        }

        showResult('win');
    } else if (result === AI) {
        aiScore++;
        updateGameStatus('😿', 'Cat AI Wins!', 'lose');
        showResult('lose');
    } else {
        drawScore++;
        updateGameStatus('🤝', "It's a Draw!", 'draw');
        showResult('draw');
    }

    saveGameState();
    updateUI();
}

function showResult(type) {
    setTimeout(() => {
        if (type === 'win') {
            resultIcon.textContent = '🎉';
            resultTitle.textContent = 'You Win!';
            resultMessage.textContent = getDifficultyMessage();
        } else if (type === 'lose') {
            resultIcon.textContent = '😿';
            resultTitle.textContent = 'Cat AI Wins!';
            resultMessage.textContent = 'The cat outsmarted you this time!';
        } else {
            resultIcon.textContent = '🤝';
            resultTitle.textContent = "It's a Draw!";
            resultMessage.textContent = 'A worthy opponent! Try again!';
        }

        resultModal.classList.add('active');
    }, 800);
}

function getDifficultyMessage() {
    if (winsAtCurrentLevel === 0 && difficulty > 1) {
        return `🎊 Level up! Now playing on ${DIFFICULTY_NAMES[difficulty - 1]}`;
    }
    return `Great job! ${WINS_TO_LEVEL_UP - winsAtCurrentLevel} more wins to increase difficulty!`;
}

function restartGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = PLAYER;
    gameActive = true;

    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('taken', 'player', 'ai', 'win');
    });

    updateGameStatus('🐱', 'Your turn!');

    updateUI();
}

function resetScore() {
    playerScore = 0;
    aiScore = 0;
    drawScore = 0;
    difficulty = 1;
    winsAtCurrentLevel = 0;
    saveGameState();
    restartGame();
}

// ============================================
// UI UPDATES
// ============================================

function updateUI() {
    if (playerScoreEl) playerScoreEl.textContent = playerScore;
    if (aiScoreEl) aiScoreEl.textContent = aiScore;
    if (drawScoreEl) drawScoreEl.textContent = drawScore;

    // Update difficulty badge
    if (difficultyText) {
        difficultyText.textContent = DIFFICULTY_NAMES[difficulty - 1];
    }

    // Update progress bar - calculate based on difficulty levels
    const levelProgress = ((difficulty - 1) / 4) * 100;
    const withinLevelProgress = (winsAtCurrentLevel / WINS_TO_LEVEL_UP) * (100 / 4);
    const totalProgress = Math.min(levelProgress + withinLevelProgress, 100);

    if (progressBar) {
        progressBar.style.width = `${totalProgress}%`;
    }

    // Update wins needed text
    if (winsNeededEl) {
        if (difficulty >= 5) {
            winsNeededEl.parentElement.textContent = 'Max difficulty reached! 👑';
        } else {
            winsNeededEl.textContent = WINS_TO_LEVEL_UP - winsAtCurrentLevel;
        }
    }
}

// ============================================
// PERSISTENCE
// ============================================

function saveGameState() {
    const state = {
        playerScore,
        aiScore,
        drawScore,
        difficulty,
        winsAtCurrentLevel
    };
    localStorage.setItem('tictactoeState', JSON.stringify(state));
}

function loadGameState() {
    const saved = localStorage.getItem('tictactoeState');
    if (saved) {
        const state = JSON.parse(saved);
        playerScore = state.playerScore || 0;
        aiScore = state.aiScore || 0;
        drawScore = state.drawScore || 0;
        difficulty = state.difficulty || 1;
        winsAtCurrentLevel = state.winsAtCurrentLevel || 0;
    }
}

// ============================================
// GSAP ANIMATIONS
// ============================================

function animateBoardEntry() {
    if (typeof gsap === 'undefined') return;

    gsap.fromTo('.game-card',
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', clearProps: 'all' }
    );

    gsap.fromTo('.scoreboard .score-item',
        { y: 20, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            stagger: 0.1,
            duration: 0.5,
            delay: 0.2,
            ease: 'back.out(1.7)',
            clearProps: 'all'
        }
    );

    gsap.fromTo('.cell',
        { scale: 0, opacity: 0 },
        {
            scale: 1,
            opacity: 1,
            stagger: 0.05,
            duration: 0.3,
            delay: 0.4,
            ease: 'back.out(2)',
            clearProps: 'all'
        }
    );
}

function animateCellPlacement(cell) {
    if (typeof gsap === 'undefined') return;

    gsap.fromTo(cell,
        { scale: 0, rotation: -180 },
        { scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(2)' }
    );
}

function animateWinningCells(indices) {
    if (typeof gsap === 'undefined') return;

    indices.forEach((index, i) => {
        const cell = cells[index];
        gsap.to(cell, {
            scale: 1.1,
            duration: 0.3,
            delay: i * 0.1,
            repeat: 2,
            yoyo: true,
            ease: 'power2.inOut'
        });
    });
}

function animateScoreUpdate(element) {
    if (typeof gsap === 'undefined') return;

    gsap.fromTo(element,
        { scale: 1.5, color: '#22c55e' },
        { scale: 1, color: '', duration: 0.4, ease: 'back.out(2)' }
    );
}

function animateResultModal() {
    if (typeof gsap === 'undefined') return;

    const tl = gsap.timeline();

    tl.from('.result-content', {
        scale: 0.8,
        opacity: 0,
        duration: 0.5,
        ease: 'back.out(1.7)'
    });

    tl.from('#resultIcon', {
        scale: 0,
        rotation: -360,
        duration: 0.5,
        ease: 'elastic.out(1, 0.5)'
    }, '-=0.2');

    tl.from('#resultTitle', {
        y: 20,
        opacity: 0,
        duration: 0.3
    }, '-=0.2');

    tl.from('#resultMessage', {
        y: 20,
        opacity: 0,
        duration: 0.3
    }, '-=0.1');
}

function boardShake() {
    if (typeof gsap === 'undefined') return;

    gsap.to(gameBoard, {
        x: -5,
        duration: 0.05,
        repeat: 5,
        yoyo: true,
        ease: 'power2.inOut',
        onComplete: () => {
            gsap.set(gameBoard, { x: 0 });
        }
    });
}
