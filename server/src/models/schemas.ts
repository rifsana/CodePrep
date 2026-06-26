import { Schema, model } from 'mongoose';
import { Problem, Submission, UserProgress, Contest, DiscussionThread } from './types';

// Problem Schema
const ProblemSchema = new Schema<Problem>({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  category: { type: String, required: true },
  tags: [{ type: String }],
  companies: [{ type: String }],
  starterCode: [{ language: String, code: String }],
  testCases: [{ input: String, output: String, isSecret: Boolean }],
  constraints: [{ type: String }],
  editorial: { type: String, required: true },
  hints: [{ type: String }],
  solvedCount: { type: Number, default: 0 }
});

export const ProblemModel = model<Problem>('Problem', ProblemSchema);

// Submission Schema
const SubmissionSchema = new Schema<Submission>({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  problemId: { type: String, required: true },
  problemTitle: { type: String, required: true },
  code: { type: String, required: true },
  language: { type: String, required: true },
  status: { type: String, enum: ['Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Runtime Error'], required: true },
  runtime: { type: Number, required: true },
  memory: { type: Number, required: true },
  submittedAt: { type: Date, default: Date.now }
});

export const SubmissionModel = model<Submission>('Submission', SubmissionSchema);

// UserProgress Schema
const UserProgressSchema = new Schema<UserProgress>({
  userId: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  name: { type: String, required: true },
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  badges: [{ type: String }],
  streak: { type: Number, default: 0 },
  solvedProblems: [{ type: String }],
  submissions: [{ type: String }],
  skills: { type: Map, of: Number, default: {} },
  bookmarks: [{ type: String }],
  notes: { type: Map, of: String, default: {} },
  joinedAt: { type: Date, default: Date.now }
});

export const UserModel = model<UserProgress>('UserProgress', UserProgressSchema);

// Contest Schema
const ContestSchema = new Schema<Contest>({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  startTime: { type: Date, required: true },
  durationMinutes: { type: Number, required: true },
  participantsCount: { type: Number, default: 0 },
  problems: [{ type: String }]
});

export const ContestModel = model<Contest>('Contest', ContestSchema);

// DiscussionThread Schema
const DiscussionThreadSchema = new Schema<DiscussionThread>({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  authorId: { type: String, required: true },
  authorName: { type: String, required: true },
  problemId: { type: String },
  category: { type: String, enum: ['General', 'Interview', 'Editorial', 'Contests'], required: true },
  upvotes: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  replies: [{
    id: String,
    authorName: String,
    content: String,
    createdAt: { type: Date, default: Date.now }
  }]
});

export const DiscussionModel = model<DiscussionThread>('DiscussionThread', DiscussionThreadSchema);
