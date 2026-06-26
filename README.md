# CodePrep 💻 
> **Crack Your Next Technical Coding Assessment with Style**

CodePrep is a modern, premium Coding Assessment (CA) Preparation platform inspired by industry standards like LeetCode, HackerRank, and InterviewBit. 

Built using a state-of-the-art developer environment, it features dynamic glassmorphic interfaces, full-scale timed Online Assessment (OA) simulators, progressive AI hint engines, technical interview chat simulations, and a global competitor leaderboard.

---

## ✨ Features

- 🎯 **Problems Matrix**: Practise DSA questions across multiple difficulty levels (Easy, Medium, Hard) and categories (Arrays, Stacks, Design, DP).
- 🕒 **Mock Assessment Center**: Timed online assessments matching FAANG testing guidelines with CS MCQs and algorithmic questions.
- 🗺️ **DSA Roadmap Tracks**: Interactive pathways displaying unlock conditions for topic milestones.
- 💬 **Discussion Board**: Interactive community forums supporting threads, replies, and reply deletion.
- ⚡ **AI Assistant Sandbox**: Progressive clue generator, automated complexity reviews, and live mock interviewer chats.
- 🏆 **Global Leaderboard**: Track XP, streak counts, and developer rank badges in real-time.
- 🔑 **Firebase Authentication**: Integrated email/password and Google Sign-In with backend JWT verification.
- 🗄️ **MongoDB Atlas Persistence**: Store user metrics, submissions, personal coding notes, and bookmarks securely in the cloud.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), TypeScript, Tailwind CSS, Framer Motion, Lucide Icons.
- **Backend**: Node.js, Express, TypeScript, VM (safe JavaScript execution sandbox).
- **Authentication**: Firebase Admin SDK, Firebase Web Client.
- **Database**: MongoDB Atlas via Mongoose.

---

## 🚀 Setup & Installation

### 1. Prerequisites
Ensure you have **Node.js (v18+)** and **npm** installed on your system.

### 2. Backend Environment Variables (`server/.env`)
Create a `.env` file inside the `server/` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-admin-key.json
```
Place your Firebase Admin service account credential JSON file in `server/firebase-admin-key.json`.

### 3. Frontend Environment Variables (`client/.env`)
Create a `.env` file inside the `client/` directory:
```env
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Running Locally
Install dependencies and run both servers concurrently:
```bash
# In the root directory:
npm install
npm run dev
```

- **Frontend client**: Runs at `http://localhost:5173/`
- **Backend server**: Runs at `http://localhost:5000/`

---

## 📦 Production Builds
To verify standard TypeScript compilation and bundle client assets:
```bash
npm run build
```
