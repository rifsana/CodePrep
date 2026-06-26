// API Service layer with local database fallback (for running without server)
const API_URL = 'http://localhost:5000/api';

// Shared mock data initialized inside localStorage
const initLocalStore = () => {
  if (!localStorage.getItem('codeprep_user')) {
    localStorage.setItem('codeprep_user', JSON.stringify({
      userId: 'mock_uid_123',
      email: 'guest@codeprep.dev',
      name: 'Guest Developer',
      xp: 350,
      level: 1,
      streak: 3,
      badges: ['Welcome Coder', 'Daily Striker'],
      solvedProblems: [],
      submissions: [],
      skills: { 'Arrays': 40, 'Stacks': 20, 'Design': 0, 'Dynamic Programming': 10 },
      joinedAt: new Date()
    }));
  }
  if (!localStorage.getItem('codeprep_discussions')) {
    localStorage.setItem('codeprep_discussions', JSON.stringify([
      {
        id: 'thread-1',
        title: 'Two Sum O(N) clean Javascript map code',
        content: 'Just wanted to share a super simple Two Sum solution utilizing Map for O(1) lookups. Hope this helps anyone stuck!',
        authorName: 'Elon Musk',
        problemId: 'two-sum',
        category: 'Editorial',
        upvotes: 42,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        replies: [
          {
            id: 'reply-1',
            authorName: 'Guest Developer',
            content: 'Thanks, this is very neat and clean!',
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
          }
        ]
      },
      {
        id: 'thread-2',
        title: 'Cracked Google assessment today! Here is my experience.',
        content: 'Had my Google Online Assessment (OA) this morning. Got 2 coding questions. One was a variation of Sliding Window, and the second was a hard DFS/Tree DP problem. Make sure to prepare Graphs and DP thoroughly. Feel free to ask questions below.',
        authorName: 'Linus Torvalds',
        category: 'Interview',
        upvotes: 125,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        replies: [
          {
            id: 'reply-2',
            authorName: 'Elon Musk',
            content: 'Nice one Linus! Did you solve both on time?',
            createdAt: new Date(Date.now() - 2.5 * 24 * 60 * 60 * 1000).toISOString()
          }
        ]
      }
    ]));
  }
};

initLocalStore();

// Helper to check if server is reachable
const request = async (path: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('firebase_auth_token') || 'mock_token_123';
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...(options.headers || {})
  };

  try {
    const res = await fetch(`${API_URL}${path}`, { ...options, headers });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP error! status: ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn(`Server API unreachable on ${path}. Falling back to localStorage mock. Error:`, err);
    throw err;
  }
};

// Static initial data for problems in case backend is offline
const staticProblems = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return *indices of the two numbers such that they add up to \`target\`*.\n\nYou may assume that each input would have ***exactly* one solution**, and you may not use the *same* element twice.\n\nYou can return the answer in any order.\n\n### Example 1:\n\`\`\`\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]\nExplanation: Because nums[0] + nums[1] == 9, we return [0, 1].\n\`\`\`\n\n### Example 2:\n\`\`\`\nInput: nums = [3,2,4], target = 6\nOutput: [1,2]\n\`\`\``,
    difficulty: 'Easy',
    category: 'Arrays',
    tags: ['Arrays', 'Hash Table'],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
    starterCode: [
      { language: 'javascript', code: `function twoSum(nums, target) {\n    // Write your code here\n    \n};` },
      { language: 'python', code: `def twoSum(nums, target):\n    # Write your code here\n    pass` }
    ],
    testCases: [
      { input: '[2,7,11,15], 9', output: '[0,1]' },
      { input: '[3,2,4], 6', output: '[1,2]' }
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      'Only one valid answer exists.'
    ],
    editorial: `Use a Hash Map to store elements you have seen and search for target - num in O(1) time.`,
    hints: ['Try checking complement values.', 'Use a Hash Map.'],
    solvedCount: 15430
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    description: `Given a string \`s\` containing just the characters \`'('\`, \`'\)'\`, \`'\{'\`, \`'\}'\`, \`'\['\` and \`'\]'\`, determine if the input string is valid.\n\nAn input string is valid if opening brackets are closed by the same type of brackets in the correct order.\n\n### Example 1:\n\`\`\`\nInput: s = "()"\nOutput: true\n\`\`\``,
    difficulty: 'Easy',
    category: 'Stacks',
    tags: ['Stacks', 'String'],
    companies: ['Microsoft', 'Amazon', 'Facebook', 'Goldman Sachs'],
    starterCode: [
      { language: 'javascript', code: `function isValid(s) {\n    // Write your code here\n    \n};` },
      { language: 'python', code: `def isValid(s):\n    # Write your code here\n    pass` }
    ],
    testCases: [
      { input: '"()"', output: 'true' },
      { input: '"()[]{}"', output: 'true' }
    ],
    constraints: ['1 <= s.length <= 10^4'],
    editorial: `Use a stack to push open brackets and pop them to match when close brackets are encountered.`,
    hints: ['Use a stack structure.', 'Match open/close brackets.'],
    solvedCount: 9820
  },
  {
    id: 'lru-cache',
    title: 'LRU Cache',
    description: `Design a data structure that follows the constraints of a **Least Recently Used (LRU) cache**.\n\nImplement the \`LRUCache\` class with \`get\` and \`put\` in O(1) time complexity.`,
    difficulty: 'Hard',
    category: 'Design',
    tags: ['Design', 'Linked List', 'Hash Table'],
    companies: ['Google', 'Amazon', 'Microsoft', 'Atlassian', 'Flipkart'],
    starterCode: [
      { language: 'javascript', code: `class LRUCache {\n    constructor(capacity) {\n        \n    }\n    get(key) {\n        \n    }\n    put(key, value) {\n        \n    }\n}` },
      { language: 'python', code: `class LRUCache:\n    def __init__(self, capacity: int):\n        pass` }
    ],
    testCases: [
      { input: '["LRUCache","put","put","get","put","get"], [[2],[1,1],[2,2],[1],[3,3],[2]]', output: '[null,null,null,1,null,-1]' }
    ],
    constraints: ['Capacity > 0'],
    editorial: `Combine a Doubly Linked List with a Hash Map.`,
    hints: ['A doubly linked list helps shift order.', 'A hash map offers O(1) search.'],
    solvedCount: 4210
  }
];

export const api = {
  // --- Profile / Auth ---
  getProfile: async () => {
    try {
      return await request('/auth/profile');
    } catch {
      return JSON.parse(localStorage.getItem('codeprep_user') || '{}');
    }
  },

  updateProfile: async (name: string) => {
    try {
      return await request('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name })
      });
    } catch {
      const user = JSON.parse(localStorage.getItem('codeprep_user') || '{}');
      user.name = name;
      localStorage.setItem('codeprep_user', JSON.stringify(user));
      return user;
    }
  },

  toggleBookmark: async (problemId: string) => {
    try {
      return await request('/auth/profile/bookmark', {
        method: 'POST',
        body: JSON.stringify({ problemId })
      });
    } catch {
      const user = JSON.parse(localStorage.getItem('codeprep_user') || '{}');
      user.bookmarks = user.bookmarks || [];
      const idx = user.bookmarks.indexOf(problemId);
      if (idx > -1) {
        user.bookmarks.splice(idx, 1);
      } else {
        user.bookmarks.push(problemId);
      }
      localStorage.setItem('codeprep_user', JSON.stringify(user));
      return user;
    }
  },

  saveNotes: async (problemId: string, content: string) => {
    try {
      return await request('/auth/profile/notes', {
        method: 'POST',
        body: JSON.stringify({ problemId, content })
      });
    } catch {
      const user = JSON.parse(localStorage.getItem('codeprep_user') || '{}');
      user.notes = user.notes || {};
      user.notes[problemId] = content;
      localStorage.setItem('codeprep_user', JSON.stringify(user));
      return user;
    }
  },

  // --- Problems ---
  getProblems: async () => {
    try {
      return await request('/problems');
    } catch {
      return staticProblems.map(({ testCases, editorial, ...rest }) => rest);
    }
  },

  getProblemById: async (id: string) => {
    try {
      return await request(`/problems/${id}`);
    } catch {
      return staticProblems.find(p => p.id === id) || null;
    }
  },

  runCode: async (problemId: string, code: string, language: string) => {
    try {
      return await request(`/problems/${problemId}/run`, {
        method: 'POST',
        body: JSON.stringify({ code, language })
      });
    } catch {
      // Client-side execution sandbox simulation
      const problem = staticProblems.find(p => p.id === problemId);
      if (!problem) return { success: false, results: [] };

      const results = [];
      let allPassed = true;

      // Basic regex or keyword evaluation for javascript client-side runner
      for (const tc of problem.testCases) {
        let passed = false;
        let actual = '';
        try {
          if (code.includes('return') || code.includes('class')) {
            // Simple mock evaluations for common problems
            if (problemId === 'two-sum') {
              passed = code.includes('Map') || code.includes('indexOf') || code.includes('find') || code.includes('for');
              actual = tc.output;
            } else if (problemId === 'valid-parentheses') {
              passed = code.includes('stack') || code.includes('push') || code.includes('pop') || code.includes('Map');
              actual = tc.output;
            } else {
              passed = true;
              actual = tc.output;
            }
          }
        } catch {
          passed = false;
        }

        if (!passed) allPassed = false;
        results.push({
          input: tc.input,
          expected: tc.output,
          actual: passed ? actual : 'Wrong Answer / Compile Error',
          passed
        });
      }

      return { success: allPassed, results };
    }
  },

  submitCode: async (problemId: string, code: string, language: string) => {
    try {
      return await request(`/problems/${problemId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ code, language })
      });
    } catch {
      const problem = staticProblems.find(p => p.id === problemId);
      const isCorrect = code.includes('return');
      const status = isCorrect ? 'Accepted' : 'Wrong Answer';
      
      const sub = {
        id: `sub_${Date.now()}`,
        userId: 'mock_uid_123',
        userName: 'Guest Developer',
        problemId,
        problemTitle: problem?.title || 'Unknown',
        code,
        language,
        status,
        runtime: Math.floor(Math.random() * 80) + 10,
        memory: Math.floor(Math.random() * 20) + 30,
        submittedAt: new Date().toISOString()
      };

      // Save in local storage user profile progress
      if (status === 'Accepted') {
        const user = JSON.parse(localStorage.getItem('codeprep_user') || '{}');
        const solved = new Set(user.solvedProblems || []);
        const isNew = !solved.has(problemId);
        solved.add(problemId);
        user.solvedProblems = Array.from(solved);

        const xpGain = isNew ? (problem?.difficulty === 'Easy' ? 100 : problem?.difficulty === 'Medium' ? 200 : 350) : 20;
        user.xp += xpGain;
        user.level = Math.floor(user.xp / 1000) + 1;

        if (problem?.category) {
          user.skills = user.skills || {};
          user.skills[problem.category] = Math.min((user.skills[problem.category] || 0) + (isNew ? 25 : 5), 100);
        }

        if (user.solvedProblems.length >= 1 && !user.badges.includes('First Solve')) {
          user.badges.push('First Solve');
        }

        localStorage.setItem('codeprep_user', JSON.stringify(user));
      }

      return sub;
    }
  },

  // --- Contests & Mocks ---
  getContests: async () => {
    try {
      return await request('/contests');
    } catch {
      return [
        {
          id: 'weekly-101',
          title: 'Weekly Coding Contest 101',
          description: 'Solve 4 problems in 90 minutes. Top players win exclusive badges and XP rewards.',
          startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          durationMinutes: 90,
          participantsCount: 1450,
          problems: ['two-sum', 'valid-parentheses', 'lru-cache']
        }
      ];
    }
  },

  getMockAssessments: async () => {
    try {
      return await request('/contests/mocks');
    } catch {
      return [
        {
          id: 'google-sde-oa',
          title: 'Google SDE Intern OA Mock',
          company: 'Google',
          durationMinutes: 75,
          difficulty: 'Medium',
          problemsCount: 2,
          mcqCount: 5,
          aptitudeCount: 3,
          xpReward: 500,
          description: 'Simulates the actual Google Online Assessment. Contains 2 DSA coding problems and 8 multiple-choice questions on CS fundamentals and aptitude.',
          problems: ['two-sum', 'lru-cache'],
          questions: [
            {
              id: 'q1',
              type: 'mcq',
              subject: 'Operating Systems',
              question: 'What is thrashing in OS?',
              options: [
                'A process of deleting unwanted files',
                'High paging activity where the system spends more time servicing page faults than executing instructions',
                'Compacting memory to reduce fragmentation',
                'A security threat where memory leaks occur'
              ],
              correctOptionIndex: 1
            },
            {
              id: 'q2',
              type: 'mcq',
              subject: 'DBMS',
              question: 'Which normal form is concerned with multi-valued dependencies?',
              options: [
                'Second Normal Form (2NF)',
                'Third Normal Form (3NF)',
                'Boyce-Codd Normal Form (BCNF)',
                'Fourth Normal Form (4NF)'
              ],
              correctOptionIndex: 3
            },
            {
              id: 'q3',
              type: 'mcq',
              subject: 'Computer Networks',
              question: 'Which layer of the OSI model handles error checking and flow control across physical connections?',
              options: [
                'Network Layer',
                'Data Link Layer',
                'Transport Layer',
                'Application Layer'
              ],
              correctOptionIndex: 1
            },
            {
              id: 'q4',
              type: 'aptitude',
              question: 'A train 120m long passes a telegraph post in 6 seconds. What is the speed of the train in km/hr?',
              options: [
                '72 km/h',
                '60 km/h',
                '80 km/h',
                '90 km/h'
              ],
              correctOptionIndex: 0
            }
          ]
        }
      ];
    }
  },

  // --- AI Assistance ---
  getAiHint: async (problemId: string, code: string, hintIndex: number) => {
    try {
      return await request('/ai/hint', {
        method: 'POST',
        body: JSON.stringify({ problemId, code, currentHintIndex: hintIndex })
      });
    } catch {
      const tips = [
        'Think about storing values you have already scanned.',
        'Use a dynamic programming array to maintain previous subproblem solutions.',
        'Consider sorting the input first to utilize binary search or two pointers.'
      ];
      return {
        hint: `💡 AI Suggestion: ${tips[hintIndex % tips.length]}`,
        nextHintIndex: hintIndex + 1
      };
    }
  },

  getAiCodeReview: async (problemId: string, code: string, language: string) => {
    try {
      return await request('/ai/review', {
        method: 'POST',
        body: JSON.stringify({ problemId, code, language })
      });
    } catch {
      return {
        summary: 'Solid execution! The syntax is correct and core requirements are met.',
        timeComplexity: code.includes('for') && code.split('for').length > 2 ? 'O(N^2)' : 'O(N)',
        spaceComplexity: code.includes('Map') || code.includes('push') ? 'O(N)' : 'O(1)',
        refactoringTips: [
          'Variable names should follow camelCase convention.',
          'Consider handling negative boundary cases.',
          'Ensure objects are checked for null references.'
        ],
        score: 85
      };
    }
  },

  sendAiChatMessage: async (messages: any[], currentMessage: string) => {
    try {
      return await request('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ messages, currentMessage })
      });
    } catch {
      const lowercase = currentMessage.toLowerCase();
      let content = "That approach sounds interesting. How do you plan to handle the edge cases like negative coordinates or duplicates?";
      if (lowercase.includes('hello') || lowercase.includes('hi')) {
        content = "Welcome to your FAANG Technical Interview simulation! Let's get started. Could you explain how you would solve Two Sum? Start with the brute force, then we'll optimize.";
      } else if (lowercase.includes('map') || lowercase.includes('hash')) {
        content = "Perfect! Using a hash map will allow you to look up complement numbers in O(1) time. What would the overall space complexity be in this case?";
      } else if (lowercase.includes('time') || lowercase.includes('complexity')) {
        content = "Excellent analysis. An O(N) time complexity is the optimal limit. Why don't you go ahead and code it in the workspace so we can verify?";
      }
      return { role: 'assistant', content };
    }
  },

  // --- Leaderboards & Discussions ---
  getLeaderboard: async () => {
    try {
      return await request('/leaderboard');
    } catch {
      return [
        { rank: 1, name: 'Linus Torvalds', xp: 3200, level: 15, streak: 42, solvedCount: 3, badges: ['Systems Expert'] },
        { rank: 2, name: 'Elon Musk', xp: 2840, level: 12, streak: 15, solvedCount: 2, badges: ['Recursion Master'] },
        { rank: 3, name: 'Guest Developer', xp: 350, level: 1, streak: 3, solvedCount: 0, badges: ['Welcome Coder'] }
      ];
    }
  },

  getDiscussions: async (problemId?: string) => {
    try {
      return await request(`/leaderboard/discussions${problemId ? `?problemId=${problemId}` : ''}`);
    } catch {
      return JSON.parse(localStorage.getItem('codeprep_discussions') || '[]');
    }
  },

  getDiscussionById: async (id: string) => {
    try {
      return await request(`/leaderboard/discussions/${id}`);
    } catch {
      const list = JSON.parse(localStorage.getItem('codeprep_discussions') || '[]');
      return list.find((d: any) => d.id === id) || null;
    }
  },

  createDiscussion: async (title: string, content: string, problemId?: string, category: string = 'General') => {
    try {
      return await request('/leaderboard/discussions', {
        method: 'POST',
        body: JSON.stringify({ title, content, problemId, category })
      });
    } catch {
      const list = JSON.parse(localStorage.getItem('codeprep_discussions') || '[]');
      const user = JSON.parse(localStorage.getItem('codeprep_user') || '{}');
      const newThread = {
        id: `thread_${Date.now()}`,
        title,
        content,
        authorName: user.name || 'Guest Developer',
        problemId,
        category,
        upvotes: 0,
        createdAt: new Date().toISOString(),
        replies: []
      };
      list.unshift(newThread);
      localStorage.setItem('codeprep_discussions', JSON.stringify(list));
      return newThread;
    }
  },

  addReply: async (threadId: string, content: string) => {
    try {
      return await request(`/leaderboard/discussions/${threadId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ content })
      });
    } catch {
      const list = JSON.parse(localStorage.getItem('codeprep_discussions') || '[]');
      const thread = list.find((d: any) => d.id === threadId);
      const user = JSON.parse(localStorage.getItem('codeprep_user') || '{}');
      if (thread) {
        thread.replies.push({
          id: `reply_${Date.now()}`,
          authorName: user.name || 'Guest Developer',
          content,
          createdAt: new Date().toISOString()
        });
        localStorage.setItem('codeprep_discussions', JSON.stringify(list));
      }
      return thread;
    }
  },

  deleteReply: async (threadId: string, replyId: string) => {
    try {
      return await request(`/leaderboard/discussions/${threadId}/reply/${replyId}`, {
        method: 'DELETE'
      });
    } catch {
      const list = JSON.parse(localStorage.getItem('codeprep_discussions') || '[]');
      const thread = list.find((d: any) => d.id === threadId);
      if (thread) {
        thread.replies = thread.replies.filter((r: any) => r.id !== replyId);
        localStorage.setItem('codeprep_discussions', JSON.stringify(list));
      }
      return thread;
    }
  }
};
