// ============================================
// SNAKE GAME V2.0 - Cat & Mouse Edition
// Enhanced with GSAP animations
// ============================================

console.log('[SNAKE] Game loaded at:', new Date().toISOString());

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game settings
const GRID_SIZE = 20;
const CELL_SIZE = canvas.width / GRID_SIZE;
const BASE_SPEED = 150; // ms per frame
const SPEED_INCREASE = 5; // ms faster per food

// Game state
let snake = [];
let food = { x: 0, y: 0 };
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let highScore = 0;
let gameLoop = null;
let gameSpeed = BASE_SPEED;
let isGameRunning = false;

// Cat emojis for snake
const CAT_HEAD = '🐱';
const CAT_BODY = '😺';
const CAT_TAIL = '🐾';
const MOUSE = '🐭';

// DOM Elements (updated for v2)
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const speedEl = document.getElementById('speed');
const snakeLengthEl = document.getElementById('snakeLength');
const startOverlay = document.getElementById('startOverlay');
const gameOverOverlay = document.getElementById('gameOverOverlay');
const finalScoreEl = document.getElementById('finalScore');
const finalLengthEl = document.getElementById('finalLength');
const newHighScoreEl = document.getElementById('newHighScore');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const canvasContainer = document.getElementById('canvasContainer');

// Mobile controls (updated IDs)
const btnUp = document.getElementById('btnUp');
const btnDown = document.getElementById('btnDown');
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initFloatingPaws();
    loadHighScore();
    setupEventListeners();
    updateUI();
    drawInitialState();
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

function initFloatingPaws() {
    const container = document.getElementById('floatingPaws');
    if (!container) return;

    const pawEmojis = ['🐾', '🐱', '🐭', '😺', '🧀'];
    for (let i = 0; i < 12; i++) {
        const paw = document.createElement('div');
        paw.className = 'paw';
        paw.textContent = pawEmojis[Math.floor(Math.random() * pawEmojis.length)];
        paw.style.left = `${Math.random() * 100}%`;
        paw.style.animationDelay = `${i * 1.2}s`;
        paw.style.animationDuration = `${12 + Math.random() * 8}s`;
        container.appendChild(paw);
    }
}

function setupEventListeners() {
    // Theme toggle
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

    // Start/Restart buttons
    startBtn?.addEventListener('click', startGame);
    restartBtn?.addEventListener('click', startGame);

    // Keyboard controls
    document.addEventListener('keydown', handleKeydown);

    // Mobile controls - with touch events for better response
    setupMobileControl(btnUp, 0, -1);
    setupMobileControl(btnDown, 0, 1);
    setupMobileControl(btnLeft, -1, 0);
    setupMobileControl(btnRight, 1, 0);

    // Touch swipe controls on canvas
    let touchStartX = 0;
    let touchStartY = 0;

    canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, { passive: true });

    canvas.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;

        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;

        const minSwipe = 30;

        if (Math.abs(diffX) > Math.abs(diffY)) {
            if (diffX > minSwipe) setDirection(1, 0);
            else if (diffX < -minSwipe) setDirection(-1, 0);
        } else {
            if (diffY > minSwipe) setDirection(0, 1);
            else if (diffY < -minSwipe) setDirection(0, -1);
        }
    }, { passive: true });
}

function setupMobileControl(btn, x, y) {
    if (!btn) return;

    // Handle both click and touch for reliability
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        setDirection(x, y);
    });

    btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        setDirection(x, y);
        btn.classList.add('active');
    }, { passive: false });

    btn.addEventListener('touchend', () => {
        btn.classList.remove('active');
    });
}

function handleKeydown(e) {
    // Allow starting game with space/enter
    if (!isGameRunning) {
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            startGame();
        }
        return;
    }

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            setDirection(0, -1);
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            setDirection(0, 1);
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            setDirection(-1, 0);
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            setDirection(1, 0);
            break;
    }
}

function setDirection(x, y) {
    // Prevent reversing direction
    if ((x === 1 && direction.x === -1) ||
        (x === -1 && direction.x === 1) ||
        (y === 1 && direction.y === -1) ||
        (y === -1 && direction.y === 1)) {
        return;
    }

    nextDirection = { x, y };
}

// ============================================
// GAME LOGIC
// ============================================

function startGame() {
    // Reset game state
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    gameSpeed = BASE_SPEED;
    isGameRunning = true;

    // Hide overlays
    startOverlay.style.display = 'none';
    gameOverOverlay.style.display = 'none';

    // Spawn first food BEFORE starting
    spawnFood();

    // Update UI
    updateUI();

    // Draw initial state
    draw();

    // Start game loop with a small delay
    if (gameLoop) clearInterval(gameLoop);
    setTimeout(() => {
        if (isGameRunning) {
            gameLoop = setInterval(gameStep, gameSpeed);
        }
    }, 100);
}

function gameStep() {
    // Update direction
    direction = { ...nextDirection };

    // Calculate new head position
    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    // Check wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        gameOver();
        return;
    }

    // Check self collision (skip head)
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }

    // Add new head
    snake.unshift(head);

    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score++;

        // Increase speed
        gameSpeed = Math.max(50, BASE_SPEED - (score * SPEED_INCREASE));
        clearInterval(gameLoop);
        gameLoop = setInterval(gameStep, gameSpeed);

        spawnFood();
        updateUI();
    } else {
        // Remove tail if no food eaten
        snake.pop();
    }

    draw();
}

function spawnFood() {
    let validPosition = false;
    let attempts = 0;
    const maxAttempts = 100;

    while (!validPosition && attempts < maxAttempts) {
        food.x = Math.floor(Math.random() * GRID_SIZE);
        food.y = Math.floor(Math.random() * GRID_SIZE);

        // Make sure food doesn't spawn on snake
        validPosition = !snake.some(segment =>
            segment.x === food.x && segment.y === food.y
        );
        attempts++;
    }
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoop);

    // Screen shake effect
    screenShake();

    // Check for new high score
    const isNewHighScore = score > highScore;
    if (isNewHighScore) {
        highScore = score;
        saveHighScore();
    }

    // Update game over overlay content
    if (finalScoreEl) finalScoreEl.textContent = score;
    if (finalLengthEl) finalLengthEl.textContent = snake.length;
    if (newHighScoreEl) newHighScoreEl.style.display = isNewHighScore ? 'flex' : 'none';

    // Show game over overlay with animation
    gameOverOverlay.style.display = 'flex';

    if (typeof gsap !== 'undefined') {
        gsap.from('.overlay-content', {
            scale: 0.8,
            opacity: 0,
            duration: 0.5,
            ease: 'back.out(1.7)'
        });

        if (isNewHighScore) {
            gsap.from('.new-high', {
                y: -20,
                opacity: 0,
                duration: 0.5,
                delay: 0.3,
                ease: 'bounce.out'
            });
        }
    }

    updateUI();
}

// ============================================
// DRAWING
// ============================================

function drawInitialState() {
    // Draw empty canvas with grid
    ctx.fillStyle = '#0a1628';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawGrid();

    // Draw a sample snake in the center
    const sampleSnake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    sampleSnake.forEach((seg, i) => {
        let emoji = i === 0 ? CAT_HEAD : (i === sampleSnake.length - 1 ? CAT_TAIL : CAT_BODY);
        drawEmoji(seg.x, seg.y, emoji);
    });

    // Draw sample food
    drawEmoji(14, 10, MOUSE);
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#0a1628';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    drawGrid();

    // Draw food (mouse) with glow effect
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 15;
    drawEmoji(food.x, food.y, MOUSE);
    ctx.shadowBlur = 0;

    // Draw snake
    snake.forEach((segment, index) => {
        let emoji;
        if (index === 0) {
            emoji = CAT_HEAD;
        } else if (index === snake.length - 1) {
            emoji = CAT_TAIL;
        } else {
            emoji = CAT_BODY;
        }
        drawEmoji(segment.x, segment.y, emoji);
    });
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.08)';
    ctx.lineWidth = 1;

    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
    }
}

function drawEmoji(x, y, emoji) {
    const fontSize = CELL_SIZE * 0.85;
    ctx.font = `${fontSize}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
        emoji,
        x * CELL_SIZE + CELL_SIZE / 2,
        y * CELL_SIZE + CELL_SIZE / 2
    );
}

// ============================================
// UI UPDATES
// ============================================

function updateUI() {
    if (scoreEl) scoreEl.textContent = score;
    if (highScoreEl) highScoreEl.textContent = highScore;
    if (snakeLengthEl) snakeLengthEl.textContent = snake.length || 3;

    // Calculate speed multiplier
    const speedMultiplier = (1 + (score * 0.1)).toFixed(1);
    if (speedEl) speedEl.textContent = `${speedMultiplier}x`;
}

// Animate score pop
function animateScorePop() {
    if (typeof gsap !== 'undefined' && scoreEl) {
        gsap.fromTo(scoreEl,
            { scale: 1.5, color: '#22c55e' },
            { scale: 1, color: '', duration: 0.3, ease: 'back.out(2)' }
        );
    }
}

// Screen shake effect on game over
function screenShake() {
    if (typeof gsap !== 'undefined' && canvasContainer) {
        gsap.to(canvasContainer, {
            x: -5,
            duration: 0.05,
            repeat: 5,
            yoyo: true,
            ease: 'power2.inOut',
            onComplete: () => {
                gsap.set(canvasContainer, { x: 0 });
            }
        });
    }
}

// ============================================
// PERSISTENCE
// ============================================

function saveHighScore() {
    localStorage.setItem('catSnakeHighScore', highScore);
}

function loadHighScore() {
    const saved = localStorage.getItem('catSnakeHighScore');
    if (saved) {
        highScore = parseInt(saved) || 0;
    }
}
