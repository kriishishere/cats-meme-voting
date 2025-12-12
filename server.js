const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Data file paths
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const MEMES_FILE = path.join(DATA_DIR, 'memes.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper functions
function readJSON(file) {
    try {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
        return null;
    }
}

function writeJSON(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Initialize data files if they don't exist
if (!fs.existsSync(USERS_FILE)) {
    writeJSON(USERS_FILE, { users: [], defaultVoteLimit: 1 });
}
if (!fs.existsSync(MEMES_FILE)) {
    writeJSON(MEMES_FILE, { memes: [] });
}

// ============ AUTH ROUTES ============

// Register
app.post('/api/register', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
    }

    const data = readJSON(USERS_FILE);

    // Check if username exists
    if (data.users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
        return res.status(400).json({ error: 'Username already exists' });
    }

    const newUser = {
        id: Date.now().toString(),
        username,
        password,
        votesRemaining: data.defaultVoteLimit || 1,
        votedMemes: []
    };

    data.users.push(newUser);
    writeJSON(USERS_FILE, data);

    res.json({
        success: true,
        user: {
            id: newUser.id,
            username: newUser.username,
            votesRemaining: newUser.votesRemaining,
            votedMemes: newUser.votedMemes
        }
    });
});

// Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    const data = readJSON(USERS_FILE);
    const user = data.users.find(u =>
        u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );

    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({
        success: true,
        user: {
            id: user.id,
            username: user.username,
            votesRemaining: user.votesRemaining,
            votedMemes: user.votedMemes
        }
    });
});

// Get user info
app.get('/api/user/:id', (req, res) => {
    const data = readJSON(USERS_FILE);
    const user = data.users.find(u => u.id === req.params.id);

    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    res.json({
        id: user.id,
        username: user.username,
        votesRemaining: user.votesRemaining,
        votedMemes: user.votedMemes
    });
});

// ============ MEME ROUTES ============

// Get all memes (sorted by votes)
app.get('/api/memes', (req, res) => {
    const data = readJSON(MEMES_FILE);
    const sortedMemes = data.memes.sort((a, b) => b.votes - a.votes);
    res.json(sortedMemes);
});

// Get top 10 memes
app.get('/api/memes/top', (req, res) => {
    const data = readJSON(MEMES_FILE);
    const sortedMemes = data.memes.sort((a, b) => b.votes - a.votes).slice(0, 10);
    res.json(sortedMemes);
});

// Vote for a meme
app.post('/api/vote', (req, res) => {
    const { memeId, odIresu } = req.body;

    if (!memeId || !odIresu) {
        return res.status(400).json({ error: 'Meme ID and user ID required' });
    }

    // Get user data
    const usersData = readJSON(USERS_FILE);
    const userIndex = usersData.users.findIndex(u => u.id === odIresu);

    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }

    const user = usersData.users[userIndex];

    // Check if user already voted for this meme
    if (user.votedMemes.includes(memeId)) {
        return res.status(400).json({ error: 'Already voted for this meme' });
    }

    // Check if user has votes remaining
    if (user.votesRemaining <= 0) {
        return res.status(400).json({ error: 'No votes remaining' });
    }

    // Get meme data
    const memesData = readJSON(MEMES_FILE);
    const memeIndex = memesData.memes.findIndex(m => m.id === memeId);

    if (memeIndex === -1) {
        return res.status(404).json({ error: 'Meme not found' });
    }

    // Update meme votes
    memesData.memes[memeIndex].votes += 1;

    // Record who voted (for displaying later)
    if (!memesData.memes[memeIndex].voters) {
        memesData.memes[memeIndex].voters = [];
    }
    memesData.memes[memeIndex].voters.push({
        odIresu,
        username: user.username,
        votedAt: new Date().toISOString()
    });

    writeJSON(MEMES_FILE, memesData);

    // Update user
    usersData.users[userIndex].votesRemaining -= 1;
    usersData.users[userIndex].votedMemes.push(memeId);
    writeJSON(USERS_FILE, usersData);

    res.json({
        success: true,
        newVoteCount: memesData.memes[memeIndex].votes,
        votesRemaining: usersData.users[userIndex].votesRemaining
    });
});

// Unvote (remove vote) from a meme
app.post('/api/unvote', (req, res) => {
    const { memeId, odIresu } = req.body;

    if (!memeId || !odIresu) {
        return res.status(400).json({ error: 'Meme ID and user ID required' });
    }

    // Get user data
    const usersData = readJSON(USERS_FILE);
    const userIndex = usersData.users.findIndex(u => u.id === odIresu);

    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }

    const user = usersData.users[userIndex];

    // Check if user has voted for this meme
    const voteIndex = user.votedMemes.indexOf(memeId);
    if (voteIndex === -1) {
        return res.status(400).json({ error: 'You have not voted for this meme' });
    }

    // Get meme data
    const memesData = readJSON(MEMES_FILE);
    const memeIndex = memesData.memes.findIndex(m => m.id === memeId);

    if (memeIndex === -1) {
        return res.status(404).json({ error: 'Meme not found' });
    }

    // Update meme votes
    memesData.memes[memeIndex].votes = Math.max(0, memesData.memes[memeIndex].votes - 1);

    // Remove voter from the voters array
    if (memesData.memes[memeIndex].voters) {
        memesData.memes[memeIndex].voters = memesData.memes[memeIndex].voters.filter(
            v => v.odIresu !== odIresu
        );
    }

    writeJSON(MEMES_FILE, memesData);

    // Update user - give back their vote
    usersData.users[userIndex].votesRemaining += 1;
    usersData.users[userIndex].votedMemes.splice(voteIndex, 1);
    writeJSON(USERS_FILE, usersData);

    res.json({
        success: true,
        newVoteCount: memesData.memes[memeIndex].votes,
        votesRemaining: usersData.users[userIndex].votesRemaining
    });
});

// ============ ADMIN ROUTES ============

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin67';

// Admin login
app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;

    if (password === ADMIN_PASSWORD) {
        res.json({ success: true });
    } else {
        res.status(401).json({ error: 'Invalid admin password' });
    }
});

// Add new meme
app.post('/api/admin/memes', (req, res) => {
    const { title, imageUrl, adminPassword } = req.body;

    if (adminPassword !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!title || !imageUrl) {
        return res.status(400).json({ error: 'Title and image URL required' });
    }

    const data = readJSON(MEMES_FILE);
    const newMeme = {
        id: Date.now().toString(),
        title,
        imageUrl,
        votes: 0,
        voters: []
    };

    data.memes.push(newMeme);
    writeJSON(MEMES_FILE, data);

    res.json({ success: true, meme: newMeme });
});

// Edit meme
app.put('/api/admin/memes/:id', (req, res) => {
    const { title, imageUrl, adminPassword } = req.body;

    if (adminPassword !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const data = readJSON(MEMES_FILE);
    const memeIndex = data.memes.findIndex(m => m.id === req.params.id);

    if (memeIndex === -1) {
        return res.status(404).json({ error: 'Meme not found' });
    }

    if (title) data.memes[memeIndex].title = title;
    if (imageUrl) data.memes[memeIndex].imageUrl = imageUrl;

    writeJSON(MEMES_FILE, data);

    res.json({ success: true, meme: data.memes[memeIndex] });
});

// Delete meme
app.delete('/api/admin/memes/:id', (req, res) => {
    const { adminPassword } = req.body;

    if (adminPassword !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const data = readJSON(MEMES_FILE);
    const memeIndex = data.memes.findIndex(m => m.id === req.params.id);

    if (memeIndex === -1) {
        return res.status(404).json({ error: 'Meme not found' });
    }

    data.memes.splice(memeIndex, 1);
    writeJSON(MEMES_FILE, data);

    res.json({ success: true });
});

// Reset all votes
app.post('/api/admin/reset-votes', (req, res) => {
    const { adminPassword } = req.body;

    if (adminPassword !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    // Reset meme votes
    const memesData = readJSON(MEMES_FILE);
    memesData.memes.forEach(meme => {
        meme.votes = 0;
        meme.voters = [];
    });
    writeJSON(MEMES_FILE, memesData);

    // Reset user votes
    const usersData = readJSON(USERS_FILE);
    usersData.users.forEach(user => {
        user.votesRemaining = usersData.defaultVoteLimit || 1;
        user.votedMemes = [];
    });
    writeJSON(USERS_FILE, usersData);

    res.json({ success: true });
});

// Set vote limit
app.put('/api/admin/vote-limit', (req, res) => {
    const { limit, adminPassword } = req.body;

    if (adminPassword !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    if (typeof limit !== 'number' || limit < 1) {
        return res.status(400).json({ error: 'Invalid vote limit' });
    }

    const usersData = readJSON(USERS_FILE);
    usersData.defaultVoteLimit = limit;

    // Update all existing users
    usersData.users.forEach(user => {
        const votesUsed = user.votedMemes.length;
        user.votesRemaining = Math.max(0, limit - votesUsed);
    });

    writeJSON(USERS_FILE, usersData);

    res.json({ success: true, newLimit: limit });
});

// Get all users (admin)
app.get('/api/admin/users', (req, res) => {
    const { adminPassword } = req.query;

    if (adminPassword !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const data = readJSON(USERS_FILE);
    const users = data.users.map(u => ({
        id: u.id,
        username: u.username,
        votesRemaining: u.votesRemaining,
        votedMemes: u.votedMemes
    }));

    res.json({ users, defaultVoteLimit: data.defaultVoteLimit });
});

// Delete user (admin)
app.delete('/api/admin/users/:id', (req, res) => {
    const { adminPassword } = req.body;

    if (adminPassword !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const data = readJSON(USERS_FILE);
    const userIndex = data.users.findIndex(u => u.id === req.params.id);

    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }

    data.users.splice(userIndex, 1);
    writeJSON(USERS_FILE, data);

    res.json({ success: true });
});

// Start server
app.listen(PORT, HOST, () => {
    console.log(`🐱 Cat Meme Voting Server running at http://${HOST}:${PORT}`);
    console.log(`📁 Data stored in: ${DATA_DIR}`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
});
