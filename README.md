# 🐱 Cat Meme Voting Platform

A fun, interactive cat meme voting platform built with Node.js and Express. Vote for your favorite cat memes, play cat-themed games, and compete with other cat lovers!

![Cat Meme Voting](https://img.shields.io/badge/Cat-Memes-orange?style=for-the-badge&logo=github)
![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js)
![Express](https://img.shields.io/badge/Express-4.x-blue?style=for-the-badge&logo=express)

## ✨ Features

### 🎯 Core Features
- **Meme Voting System** - Vote for your favorite cat memes
- **User Authentication** - Register and login to track your votes
- **Real-time Vote Counts** - See votes update instantly
- **Top 10 Carousel** - Showcase the most popular memes
- **Responsive Design** - Works on desktop, tablet, and mobile

### 🎮 Games
- **🐍 Snake Game** - Classic snake game with cat theme
- **⭕ Tic Tac Toe** - Play against AI with progressive difficulty (Easy to Master)

### 🔐 Admin Panel
- Add, edit, and delete memes
- Manage user vote limits
- Reset all votes
- View all registered users

### 🎨 UI Features
- Dark/Light theme toggle
- GSAP animations throughout
- Glassmorphism design
- Custom styled scrollbars
- Floating paw backgrounds
- Confetti effects on voting

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/catty-meme-voting.git
cd catty-meme-voting

# Install dependencies
npm install

# Start the server
npm start
```

The app will be running at `http://localhost:3000`

## 🌐 Deployment

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `HOST` | Server host | `0.0.0.0` |
| `ADMIN_PASSWORD` | Admin panel password | `admin67` |
| `NODE_ENV` | Environment mode | `development` |

### Deploy to Railway

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new)

1. Connect your GitHub repository
2. Railway will auto-detect Node.js
3. Set environment variables (optional)
4. Deploy!

### Deploy to Render

1. Create a new Web Service on [Render](https://render.com)
2. Connect your repository
3. Set Build Command: `npm install`
4. Set Start Command: `npm start`
5. Add environment variables as needed
6. Deploy!

### Deploy to Heroku

```bash
# Login to Heroku
heroku login

# Create a new app
heroku create your-app-name

# Push to Heroku
git push heroku main

# Open the app
heroku open
```

### Deploy with Docker

```bash
# Build the image
docker build -t catty-meme-voting .

# Run the container
docker run -p 3000:3000 -e ADMIN_PASSWORD=your_secret catty-meme-voting
```

### Deploy to Vercel

> Note: This app uses a JSON file for data storage. For Vercel, you'll need to use an external database.

For serverless platforms, consider migrating to a database like MongoDB Atlas or Supabase.

## 📁 Project Structure

```
catty/
├── server.js           # Express server with all API routes
├── package.json        # Dependencies and scripts
├── Dockerfile          # Docker configuration
├── .dockerignore       # Docker ignore file
├── data/               # JSON data storage
│   ├── users.json      # User accounts and votes
│   └── memes.json      # Meme data and vote counts
└── public/             # Static frontend files
    ├── index.html      # Main page
    ├── css/
    │   └── style.css   # Global styles
    ├── js/
    │   ├── main.js     # Main page logic
    │   ├── auth.js     # Authentication
    │   └── animations.js # GSAP animations
    ├── admin/          # Admin panel
    │   ├── index.html
    │   ├── style.css
    │   └── script.js
    └── games/          # Mini games
        ├── snake/
        └── tictactoe/
```

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | Register new user |
| POST | `/api/login` | Login user |
| GET | `/api/user/:id` | Get user info |

### Memes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/memes` | Get all memes (sorted by votes) |
| GET | `/api/memes/top` | Get top 10 memes |
| POST | `/api/vote` | Vote for a meme |
| POST | `/api/unvote` | Remove vote from a meme |

### Admin (requires `adminPassword`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Verify admin password |
| POST | `/api/admin/memes` | Add new meme |
| PUT | `/api/admin/memes/:id` | Edit meme |
| DELETE | `/api/admin/memes/:id` | Delete meme |
| POST | `/api/admin/reset-votes` | Reset all votes |
| PUT | `/api/admin/vote-limit` | Set vote limit per user |
| GET | `/api/admin/users` | Get all users |
| DELETE | `/api/admin/users/:id` | Delete user |

## 🔒 Security Notes

For production deployment:

1. **Change the admin password** using the `ADMIN_PASSWORD` environment variable
2. **Use HTTPS** - Most platforms provide this automatically
3. **Consider rate limiting** for API endpoints
4. **Backup your data** - The `data/` folder contains all user and meme data

## 🛠️ Development

```bash
# Run in development
npm run dev

# The server will restart automatically if you use nodemon:
npm install -g nodemon
nodemon server.js
```

## 📝 Adding Memes

1. Go to `/admin/` on your deployed site
2. Enter the admin password (default: `admin67`)
3. Click "Add New Meme"
4. Enter a title and image URL
5. Click "Add Meme"

### Image Sources
- [Lorem Picsum](https://picsum.photos) - Random images
- [Unsplash](https://unsplash.com) - High quality photos
- [ImgBB](https://imgbb.com) - Free image hosting

## 🎮 Game Features

### Snake Game
- Arrow keys or WASD to control
- Mobile touch controls
- Speed increases as you grow
- High score saved locally

### Tic Tac Toe
- Play against AI opponent
- 5 difficulty levels (Easy → Master)
- Win 3 games to increase difficulty
- Score tracking with local storage

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🐱 Made with ❤️ for cat lovers everywhere!

---

**Default Credentials:**
- Admin Password: `admin67` (change via `ADMIN_PASSWORD` env var)
