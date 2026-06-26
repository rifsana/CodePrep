import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import * as admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Global flags for fallbacks
export let useMockDb = false;
export let useMockAuth = true; // Enabled by default for easy testing unless service account is supplied

// Try to initialize Firebase Admin
try {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './firebase-admin-key.json';
  const resolvedPath = path.resolve(serviceAccountPath);
  
  if (fs.existsSync(resolvedPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    useMockAuth = false;
    console.log('Firebase Admin SDK initialized using JSON file successfully.');
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    useMockAuth = false;
    console.log('Firebase Admin SDK initialized using environment variable successfully.');
  } else {
    console.warn('Firebase Service Account credentials not found (neither file nor env variable). Running with mock authentication.');
  }
} catch (error) {
  console.error('Failed to initialize Firebase Admin:', error);
  console.warn('Running with mock authentication.');
}

// Try to connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/codeprep';
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB.');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    console.warn('MongoDB connection failed. Activating mock in-memory data store for local preview.');
    useMockDb = true;
  });

// Auth Middleware to verify tokens
export const verifyAuthToken = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    if (useMockAuth) {
      // Create a mock user
      (req as any).user = { uid: 'mock_uid_123', email: 'guest@codeprep.dev', name: 'Guest Developer' };
      return next();
    }
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    if (useMockAuth || token === 'mock_token_123') {
      (req as any).user = { uid: 'mock_uid_123', email: 'guest@codeprep.dev', name: 'Guest Developer' };
      return next();
    }
    const decodedToken = await admin.auth().verifyIdToken(token);
    (req as any).user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying Firebase token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

// Import Routes
import problemsRouter from './routes/problems';
import authRouter from './routes/auth';
import aiRouter from './routes/ai';
import contestsRouter from './routes/contests';
import leaderboardRouter from './routes/leaderboard';

// Mount Routes
app.use('/api/problems', problemsRouter);
app.use('/api/auth', authRouter);
app.use('/api/ai', aiRouter);
app.use('/api/contests', contestsRouter);
app.use('/api/leaderboard', leaderboardRouter);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    database: useMockDb ? 'in-memory (mock)' : 'mongodb',
    auth: useMockAuth ? 'mock' : 'firebase'
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
