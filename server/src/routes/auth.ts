import express from 'express';
import { dbManager } from '../models/dbManager';
import { verifyAuthToken } from '../index';
import { UserProgress } from '../models/types';

const router = express.Router();

// Get profile of current user or create one if new
router.get('/profile', verifyAuthToken, async (req, res) => {
  const firebaseUser = (req as any).user;
  
  try {
    let profile = await dbManager.getUserProgress(firebaseUser.uid);
    if (!profile) {
      // Initialize a new profile
      const newProfile: UserProgress = {
        userId: firebaseUser.uid,
        email: firebaseUser.email || 'guest@codeprep.dev',
        name: firebaseUser.name || 'New Coder',
        xp: 100,
        level: 1,
        badges: ['Welcome Coder'],
        streak: 1,
        solvedProblems: [],
        submissions: [],
        skills: {
          'Arrays': 0,
          'Stacks': 0,
          'Design': 0,
          'Dynamic Programming': 0
        },
        bookmarks: [],
        notes: {},
        joinedAt: new Date()
      };
      profile = await dbManager.createUserProgress(newProfile);
    }
    res.json(profile);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update profile manually (e.g. settings)
router.patch('/profile', verifyAuthToken, async (req, res) => {
  const firebaseUser = (req as any).user;
  const updates = req.body;
  
  try {
    // Only allow updating name
    const allowedUpdates = { name: updates.name };
    const updated = await dbManager.updateUserProgress(firebaseUser.uid, allowedUpdates);
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Toggle bookmark
router.post('/profile/bookmark', verifyAuthToken, async (req, res) => {
  const firebaseUser = (req as any).user;
  const { problemId } = req.body;
  if (!problemId) return res.status(400).json({ error: 'problemId is required' });

  try {
    const profile = await dbManager.getUserProgress(firebaseUser.uid);
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const bookmarks = [...(profile.bookmarks || [])];
    const index = bookmarks.indexOf(problemId);
    if (index > -1) {
      bookmarks.splice(index, 1);
    } else {
      bookmarks.push(problemId);
    }

    const updated = await dbManager.updateUserProgress(firebaseUser.uid, { bookmarks });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Save notes
router.post('/profile/notes', verifyAuthToken, async (req, res) => {
  const firebaseUser = (req as any).user;
  const { problemId, content } = req.body;
  if (!problemId) return res.status(400).json({ error: 'problemId is required' });

  try {
    const profile = await dbManager.getUserProgress(firebaseUser.uid);
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const notes = { ...(profile.notes || {}) };
    notes[problemId] = content;

    const updated = await dbManager.updateUserProgress(firebaseUser.uid, { notes });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
