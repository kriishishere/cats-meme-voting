// ============================================
// ADMIN PANEL SCRIPT V2.0
// Enhanced with premium animations
// ============================================

console.log('[ADMIN] Script loaded at:', new Date().toISOString());

const API_BASE = '';
let adminPassword = '';
let allMemes = [];
let allUsers = [];
let confirmCallback = null;

// DOM Elements
const adminLogin = document.getElementById('adminLogin');
const adminDashboard = document.getElementById('adminDashboard');
const adminLoginForm = document.getElementById('adminLoginForm');
const adminPasswordInput = document.getElementById('adminPassword');
const adminError = document.getElementById('adminError');
const adminLogoutBtn = document.getElementById('adminLogoutBtn');

// Stats
const totalMemesEl = document.getElementById('totalMemes');
const totalUsersEl = document.getElementById('totalUsers');
const totalVotesEl = document.getElementById('totalVotes');
const voteLimitEl = document.getElementById('voteLimit');

// Tables
const memesTableBody = document.getElementById('memesTableBody');
const usersTableBody = document.getElementById('usersTableBody');

// Settings
const voteLimitInput = document.getElementById('voteLimitInput');
const updateVoteLimitBtn = document.getElementById('updateVoteLimitBtn');
const resetVotesBtn = document.getElementById('resetVotesBtn');

// Meme Modal
const memeModal = document.getElementById('memeModal');
const memeForm = document.getElementById('memeForm');
const memeModalTitle = document.getElementById('memeModalTitle');
const memeIdInput = document.getElementById('memeId');
const memeTitleInput = document.getElementById('memeTitle');
const memeImageUrlInput = document.getElementById('memeImageUrl');
const imagePreview = document.getElementById('imagePreview');
const previewImg = document.getElementById('previewImg');
const addMemeBtn = document.getElementById('addMemeBtn');
const cancelMemeBtn = document.getElementById('cancelMemeBtn');
const memeError = document.getElementById('memeError');

// Confirm Modal
const confirmModal = document.getElementById('confirmModal');
const confirmTitle = document.getElementById('confirmTitle');
const confirmMessage = document.getElementById('confirmMessage');
const confirmOk = document.getElementById('confirmOk');
const confirmCancel = document.getElementById('confirmCancel');

// Tabs
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Check for saved admin session
    const savedPassword = sessionStorage.getItem('adminPassword');
    if (savedPassword) {
        adminPassword = savedPassword;
        showDashboard();
    }

    setupEventListeners();
});

function setupEventListeners() {
    // Admin login
    adminLoginForm?.addEventListener('submit', handleAdminLogin);
    adminLogoutBtn?.addEventListener('click', handleAdminLogout);

    // Tabs
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Meme management
    addMemeBtn?.addEventListener('click', openAddMemeModal);
    cancelMemeBtn?.addEventListener('click', closeMemeModal);
    memeForm?.addEventListener('submit', handleMemeSubmit);
    memeImageUrlInput?.addEventListener('input', updateImagePreview);

    // Settings
    updateVoteLimitBtn?.addEventListener('click', updateVoteLimit);
    resetVotesBtn?.addEventListener('click', confirmResetVotes);

    // Confirm modal
    confirmOk?.addEventListener('click', () => {
        if (confirmCallback) confirmCallback();
        closeConfirmModal();
    });
    confirmCancel?.addEventListener('click', closeConfirmModal);

    // Close modals on overlay click
    memeModal?.addEventListener('click', (e) => {
        if (e.target === memeModal) closeMemeModal();
    });
    confirmModal?.addEventListener('click', (e) => {
        if (e.target === confirmModal) closeConfirmModal();
    });
}

// ============================================
// ADMIN AUTHENTICATION
// ============================================

async function handleAdminLogin(e) {
    e.preventDefault();

    const password = adminPasswordInput.value;

    try {
        const response = await fetch(`${API_BASE}/api/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password })
        });

        if (!response.ok) {
            adminError.textContent = 'Invalid password';
            adminError.classList.add('active');
            return;
        }

        adminPassword = password;
        sessionStorage.setItem('adminPassword', password);
        showDashboard();
    } catch (error) {
        adminError.textContent = 'Connection error';
        adminError.classList.add('active');
    }
}

function handleAdminLogout() {
    adminPassword = '';
    sessionStorage.removeItem('adminPassword');
    adminDashboard.style.display = 'none';
    adminLogin.style.display = 'flex';
    adminPasswordInput.value = '';
}

function showDashboard() {
    adminLogin.style.display = 'none';
    adminDashboard.style.display = 'block';
    loadDashboardData();

    // Animate dashboard entry with GSAP
    if (typeof gsap !== 'undefined') {
        const tl = gsap.timeline();

        tl.from('.welcome-banner', {
            y: -30,
            opacity: 0,
            duration: 0.6,
            ease: 'power3.out'
        });

        tl.from('.stat-card', {
            y: 30,
            opacity: 0,
            stagger: 0.1,
            duration: 0.5,
            ease: 'back.out(1.7)'
        }, '-=0.3');

        tl.from('.admin-tabs', {
            y: 20,
            opacity: 0,
            duration: 0.4
        }, '-=0.2');
    }
}

// ============================================
// LOAD DATA
// ============================================

async function loadDashboardData() {
    await Promise.all([loadMemes(), loadUsers()]);
    updateStats();
}

async function loadMemes() {
    try {
        const response = await fetch(`${API_BASE}/api/memes`);
        allMemes = await response.json();
        renderMemesTable();
    } catch (error) {
        console.error('Failed to load memes:', error);
    }
}

async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE}/api/admin/users?adminPassword=${encodeURIComponent(adminPassword)}`);
        const data = await response.json();
        allUsers = data.users || [];
        voteLimitInput.value = data.defaultVoteLimit || 1;
        renderUsersTable();
    } catch (error) {
        console.error('Failed to load users:', error);
    }
}

function updateStats() {
    const memesCount = allMemes.length;
    const usersCount = allUsers.length;
    const votesCount = allMemes.reduce((sum, m) => sum + m.votes, 0);
    const voteLimit = voteLimitInput.value;

    // Animate counters
    animateCounter(totalMemesEl, memesCount);
    animateCounter(totalUsersEl, usersCount);
    animateCounter(totalVotesEl, votesCount);
    voteLimitEl.textContent = voteLimit;
}

// Smooth counter animation
function animateCounter(element, targetValue, duration = 1000) {
    if (!element) return;

    const startValue = parseInt(element.textContent) || 0;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease out cubic
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.floor(startValue + (targetValue - startValue) * easeProgress);

        element.textContent = currentValue;

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

// ============================================
// TABS
// ============================================

function switchTab(tabId) {
    tabBtns.forEach(btn => btn.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    document.querySelector(`[data-tab="${tabId}"]`)?.classList.add('active');
    document.getElementById(`${tabId}Tab`)?.classList.add('active');
}

// ============================================
// MEMES TABLE
// ============================================

function renderMemesTable() {
    if (!memesTableBody) return;

    if (allMemes.length === 0) {
        memesTableBody.innerHTML = `
            <tr>
                <td colspan="4">
                    <div class="no-data">
                        <div class="no-data-icon">📷</div>
                        <p>No memes yet. Add your first meme!</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    memesTableBody.innerHTML = allMemes.map(meme => `
        <tr>
            <td><img src="${meme.imageUrl}" alt="${meme.title}" onerror="this.src='https://placekitten.com/60/45'"></td>
            <td>${meme.title}</td>
            <td>⭐ ${meme.votes}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn edit" onclick="editMeme('${meme.id}')" title="Edit">✏️</button>
                    <button class="action-btn delete" onclick="confirmDeleteMeme('${meme.id}')" title="Delete">🗑️</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// ============================================
// USERS TABLE
// ============================================

function renderUsersTable() {
    if (!usersTableBody) return;

    if (allUsers.length === 0) {
        usersTableBody.innerHTML = `
            <tr>
                <td colspan="4">
                    <div class="no-data">
                        <div class="no-data-icon">👥</div>
                        <p>No users registered yet.</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    usersTableBody.innerHTML = allUsers.map(user => `
        <tr>
            <td>🐱 ${user.username}</td>
            <td>${user.votesRemaining}</td>
            <td>${user.votedMemes?.length || 0}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn delete" onclick="confirmDeleteUser('${user.id}')" title="Delete">🗑️</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// ============================================
// MEME CRUD
// ============================================

function openAddMemeModal() {
    memeModalTitle.textContent = 'Add New Meme';
    memeIdInput.value = '';
    memeTitleInput.value = '';
    memeImageUrlInput.value = '';
    previewImg.src = '';
    previewImg.classList.remove('active');
    imagePreview.classList.remove('has-image');
    memeError.textContent = '';
    memeError.classList.remove('active');
    memeModal.classList.add('active');
    memeTitleInput.focus();
}

function editMeme(memeId) {
    const meme = allMemes.find(m => m.id === memeId);
    if (!meme) return;

    memeModalTitle.textContent = 'Edit Meme';
    memeIdInput.value = meme.id;
    memeTitleInput.value = meme.title;
    memeImageUrlInput.value = meme.imageUrl;
    updateImagePreview();
    memeError.textContent = '';
    memeError.classList.remove('active');
    memeModal.classList.add('active');
    memeTitleInput.focus();
}

function closeMemeModal() {
    memeModal.classList.remove('active');
}

function updateImagePreview() {
    const url = memeImageUrlInput.value;
    if (url) {
        previewImg.src = url;
        previewImg.classList.add('active');
        imagePreview.classList.add('has-image');
    } else {
        previewImg.classList.remove('active');
        imagePreview.classList.remove('has-image');
    }
}

async function handleMemeSubmit(e) {
    e.preventDefault();

    const id = memeIdInput.value;
    const title = memeTitleInput.value.trim();
    const imageUrl = memeImageUrlInput.value.trim();

    if (!title || !imageUrl) {
        memeError.textContent = 'Please fill in all fields';
        memeError.classList.add('active');
        return;
    }

    try {
        let response;

        if (id) {
            // Edit existing meme
            response = await fetch(`${API_BASE}/api/admin/memes/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, imageUrl, adminPassword })
            });
        } else {
            // Add new meme
            response = await fetch(`${API_BASE}/api/admin/memes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, imageUrl, adminPassword })
            });
        }

        if (!response.ok) {
            const data = await response.json();
            memeError.textContent = data.error || 'Failed to save meme';
            memeError.classList.add('active');
            return;
        }

        closeMemeModal();
        await loadMemes();
        updateStats();
        showToast('success', id ? 'Meme updated! 🐱' : 'Meme added! 🎉');
    } catch (error) {
        memeError.textContent = 'Connection error';
        memeError.classList.add('active');
    }
}

function confirmDeleteMeme(memeId) {
    const meme = allMemes.find(m => m.id === memeId);
    if (!meme) return;

    showConfirmModal(
        'Delete Meme',
        `Are you sure you want to delete "${meme.title}"?`,
        () => deleteMeme(memeId)
    );
}

async function deleteMeme(memeId) {
    try {
        const response = await fetch(`${API_BASE}/api/admin/memes/${memeId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ adminPassword })
        });

        if (!response.ok) {
            showToast('error', 'Failed to delete meme');
            return;
        }

        await loadMemes();
        updateStats();
        showToast('success', 'Meme deleted! 🗑️');
    } catch (error) {
        showToast('error', 'Connection error');
    }
}

// ============================================
// USER MANAGEMENT
// ============================================

function confirmDeleteUser(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;

    showConfirmModal(
        'Delete User',
        `Are you sure you want to delete user "${user.username}"?`,
        () => deleteUser(userId)
    );
}

async function deleteUser(userId) {
    try {
        const response = await fetch(`${API_BASE}/api/admin/users/${userId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ adminPassword })
        });

        if (!response.ok) {
            showToast('error', 'Failed to delete user');
            return;
        }

        await loadUsers();
        updateStats();
        showToast('success', 'User deleted! 👋');
    } catch (error) {
        showToast('error', 'Connection error');
    }
}

// ============================================
// SETTINGS
// ============================================

async function updateVoteLimit() {
    const limit = parseInt(voteLimitInput.value);

    if (isNaN(limit) || limit < 1) {
        showToast('error', 'Vote limit must be at least 1');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/admin/vote-limit`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ limit, adminPassword })
        });

        if (!response.ok) {
            showToast('error', 'Failed to update vote limit');
            return;
        }

        await loadUsers();
        updateStats();
        showToast('success', `Vote limit set to ${limit}! 🎫`);
    } catch (error) {
        showToast('error', 'Connection error');
    }
}

function confirmResetVotes() {
    showConfirmModal(
        '⚠️ Reset All Votes',
        'This will reset ALL meme votes to 0 and restore vote limits for all users. This action cannot be undone!',
        resetAllVotes
    );
}

async function resetAllVotes() {
    try {
        const response = await fetch(`${API_BASE}/api/admin/reset-votes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ adminPassword })
        });

        if (!response.ok) {
            showToast('error', 'Failed to reset votes');
            return;
        }

        await loadDashboardData();
        showToast('success', 'All votes have been reset! 🔄');
    } catch (error) {
        showToast('error', 'Connection error');
    }
}

// ============================================
// CONFIRM MODAL
// ============================================

function showConfirmModal(title, message, callback) {
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    confirmCallback = callback;
    confirmModal.classList.add('active');
}

function closeConfirmModal() {
    confirmModal.classList.remove('active');
    confirmCallback = null;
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

    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}
