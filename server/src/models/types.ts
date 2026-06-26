export interface Problem {
  id: string;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  tags: string[];
  companies: string[];
  starterCode: { language: string; code: string }[];
  testCases: { input: string; output: string; isSecret?: boolean }[];
  constraints: string[];
  editorial: string;
  hints: string[];
  solvedCount: number;
}

export interface Submission {
  id: string;
  userId: string;
  userName: string;
  problemId: string;
  problemTitle: string;
  code: string;
  language: string;
  status: 'Accepted' | 'Wrong Answer' | 'Time Limit Exceeded' | 'Runtime Error';
  runtime: number; // in ms
  memory: number; // in MB
  submittedAt: Date;
}

export interface UserProgress {
  userId: string;
  email: string;
  name: string;
  xp: number;
  level: number;
  badges: string[];
  streak: number;
  solvedProblems: string[]; // List of problemIds
  submissions: string[]; // List of submissionIds
  skills: { [skill: string]: number }; // Skill percentages e.g., { "Arrays": 80, "DP": 20 }
  bookmarks: string[]; // Bookmarked problemIds
  notes: { [problemId: string]: string }; // Notes taken on problems
  joinedAt: Date;
}

export interface Contest {
  id: string;
  title: string;
  description: string;
  startTime: Date;
  durationMinutes: number;
  participantsCount: number;
  problems: string[]; // problemIds
}

export interface DiscussionThread {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  problemId?: string; // Optional if tied to a problem
  category: 'General' | 'Interview' | 'Editorial' | 'Contests';
  upvotes: number;
  createdAt: Date;
  replies: {
    id: string;
    authorName: string;
    content: string;
    createdAt: Date;
  }[];
}
