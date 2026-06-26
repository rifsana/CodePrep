import { useState, useEffect } from 'react';
import { useAuth, AuthProvider } from './context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code, Terminal, Trophy, Map, Calendar, MessageSquare, Award,
  CreditCard, User, Play, CheckCircle2, XCircle, Clock,
  Sparkles, Search, Filter, MessageCircle, Send, ArrowLeft,
  Lock, Check, Flame, Star
} from 'lucide-react';
import { api } from './services/api';

// --- Type Definitions ---
interface UserProgress {
  userId: string;
  email: string;
  name: string;
  xp: number;
  level: number;
  streak: number;
  badges: string[];
  solvedProblems: string[];
  skills: { [skill: string]: number };
  bookmarks: string[];
  notes: { [problemId: string]: string };
}

interface Problem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  tags: string[];
  companies: string[];
  starterCode?: { language: string; code: string }[];
  description?: string;
  constraints?: string[];
  editorial?: string;
  hints?: string[];
  solvedCount?: number;
}

interface MockAssessment {
  id: string;
  title: string;
  company: string;
  durationMinutes: number;
  difficulty: string;
  problemsCount: number;
  mcqCount: number;
  aptitudeCount: number;
  xpReward: number;
  description: string;
  problems: string[];
  questions: any[];
}

function AppContent() {
  const { user: fbUser, loading: fbLoading, signInWithEmail, signUpWithEmail, signInWithGoogle, logout: fbLogout } = useAuth();

  // Navigation & Page State
  const [activeTab, setActiveTab] = useState<'home' | 'problems' | 'contests' | 'mocks' | 'roadmaps' | 'leaderboard' | 'discuss' | 'profile' | 'pricing' | 'login'>('home');
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [selectedMockId, setSelectedMockId] = useState<string | null>(null);
  const [mockActive, setMockActive] = useState<boolean>(false);
  const [mockScore, setMockScore] = useState<any | null>(null);

  // Authentication & Profile State
  const [user, setUser] = useState<UserProgress | null>(null);
  const [usernameInput, setUsernameInput] = useState<string>('');
  const [problemNotes, setProblemNotes] = useState<string>('');

  // Interactive UI helpers states
  const [registeredContests, setRegisteredContests] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('codeprep_registered_contests');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [selectedRoadmap, setSelectedRoadmap] = useState<any | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);

  const handleRegisterContest = (contestId: string) => {
    if (registeredContests.includes(contestId)) return;
    const next = [...registeredContests, contestId];
    setRegisteredContests(next);
    localStorage.setItem('codeprep_registered_contests', JSON.stringify(next));
    alert("🎉 Successfully registered for this contest pool! You will be notified when it begins.");
  };

  // Email / Google Auth forms state
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [guestBypass, setGuestBypass] = useState<boolean>(false);

  // Firebase auth logic handlers
  const handleEmailAuth = async () => {
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError('Please fill in both email and password.');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      if (authMode === 'login') {
        await signInWithEmail(authEmail, authPassword);
      } else {
        await signUpWithEmail(authEmail, authPassword);
      }
      setGuestBypass(false);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      await signInWithGoogle();
      setGuestBypass(false);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Google Auth failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Coding Workspace State
  const [problemDetail, setProblemDetail] = useState<any>(null);
  const [userCode, setUserCode] = useState<string>('');
  const [activeLanguage, setActiveLanguage] = useState<string>('javascript');
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'description' | 'editorial' | 'notes' | 'discuss'>('description');
  const [testResults, setTestResults] = useState<any[] | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean | null>(null);

  // AI Assistant Sidebar State
  const [aiPanel, setAiPanel] = useState<'none' | 'hints' | 'review' | 'interview'>('none');
  const [aiHint, setAiHint] = useState<string>('');
  const [aiHintIndex, setAiHintIndex] = useState<number>(0);
  const [aiReview, setAiReview] = useState<any | null>(null);
  const [aiChatHistory, setAiChatHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [aiChatInput, setAiChatInput] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // Lists state
  const [problems, setProblems] = useState<Problem[]>([]);
  const [filteredProblems, setFilteredProblems] = useState<Problem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [companyFilter, setCompanyFilter] = useState<string>('All');

  // Contests State
  const [contests, setContests] = useState<any[]>([]);
  const [mockList, setMockList] = useState<MockAssessment[]>([]);

  // Discussion Board State
  const [discussionThreads, setDiscussionThreads] = useState<any[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [threadDetail, setThreadDetail] = useState<any>(null);
  const [newThreadTitle, setNewThreadTitle] = useState<string>('');
  const [newThreadContent, setNewThreadContent] = useState<string>('');
  const [newThreadCategory, setNewThreadCategory] = useState<string>('General');
  const [replyInput, setReplyInput] = useState<string>('');
  const [isCreatingThread, setIsCreatingThread] = useState<boolean>(false);

  // Leaderboard State
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  // Mock Test Workspace Working State
  const [mockTimer, setMockTimer] = useState<number>(0);
  const [mockAnswers, setMockAnswers] = useState<{ [qId: string]: number }>({});
  const [mockCodes, setMockCodes] = useState<{ [probId: string]: string }>({});

  // Background Glow coordinates
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Fetch initial profile and problems
  const loadProfile = async () => {
    try {
      const data = await api.getProfile();
      setUser(data);
      setUsernameInput(data.name || '');
    } catch (e) {
      console.error(e);
    }
  };

  const loadProblems = async () => {
    try {
      const list = await api.getProblems();
      setProblems(list);
      setFilteredProblems(list);
    } catch (e) {
      console.error(e);
    }
  };

  const loadContestsAndMocks = async () => {
    try {
      const contestData = await api.getContests();
      setContests(contestData);
      const mocks = await api.getMockAssessments();
      setMockList(mocks);
    } catch (e) {
      console.error(e);
    }
  };

  const loadDiscussions = async () => {
    try {
      const list = await api.getDiscussions();
      setDiscussionThreads(list);
    } catch (e) {
      console.error(e);
    }
  };

  const loadLeaderboard = async () => {
    try {
      const list = await api.getLeaderboard();
      setLeaderboard(list);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (problemDetail && user) {
      setProblemNotes(user.notes?.[problemDetail.id] || '');
    }
  }, [problemDetail, user]);

  const handleSaveNotes = async () => {
    if (!selectedProblemId) return;
    try {
      const updated = await api.saveNotes(selectedProblemId, problemNotes);
      setUser(updated);
      alert('Notes saved successfully!');
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (fbUser || guestBypass) {
      loadProfile();
    }
    loadProblems();
    loadContestsAndMocks();
    loadDiscussions();
    loadLeaderboard();
  }, [fbUser, guestBypass]);

  // Sync items when active tab changes
  useEffect(() => {
    if (activeTab === 'leaderboard') loadLeaderboard();
    if (activeTab === 'discuss') loadDiscussions();
    if (activeTab === 'profile') loadProfile();
  }, [activeTab]);

  // Handle Search and Filter logic for problems list
  useEffect(() => {
    let result = problems;
    if (searchTerm) {
      result = result.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()) || p.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase())));
    }
    if (difficultyFilter !== 'All') {
      result = result.filter(p => p.difficulty === difficultyFilter);
    }
    if (categoryFilter !== 'All') {
      result = result.filter(p => p.category === categoryFilter);
    }
    if (companyFilter !== 'All') {
      result = result.filter(p => p.companies.includes(companyFilter));
    }
    setFilteredProblems(result);
  }, [searchTerm, difficultyFilter, categoryFilter, companyFilter, problems]);

  // Load problem detail when clicking a problem
  useEffect(() => {
    if (selectedProblemId) {
      api.getProblemById(selectedProblemId).then(data => {
        if (!data) {
          alert('⚠️ Could not load problem details. Please try again.');
          setSelectedProblemId(null);
          return;
        }
        setProblemDetail(data);
        // Find starter code matching language
        const sCode = (data.starterCode || []).find((sc: any) => sc.language === activeLanguage)?.code || '';
        setUserCode(sCode);
        setTestResults(null);
        setSubmitSuccess(null);
        setAiPanel('none');
        setAiHint('');
        setAiHintIndex(0);
        setAiReview(null);
        setAiChatHistory([
          { role: 'assistant', content: `Hello! I am your interviewer. We are looking at the problem "${data.title || 'Untitled'}". How would you solve this? Tell me your approach.` }
        ]);
      }).catch(err => {
        console.error('Error fetching problem details:', err);
        alert('⚠️ Failed to retrieve problem. Running in offline fallback mode.');
        setSelectedProblemId(null);
      });
    } else {
      setProblemDetail(null);
    }
  }, [selectedProblemId]);

  // Update starter code when language changes
  useEffect(() => {
    if (problemDetail) {
      const sCode = problemDetail.starterCode?.find((sc: any) => sc.language === activeLanguage)?.code || '';
      setUserCode(sCode);
    }
  }, [activeLanguage]);

  // Load thread detail
  useEffect(() => {
    if (activeThreadId) {
      api.getDiscussionById(activeThreadId).then(data => {
        setThreadDetail(data);
      });
    } else {
      setThreadDetail(null);
    }
  }, [activeThreadId]);

  // Timer logic for Mock Assessment
  useEffect(() => {
    let interval: any;
    if (mockActive && mockTimer > 0) {
      interval = setInterval(() => {
        setMockTimer(prev => {
          if (prev <= 1) {
            handleMockSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [mockActive, mockTimer]);

  // Format timer
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // --- Handlers ---
  const handleRunCode = async () => {
    if (!selectedProblemId) return;
    setIsRunning(true);
    setTestResults(null);
    try {
      const res = await api.runCode(selectedProblemId, userCode, activeLanguage);
      setTestResults(res.results);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!selectedProblemId) return;
    setIsSubmitting(true);
    setSubmitSuccess(null);
    try {
      const res = await api.submitCode(selectedProblemId, userCode, activeLanguage);
      setSubmitSuccess(res.status === 'Accepted');
      // Refresh user progress
      loadProfile();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- AI Triggers ---
  const triggerAiHint = async () => {
    if (!selectedProblemId) return;
    setIsAiLoading(true);
    try {
      const res = await api.getAiHint(selectedProblemId, userCode, aiHintIndex);
      setAiHint(res.hint);
      if (res.nextHintIndex !== null) setAiHintIndex(res.nextHintIndex);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  const triggerAiReview = async () => {
    if (!selectedProblemId) return;
    setIsAiLoading(true);
    try {
      const res = await api.getAiCodeReview(selectedProblemId, userCode, activeLanguage);
      setAiReview(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  const sendAiChatMessage = async () => {
    if (!aiChatInput.trim()) return;
    const userMsg = { role: 'user' as const, content: aiChatInput };
    setAiChatHistory(prev => [...prev, userMsg]);
    setAiChatInput('');
    setIsAiLoading(true);

    try {
      const res = await api.sendAiChatMessage(aiChatHistory, aiChatInput);
      setAiChatHistory(prev => [...prev, { role: 'assistant', content: res.content }]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  // --- Discussion board handlers ---
  const handleCreateThread = async () => {
    if (!newThreadTitle.trim() || !newThreadContent.trim()) return;
    try {
      await api.createDiscussion(newThreadTitle, newThreadContent, selectedProblemId || undefined, newThreadCategory);
      setNewThreadTitle('');
      setNewThreadContent('');
      setIsCreatingThread(false);
      loadDiscussions();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddReply = async () => {
    if (!activeThreadId || !replyInput.trim()) return;
    try {
      const updated = await api.addReply(activeThreadId, replyInput);
      setThreadDetail(updated);
      setReplyInput('');
      loadDiscussions();
    } catch (e) {
      console.error(e);
    }
  };

  // --- Profile Settings ---
  const handleSaveProfileName = async () => {
    if (!usernameInput.trim()) return;
    try {
      const updated = await api.updateProfile(usernameInput);
      setUser(updated);
      alert('Profile updated successfully!');
    } catch (e) {
      console.error(e);
    }
  };

  // --- Mock Assessment Actions ---
  const startMockAssessment = (mockId: string) => {
    const selected = mockList.find(m => m.id === mockId);
    if (!selected) return;
    setSelectedMockId(mockId);
    setMockAnswers({});
    // Setup starter codes
    const starterCodes: { [pId: string]: string } = {};
    selected.problems.forEach(pId => {
      const prob = problems.find(p => p.id === pId);
      starterCodes[pId] = prob?.starterCode?.find(sc => sc.language === 'javascript')?.code || '// Write your code here';
    });
    setMockCodes(starterCodes);
    setMockTimer(selected.durationMinutes * 60);
    setMockActive(true);
    setMockScore(null);
  };

  const handleMockSubmit = () => {
    setMockActive(false);
    const mock = mockList.find(m => m.id === selectedMockId);
    if (!mock) return;

    // Calculate details score
    let correctMcq = 0;
    mock.questions.forEach((q: any) => {
      if (mockAnswers[q.id] === q.correctOptionIndex) {
        correctMcq++;
      }
    });

    const totalQuestions = mock.questions.length;
    const accuracy = totalQuestions > 0 ? Math.round((correctMcq / totalQuestions) * 100) : 100;
    
    // Coding check
    let passedCoding = 0;
    mock.problems.forEach(pId => {
      const code = mockCodes[pId] || '';
      if (code.includes('return') && code.length > 50) {
        passedCoding++;
      }
    });

    const codingAccuracy = Math.round((passedCoding / mock.problems.length) * 100);
    const overallScore = Math.round((accuracy + codingAccuracy) / 2);

    const xpEarned = Math.round((overallScore / 100) * mock.xpReward);

    // Update user stats in state
    if (user) {
      const newXp = user.xp + xpEarned;
      const newLvl = Math.floor(newXp / 1000) + 1;
      const updatedUser = {
        ...user,
        xp: newXp,
        level: newLvl
      };
      if (xpEarned > 100 && !updatedUser.badges.includes('OA Destroyer')) {
        updatedUser.badges.push('OA Destroyer');
      }
      setUser(updatedUser);
    }

    setMockScore({
      mcqCorrect: correctMcq,
      mcqTotal: totalQuestions,
      mcqAccuracy: accuracy,
      codingPassed: passedCoding,
      codingTotal: mock.problems.length,
      codingAccuracy,
      overallScore,
      xpEarned,
      status: overallScore >= 70 ? 'PASSED' : 'FAILED'
    });
  };

  // Helper lists
  const categories = ['All', 'Arrays', 'Stacks', 'Design', 'Dynamic Programming'];
  const companies = ['All', 'Google', 'Amazon', 'Microsoft', 'Adobe', 'Atlassian', 'Flipkart'];

  if (fbLoading) {
    return (
      <div className="min-h-screen text-slate-100 flex items-center justify-center bg-[#030014] relative overflow-hidden">
        <div className="glow-spot-purple top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <div className="text-center space-y-3 relative z-10">
          <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-mono tracking-wider uppercase">Loading CodePrep Session...</p>
        </div>
      </div>
    );
  }

  if (!fbUser && !guestBypass) {
    return (
      <div className="min-h-screen text-slate-100 flex items-center justify-center bg-[#030014] relative overflow-hidden p-4">
        <div className="glow-spot-purple top-10 left-10" />
        <div className="glow-spot-blue bottom-10 right-10" />
        <div className="w-full max-w-md glass-card p-8 rounded-3xl border border-white/10 relative z-10 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20 mx-auto">
              <Terminal className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-indigo-300 bg-clip-text text-transparent text-glow-purple tracking-wide">
              Welcome to CodePrep
            </h2>
            <p className="text-xs text-slate-400">Crack your next coding assessment with style</p>
          </div>

          {authError && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 text-center font-medium">
              ⚠️ {authError}
            </div>
          )}

          <div className="space-y-4">
            <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5">
              <button
                onClick={() => { setAuthMode('login'); setAuthError(''); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                  authMode === 'login' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Log In
              </button>
              <button
                onClick={() => { setAuthMode('signup'); setAuthError(''); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                  authMode === 'signup' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign Up
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <button
                onClick={handleEmailAuth}
                disabled={authLoading}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-500/25 transition-all mt-2"
              >
                {authLoading ? 'Verifying Credentials...' : authMode === 'login' ? 'Sign In to Dashboard' : 'Register New Account'}
              </button>
            </div>
          </div>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-white/5"></div>
            <span className="flex-shrink mx-4 text-[10px] text-slate-500 font-bold uppercase tracking-wider">or</span>
            <div className="flex-grow border-t border-white/5"></div>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleGoogleAuth}
              className="w-full py-2.5 bg-slate-900 border border-white/10 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.6 15.03 1 12 1 7.24 1 3.21 3.73 1.25 7.69l3.85 2.99C6.07 7.02 8.78 5.04 12 5.04z"/>
                <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.45c-.28 1.48-1.12 2.74-2.38 3.59l3.7 2.87c2.16-1.99 3.42-4.92 3.42-8.56z"/>
                <path fill="#FBBC05" d="M5.1 14.7c-.24-.71-.38-1.47-.38-2.25s.14-1.54.38-2.25L1.25 7.19C.45 8.79 0 10.59 0 12.5s.45 3.71 1.25 5.31l3.85-3.11z"/>
                <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.7-2.87c-1.03.69-2.34 1.1-4.26 1.1-3.22 0-5.93-1.98-6.9-4.96l-3.85 3.11C3.21 20.27 7.24 23 12 23z"/>
              </svg>
              Continue with Google
            </button>

            <button
              onClick={() => {
                setGuestBypass(true);
                loadProfile();
              }}
              className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-slate-400 rounded-xl text-xs font-semibold transition-all border border-dashed border-white/5"
            >
              Continue as Guest (Offline Mock Mode)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-slate-100 flex flex-col relative overflow-hidden bg-[#030014]">
      {/* Background Glow effects following cursor smoothly */}
      <div
        className="pointer-events-none absolute w-[400px] h-[400px] rounded-full blur-[100px] opacity-[0.08] transition-all duration-300"
        style={{
          left: `${mousePos.x - 200}px`,
          top: `${mousePos.y - 200}px`,
          background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)',
          zIndex: 1
        }}
      />
      <div className="glow-spot-purple top-10 left-10" />
      <div className="glow-spot-blue bottom-10 right-10" />

      {/* --- TOP NAVBAR --- */}
      <header className="sticky top-0 z-40 w-full glass-card border-b border-white/10 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setSelectedProblemId(null); setMockActive(false); setActiveTab('home'); }}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Terminal className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 to-indigo-300 bg-clip-text text-transparent text-glow-purple tracking-wider m-0 py-0">
              CodePrep
            </h1>
            <p className="text-[10px] text-slate-400 mt-0">CRACK THE ASSESSMENT</p>
          </div>
        </div>

        {/* User Stats & Badges in Navbar */}
        {user && (
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/60 border border-white/5">
              <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
              <span className="text-xs font-semibold text-orange-400 font-mono">{user.streak} Days Streak</span>
            </div>

            <div className="hidden md:flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium">LVL {user.level}</span>
                <span className="text-xs text-indigo-400 font-mono font-bold">{user.xp % 1000}/1000 XP</span>
              </div>
              <div className="w-32 h-1.5 rounded-full bg-slate-800 border border-white/5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                  style={{ width: `${(user.xp % 1000) / 10}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 pl-3 border-l border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-sm text-white border border-white/20">
                {user.name.charAt(0)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-200 line-clamp-1">{user.name}</p>
                <p className="text-[9px] text-slate-400 line-clamp-1">{user.email}</p>
              </div>
              {fbUser && (
                <button
                  onClick={async () => {
                    await fbLogout();
                    setUser(null);
                    setGuestBypass(false);
                  }}
                  className="ml-2 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-white/5 text-[10px] font-bold border border-white/10 transition-all bg-slate-900/60"
                  title="Sign Out"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* --- MAIN SPLIT CONTAINER --- */}
      <div className="flex flex-1 relative z-10">
        
        {/* --- LEFT SIDEBAR NAV --- */}
        <aside className="w-64 glass-card border-r border-white/10 hidden lg:flex flex-col p-4 justify-between min-h-[calc(100vh-73px)]">
          <div className="space-y-1">
            {[
              { id: 'home', label: 'Dashboard Home', icon: Calendar },
              { id: 'problems', label: 'Code Problems', icon: Code },
              { id: 'mocks', label: 'Mock Assessments', icon: Terminal },
              { id: 'roadmaps', label: 'DSA Roadmaps', icon: Map },
              { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
              { id: 'discuss', label: 'Discussions', icon: MessageSquare },
              { id: 'profile', label: 'Developer Profile', icon: User },
              { id: 'pricing', label: 'Pricing Plans', icon: CreditCard }
            ].map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { setSelectedProblemId(null); setMockActive(false); setActiveTab(item.id as any); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-900/40 to-blue-900/20 border border-purple-500/30 text-purple-200 shadow-md shadow-purple-500/5'
                      : 'hover:bg-white/5 border border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-purple-400' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="p-3 bg-purple-900/10 border border-purple-500/10 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
              <div>
                <p className="text-xs font-bold text-purple-300">CodePrep AI</p>
                <p className="text-[9px] text-slate-400">Assistant Active</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[8px] bg-purple-500 text-white font-bold tracking-wider">ONLINE</span>
          </div>
        </aside>

        {/* --- CENTRAL WORKSPACE CONTENT --- */}
        <main className="flex-1 p-6 overflow-y-auto max-h-[calc(100vh-73px)] scrollbar-thin">
          <AnimatePresence mode="wait">
            
            {/* 1. MOCK TEST SANDBOX WORKSPACE (Timer, Problems, Questions) */}
            {mockActive && selectedMockId && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {(() => {
                  const activeMock = mockList.find(m => m.id === selectedMockId);
                  if (!activeMock) return null;
                  return (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between p-4 glass-card border border-white/10 rounded-2xl">
                        <div>
                          <span className="text-xs font-semibold text-purple-400 bg-purple-500/15 px-3 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">
                            {activeMock.company} ONLINE ASSESSMENT
                          </span>
                          <h2 className="text-2xl font-bold tracking-tight">{activeMock.title}</h2>
                        </div>
                        <div className="flex items-center gap-3 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-xl">
                          <Clock className="w-5 h-5 text-red-400 animate-pulse" />
                          <span className="font-mono text-xl font-bold text-red-300">{formatTime(mockTimer)}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* MCQ Questions Panel */}
                        <div className="lg:col-span-1 space-y-4">
                          <div className="glass-card p-5 rounded-2xl space-y-4">
                            <h3 className="text-md font-bold text-slate-200 border-b border-white/5 pb-2">Part 1: CS & Aptitude MCQ</h3>
                            {activeMock.questions.map((q: any, qIdx: number) => (
                              <div key={q.id} className="space-y-2 bg-white/5 p-4 rounded-xl border border-white/5">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="text-indigo-400 font-semibold uppercase">{q.subject || 'Aptitude'}</span>
                                  <span className="text-slate-500">Question {qIdx + 1}</span>
                                </div>
                                <p className="text-sm font-medium text-slate-200">{q.question}</p>
                                <div className="space-y-1.5 mt-2">
                                  {q.options.map((opt: string, optIdx: number) => (
                                    <label key={optIdx} className={`flex items-center gap-2 p-2 rounded-lg text-xs cursor-pointer border transition-colors ${
                                      mockAnswers[q.id] === optIdx
                                        ? 'bg-purple-500/10 border-purple-500/30 text-purple-200'
                                        : 'bg-slate-900/40 border-white/5 text-slate-400 hover:bg-white/5'
                                    }`}>
                                      <input
                                        type="radio"
                                        name={q.id}
                                        checked={mockAnswers[q.id] === optIdx}
                                        onChange={() => setMockAnswers({ ...mockAnswers, [q.id]: optIdx })}
                                        className="accent-purple-500"
                                      />
                                      {opt}
                                    </label>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Coding Question Panels */}
                        <div className="lg:col-span-2 space-y-6">
                          <div className="glass-card p-5 rounded-2xl space-y-6">
                            <h3 className="text-md font-bold text-slate-200 border-b border-white/5 pb-2 flex justify-between items-center">
                              <span>Part 2: Coding Assessments</span>
                              <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded">2 Questions</span>
                            </h3>

                            {activeMock.problems.map((probId) => {
                              const prob = problems.find(p => p.id === probId);
                              if (!prob) return null;
                              return (
                                <div key={probId} className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/5">
                                  <div className="flex justify-between items-center">
                                    <h4 className="text-sm font-bold text-slate-200">{prob.title}</h4>
                                    <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                                      prob.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400' :
                                      prob.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'
                                    }`}>{prob.difficulty}</span>
                                  </div>
                                  <div className="text-xs text-slate-400 leading-relaxed max-h-36 overflow-y-auto scrollbar-thin" dangerouslySetInnerHTML={{ __html: prob.description || '' }} />
                                  <div className="space-y-1">
                                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                                      <span>Workspace Editor (JavaScript)</span>
                                    </div>
                                    <textarea
                                      value={mockCodes[probId] || ''}
                                      onChange={(e) => setMockCodes({ ...mockCodes, [probId]: e.target.value })}
                                      rows={8}
                                      className="w-full bg-[#080512] text-emerald-400 font-mono text-xs p-3 rounded-lg border border-white/10 focus:outline-none focus:border-purple-500/50"
                                    />
                                  </div>
                                </div>
                              );
                            })}

                            <div className="flex justify-end gap-3">
                              <button
                                onClick={() => { setMockActive(false); setSelectedMockId(null); }}
                                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200"
                              >
                                Cancel Assessment
                              </button>
                              <button
                                onClick={handleMockSubmit}
                                className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-md shadow-purple-500/10 text-white"
                              >
                                Finish & Submit Assessment
                              </button>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })()}
              </motion.div>
            )}

            {/* MOCK RESULTS VIEW SCREEN */}
            {!mockActive && mockScore && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-2xl mx-auto glass-card p-8 rounded-3xl border border-white/10 text-center space-y-6"
              >
                <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center bg-green-500/10 border border-green-500/30">
                  <CheckCircle2 className="w-8 h-8 text-green-400" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-glow-purple">Assessment Complete!</h2>
                  <p className="text-sm text-slate-400 mt-1">Your responses have been evaluated against FAANG guidelines.</p>
                </div>

                <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/5">
                  <div>
                    <p className="text-xs text-slate-400">Score</p>
                    <p className="text-2xl font-mono font-bold text-purple-300 mt-1">{mockScore.overallScore}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">XP Earned</p>
                    <p className="text-2xl font-mono font-bold text-emerald-400 mt-1">+{mockScore.xpEarned}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Result Status</p>
                    <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full mt-1.5 ${
                      mockScore.status === 'PASSED' ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'
                    }`}>{mockScore.status}</span>
                  </div>
                </div>

                {/* Simulated Radar Chart as SVG */}
                <div className="space-y-4">
                  <p className="text-xs text-slate-400">Performance Breakdown</p>
                  <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      {/* Inner Circles */}
                      <circle cx="96" cy="96" r="30" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                      <circle cx="96" cy="96" r="60" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                      <circle cx="96" cy="96" r="90" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                      {/* Lines */}
                      <line x1="96" y1="6" x2="96" y2="186" stroke="rgba(255,255,255,0.05)" />
                      <line x1="6" y1="96" x2="186" y2="96" stroke="rgba(255,255,255,0.05)" />
                      {/* Area */}
                      <polygon
                        points={`
                          96,${96 - (mockScore.mcqAccuracy / 100) * 80}
                          ${96 + (mockScore.codingAccuracy / 100) * 80},96
                          96,${96 + (mockScore.overallScore / 100) * 80}
                          ${96 - (mockScore.overallScore / 100) * 80},96
                        `}
                        fill="rgba(139, 92, 246, 0.25)"
                        stroke="#8b5cf6"
                        strokeWidth="2"
                      />
                    </svg>
                    <span className="absolute top-2 text-[8px] font-bold text-slate-400">MCQ Accuracy</span>
                    <span className="absolute right-2 text-[8px] font-bold text-slate-400">Coding Run</span>
                    <span className="absolute bottom-2 text-[8px] font-bold text-slate-400">Overall Accuracy</span>
                    <span className="absolute left-2 text-[8px] font-bold text-slate-400">Efficiency</span>
                  </div>
                </div>

                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => { setMockScore(null); setActiveTab('mocks'); }}
                    className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 hover:bg-white/10 text-slate-200"
                  >
                    Back to Mock Hub
                  </button>
                  <button
                    onClick={() => { setMockScore(null); setActiveTab('profile'); }}
                    className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-500/10"
                  >
                    View Progress Dashboard
                  </button>
                </div>
              </motion.div>
            )}

            {/* 2. GENERAL TAB: CODING PROBLEM WORKSPACE (Monaco-like split layout) */}
            {!mockActive && !mockScore && selectedProblemId && problemDetail && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-[calc(100vh-130px)]"
              >
                
                {/* Left Panel: Description / Hints / Editorial */}
                <div className="xl:col-span-5 flex flex-col glass-card border border-white/10 rounded-2xl overflow-hidden">
                  <div className="flex items-center gap-1 bg-slate-900/60 p-2 border-b border-white/10">
                    <button
                      onClick={() => setSelectedProblemId(null)}
                      className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-slate-200"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="flex-1 flex justify-center gap-2">
                      {[
                        { id: 'description', label: 'Problem' },
                        { id: 'editorial', label: 'Editorial' },
                        { id: 'notes', label: 'Notes' },
                        { id: 'discuss', label: 'Discuss' }
                      ].map(tab => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveWorkspaceTab(tab.id as any)}
                          className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                            activeWorkspaceTab === tab.id
                              ? 'bg-purple-500/15 border border-purple-500/20 text-purple-300'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-6 flex-1 overflow-y-auto max-h-[calc(100vh-220px)] scrollbar-thin">
                    {activeWorkspaceTab === 'description' && (
                      <div className="space-y-6">
                        <div>
                          <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold tracking-tight text-slate-100">{problemDetail.title}</h2>
                            <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                              problemDetail.difficulty === 'Easy' ? 'bg-green-500/15 text-green-400 border border-green-500/10' :
                              problemDetail.difficulty === 'Medium' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/10' :
                              'bg-red-500/15 text-red-400 border border-red-500/10'
                            }`}>{problemDetail.difficulty}</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {problemDetail.tags.map((t: string) => (
                              <span key={t} className="text-[10px] bg-slate-900 border border-white/5 text-slate-400 px-2 py-0.5 rounded-full">{t}</span>
                            ))}
                          </div>
                        </div>

                        <div className="prose prose-invert max-w-none text-sm text-slate-300 leading-relaxed border-t border-white/5 pt-4">
                          <div dangerouslySetInnerHTML={{ __html: problemDetail.description || '' }} />
                        </div>

                        {problemDetail.constraints && (
                          <div className="space-y-2 border-t border-white/5 pt-4">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Constraints:</h4>
                            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-400 font-mono">
                              {problemDetail.constraints.map((c: string, idx: number) => (
                                <li key={idx}>{c}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {problemDetail.companies && (
                          <div className="space-y-2 border-t border-white/5 pt-4">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Asked in Companies:</h4>
                            <div className="flex flex-wrap gap-1">
                              {problemDetail.companies.map((c: string) => (
                                <span key={c} className="text-[10px] bg-indigo-950/20 border border-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">{c}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {activeWorkspaceTab === 'editorial' && (
                      <div className="prose prose-invert text-sm text-slate-300 leading-relaxed space-y-4">
                        <h3 className="text-lg font-bold text-purple-300">Solution Analysis</h3>
                        <div dangerouslySetInnerHTML={{ __html: problemDetail.editorial || 'No editorial solution published yet.' }} />
                      </div>
                    )}

                    {activeWorkspaceTab === 'notes' && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <h3 className="text-sm font-bold text-slate-200">Personal Code Notes</h3>
                          <button
                            onClick={handleSaveNotes}
                            className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-[10px] font-bold transition-all shadow-md shadow-purple-500/10"
                          >
                            Save Notes
                          </button>
                        </div>
                        <textarea
                          value={problemNotes}
                          onChange={(e) => setProblemNotes(e.target.value)}
                          placeholder="Jot down notes, logic, patterns, and complexity observations for this problem..."
                          rows={12}
                          className="w-full bg-[#080512] text-slate-300 font-mono text-xs p-4 rounded-xl border border-white/10 focus:outline-none focus:border-purple-500/50 leading-relaxed"
                        />
                      </div>
                    )}

                    {activeWorkspaceTab === 'discuss' && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <h3 className="text-md font-bold text-slate-200">Discussions</h3>
                          <button
                            onClick={() => { setActiveTab('discuss'); setSelectedProblemId(null); }}
                            className="text-xs text-purple-400 hover:text-purple-300 font-medium"
                          >
                            View Forum
                          </button>
                        </div>
                        <p className="text-xs text-slate-400">Read general posts or join problem-solving threads on the discussion board.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Panel: Monaco-style Code Workspace & Run output */}
                <div className="xl:col-span-7 flex flex-col gap-6">
                  
                  {/* Code Editor Glass panel */}
                  <div className="flex-1 flex flex-col glass-card border border-white/10 rounded-2xl overflow-hidden min-h-[400px]">
                    <div className="bg-slate-900/60 px-4 py-3 border-b border-white/10 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <Code className="w-4 h-4 text-purple-400" />
                        <span className="text-xs font-bold text-slate-200">Interactive Code Workspace</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={activeLanguage}
                          onChange={(e) => setActiveLanguage(e.target.value)}
                          className="bg-slate-950 border border-white/10 rounded px-2 py-1 text-[11px] font-medium text-slate-300 focus:outline-none focus:border-purple-500"
                        >
                          <option value="javascript">JavaScript (ES6)</option>
                          <option value="python">Python 3</option>
                        </select>

                        {/* AI assistant sidebar triggers */}
                        <button
                          onClick={() => setAiPanel(aiPanel === 'hints' ? 'none' : 'hints')}
                          className={`p-1.5 rounded-lg border text-[10px] font-semibold flex items-center gap-1 ${
                            aiPanel === 'hints' ? 'bg-purple-500/10 border-purple-500/40 text-purple-300' : 'bg-slate-950 border-white/10 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" /> AI Hints
                        </button>
                        <button
                          onClick={() => { triggerAiReview(); setAiPanel('review'); }}
                          className={`p-1.5 rounded-lg border text-[10px] font-semibold flex items-center gap-1 ${
                            aiPanel === 'review' ? 'bg-purple-500/10 border-purple-500/40 text-purple-300' : 'bg-slate-950 border-white/10 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" /> AI Review
                        </button>
                        <button
                          onClick={() => setAiPanel(aiPanel === 'interview' ? 'none' : 'interview')}
                          className={`p-1.5 rounded-lg border text-[10px] font-semibold flex items-center gap-1 ${
                            aiPanel === 'interview' ? 'bg-purple-500/10 border-purple-500/40 text-purple-300' : 'bg-slate-950 border-white/10 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Interviewer
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 relative flex">
                      <textarea
                        value={userCode}
                        onChange={(e) => setUserCode(e.target.value)}
                        className="flex-1 w-full p-4 bg-[#080512] text-emerald-400 font-mono text-xs border-0 focus:outline-none resize-none leading-relaxed"
                        style={{ minHeight: '300px' }}
                      />

                      {/* AI Sidebar Drawers */}
                      <AnimatePresence>
                        {aiPanel !== 'none' && (
                          <motion.div
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: 300, opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            className="border-l border-white/10 bg-slate-950/95 flex flex-col h-full overflow-hidden"
                          >
                            <div className="p-4 border-b border-white/10 flex justify-between items-center">
                              <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                                {aiPanel === 'hints' ? 'AI Progressive Hints' : aiPanel === 'review' ? 'AI Reviewer' : 'Mock Interviewer'}
                              </span>
                              <button onClick={() => setAiPanel('none')} className="text-xs text-slate-500 hover:text-slate-300">Close</button>
                            </div>
                            <div className="p-4 flex-1 overflow-y-auto text-xs space-y-4 scrollbar-thin">
                              
                              {aiPanel === 'hints' && (
                                <div className="space-y-4 text-center py-2">
                                  <p className="text-slate-400 text-left">Generate progressive, clue-by-clue instructions tailored to your code instead of looking up solutions.</p>
                                  {aiHint && (
                                    <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-left text-slate-300 font-medium whitespace-pre-wrap leading-relaxed">
                                      {aiHint}
                                    </div>
                                  )}
                                  <button
                                    onClick={triggerAiHint}
                                    disabled={isAiLoading}
                                    className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/10"
                                  >
                                    {isAiLoading ? 'Analyzing Code...' : aiHint ? 'Next Clue Please' : 'Generate First Hint'}
                                  </button>
                                </div>
                              )}

                              {aiPanel === 'review' && (
                                <div className="space-y-4">
                                  {isAiLoading ? (
                                    <div className="text-center py-8 text-slate-400">AI is analyzing complexity and reviewing your logic...</div>
                                  ) : aiReview ? (
                                    <div className="space-y-4">
                                      <div className="flex justify-between items-center">
                                        <span className="text-slate-400">Score Rating:</span>
                                        <span className={`font-bold px-2 py-0.5 rounded ${
                                          aiReview.score >= 80 ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'
                                        }`}>{aiReview.score}/100</span>
                                      </div>
                                      <div className="grid grid-cols-2 gap-2 text-center">
                                        <div className="bg-slate-900 border border-white/5 p-2 rounded-xl">
                                          <p className="text-[9px] text-slate-500 uppercase">Time</p>
                                          <p className="font-mono text-sm font-bold text-slate-200">{aiReview.timeComplexity}</p>
                                        </div>
                                        <div className="bg-slate-900 border border-white/5 p-2 rounded-xl">
                                          <p className="text-[9px] text-slate-500 uppercase">Space</p>
                                          <p className="font-mono text-sm font-bold text-slate-200">{aiReview.spaceComplexity}</p>
                                        </div>
                                      </div>
                                      <div className="p-3 bg-white/5 border border-white/5 rounded-xl leading-relaxed text-slate-300">
                                        {aiReview.summary}
                                      </div>
                                      <div className="space-y-2">
                                        <p className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Refactoring Tips:</p>
                                        <ul className="space-y-1.5 pl-4 list-disc text-slate-400">
                                          {aiReview.refactoringTips.map((tip: string, idx: number) => (
                                            <li key={idx} className="leading-normal">{tip}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="text-center text-slate-400 py-4">Click "Review" above to trigger evaluation.</div>
                                  )}
                                </div>
                              )}

                              {aiPanel === 'interview' && (
                                <div className="flex flex-col h-full min-h-[300px]">
                                  <div className="flex-1 space-y-3 overflow-y-auto max-h-72 scrollbar-thin pr-1">
                                    {aiChatHistory.map((chat, idx) => (
                                      <div key={idx} className={`p-2.5 rounded-xl border leading-relaxed ${
                                        chat.role === 'assistant'
                                          ? 'bg-purple-950/20 border-purple-500/20 text-purple-200'
                                          : 'bg-slate-900 border-white/5 text-slate-300 ml-4'
                                      }`}>
                                        <p className="font-bold text-[9px] uppercase tracking-wider mb-1 text-slate-400">{chat.role === 'assistant' ? '🤖 INTERVIEWER' : 'YOU'}</p>
                                        <p>{chat.content}</p>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="flex gap-1.5 mt-2 border-t border-white/5 pt-2">
                                    <input
                                      type="text"
                                      placeholder="Explain approach..."
                                      value={aiChatInput}
                                      onChange={(e) => setAiChatInput(e.target.value)}
                                      onKeyDown={(e) => e.key === 'Enter' && sendAiChatMessage()}
                                      className="flex-1 bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                                    />
                                    <button
                                      onClick={sendAiChatMessage}
                                      disabled={isAiLoading}
                                      className="p-2 rounded-lg bg-purple-600 text-white hover:bg-purple-500"
                                    >
                                      <Send className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              )}

                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="bg-slate-900/60 p-4 border-t border-white/10 flex justify-between items-center">
                      <p className="text-[10px] text-slate-400">Remember to format variable names correctly.</p>
                      <div className="flex gap-2">
                        <button
                          onClick={handleRunCode}
                          disabled={isRunning}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-white/5 transition-colors"
                        >
                          <Play className="w-3 h-3 text-slate-400" />
                          {isRunning ? 'Executing...' : 'Run Test Cases'}
                        </button>
                        <button
                          onClick={handleSubmitCode}
                          disabled={isSubmitting}
                          className="px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-purple-500/10"
                        >
                          {isSubmitting ? 'Evaluating...' : 'Submit Code'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Submission Test Logs & Benchmarks */}
                  <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Test Case Verification Panel</h3>
                    
                    {/* Running output logs */}
                    {testResults ? (
                      <div className="space-y-2">
                        {testResults.map((tc, idx) => (
                          <div key={idx} className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                            tc.passed ? 'bg-green-500/15 border-green-500/20 text-green-300' : 'bg-red-500/15 border-red-500/20 text-red-300'
                          }`}>
                            <div className="space-y-1">
                              <p className="font-semibold">Test Case {idx + 1}: {tc.passed ? 'Passed' : 'Failed'}</p>
                              <p className="text-[10px] text-slate-400 font-mono">Input: {tc.input}</p>
                              {tc.error ? (
                                <p className="text-[10px] text-red-400 font-mono">Error: {tc.error}</p>
                              ) : (
                                <p className="text-[10px] text-slate-400 font-mono">Expected: {tc.expected} | Output: {tc.actual}</p>
                              )}
                            </div>
                            {tc.passed ? <CheckCircle2 className="w-5 h-5 text-green-400" /> : <XCircle className="w-5 h-5 text-red-400" />}
                          </div>
                        ))}
                      </div>
                    ) : submitSuccess !== null ? (
                      <div className={`p-5 rounded-2xl border text-center space-y-2 ${
                        submitSuccess ? 'bg-green-500/15 border-green-500/20 text-green-300' : 'bg-red-500/15 border-red-500/20 text-red-300'
                      }`}>
                        <div className="mx-auto w-10 h-10 rounded-full flex items-center justify-center bg-white/5 border border-white/10 mb-2">
                          {submitSuccess ? <CheckCircle2 className="w-6 h-6 text-green-400" /> : <XCircle className="w-6 h-6 text-red-400" />}
                        </div>
                        <h4 className="text-md font-bold">{submitSuccess ? 'Accepted Submission!' : 'Wrong Answer'}</h4>
                        <p className="text-xs text-slate-400 leading-normal">
                          {submitSuccess
                            ? 'Your solution parsed successfully and passed all standard and hidden assessment constraints. XP updated!'
                            : 'Your logic failed on a boundary constraint. Use the AI Reviewer to inspect.'}
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-xs text-slate-500 border border-dashed border-white/10 rounded-xl">
                        Submit or run your code to see runtime benchmarks and verification outputs here.
                      </div>
                    )}
                  </div>

                </div>

              </motion.div>
            )}

            {/* 3. HOME VIEW PAGE */}
            {!mockActive && !mockScore && !selectedProblemId && activeTab === 'home' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-12"
              >
                {/* Hero Section */}
                <section className="text-center py-12 md:py-20 relative max-w-4xl mx-auto space-y-6">
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -z-10 w-96 h-96 bg-purple-500/10 blur-[120px] rounded-full" />
                  
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 border border-purple-500/20 px-3.5 py-1.5 rounded-full inline-block">
                    CRACK YOUR TECHNICAL ASSESSMENT WITH STYLE
                  </span>
                  
                  <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-none bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                    Crack Your Next <br />
                    <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-blue-400 bg-clip-text text-transparent text-glow-purple">
                      Coding Assessment
                    </span>
                  </h2>
                  
                  <p className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
                    Practice DSA, Aptitude, CS Fundamentals, and Timed Mock Tests designed specifically for top tier tech firms. Fully integrated with AI code insights.
                  </p>

                  <div className="flex gap-4 justify-center pt-4">
                    <button
                      onClick={() => setActiveTab('problems')}
                      className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-2xl text-sm font-bold text-white shadow-lg shadow-purple-500/20 hover:scale-[1.02] transition-all"
                    >
                      Start Practicing
                    </button>
                    <button
                      onClick={() => setActiveTab('mocks')}
                      className="px-8 py-3.5 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-2xl text-sm font-bold transition-all"
                    >
                      Explore Mock Tests
                    </button>
                  </div>
                </section>

                {/* Company preparation categories */}
                <section className="space-y-6">
                  <div className="text-center md:text-left">
                    <h3 className="text-xl font-bold tracking-tight">Practice by Target Company</h3>
                    <p className="text-xs text-slate-400 mt-1">Get questions directly mapped to recent online testing patterns.</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                    {[
                      { name: 'Google', gradient: 'from-red-500/10 to-yellow-500/10' },
                      { name: 'Amazon', gradient: 'from-amber-500/10 to-orange-500/10' },
                      { name: 'Microsoft', gradient: 'from-blue-500/10 to-indigo-500/10' },
                      { name: 'Adobe', gradient: 'from-red-600/10 to-red-500/10' },
                      { name: 'Atlassian', gradient: 'from-sky-500/10 to-blue-500/10' },
                      { name: 'Flipkart', gradient: 'from-yellow-500/10 to-amber-500/10' }
                    ].map(comp => (
                      <div
                        key={comp.name}
                        onClick={() => { setCompanyFilter(comp.name); setActiveTab('problems'); }}
                        className={`glass-card p-5 rounded-2xl text-center border border-white/5 cursor-pointer hover:border-purple-500/30 hover:scale-[1.03] transition-all bg-gradient-to-b ${comp.gradient}`}
                      >
                        <h4 className="font-bold text-sm text-slate-200 mt-1">{comp.name}</h4>
                        <p className="text-[10px] text-slate-400 mt-1 font-medium">View Questions</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Home Highlights grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Daily Challenge Card */}
                  <div className="glass-card p-6 rounded-3xl border border-white/10 flex flex-col justify-between space-y-6">
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">DAILY TASK</span>
                        <span className="text-[10px] text-slate-500">June 26</span>
                      </div>
                      <h4 className="text-lg font-bold text-slate-100 mt-3">Daily Coding Challenge: Two Sum</h4>
                      <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                        A fundamental assessment starter. Verify your logic using standard Hash Map queries and earn 100 XP + streak multipliers today.
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedProblemId('two-sum')}
                      className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-500/10"
                    >
                      Solve Challenge Now
                    </button>
                  </div>

                  {/* Active Assessment simulation highlight */}
                  <div className="glass-card p-6 rounded-3xl border border-white/10 flex flex-col justify-between space-y-6">
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">TEST SANDBOX</span>
                        <span className="text-[10px] text-slate-500">FAANG SIMULATOR</span>
                      </div>
                      <h4 className="text-lg font-bold text-slate-100 mt-3">Google SDE Intern OA Mock</h4>
                      <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                        A complete 75-minute mock simulation. Solve 2 algorithmic problems, answer 5 MCQs on OS/DBMS, and get a radar efficiency report.
                      </p>
                    </div>
                    <button
                      onClick={() => startMockAssessment('google-sde-oa')}
                      className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 rounded-xl text-xs font-bold"
                    >
                      Launch Mock OA
                    </button>
                  </div>

                </div>

                {/* FAQ section */}
                <section className="glass-card p-8 rounded-3xl border border-white/10 space-y-6">
                  <h3 className="text-lg font-bold text-slate-100 text-center md:text-left">Frequently Asked Questions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {[
                      { q: 'How does the AI assistant review code?', a: 'Our built-in Code Reviewer runs structural checks, calculates algorithmic asymptotic complexities, and highlights variables directly to suggest structural refactoring.' },
                      { q: 'What is Mock assessment evaluation?', a: 'Mock evaluations mimic official coding assessments. We verify correctness, record code run durations, evaluate multiple choice answers, and plot radar grids.' }
                    ].map((faq, i) => (
                      <div key={i} className="p-4 bg-white/5 border border-white/5 rounded-2xl space-y-1.5">
                        <h4 className="font-bold text-slate-200">{faq.q}</h4>
                        <p className="text-slate-400 leading-relaxed">{faq.a}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </motion.div>
            )}

            {/* 4. PROBLEMS TAB LIST VIEW */}
            {!mockActive && !mockScore && !selectedProblemId && activeTab === 'problems' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* Heading with Search & Filters */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-glow-purple">Coding Problem Matrix</h2>
                    <p className="text-xs text-slate-400 mt-1">Practise DSA topics and compare test case diagnostics.</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search problems or tags..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-slate-900 border border-white/10 rounded-xl px-9 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 w-56"
                      />
                    </div>
                  </div>
                </div>

                {/* Filter Matrix bar */}
                <div className="flex flex-wrap gap-2 items-center bg-slate-900/60 p-3 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-2 border-r border-white/5 pr-2">
                    <Filter className="w-3..5 h-3.5 text-purple-400" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Filters</span>
                  </div>

                  {/* Difficulty Filters */}
                  <div className="flex gap-1">
                    {['All', 'Easy', 'Medium', 'Hard'].map(diff => (
                      <button
                        key={diff}
                        onClick={() => setDifficultyFilter(diff)}
                        className={`px-3 py-1 text-[10px] font-semibold rounded-lg border transition-all ${
                          difficultyFilter === diff
                            ? 'bg-purple-600 border-purple-500 text-white shadow-sm'
                            : 'bg-slate-950 border-white/5 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>

                  {/* Category Dropdown */}
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="bg-slate-950 border border-white/5 rounded-lg px-2 py-1 text-[10px] font-medium text-slate-300 focus:outline-none focus:border-purple-500"
                  >
                    <option value="All">All Categories</option>
                    {categories.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>

                  {/* Company Dropdown */}
                  <select
                    value={companyFilter}
                    onChange={(e) => setCompanyFilter(e.target.value)}
                    className="bg-slate-950 border border-white/5 rounded-lg px-2 py-1 text-[10px] font-medium text-slate-300 focus:outline-none focus:border-purple-500"
                  >
                    <option value="All">All Companies</option>
                    {companies.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Problems Matrix Table Grid */}
                <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
                  <div className="grid grid-cols-12 bg-slate-900/60 p-4 border-b border-white/10 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <div className="col-span-1 text-center">Status</div>
                    <div className="col-span-5">Problem Name</div>
                    <div className="col-span-2">Category</div>
                    <div className="col-span-2">Difficulty</div>
                    <div className="col-span-2 text-right">Action</div>
                  </div>

                  <div className="divide-y divide-white/5 text-sm">
                    {filteredProblems.length > 0 ? (
                      filteredProblems.map((prob) => {
                        const isSolved = user?.solvedProblems?.includes(prob.id);
                        return (
                          <div key={prob.id} className="grid grid-cols-12 p-4 items-center hover:bg-white/5 transition-colors">
                            <div className="col-span-1 flex justify-center">
                              {isSolved ? (
                                <CheckCircle2 className="w-4 h-4 text-green-400" />
                              ) : (
                                <div className="w-4 h-4 rounded-full border border-white/20" />
                              )}
                            </div>
                            <div className="col-span-5 font-semibold text-slate-200">
                              <div className="flex items-center gap-2">
                                <p className="cursor-pointer hover:text-purple-300 transition-colors" onClick={() => setSelectedProblemId(prob.id)}>{prob.title}</p>
                                <button
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    const updated = await api.toggleBookmark(prob.id);
                                    setUser(updated);
                                  }}
                                  className="text-slate-500 hover:text-yellow-400 p-1"
                                >
                                  <Star className={`w-3.5 h-3.5 ${user?.bookmarks?.includes(prob.id) ? 'text-yellow-500 fill-yellow-500' : ''}`} />
                                </button>
                              </div>
                              <div className="flex gap-1.5 mt-1">
                                {(prob.tags || []).slice(0, 3).map(t => (
                                  <span key={t} className="text-[9px] bg-slate-900 border border-white/5 px-1.5 py-0.5 rounded-full text-slate-400 font-medium">{t}</span>
                                ))}
                              </div>
                            </div>
                            <div className="col-span-2 text-xs font-semibold text-slate-400">{prob.category}</div>
                            <div className="col-span-2">
                              <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                                prob.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400' :
                                prob.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'
                              }`}>{prob.difficulty}</span>
                            </div>
                            <div className="col-span-2 text-right">
                              <button
                                onClick={() => setSelectedProblemId(prob.id)}
                                className="px-3.5 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-purple-500/10"
                              >
                                Solve
                              </button>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-8 text-center text-slate-400 text-xs">
                        No problems match the selected search search queries and filters.
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* 5. Timed Contests & Mock Assessments hub */}
            {!mockActive && !mockScore && !selectedProblemId && activeTab === 'mocks' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-glow-purple">Mock Assessment Center</h2>
                  <p className="text-xs text-slate-400 mt-1">Simulate real tech assessment conditions. Completing tests yields rewards.</p>
                </div>

                {/* Simulated upcoming contests */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Scheduled Contests</h3>
                  {contests.map((con) => (
                    <div key={con.id} className="glass-card p-5 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <span className="text-[9px] font-bold text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded tracking-wide mb-2 inline-block">UPCOMING CONTEST</span>
                        <h4 className="text-md font-bold text-slate-200">{con.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">{con.description}</p>
                      </div>
                      <div className="flex items-center gap-4 text-center">
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase">Duration</p>
                          <p className="text-xs font-bold text-slate-300 font-mono mt-0.5">{con.durationMinutes} Mins</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase">Join Pool</p>
                          <p className="text-xs font-bold text-slate-300 font-mono mt-0.5">{con.participantsCount + (registeredContests.includes(con.id) ? 1 : 0)} Coders</p>
                        </div>
                        <button
                          onClick={() => handleRegisterContest(con.id)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                            registeredContests.includes(con.id)
                              ? 'bg-emerald-500/25 border border-emerald-500/40 text-emerald-300'
                              : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {registeredContests.includes(con.id) ? 'Registered' : 'Register Pool'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Mock assessments list */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Online Assessment Mock Tests</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {mockList.map((m) => (
                      <div key={m.id} className="glass-card p-6 rounded-3xl border border-white/10 flex flex-col justify-between gap-6 hover:border-purple-500/20 transition-all">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-purple-500/15 text-purple-400 uppercase border border-purple-500/10">{m.company} OA</span>
                            <span className="text-xs text-slate-400 font-mono">{m.durationMinutes} Mins</span>
                          </div>
                          <h4 className="text-md font-bold text-slate-100">{m.title}</h4>
                          <p className="text-xs text-slate-400 leading-relaxed">{m.description}</p>
                          
                          <div className="flex gap-4 pt-2 text-[10px] text-slate-400 font-mono">
                            <span>💻 {m.problemsCount} DSA Code Run</span>
                            <span>📋 {m.mcqCount} CS Fundamentals MCQ</span>
                          </div>
                        </div>

                        <button
                          onClick={() => startMockAssessment(m.id)}
                          className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-purple-500/10"
                        >
                          Launch Mock Sandbox
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* 6. DSA ROADMAPS VIEW PATHWAYS */}
            {!mockActive && !mockScore && !selectedProblemId && activeTab === 'roadmaps' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-glow-purple"> DSA Roadmap Pathways</h2>
                  <p className="text-xs text-slate-400 mt-1">Follow curated developer tracks with verified problem targets.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      title: 'Beginner DSA Core',
                      desc: 'Master array loops, stacks, linked lists, and basic sorting algorithms.',
                      nodes: ['Arrays Basics', 'Stack Ops', 'Linked Lists', 'Binary Search'],
                      unlockedCount: 2
                    },
                    {
                      title: 'FAANG Assessment Roadmap',
                      desc: 'Intermediate to hard graph paths, segment trees, recursion matrices, and hard LRU caches.',
                      nodes: ['LRU Design', 'Graph DFS', 'DP Matrices', 'Segment Trees'],
                      unlockedCount: 1
                    },
                    {
                      title: 'Competitive Programming Pack',
                      desc: 'Advanced range query models, game theory proofs, fast modular algebra.',
                      nodes: ['Number Theory', 'Bitmask DP', 'Max Flow Algorithms', 'Game Theory'],
                      unlockedCount: 0
                    }
                  ].map((road, rIdx) => (
                    <div key={rIdx} className="glass-card p-6 rounded-3xl border border-white/10 flex flex-col justify-between gap-6">
                      <div className="space-y-3">
                        <h4 className="text-md font-bold text-slate-200">{road.title}</h4>
                        <p className="text-xs text-slate-400 leading-normal">{road.desc}</p>
                        
                        {/* Interactive Nodes list inside Roadmap */}
                        <div className="space-y-2 mt-4">
                          {road.nodes.map((node, nIdx) => {
                            const isUnlocked = nIdx < road.unlockedCount;
                            return (
                              <div key={nIdx} className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                                isUnlocked ? 'bg-white/5 border-white/10 text-slate-300' : 'bg-slate-950/40 border-white/5 text-slate-500'
                              }`}>
                                <div className="flex items-center gap-2">
                                  {isUnlocked ? (
                                    <div className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
                                  ) : (
                                    <Lock className="w-3.5 h-3.5 text-slate-600" />
                                  )}
                                  <span>{node}</span>
                                </div>
                                <span className="text-[9px] uppercase font-bold tracking-wider">{isUnlocked ? 'Unlocked' : 'Locked'}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedRoadmap(road)}
                        className="w-full py-2 bg-slate-900 border border-white/5 text-slate-300 hover:bg-slate-800 text-xs font-semibold rounded-xl transition-colors"
                      >
                        View Complete Path
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* 7. Discuss forum */}
            {!mockActive && !mockScore && !selectedProblemId && activeTab === 'discuss' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-glow-purple">Discussion Forum</h2>
                    <p className="text-xs text-slate-400 mt-1">Discuss editorials, interview prep experiences, and bugs.</p>
                  </div>
                  <button
                    onClick={() => setIsCreatingThread(true)}
                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-500/10 flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Start Thread
                  </button>
                </div>

                {isCreatingThread && (
                  <div className="glass-card p-6 rounded-3xl border border-purple-500/20 space-y-4">
                    <h3 className="text-sm font-bold text-slate-200">Start new Discussion Thread</h3>
                    <div className="space-y-3">
                      <input
                        type="text"
                        placeholder="Thread Title"
                        value={newThreadTitle}
                        onChange={(e) => setNewThreadTitle(e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                      />
                      <textarea
                        placeholder="Detail your question or share your experience..."
                        value={newThreadContent}
                        onChange={(e) => setNewThreadContent(e.target.value)}
                        rows={5}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl p-4 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                      />
                      <div className="flex justify-between items-center">
                        <select
                          value={newThreadCategory}
                          onChange={(e) => setNewThreadCategory(e.target.value)}
                          className="bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-300"
                        >
                          <option value="General">General Category</option>
                          <option value="Editorial">Problem Editorial</option>
                          <option value="Interview">Interview Experience</option>
                          <option value="Contests">Contests</option>
                        </select>
                        <div className="flex gap-2">
                          <button onClick={() => setIsCreatingThread(false)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
                          <button onClick={handleCreateThread} className="px-4 py-1.5 bg-purple-600 rounded-xl text-xs font-bold text-white shadow-md">Post Thread</button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Specific thread focus or List */}
                {activeThreadId && threadDetail ? (
                  <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-6">
                    <button
                      onClick={() => setActiveThreadId(null)}
                      className="text-xs font-semibold text-purple-400 flex items-center gap-1 hover:text-purple-300"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Back to Forums
                    </button>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>Posted by {threadDetail.authorName}</span>
                        <span>{new Date(threadDetail.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-100">{threadDetail.title}</h3>
                      <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5">
                        {threadDetail.content}
                      </p>
                    </div>

                    <div className="border-t border-white/5 pt-4 space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Replies ({threadDetail.replies.length})</h4>
                      <div className="space-y-3">
                        {threadDetail.replies.map((rep: any) => (
                          <div key={rep.id} className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs space-y-1">
                            <div className="flex justify-between text-[10px] text-slate-500">
                              <span className="font-bold text-slate-300">{rep.authorName}</span>
                              <div className="flex items-center gap-2">
                                <span>{new Date(rep.createdAt).toLocaleDateString()}</span>
                                <button
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    if (confirm("Are you sure you want to delete this reply?")) {
                                      try {
                                        const updated = await api.deleteReply(threadDetail.id, rep.id);
                                        setThreadDetail(updated);
                                        loadDiscussions();
                                      } catch (err) {
                                        console.error(err);
                                      }
                                    }
                                  }}
                                  className="text-red-400 hover:text-red-300 font-bold ml-2 transition-all hover:underline"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                            <p className="text-slate-300 leading-normal">{rep.content}</p>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2 border-t border-white/5 pt-4">
                        <input
                          type="text"
                          placeholder="Post reply to this thread..."
                          value={replyInput}
                          onChange={(e) => setReplyInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddReply()}
                          className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        />
                        <button
                          onClick={handleAddReply}
                          className="px-4 py-2.5 bg-purple-600 rounded-xl text-xs font-bold text-white"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {discussionThreads.map((thread) => (
                      <div
                        key={thread.id}
                        onClick={() => setActiveThreadId(thread.id)}
                        className="glass-card p-5 rounded-2xl border border-white/5 hover:border-purple-500/20 hover:bg-white/5 cursor-pointer transition-all flex justify-between items-center"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[8px] uppercase tracking-wider font-bold bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20">
                              {thread.category || 'General'}
                            </span>
                            <span className="text-[10px] text-slate-500">by {thread.authorName}</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-200">{thread.title}</h4>
                        </div>
                        <div className="flex items-center gap-3 text-slate-500 text-xs">
                          <span>👍 {thread.upvotes}</span>
                          <span>💬 {thread.replies?.length || 0}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* 8. LEADERBOARD VIEW TAB */}
            {!mockActive && !mockScore && !selectedProblemId && activeTab === 'leaderboard' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-glow-purple">Global Ranks</h2>
                  <p className="text-xs text-slate-400 mt-1">Compete with programmers around the world. Ranks reset weekly.</p>
                </div>

                <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
                  <div className="grid grid-cols-12 bg-slate-900/60 p-4 border-b border-white/10 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <div className="col-span-1 text-center">Rank</div>
                    <div className="col-span-5">Coder</div>
                    <div className="col-span-2 text-center">Level</div>
                    <div className="col-span-2 text-center">Solved Problems</div>
                    <div className="col-span-2 text-right">Total XP</div>
                  </div>

                  <div className="divide-y divide-white/5 text-sm">
                    {leaderboard.map((lead) => (
                      <div key={lead.rank} className="grid grid-cols-12 p-4 items-center hover:bg-white/5 transition-colors">
                        <div className="col-span-1 text-center font-mono font-bold text-indigo-400">#{lead.rank}</div>
                        <div className="col-span-5 font-semibold text-slate-200">
                          <p>{lead.name}</p>
                          <div className="flex gap-1 mt-0.5">
                            {lead.badges?.map((b: string) => (
                              <span key={b} className="text-[8px] bg-slate-900 border border-white/5 px-1 py-0.5 rounded text-slate-400">{b}</span>
                            ))}
                          </div>
                        </div>
                        <div className="col-span-2 text-center font-mono text-slate-300">Level {lead.level}</div>
                        <div className="col-span-2 text-center font-mono text-slate-300">{lead.solvedCount} Solved</div>
                        <div className="col-span-2 text-right font-mono font-bold text-emerald-400">{lead.xp} XP</div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* 9. PROFILE VIEW TAB */}
            {!mockActive && !mockScore && !selectedProblemId && activeTab === 'profile' && user && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-glow-purple">Developer Progress Dashboard</h2>
                  <p className="text-xs text-slate-400 mt-1">Review your levels, daily streaks, unlocked developer badges, and skills matrix.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Profile Edit Card */}
                  <div className="lg:col-span-1 glass-card p-6 rounded-3xl border border-white/10 space-y-6">
                    <div className="text-center space-y-3">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-2xl text-white border border-white/20 mx-auto">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-lg text-slate-100">{user.name}</h4>
                        <p className="text-xs text-slate-400">{user.email}</p>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-white/5 pt-4">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Update Coder Handle:</label>
                      <input
                        type="text"
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                      />
                      <button
                        onClick={handleSaveProfileName}
                        className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold"
                      >
                        Save Settings
                      </button>
                    </div>
                  </div>

                  {/* Skills radar matrix and Streaks */}
                  <div className="lg:col-span-2 space-y-6">
                    
                    {/* Streaks & Levels Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center gap-4">
                        <Flame className="w-10 h-10 text-orange-500 fill-orange-500" />
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase font-semibold">Active Streak</p>
                          <p className="text-xl font-bold font-mono text-slate-200 mt-0.5">{user.streak} Days</p>
                        </div>
                      </div>
                      <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center gap-4">
                        <Award className="w-10 h-10 text-purple-400" />
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase font-semibold">XP Level</p>
                          <p className="text-xl font-bold font-mono text-slate-200 mt-0.5">Level {user.level}</p>
                        </div>
                      </div>
                      <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center gap-4">
                        <CheckCircle2 className="w-10 h-10 text-green-400" />
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase font-semibold">Problems Solved</p>
                          <p className="text-xl font-bold font-mono text-slate-200 mt-0.5">{user?.solvedProblems?.length || 0} Items</p>
                        </div>
                      </div>
                    </div>

                    {/* Skill Matrix and Badges */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-4">
                        <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase">DSA Skills Analysis</h4>
                        <div className="space-y-3">
                          {Object.keys(user?.skills || {}).map((skill) => (
                            <div key={skill} className="space-y-1">
                              <div className="flex justify-between text-xs font-medium">
                                <span className="text-slate-300">{skill}</span>
                                <span className="text-slate-400 font-mono">{user.skills[skill]}%</span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-slate-900 border border-white/5 overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                                  style={{ width: `${user.skills[skill]}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-4">
                        <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase">Unlocked Badges</h4>
                        <div className="grid grid-cols-2 gap-3">
                          {(user?.badges || []).map((badge) => (
                            <div key={badge} className="p-3 bg-purple-950/20 border border-purple-500/20 rounded-xl text-center space-y-1.5 shadow-sm shadow-purple-500/5">
                              <Award className="w-6 h-6 text-purple-400 mx-auto animate-pulse" />
                              <p className="text-[10px] font-bold text-purple-300 leading-snug line-clamp-1">{badge}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                  </div>

                </div>
              </motion.div>
            )}

            {/* 10. PRICING VIEW TAB */}
            {!mockActive && !mockScore && !selectedProblemId && activeTab === 'pricing' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                <div className="text-center max-w-xl mx-auto space-y-2">
                  <h2 className="text-2xl font-bold tracking-tight text-glow-purple">Upgrade to Premium</h2>
                  <p className="text-xs text-slate-400 leading-relaxed">Unlock advanced company OA mock databases, 24/7 technical AI interview simulations, and specific editorials.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto pt-6">
                  
                  {/* Basic Tier */}
                  <div className="glass-card p-6 rounded-3xl border border-white/10 flex flex-col justify-between space-y-6 relative overflow-hidden">
                    <div className="space-y-4">
                      <span className="text-[9px] font-bold bg-white/5 border border-white/10 px-2 py-0.5 rounded text-slate-400">FREE MEMBER</span>
                      <h4 className="text-xl font-bold text-slate-100">Standard Pack</h4>
                      <p className="text-xs text-slate-400 leading-normal">Perfect for coding practice, fundamental DSA tracks, and weekly speed contests.</p>
                      
                      <p className="font-mono text-3xl font-bold text-slate-200 mt-2">$0 <span className="text-xs text-slate-500 font-sans font-medium">/ lifetime</span></p>

                      <ul className="space-y-2 text-xs text-slate-400 border-t border-white/5 pt-4">
                        <li className="flex items-center gap-2">✓ Access to standard DSA Problems</li>
                        <li className="flex items-center gap-2">✓ Dynamic Progress Calendar Dashboard</li>
                        <li className="flex items-center gap-2">✓ Community Discussion Forums</li>
                        <li className="text-slate-600">✗ Premium Company Mock OAs</li>
                        <li className="text-slate-600">✗ Unlimited AI Assistant Tokens</li>
                      </ul>
                    </div>

                    <button className="w-full py-2.5 bg-slate-900 border border-white/5 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold">
                      Current Plan
                    </button>
                  </div>

                  {/* Pro Premium Tier */}
                  <div className="glass-card p-6 rounded-3xl border border-purple-500/30 flex flex-col justify-between space-y-6 relative overflow-hidden bg-gradient-to-tr from-purple-900/10 to-indigo-900/10 shadow-lg shadow-purple-500/5">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 blur-xl rounded-full" />
                    
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold bg-purple-500 text-white px-2 py-0.5 rounded shadow-sm shadow-purple-500/20">RECOMMENDED</span>
                        <span className="text-[9px] font-bold text-purple-400">BEST VALUE</span>
                      </div>
                      <h4 className="text-xl font-bold text-slate-100">Pro Developer</h4>
                      <p className="text-xs text-slate-400 leading-normal">Full-scale placements preparation containing company specific challenges, code analysis reviews, and AI interviews.</p>
                      
                      <p className="font-mono text-3xl font-bold text-purple-300 mt-2">$19 <span className="text-xs text-slate-500 font-sans font-medium">/ month</span></p>

                      <ul className="space-y-2 text-xs text-slate-400 border-t border-white/5 pt-4">
                        <li className="flex items-center gap-2 text-slate-200">✓ Everything in Standard</li>
                        <li className="flex items-center gap-2 text-slate-200">✓ Unlocked Google, Amazon, Adobe Mock OAs</li>
                        <li className="flex items-center gap-2 text-slate-200">✓ Unlimited AI Code Review evaluations</li>
                        <li className="flex items-center gap-2 text-slate-200">✓ Progressive AI Clues hint generator</li>
                        <li className="flex items-center gap-2 text-slate-200">✓ Simulated Technical FAANG AI Interviewer</li>
                      </ul>
                    </div>

                    <button
                      onClick={() => setShowUpgradeModal(true)}
                      className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-500/25"
                    >
                      Upgrade to Pro
                    </button>
                  </div>

                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </main>

      </div>

      {/* Roadmap Path Detail Modal */}
      {selectedRoadmap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-lg glass-card border border-white/10 p-6 rounded-3xl relative z-50 shadow-2xl space-y-6"
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Roadmap Curriculum
                </span>
                <h3 className="text-xl font-bold text-slate-100 mt-2">{selectedRoadmap.title}</h3>
              </div>
              <button
                onClick={() => setSelectedRoadmap(null)}
                className="text-slate-400 hover:text-slate-200 p-1 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed">{selectedRoadmap.desc}</p>
            
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Milestones & Exercises</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
                {selectedRoadmap.nodes.map((node: string, idx: number) => {
                  const isUnlocked = idx < selectedRoadmap.unlockedCount;
                  return (
                    <div key={idx} className="p-3 bg-white/5 border border-white/5 rounded-2xl flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                        isUnlocked ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-600 border border-white/5'
                      }`}>
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <p className={`text-xs font-semibold ${isUnlocked ? 'text-slate-200' : 'text-slate-500'}`}>{node}</p>
                        <p className="text-[9px] text-slate-500 mt-0.5">
                          {isUnlocked ? 'Includes 4 practice problems + 1 concept review' : 'Requires completing previous node'}
                        </p>
                      </div>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                        isUnlocked ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-950 text-slate-600'
                      }`}>
                        {isUnlocked ? 'UNLOCKED' : 'LOCKED'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setSelectedRoadmap(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setSelectedRoadmap(null);
                  setActiveTab('problems');
                }}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-500/25"
              >
                Go to Problems Matrix
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Pro Upgrade Checkout Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md glass-card border border-purple-500/30 p-6 rounded-3xl relative z-50 shadow-2xl space-y-6 bg-gradient-to-b from-[#0a061e] to-[#030014]"
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
                <h3 className="text-lg font-bold text-slate-100">Checkout Premium Pro</h3>
              </div>
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="text-slate-400 hover:text-slate-200 p-1 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-purple-950/20 border border-purple-500/20 rounded-2xl space-y-2">
              <p className="text-xs text-slate-300 font-medium">Pro Developer Subscription Plan</p>
              <p className="text-2xl font-bold font-mono text-purple-300">$19.00 <span className="text-xs text-slate-500 font-sans font-normal">/ month</span></p>
              <p className="text-[10px] text-slate-400 leading-normal">Full-scale assessments preparation, advanced editorials, and unlimited AI assistant queries.</p>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Simulated Payment Method</label>
              <div className="p-3 bg-slate-900 border border-white/10 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-slate-400" />
                  <span className="text-xs text-slate-300 font-mono">•••• •••• •••• 4242</span>
                </div>
                <span className="text-[9px] font-bold text-slate-500 bg-white/5 px-2 py-0.5 rounded uppercase">VISA</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-400">
                <span>Subtotal</span>
                <span>$19.00</span>
              </div>
              <div className="flex justify-between text-xs font-semibold text-slate-400">
                <span>Tax (0%)</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-200 border-t border-white/5 pt-2">
                <span>Total Charge</span>
                <span className="text-purple-300">$19.00</span>
              </div>
            </div>

            <button
              onClick={() => {
                setShowUpgradeModal(false);
                if (user) {
                  const updatedUser = {
                    ...user,
                    badges: Array.from(new Set([...(user.badges || []), 'Pro Coder']))
                  };
                  setUser(updatedUser);
                  alert('🎉 Upgrade successful! You are now a Pro Developer. "Pro Coder" badge added to your profile.');
                } else {
                  alert('🎉 Upgrade successful!');
                }
              }}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-500/25 transition-all"
            >
              Confirm Mock Payment
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
