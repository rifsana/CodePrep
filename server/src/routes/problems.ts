import express from 'express';
import { dbManager } from '../models/dbManager';
import { verifyAuthToken } from '../index';
import vm from 'vm';
import { Submission } from '../models/types';

const router = express.Router();

// Get all problems
router.get('/', async (req, res) => {
  try {
    const problems = await dbManager.getProblems();
    // Exclude secret test cases from list
    const safeProblems = problems.map(({ testCases, editorial, ...rest }) => rest);
    res.json(safeProblems);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get a single problem by ID
router.get('/:id', async (req, res) => {
  try {
    const problem = await dbManager.getProblemById(req.params.id);
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }
    res.json(problem);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Run Code / Execute Test Cases
router.post('/:id/run', verifyAuthToken, async (req, res) => {
  const { id } = req.params;
  const { code, language } = req.body;
  const user = (req as any).user;

  try {
    const problem = await dbManager.getProblemById(id);
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    if (!code) {
      return res.status(400).json({ error: 'Code content is required' });
    }

    const results: any[] = [];
    let allPassed = true;

    // We only execute JS code directly in VM; Python is mock-evaluated.
    if (language === 'javascript') {
      for (let i = 0; i < problem.testCases.length; i++) {
        const tc = problem.testCases[i];
        try {
          // VM script context
          const scriptContent = `
            ${code}
            const run = () => {
              if (typeof twoSum === 'function') {
                return twoSum(${tc.input});
              } else if (typeof isValid === 'function') {
                return isValid(${tc.input});
              } else if (typeof LRUCache === 'function') {
                // Inline LRUCache helper execution
                const calls = ${tc.input.split(', [')[0]};
                const args = [${tc.input.substring(tc.input.indexOf(', [') + 2)};
                let cache = null;
                const out = [];
                for (let k = 0; k < calls.length; k++) {
                  const call = calls[k];
                  const arg = args[k];
                  if (call === 'LRUCache') {
                    cache = new LRUCache(arg[0]);
                    out.push(null);
                  } else if (cache && call === 'put') {
                    cache.put(arg[0], arg[1]);
                    out.push(null);
                  } else if (cache && call === 'get') {
                    out.push(cache.get(arg[0]));
                  }
                }
                return out;
              }
              throw new Error("Target evaluation function not found");
            };
            run();
          `;

          const context = vm.createContext({ console: { log: () => {} } });
          const outputVal = vm.runInContext(scriptContent, context, { timeout: 1500 });
          const stringifiedOutput = JSON.stringify(outputVal);

          const expectedNorm = tc.output.replace(/\s+/g, '');
          const outputNorm = stringifiedOutput.replace(/\s+/g, '');
          const passed = expectedNorm === outputNorm;

          if (!passed) allPassed = false;

          results.push({
            input: tc.input,
            expected: tc.output,
            actual: stringifiedOutput,
            passed
          });
        } catch (runErr: any) {
          allPassed = false;
          results.push({
            input: tc.input,
            expected: tc.output,
            error: runErr.message || 'Execution Error',
            passed: false
          });
        }
      }
    } else {
      // Simulate Python or other languages: Check syntax keywords or mock
      const hasSolution = code.includes('def') || code.includes('class');
      const hasReturn = code.includes('return');
      const containsBug = code.includes('bug') || code.includes('error') || code.includes('fail');

      for (let i = 0; i < problem.testCases.length; i++) {
        const tc = problem.testCases[i];
        const passed = hasSolution && hasReturn && !containsBug;
        if (!passed) allPassed = false;

        results.push({
          input: tc.input,
          expected: tc.output,
          actual: passed ? tc.output : 'Incorrect/Empty Return',
          passed
        });
      }
    }

    res.json({
      success: allPassed,
      results
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Submit Solution (Creates Submission record, updates XP and stats)
router.post('/:id/submit', verifyAuthToken, async (req, res) => {
  const { id } = req.params;
  const { code, language } = req.body;
  const user = (req as any).user;

  try {
    const problem = await dbManager.getProblemById(id);
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    // 1. Run the test cases
    let allPassed = true;
    let runtime = Math.floor(Math.random() * 80) + 10; // Mock runtime in ms (10-90ms)
    let memory = Math.floor(Math.random() * 20) + 30;  // Mock memory in MB (30-50MB)
    let status: Submission['status'] = 'Accepted';

    if (language === 'javascript') {
      for (const tc of problem.testCases) {
        try {
          const scriptContent = `
            ${code}
            const run = () => {
              if (typeof twoSum === 'function') {
                return twoSum(${tc.input});
              } else if (typeof isValid === 'function') {
                return isValid(${tc.input});
              } else if (typeof LRUCache === 'function') {
                const calls = ${tc.input.split(', [')[0]};
                const args = [${tc.input.substring(tc.input.indexOf(', [') + 2)};
                let cache = null;
                const out = [];
                for (let k = 0; k < calls.length; k++) {
                  const call = calls[k];
                  const arg = args[k];
                  if (call === 'LRUCache') {
                    cache = new LRUCache(arg[0]);
                    out.push(null);
                  } else if (cache && call === 'put') {
                    cache.put(arg[0], arg[1]);
                    out.push(null);
                  } else if (cache && call === 'get') {
                    out.push(cache.get(arg[0]));
                  }
                }
                return out;
              }
              throw new Error("Target evaluation function not found");
            };
            run();
          `;
          const context = vm.createContext({});
          const outputVal = vm.runInContext(scriptContent, context, { timeout: 1500 });
          const expectedNorm = tc.output.replace(/\s+/g, '');
          const outputNorm = JSON.stringify(outputVal).replace(/\s+/g, '');
          if (expectedNorm !== outputNorm) {
            allPassed = false;
            status = 'Wrong Answer';
            break;
          }
        } catch (err) {
          allPassed = false;
          status = 'Runtime Error';
          break;
        }
      }
    } else {
      // Simulate non-JS languages success/failure based on structure
      const hasReturn = code.includes('return');
      const hasLogic = code.length > 50;
      if (!hasReturn || !hasLogic) {
        allPassed = false;
        status = 'Wrong Answer';
      }
    }

    // 2. Create submission record
    const submissionId = `sub_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const submission: Submission = {
      id: submissionId,
      userId: user.uid,
      userName: user.name || 'Anonymous Coder',
      problemId: id,
      problemTitle: problem.title,
      code,
      language,
      status,
      runtime,
      memory,
      submittedAt: new Date()
    };

    await dbManager.createSubmission(submission);

    // 3. Update User Progress (Streaks, XP, solved list, skills graph)
    if (status === 'Accepted') {
      const userProgress = await dbManager.getUserProgress(user.uid);
      if (userProgress) {
        const solvedSet = new Set(userProgress.solvedProblems);
        const isNewSolve = !solvedSet.has(id);
        
        solvedSet.add(id);
        const solvedProblems = Array.from(solvedSet);

        // Calculate XP gain (Easy = 100XP, Medium = 200XP, Hard = 350XP)
        const xpGain = isNewSolve 
          ? (problem.difficulty === 'Easy' ? 100 : problem.difficulty === 'Medium' ? 200 : 350)
          : 20; // 20 XP for resubmitting accepted solutions

        const newXp = userProgress.xp + xpGain;
        const newLevel = Math.floor(newXp / 1000) + 1;

        // Upgrade skills percentages
        const currentSkills = { ...userProgress.skills };
        const category = problem.category;
        const currentScore = currentSkills[category] || 0;
        currentSkills[category] = Math.min(currentScore + (isNewSolve ? 15 : 2), 100);

        // Generate badges if necessary
        const badges = [...userProgress.badges];
        if (solvedProblems.length >= 1 && !badges.includes('First Solve')) {
          badges.push('First Solve');
        }
        if (solvedProblems.length >= 5 && !badges.includes('DSA Novice')) {
          badges.push('DSA Novice');
        }
        if (newLevel >= 5 && !badges.includes('XP Gladiator')) {
          badges.push('XP Gladiator');
        }

        await dbManager.updateUserProgress(user.uid, {
          xp: newXp,
          level: newLevel,
          solvedProblems,
          skills: currentSkills,
          badges,
          submissions: [...userProgress.submissions, submissionId]
        });
      }
    }

    res.json(submission);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
