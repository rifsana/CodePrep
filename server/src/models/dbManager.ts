import { Problem, Submission, UserProgress, Contest, DiscussionThread } from './types';
import { ProblemModel, SubmissionModel, UserModel, ContestModel, DiscussionModel } from './schemas';
import { useMockDb } from '../index';

// ==========================================
// MOCK DATA STORAGE (Fallback for local run)
// ==========================================

const mockProblems: Problem[] = [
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
      { input: '[3,2,4], 6', output: '[1,2]' },
      { input: '[3,3], 6', output: '[0,1]' }
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.'
    ],
    editorial: `### Two Sum - Editorial\n\nWe can solve this problem in O(N) time and O(N) space using a Hash Map.\n\n#### Approach:\n1. Initialize a hash map to store the number and its index.\n2. Iterate through the array. For each number \`nums[i]\`, calculate its complement \`target - nums[i]\`.\n3. Check if the complement exists in the map. If it does, return the complement's index and the current index \`[map[complement], i]\`.\n4. Otherwise, put the current number and index into the map.`,
    hints: [
      'Try checking if the complement (target - current_number) has been seen before.',
      'A Hash Map can help you do lookups in O(1) time.'
    ],
    solvedCount: 15430
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    description: `Given a string \`s\` containing just the characters \`'\('\`, \`'\)'\`, \`'\{'\`, \`'\}'\`, \`'\['\` and \`'\]'\`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.\n\n### Example 1:\n\`\`\`\nInput: s = "()"\nOutput: true\n\`\`\`\n\n### Example 2:\n\`\`\`\nInput: s = "()[]{}"\nOutput: true\n\`\`\``,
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
      { input: '"()[]{}"', output: 'true' },
      { input: '"(]"', output: 'false' }
    ],
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only: "()[]{}"'
    ],
    editorial: `### Valid Parentheses - Editorial\n\nWe can use a **Stack** data structure to match open brackets with close brackets.\n\n#### Approach:\n1. Create a stack.\n2. Iterate through each character in the string.\n3. If it is an opening bracket, push it to stack.\n4. If it is a closing bracket, check if the stack is empty or if the top of stack does not match. If so, return \`false\`.\n5. Pop the top bracket off the stack.\n6. After the loop, return \`true\` if stack is empty, otherwise \`false\`.`,
    hints: [
      'Use a stack to keep track of the opening brackets.',
      'When you encounter a closing bracket, it must match the opening bracket at the top of the stack.'
    ],
    solvedCount: 9820
  },
  {
    id: 'lru-cache',
    title: 'LRU Cache',
    description: `Design a data structure that follows the constraints of a **Least Recently Used (LRU) cache**.\n\nImplement the \`LRUCache\` class:\n- \`LRUCache(int capacity)\` Initialize the LRU cache with positive size \`capacity\`.\n- \`int get(int key)\` Return the value of the \`key\` if the key exists, otherwise return \`-1\`.\n- \`void put(int key, int value)\` Update the value of the \`key\` if the \`key\` exists. Otherwise, add the \`key-value\` pair to the cache. If the number of keys exceeds the \`capacity\` from this operation, **evict** the least recently used key.`,
    difficulty: 'Hard',
    category: 'Design',
    tags: ['Design', 'Hash Table', 'Linked List', 'Doubly-Linked List'],
    companies: ['Google', 'Amazon', 'Microsoft', 'Atlassian', 'Flipkart'],
    starterCode: [
      { language: 'javascript', code: `class LRUCache {\n    constructor(capacity) {\n        \n    }\n    get(key) {\n        \n    }\n    put(key, value) {\n        \n    }\n}` },
      { language: 'python', code: `class LRUCache:\n    def __init__(self, capacity: int):\n        pass\n    def get(self, key: int) -> int:\n        pass\n    def put(self, key: int, value: int) -> None:\n        pass` }
    ],
    testCases: [
      { input: '["LRUCache","put","put","get","put","get","put","get","get","get"], [[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]', output: '[null,null,null,1,null,-1,null,-1,3,4]' }
    ],
    constraints: [
      '1 <= capacity <= 3000',
      '0 <= key <= 10^4',
      '0 <= value <= 10^5',
      'At most 2 * 10^5 calls will be made to get and put.'
    ],
    editorial: `### LRU Cache - Editorial\n\nTo achieve O(1) time complexity for both \`get\` and \`put\`, we need to combine a **Hash Map** with a **Doubly Linked List**.\n\n- The **Doubly Linked List** maintains the order of access. The head points to the most recently used element, and the tail points to the least recently used.\n- The **Hash Map** maps a key to its node in the doubly linked list, enabling O(1) lookup.`,
    hints: [
      'A doubly linked list helps to move elements to the head in O(1) time.',
      'A hash map helps to look up the node inside the list in O(1) time.'
    ],
    solvedCount: 4210
  }
];

const mockSubmissions: Submission[] = [];

const mockUsers: UserProgress[] = [
  {
    userId: 'mock_uid_1',
    email: 'elon@spacex.com',
    name: 'Elon Musk',
    xp: 2840,
    level: 12,
    badges: ['Daily Striker', 'Recursion Master', 'Codeforces Div 2'],
    streak: 15,
    solvedProblems: ['two-sum', 'valid-parentheses'],
    submissions: [],
    skills: { 'Arrays': 95, 'Stacks': 70, 'Design': 40, 'Dynamic Programming': 10 },
    bookmarks: [],
    notes: {},
    joinedAt: new Date('2026-01-15')
  },
  {
    userId: 'mock_uid_2',
    email: 'linus@linux.org',
    name: 'Linus Torvalds',
    xp: 3200,
    level: 15,
    badges: ['Bug Hunter', 'Systems Expert', 'Algorithm Master'],
    streak: 42,
    solvedProblems: ['two-sum', 'valid-parentheses', 'lru-cache'],
    submissions: [],
    skills: { 'Arrays': 100, 'Stacks': 100, 'Design': 90, 'Dynamic Programming': 80 },
    bookmarks: ['lru-cache'],
    notes: { 'lru-cache': 'Doubly linked list + hash map is optimal.' },
    joinedAt: new Date('2026-01-01')
  },
  {
    userId: 'mock_uid_123', // Guest User
    email: 'guest@codeprep.dev',
    name: 'Guest Developer',
    xp: 120,
    level: 1,
    badges: ['Welcome Coder'],
    streak: 1,
    solvedProblems: [],
    submissions: [],
    skills: { 'Arrays': 0, 'Stacks': 0, 'Design': 0 },
    bookmarks: [],
    notes: {},
    joinedAt: new Date()
  }
];

const mockContests: Contest[] = [
  {
    id: 'weekly-101',
    title: 'Weekly Coding Contest 101',
    description: 'Solve 4 problems in 90 minutes. Top players win exclusive badges and XP rewards.',
    startTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
    durationMinutes: 90,
    participantsCount: 1450,
    problems: ['two-sum', 'valid-parentheses', 'lru-cache']
  },
  {
    id: 'biweekly-45',
    title: 'Biweekly Speed Contest 45',
    description: 'A 60-minute speedrun challenge. Sharp minds only!',
    startTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    durationMinutes: 60,
    participantsCount: 890,
    problems: ['two-sum', 'valid-parentheses']
  }
];

const mockDiscussions: DiscussionThread[] = [
  {
    id: 'thread-1',
    title: 'Two Sum O(N) clean Javascript map code',
    content: 'Just wanted to share a super simple Two Sum solution utilizing Map for O(1) lookups. Hope this helps anyone stuck!',
    authorId: 'mock_uid_1',
    authorName: 'Elon Musk',
    problemId: 'two-sum',
    category: 'Editorial',
    upvotes: 42,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    replies: [
      {
        id: 'reply-1',
        authorName: 'Guest Developer',
        content: 'Thanks, this is very neat and clean!',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      }
    ]
  },
  {
    id: 'thread-2',
    title: 'Cracked Google assessment today! Here is my experience.',
    content: 'Had my Google Online Assessment (OA) this morning. Got 2 coding questions. One was a variation of Sliding Window, and the second was a hard DFS/Tree DP problem. Make sure to prepare Graphs and DP thoroughly. Feel free to ask questions below.',
    authorId: 'mock_uid_2',
    authorName: 'Linus Torvalds',
    category: 'Interview',
    upvotes: 125,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    replies: [
      {
        id: 'reply-2',
        authorName: 'Elon Musk',
        content: 'Nice one Linus! Did you solve both on time?',
        createdAt: new Date(Date.now() - 2.5 * 24 * 60 * 60 * 1000)
      }
    ]
  }
];

// ==========================================
// DB MANAGER IMPLEMENTATION (Proxy Pattern)
// ==========================================

export const dbManager = {
  // --- Problems ---
  getProblems: async (): Promise<Problem[]> => {
    if (useMockDb) return mockProblems;
    const dbProblems = await ProblemModel.find({}).lean();
    if (dbProblems.length === 0) {
      // Seed problems if DB is empty
      await ProblemModel.insertMany(mockProblems);
      return mockProblems;
    }
    return dbProblems as any;
  },

  getProblemById: async (id: string): Promise<Problem | null> => {
    if (useMockDb) return mockProblems.find(p => p.id === id) || null;
    return await ProblemModel.findOne({ id }).lean();
  },

  // --- Submissions ---
  getSubmissions: async (userId?: string, problemId?: string): Promise<Submission[]> => {
    if (useMockDb) {
      let subs = mockSubmissions;
      if (userId) subs = subs.filter(s => s.userId === userId);
      if (problemId) subs = subs.filter(s => s.problemId === problemId);
      return subs.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
    }
    const query: any = {};
    if (userId) query.userId = userId;
    if (problemId) query.problemId = problemId;
    return await SubmissionModel.find(query).sort({ submittedAt: -1 });
  },

  createSubmission: async (submission: Submission): Promise<Submission> => {
    if (useMockDb) {
      mockSubmissions.push(submission);
      return submission;
    }
    const newSub = new SubmissionModel(submission);
    await newSub.save();
    return submission;
  },

  // --- Users ---
  getUserProgress: async (userId: string): Promise<UserProgress | null> => {
    if (useMockDb) return mockUsers.find(u => u.userId === userId) || null;
    return await UserModel.findOne({ userId });
  },

  createUserProgress: async (user: UserProgress): Promise<UserProgress> => {
    if (useMockDb) {
      const idx = mockUsers.findIndex(u => u.userId === user.userId);
      if (idx !== -1) mockUsers[idx] = user;
      else mockUsers.push(user);
      return user;
    }
    return await UserModel.findOneAndUpdate(
      { userId: user.userId },
      user,
      { upsert: true, new: true }
    );
  },

  updateUserProgress: async (userId: string, updates: Partial<UserProgress>): Promise<UserProgress | null> => {
    if (useMockDb) {
      const user = mockUsers.find(u => u.userId === userId);
      if (!user) return null;
      Object.assign(user, updates);
      return user;
    }
    return await UserModel.findOneAndUpdate({ userId }, { $set: updates }, { new: true });
  },

  getLeaderboard: async (): Promise<UserProgress[]> => {
    if (useMockDb) {
      return [...mockUsers].sort((a, b) => b.xp - a.xp);
    }
    const dbUsers = await UserModel.find({}).sort({ xp: -1 }).limit(50);
    if (dbUsers.length === 0) {
      await UserModel.insertMany(mockUsers);
      return await UserModel.find({}).sort({ xp: -1 }).limit(50);
    }
    return dbUsers;
  },

  // --- Contests ---
  getContests: async (): Promise<Contest[]> => {
    if (useMockDb) return mockContests;
    const dbContests = await ContestModel.find({}).lean();
    if (dbContests.length === 0) {
      await ContestModel.insertMany(mockContests);
      return mockContests;
    }
    return dbContests as any;
  },

  // --- Discussions ---
  getDiscussions: async (problemId?: string): Promise<DiscussionThread[]> => {
    if (useMockDb) {
      if (problemId) return mockDiscussions.filter(d => d.problemId === problemId);
      return mockDiscussions;
    }
    const count = await DiscussionModel.countDocuments({});
    if (count === 0) {
      await DiscussionModel.insertMany(mockDiscussions);
    }
    const query = problemId ? { problemId } : {};
    return await DiscussionModel.find(query).sort({ createdAt: -1 }).lean() as any;
  },

  getDiscussionById: async (id: string): Promise<DiscussionThread | null> => {
    if (useMockDb) return mockDiscussions.find(d => d.id === id) || null;
    return await DiscussionModel.findOne({ id }).lean();
  },

  createDiscussion: async (thread: DiscussionThread): Promise<DiscussionThread> => {
    if (useMockDb) {
      mockDiscussions.unshift(thread);
      return thread;
    }
    const newThread = new DiscussionModel(thread);
    await newThread.save();
    return thread;
  },

  addReplyToDiscussion: async (threadId: string, reply: { id: string; authorName: string; content: string; createdAt: Date }): Promise<DiscussionThread | null> => {
    if (useMockDb) {
      const thread = mockDiscussions.find(d => d.id === threadId);
      if (!thread) return null;
      thread.replies.push(reply);
      return thread;
    }
    return await DiscussionModel.findOneAndUpdate(
      { id: threadId },
      { $push: { replies: reply } },
      { new: true }
    ).lean() as any;
  },

  deleteReplyFromDiscussion: async (threadId: string, replyId: string): Promise<DiscussionThread | null> => {
    if (useMockDb) {
      const thread = mockDiscussions.find(d => d.id === threadId);
      if (!thread) return null;
      thread.replies = thread.replies.filter((r: any) => r.id !== replyId);
      return thread;
    }
    return await DiscussionModel.findOneAndUpdate(
      { id: threadId },
      { $pull: { replies: { id: replyId } } } as any,
      { new: true }
    ).lean() as any;
  }
};
