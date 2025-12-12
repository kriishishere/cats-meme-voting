console.log('[MAIN.JS] File loaded at:', new Date().toISOString());
// ============================================
// MAIN.JS - Main Page Logic V2.0
// Enhanced with premium animations
// ============================================

// Note: API_BASE is already defined in auth.js which loads before this file

// State
let allMemes = [];
let topMemes = [];
let currentSlide = 0;
let carouselInterval = null;

// DOM Elements
const carousel = document.getElementById('carousel');
const carouselDots = document.getElementById('carouselDots');
const carouselPrev = document.getElementById('carouselPrev');
const carouselNext = document.getElementById('carouselNext');
const memeGrid = document.getElementById('memeGrid');
const searchBar = document.getElementById('searchBar');
const mobileSearchBar = document.getElementById('mobileSearchBar');
const hamburgerBtn = document.getElementById('hamburgerBtn');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initFloatingPaws();
    setupEventListeners();
    loadMemes();
    animateHeroStats();
});

// ============================================
// THEME TOGGLE
// ============================================

function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // Use saved theme, or default to dark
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
        showToast('info', 'Light mode activated ☀️');
    } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
        showToast('info', 'Dark mode activated 🌙');
    }
}

function setupEventListeners() {
    // Hamburger menu
    hamburgerBtn?.addEventListener('click', toggleSidebar);
    sidebarOverlay?.addEventListener('click', closeSidebar);

    // Theme toggle
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

    // Carousel navigation
    carouselPrev?.addEventListener('click', () => navigateCarousel(-1));
    carouselNext?.addEventListener('click', () => navigateCarousel(1));

    // Search
    searchBar?.addEventListener('input', handleSearch);
    mobileSearchBar?.addEventListener('input', handleSearch);

    // Keyboard navigation for carousel
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') navigateCarousel(-1);
        if (e.key === 'ArrowRight') navigateCarousel(1);
    });
}

// ============================================
// FLOATING PAWS ANIMATION
// ============================================

function initFloatingPaws() {
    const container = document.getElementById('floatingPaws');
    if (!container) return;

    const pawEmojis = ['🐾', '🐱', '😺', '😸', '🙀', '😻'];

    for (let i = 0; i < 15; i++) {
        createFloatingPaw(container, pawEmojis, i);
    }
}

function createFloatingPaw(container, emojis, index) {
    const paw = document.createElement('div');
    paw.className = 'paw';
    paw.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    paw.style.left = `${Math.random() * 100}%`;
    paw.style.animationDelay = `${index * 1}s`;
    paw.style.animationDuration = `${15 + Math.random() * 10}s`;
    container.appendChild(paw);
}

// ============================================
// SIDEBAR TOGGLE
// ============================================

function toggleSidebar() {
    sidebar?.classList.toggle('active');
    sidebarOverlay?.classList.toggle('active');
    hamburgerBtn?.classList.toggle('active');
}

function closeSidebar() {
    sidebar?.classList.remove('active');
    sidebarOverlay?.classList.remove('active');
    hamburgerBtn?.classList.remove('active');
}

// ============================================
// LOAD MEMES
// ============================================

async function loadMemes() {
    console.log('[DEBUG] loadMemes called');
    console.log('[DEBUG] carousel element:', carousel);
    console.log('[DEBUG] memeGrid element:', memeGrid);

    try {
        console.log('[DEBUG] Fetching from /api/memes...');
        const response = await fetch(`${API_BASE}/api/memes`);
        console.log('[DEBUG] Response status:', response.status);
        console.log('[DEBUG] Response ok:', response.ok);

        const data = await response.json();
        console.log('[DEBUG] Raw data:', data);
        console.log('[DEBUG] Is array:', Array.isArray(data));

        // Handle both array and {memes: [...]} formats
        allMemes = Array.isArray(data) ? data : (data.memes || []);
        topMemes = allMemes.slice(0, 10);

        console.log('[DEBUG] allMemes count:', allMemes.length);
        console.log('[DEBUG] topMemes count:', topMemes.length);
        console.log('[DEBUG] First meme:', allMemes[0]);

        console.log('[DEBUG] Calling renderCarousel...');
        renderCarousel();
        console.log('[DEBUG] Calling renderMemeGrid...');
        renderMemeGrid(allMemes);
        console.log('[DEBUG] Starting autoplay...');
        startCarouselAutoplay();
        console.log('[DEBUG] Updating hero stats...');
        updateHeroStats(allMemes);
        console.log('[DEBUG] loadMemes complete!');
    } catch (error) {
        console.error('[DEBUG] Failed to load memes:', error);
        showToast('error', 'Failed to load memes. Please refresh.');
    }
}

// ============================================
// CAROUSEL
// ============================================

function renderCarousel() {
    if (!carousel || !carouselDots) return;

    carousel.innerHTML = '';
    carouselDots.innerHTML = '';

    topMemes.forEach((meme, index) => {
        // Create slide
        const slide = document.createElement('div');
        slide.className = `carousel-slide ${index === 0 ? 'active' : ''}`;
        const hasVoted = isVoted(meme.id);
        slide.innerHTML = `
            <div class="meme-card-featured">
                <div class="image-skeleton"></div>
                <img src="${meme.imageUrl}" alt="${meme.title}" 
                     loading="eager" 
                     class="image-loading"
                     onload="this.classList.remove('image-loading'); this.previousElementSibling.style.display='none';"
                     onerror="this.src='https://placekitten.com/600/400'; this.classList.remove('image-loading'); this.previousElementSibling.style.display='none';">
                <div class="meme-card-featured-content">
                    <div>
                        <div class="meme-card-featured-title">${meme.title}</div>
                        <div class="meme-card-featured-votes">
                            <span>⭐</span>
                            <span>${meme.votes} votes</span>
                        </div>
                    </div>
                    <button class="vote-btn ${hasVoted ? 'voted' : ''}" 
                            onclick="toggleVote('${meme.id}')">
                        ${hasVoted ? '✗ Remove Vote' : '🐾 Vote'}
                    </button>
                </div>
            </div>
        `;
        carousel.appendChild(slide);

        // Create dot
        const dot = document.createElement('div');
        dot.className = `carousel-dot ${index === 0 ? 'active' : ''}`;
        dot.addEventListener('click', () => goToSlide(index));
        carouselDots.appendChild(dot);
    });
}

function navigateCarousel(direction) {
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.carousel-dot');

    if (slides.length === 0) return;

    // Remove active class from current
    slides[currentSlide]?.classList.remove('active');
    slides[currentSlide]?.classList.add('prev');
    dots[currentSlide]?.classList.remove('active');

    // Calculate new slide
    currentSlide = (currentSlide + direction + slides.length) % slides.length;

    // Add active class to new slide
    setTimeout(() => {
        document.querySelectorAll('.carousel-slide').forEach(s => s.classList.remove('prev'));
        slides[currentSlide]?.classList.add('active');
        dots[currentSlide]?.classList.add('active');
    }, 50);

    // Reset autoplay
    resetCarouselAutoplay();
}

function goToSlide(index) {
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.carousel-dot');

    if (index === currentSlide) return;

    slides[currentSlide]?.classList.remove('active');
    dots[currentSlide]?.classList.remove('active');

    currentSlide = index;

    slides[currentSlide]?.classList.add('active');
    dots[currentSlide]?.classList.add('active');

    resetCarouselAutoplay();
}

function startCarouselAutoplay() {
    carouselInterval = setInterval(() => {
        navigateCarousel(1);
    }, 7000);
}

function resetCarouselAutoplay() {
    clearInterval(carouselInterval);
    startCarouselAutoplay();
}

// ============================================
// MEME GRID
// ============================================

function renderMemeGrid(memes) {
    if (!memeGrid) return;

    memeGrid.innerHTML = '';

    memes.forEach((meme, index) => {
        const card = document.createElement('div');
        card.className = 'meme-card';
        card.style.animationDelay = `${index * 0.1}s`;

        const rank = allMemes.findIndex(m => m.id === meme.id) + 1;
        const recentVoters = meme.voters?.slice(-3) || [];
        const hasVoted = isVoted(meme.id);

        card.innerHTML = `
            <div class="meme-card-image">
                ${rank <= 10 ? `<div class="meme-rank">#${rank}</div>` : ''}
                <div class="image-skeleton"></div>
                <img src="${meme.imageUrl}" alt="${meme.title}" 
                     loading="lazy" 
                     class="image-loading"
                     onload="this.classList.remove('image-loading'); this.previousElementSibling.style.display='none';"
                     onerror="this.src='https://placekitten.com/400/300'; this.classList.remove('image-loading'); this.previousElementSibling.style.display='none';">
            </div>
            <div class="meme-card-content">
                <div class="meme-card-title">${meme.title}</div>
                <div class="meme-card-footer">
                    <div class="meme-votes">
                        <span>⭐</span>
                        <span>${meme.votes} votes</span>
                    </div>
                    <button class="vote-btn ${hasVoted ? 'voted' : ''}" 
                            onclick="toggleVote('${meme.id}')">
                        ${hasVoted ? '✗ Remove Vote' : '🐾 Vote'}
                    </button>
                </div>
                ${recentVoters.length > 0 ? `
                    <div class="recent-voters">
                        ${recentVoters.map(v => `
                            <div class="voter-avatar" title="${v.username}">🐱</div>
                        `).join('')}
                        ${meme.voters?.length > 3 ? `
                            <span class="voter-count">+${meme.voters.length - 3} more</span>
                        ` : ''}
                    </div>
                ` : ''}
            </div>
        `;

        memeGrid.appendChild(card);
    });
}

// ============================================
// VOTING
// ============================================

function isVoted(memeId) {
    const user = getCurrentUser();
    return user?.votedMemes?.includes(memeId) || false;
}

function canVote(memeId) {
    const user = getCurrentUser();
    if (!user) return false;
    if (user.votedMemes?.includes(memeId)) return false;
    if (user.votesRemaining <= 0) return false;
    return true;
}

async function voteMeme(memeId) {
    const user = getCurrentUser();

    if (!user) {
        showToast('error', 'Please login to vote! 🔐');
        openModal('login');
        return;
    }

    if (user.votedMemes?.includes(memeId)) {
        showToast('info', 'You already voted for this meme! 😺');
        return;
    }

    if (user.votesRemaining <= 0) {
        showToast('error', 'No votes remaining! 😿');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ memeId, odIresu: user.id })
        });

        const data = await response.json();

        if (!response.ok) {
            showToast('error', data.error || 'Vote failed');
            return;
        }

        // Update local user state
        updateUserVotes(data.votesRemaining, memeId);

        // Reload memes to show updated votes
        await loadMemes();

        showToast('success', 'Vote counted! Thanks for voting! 🎉');
    } catch (error) {
        console.error('Vote error:', error);
        showToast('error', 'Failed to vote. Please try again.');
    }
}

// Toggle vote - vote if not voted, unvote if already voted
async function toggleVote(memeId) {
    const user = getCurrentUser();

    if (!user) {
        showToast('error', 'Please login to vote! 🔐');
        openModal('login');
        return;
    }

    const hasVoted = user.votedMemes?.includes(memeId);

    if (hasVoted) {
        // Unvote
        await unvoteMeme(memeId);
    } else {
        // Vote
        if (user.votesRemaining <= 0) {
            showToast('error', 'No votes remaining! 😿');
            return;
        }
        await voteMeme(memeId);
    }
}

// Remove a vote from a meme
async function unvoteMeme(memeId) {
    const user = getCurrentUser();

    if (!user) {
        showToast('error', 'Please login first! 🔐');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/unvote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ memeId, odIresu: user.id })
        });

        const data = await response.json();

        if (!response.ok) {
            showToast('error', data.error || 'Failed to remove vote');
            return;
        }

        // Update local user state - remove the meme from votedMemes
        removeUserVote(data.votesRemaining, memeId);

        // Reload memes to show updated votes
        await loadMemes();

        showToast('info', 'Vote removed! 🐾');
    } catch (error) {
        console.error('Unvote error:', error);
        showToast('error', 'Failed to remove vote. Please try again.');
    }
}

// ============================================
// SEARCH
// ============================================

function handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();

    // Sync both search bars
    if (e.target === searchBar && mobileSearchBar) {
        mobileSearchBar.value = e.target.value;
    } else if (e.target === mobileSearchBar && searchBar) {
        searchBar.value = e.target.value;
    }

    if (!query) {
        renderMemeGrid(allMemes);
        return;
    }

    const filtered = allMemes.filter(meme =>
        meme.title.toLowerCase().includes(query)
    );

    renderMemeGrid(filtered);
}

// ============================================
// HELPER - Open modal from main.js
// ============================================

function openModal(type) {
    const modal = type === 'login' ?
        document.getElementById('loginModal') :
        document.getElementById('registerModal');
    modal?.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// ============================================
// HERO STATS ANIMATION
// ============================================

function animateHeroStats() {
    // These will be updated when memes load
    const totalMemesEl = document.getElementById('totalMemesCount');
    const totalVotesEl = document.getElementById('totalVotesCount');
    const totalUsersEl = document.getElementById('totalUsersCount');

    // Animate with placeholder values initially
    if (totalMemesEl && typeof animateCounter === 'function') {
        setTimeout(() => animateCounter(totalMemesEl, 0, 1000), 500);
    }
    if (totalVotesEl && typeof animateCounter === 'function') {
        setTimeout(() => animateCounter(totalVotesEl, 0, 1200), 700);
    }
    if (totalUsersEl && typeof animateCounter === 'function') {
        setTimeout(() => animateCounter(totalUsersEl, 0, 1400), 900);
    }
}

function updateHeroStats(memes) {
    const totalMemesEl = document.getElementById('totalMemesCount');
    const totalVotesEl = document.getElementById('totalVotesCount');
    const totalUsersEl = document.getElementById('totalUsersCount');

    const totalMemes = memes.length;
    const totalVotes = memes.reduce((sum, m) => sum + (m.votes || 0), 0);
    const totalUsers = new Set(memes.flatMap(m => m.voters || []).map(v => v.id || v)).size || Math.floor(totalVotes / 2);

    if (totalMemesEl && typeof animateCounter === 'function') {
        animateCounter(totalMemesEl, totalMemes, 1000);
    }
    if (totalVotesEl && typeof animateCounter === 'function') {
        animateCounter(totalVotesEl, totalVotes, 1200);
    }
    if (totalUsersEl && typeof animateCounter === 'function') {
        animateCounter(totalUsersEl, totalUsers || 10, 1400);
    }
}

// ============================================
// VOTE WITH CONFETTI
// ============================================

function triggerVoteConfetti(event) {
    if (typeof createConfetti === 'function') {
        const rect = event.target.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        createConfetti(x, y, 25);
    }
}

// Override the original voteMeme to add confetti
const originalVoteMeme = window.voteMeme;
if (typeof originalVoteMeme === 'function') {
    window.voteMeme = async function (memeId, event) {
        const result = await originalVoteMeme(memeId);
        if (event) {
            triggerVoteConfetti(event);
        }
        return result;
    };
}
