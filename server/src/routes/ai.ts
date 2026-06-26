import express from 'express';
import { dbManager } from '../models/dbManager';
import { verifyAuthToken } from '../index';

const router = express.Router();

// AI Progressive Hint Generator
router.post('/hint', verifyAuthToken, async (req, res) => {
  const { problemId, code, currentHintIndex = 0 } = req.body;

  try {
    const problem = await dbManager.getProblemById(problemId);
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    // Default static hints based on index
    const hint = problem.hints[currentHintIndex] || problem.hints[problem.hints.length - 1] || "Think about the time complexity constraints.";
    
    // Dynamic progressive hint logic
    let dynamicClue = "";
    if (code) {
      if (problemId === 'two-sum') {
        if (!code.includes('Map') && !code.includes('dict') && !code.includes('hash')) {
          dynamicClue = "I notice you are not using a Map or dictionary. Try utilizing a Hash Map to store elements and their index for O(1) search.";
        } else {
          dynamicClue = "You are using a map! Excellent. Make sure you check if (target - num) is in the map before putting the current number in.";
        }
      } else if (problemId === 'valid-parentheses') {
        if (!code.includes('stack') && !code.includes('push') && !code.includes('pop')) {
          dynamicClue = "Your current code lacks a Stack data structure. A stack is required here to keep track of open brackets and ensure they match in order.";
        } else {
          dynamicClue = "Ensure you check that the stack is empty at the end. An unclosed bracket like '(' should return false.";
        }
      }
    }

    res.json({
      hint: dynamicClue ? `${hint} \n\n🤖 AI Observation: ${dynamicClue}` : hint,
      nextHintIndex: currentHintIndex + 1 < problem.hints.length ? currentHintIndex + 1 : null
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// AI Code Review
router.post('/review', verifyAuthToken, async (req, res) => {
  const { problemId, code, language } = req.body;

  try {
    const problem = await dbManager.getProblemById(problemId);
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    // Generate simulated detailed code review
    let timeComplexity = 'O(N^2)';
    let spaceComplexity = 'O(1)';
    let summary = 'Code compiles but is suboptimal.';
    let refactoringTips = [
      'Avoid nested loops if possible to improve time complexity.',
      'Check edge cases such as empty input arrays or boundary values.'
    ];

    if (problemId === 'two-sum') {
      const usesMap = code.includes('Map') || code.includes('dict') || code.includes('hash');
      if (usesMap) {
        timeComplexity = 'O(N)';
        spaceComplexity = 'O(N)';
        summary = 'Excellent work! You implemented the optimal O(N) Hash Map approach.';
        refactoringTips = [
          'Variable naming is clear.',
          'No unnecessary memory allocation.',
          'Consider handling cases where no sum is found (e.g., return empty array or throw error).'
        ];
      } else {
        timeComplexity = 'O(N^2)';
        spaceComplexity = 'O(1)';
        summary = 'Suboptimal quadratic runtime. Double loops are slow for large inputs.';
        refactoringTips = [
          'Store elements inside a Hash Map on-the-fly.',
          'This reduces the lookup time of the complement from O(N) to O(1).'
        ];
      }
    } else if (problemId === 'valid-parentheses') {
      const usesStack = code.includes('stack') || code.includes('push') || code.includes('pop') || code.includes('[]') || code.includes('append');
      if (usesStack) {
        timeComplexity = 'O(N)';
        spaceComplexity = 'O(N)';
        summary = 'Great stack solution! Perfectly matches closing and opening brackets.';
        refactoringTips = [
          'Check for early exits if string length is odd.',
          'You correctly verify that the stack is empty at the end.'
        ];
      } else {
        timeComplexity = 'O(N^2) or incorrect';
        spaceComplexity = 'O(1)';
        summary = 'A stack is required here to track nested structures properly.';
        refactoringTips = [
          'Use a stack to push open brackets.',
          'Pop the top stack element when a closing bracket is found and check if they match.'
        ];
      }
    }

    res.json({
      summary,
      timeComplexity,
      spaceComplexity,
      refactoringTips,
      score: timeComplexity === 'O(N)' ? 95 : 65
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// AI Mock Interviewer Chat
router.post('/chat', verifyAuthToken, async (req, res) => {
  const { messages, currentMessage } = req.body;

  try {
    // Simulate a technical FAANG interviewer
    const lowercaseMsg = currentMessage.toLowerCase();
    let responseText = "";

    if (lowercaseMsg.includes('hello') || lowercaseMsg.includes('hi')) {
      responseText = "Hello! I am your AI Technical Interviewer. Today we are going to work on a coding problem. Could you start by explaining your high-level approach before writing any code?";
    } else if (lowercaseMsg.includes('complexity') || lowercaseMsg.includes('time') || lowercaseMsg.includes('space')) {
      responseText = "Analyzing complexity is crucial. What is the time complexity of your proposed solution? Can we optimize it further, perhaps trading space for speed?";
    } else if (lowercaseMsg.includes('map') || lowercaseMsg.includes('hash') || lowercaseMsg.includes('stack')) {
      responseText = "That is a sound choice of data structure. How does using it affect your worst-case lookup time? Can you dry-run it with a small input?";
    } else if (lowercaseMsg.includes('stuck') || lowercaseMsg.includes('help') || lowercaseMsg.includes('hint')) {
      responseText = "No problem, interviews are collaborative! Think about how you could solve this manually. If you are checking a number, what information do you need from the elements you have already visited?";
    } else {
      responseText = "Interesting thoughts. How would you handle potential edge cases, like empty arrays, duplicate inputs, or negative values? Let me know, and then we can start writing out the implementation.";
    }

    res.json({
      role: 'assistant',
      content: responseText
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
export const aiRouter = router;
