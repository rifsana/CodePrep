import express from 'express';
import { dbManager } from '../models/dbManager';
import { verifyAuthToken } from '../index';
import { DiscussionThread } from '../models/types';

const router = express.Router();

// GET global leaderboard
router.get('/', async (req, res) => {
  try {
    const list = await dbManager.getLeaderboard();
    const rankedList = list.map((user, idx) => ({
      rank: idx + 1,
      name: user.name,
      xp: user.xp,
      level: user.level,
      streak: user.streak,
      solvedCount: user.solvedProblems?.length || 0,
      badges: user.badges
    }));
    res.json(rankedList);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET all discussions
router.get('/discussions', async (req, res) => {
  const { problemId } = req.query;
  try {
    const threads = await dbManager.getDiscussions(problemId as string);
    res.json(threads);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET specific discussion thread
router.get('/discussions/:id', async (req, res) => {
  try {
    const thread = await dbManager.getDiscussionById(req.params.id);
    if (!thread) {
      return res.status(404).json({ error: 'Discussion thread not found' });
    }
    res.json(thread);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST new discussion thread
router.post('/discussions', verifyAuthToken, async (req, res) => {
  const { title, content, problemId, category } = req.body;
  const user = (req as any).user;

  try {
    const threadId = `thread_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const newThread: DiscussionThread = {
      id: threadId,
      title,
      content,
      authorId: user.uid,
      authorName: user.name || 'Anonymous Coder',
      problemId,
      category: category || 'General',
      upvotes: 0,
      createdAt: new Date(),
      replies: []
    };

    const saved = await dbManager.createDiscussion(newThread);
    res.status(201).json(saved);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST reply to thread
router.post('/discussions/:id/reply', verifyAuthToken, async (req, res) => {
  const { content } = req.body;
  const user = (req as any).user;

  try {
    const reply = {
      id: `reply_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      authorName: user.name || 'Anonymous Coder',
      content,
      createdAt: new Date()
    };

    const updatedThread = await dbManager.addReplyToDiscussion(req.params.id, reply);
    if (!updatedThread) {
      return res.status(404).json({ error: 'Thread not found' });
    }
    res.json(updatedThread);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE reply from thread
router.delete('/discussions/:threadId/reply/:replyId', verifyAuthToken, async (req, res) => {
  const { threadId, replyId } = req.params;
  try {
    const updatedThread = await dbManager.deleteReplyFromDiscussion(threadId, replyId);
    if (!updatedThread) {
      return res.status(404).json({ error: 'Thread or reply not found' });
    }
    res.json(updatedThread);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
export const leaderboardRouter = router;
