console.log('[AUTH.JS] File loaded at:', new Date().toISOString());
// ============================================
// AUTH.JS - Authentication Module
// ============================================

const API_BASE = '';

// Current user state
let currentUser = null;

// DOM Elements
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const authButtons = document.getElementById('authButtons');
const userProfile = document.getElementById('userProfile');
const usernameDisplay = document.getElementById('usernameDisplay');
const userAvatar = document.getElementById('userAvatar');
const votesBadge = document.getElementById('votesBadge');

const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginError = document.getElementById('loginError');
const registerError = document.getElementById('registerError');

const switchToRegister = document.getElementById('switchToRegister');
const switchToLogin = document.getElementById('switchToLogin');

const sidebarLoginBtn = document.getElementById('sidebarLoginBtn');
const sidebarLogoutBtn = document.getElementById('sidebarLogoutBtn');
const sidebarAuth = document.getElementById('sidebarAuth');
const sidebarLogout = document.getElementById('sidebarLogout');

// ============================================
// INITIALIZATION
// ============================================

function initAuth() {
    console.log('[AUTH] initAuth called');
    console.log('[AUTH] loginBtn:', loginBtn);
    console.log('[AUTH] registerBtn:', registerBtn);
    console.log('[AUTH] loginModal:', loginModal);

    // Check for saved session
    const savedUser = localStorage.getItem('catMemeUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        refreshUserData();
    }

    console.log('[AUTH] About to call setupAuthEventListeners...');
    setupAuthEventListeners();
    console.log('[AUTH] setupAuthEventListeners finished');
    updateUI();
    console.log('[AUTH] initAuth complete');
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupAuthEventListeners() {
    console.log('[AUTH] setupAuthEventListeners called');
    // Header buttons
    console.log('[AUTH] Adding click listener to loginBtn:', loginBtn);
    loginBtn?.addEventListener('click', () => {
        console.log('[AUTH] Login button clicked!');
        openModal('login');
    });
    console.log('[AUTH] Adding click listener to registerBtn:', registerBtn);
    registerBtn?.addEventListener('click', () => {
        console.log('[AUTH] Register button clicked!');
        openModal('register');
    });

    // Sidebar buttons
    sidebarLoginBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
        openModal('login');
    });

    sidebarLogoutBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });

    // Modal switches
    switchToRegister?.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal('login');
        openModal('register');
    });

    switchToLogin?.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal('register');
        openModal('login');
    });

    // Form submissions
    loginForm?.addEventListener('submit', handleLogin);
    registerForm?.addEventListener('submit', handleRegister);

    // Close modals on overlay click
    loginModal?.addEventListener('click', (e) => {
        if (e.target === loginModal) closeModal('login');
    });

    registerModal?.addEventListener('click', (e) => {
        if (e.target === registerModal) closeModal('register');
    });

    // Escape key to close modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal('login');
            closeModal('register');
        }
    });
}

// ============================================
// MODAL CONTROLS
// ============================================

function openModal(type) {
    if (type === 'login') {
        loginModal.classList.add('active');
        document.getElementById('loginUsername').focus();
    } else {
        registerModal.classList.add('active');
        document.getElementById('registerUsername').focus();
    }
    document.body.style.overflow = 'hidden';
}

function closeModal(type) {
    if (type === 'login') {
        loginModal.classList.remove('active');
        loginForm.reset();
        loginError.textContent = '';
        loginError.classList.remove('active');
    } else {
        registerModal.classList.remove('active');
        registerForm.reset();
        registerError.textContent = '';
        registerError.classList.remove('active');
    }
    document.body.style.overflow = '';
}

// ============================================
// AUTHENTICATION HANDLERS
// ============================================

async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!username || !password) {
        showFormError('login', 'Please fill in all fields');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (!response.ok) {
            showFormError('login', data.error || 'Login failed');
            return;
        }

        // Success
        currentUser = data.user;
        localStorage.setItem('catMemeUser', JSON.stringify(currentUser));
        closeModal('login');
        updateUI();
        showToast('success', `Welcome back, ${currentUser.username}! 🐱`);

        // Refresh memes to update vote buttons
        if (typeof loadMemes === 'function') {
            loadMemes();
        }
    } catch (error) {
        showFormError('login', 'Connection error. Please try again.');
        console.error('Login error:', error);
    }
}

async function handleRegister(e) {
    e.preventDefault();

    const username = document.getElementById('registerUsername').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (!username || !password || !confirmPassword) {
        showFormError('register', 'Please fill in all fields');
        return;
    }

    if (password !== confirmPassword) {
        showFormError('register', 'Passwords do not match');
        return;
    }

    if (username.length < 3) {
        showFormError('register', 'Username must be at least 3 characters');
        return;
    }

    if (password.length < 4) {
        showFormError('register', 'Password must be at least 4 characters');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (!response.ok) {
            showFormError('register', data.error || 'Registration failed');
            return;
        }

        // Success - auto login
        currentUser = data.user;
        localStorage.setItem('catMemeUser', JSON.stringify(currentUser));
        closeModal('register');
        updateUI();
        showToast('success', `Welcome to Cat Memes, ${currentUser.username}! 🎉`);

        // Refresh memes
        if (typeof loadMemes === 'function') {
            loadMemes();
        }
    } catch (error) {
        showFormError('register', 'Connection error. Please try again.');
        console.error('Register error:', error);
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('catMemeUser');
    updateUI();
    closeSidebar();
    showToast('info', 'Logged out successfully! 👋');

    // Refresh memes to update vote buttons
    if (typeof loadMemes === 'function') {
        loadMemes();
    }
}

// ============================================
// REFRESH USER DATA
// ============================================

async function refreshUserData() {
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_BASE}/api/user/${currentUser.id}`);
        if (response.ok) {
            const data = await response.json();
            currentUser = {
                ...currentUser,
                votesRemaining: data.votesRemaining,
                votedMemes: data.votedMemes
            };
            localStorage.setItem('catMemeUser', JSON.stringify(currentUser));
            updateUI();
        }
    } catch (error) {
        console.error('Failed to refresh user data:', error);
    }
}

// ============================================
// UI UPDATES
// ============================================

function updateUI() {
    if (currentUser) {
        // User is logged in
        authButtons.style.display = 'none';
        userProfile.classList.add('active');
        usernameDisplay.textContent = currentUser.username;
        userAvatar.textContent = '🐱';
        votesBadge.textContent = `${currentUser.votesRemaining} vote${currentUser.votesRemaining !== 1 ? 's' : ''}`;

        // Sidebar
        sidebarAuth.style.display = 'none';
        sidebarLogout.style.display = 'block';
    } else {
        // User is logged out
        authButtons.style.display = 'flex';
        userProfile.classList.remove('active');

        // Sidebar
        sidebarAuth.style.display = 'block';
        sidebarLogout.style.display = 'none';
    }
}

function showFormError(type, message) {
    const errorEl = type === 'login' ? loginError : registerError;
    errorEl.textContent = message;
    errorEl.classList.add('active');
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================

function showToast(type, message) {
    const container = document.getElementById('toastContainer');

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️'
    };

    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
        <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    // Auto remove after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ============================================
// SIDEBAR HELPER
// ============================================

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const hamburger = document.getElementById('hamburgerBtn');

    sidebar?.classList.remove('active');
    overlay?.classList.remove('active');
    hamburger?.classList.remove('active');
}

// ============================================
// EXPORT FOR OTHER MODULES
// ============================================

function getCurrentUser() {
    return currentUser;
}

function updateUserVotes(votesRemaining, memeId) {
    if (currentUser) {
        currentUser.votesRemaining = votesRemaining;
        if (memeId && !currentUser.votedMemes.includes(memeId)) {
            currentUser.votedMemes.push(memeId);
        }
        localStorage.setItem('catMemeUser', JSON.stringify(currentUser));
        updateUI();
    }
}

function removeUserVote(votesRemaining, memeId) {
    if (currentUser) {
        currentUser.votesRemaining = votesRemaining;
        if (memeId) {
            const index = currentUser.votedMemes.indexOf(memeId);
            if (index > -1) {
                currentUser.votedMemes.splice(index, 1);
            }
        }
        localStorage.setItem('catMemeUser', JSON.stringify(currentUser));
        updateUI();
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', initAuth);
