/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Home, BookOpen, GraduationCap, FileText, PenTool, 
  Trophy, Settings, ShieldAlert, Cpu, User, Flame, 
  Sparkles, Check, ArrowRight, BookMarked, ToggleLeft, ToggleRight 
} from 'lucide-react';

import { UserProfile, AppSettings, Word, Sentence, SRSState } from './types';
import { INITIAL_WORDS, INITIAL_SENTENCES } from './data/languages';
import { calculateSM2, prewarmSpeech } from './utils/srs';

// Views
import Sidebar from './components/Sidebar';
import BottomNavbar from './components/BottomNavbar';
import DashboardView from './components/DashboardView';
import LearnView from './components/LearnView';
import QuizView from './components/QuizView';
import GrammarView from './components/GrammarView';
import ReadingView from './components/ReadingView';
import WritingView from './components/WritingView';
import ProfileView from './components/ProfileView';
import SettingsView from './components/SettingsView';
import LeaderboardView from './components/LeaderboardView';
import AdminView from './components/AdminView';
import ArchitectureView from './components/ArchitectureView';
import StructureLabView from './components/StructureLabView';
import VerbSystemView from './components/VerbSystemView';

// Fallback user state
const DEFAULT_USER: UserProfile = {
  id: 'guest_user_1',
  username: 'bengali_pioneer',
  displayName: 'Bengali Pioneer',
  email: 'learner@banglabridge.org',
  country: 'Bangladesh / Global',
  nativeLanguage: 'English',
  learningGoal: 'Travel',
  currentLevel: 'Complete Beginner',
  preferredStyle: 'Mixed',
  xp: 120,
  streak: 1,
  longestStreak: 1,
  wordsLearned: ['w1', 'w2'],
  sentencesLearned: ['s1'],
  lessonsCompleted: 0,
  dateJoined: new Date().toISOString(),
  profilePic: '',
  structuralMastery: {
    sov: 12,
    questions: 5,
    negation: 8,
    postpositions: 15,
    possession: 20,
    verbPlacement: 10,
    toBeOmission: 0,
    sentenceConstruction: 0
  },
  verbMastery: {
    presentTense: 15,
    pastTense: 0,
    futureTense: 0,
    continuousForms: 10,
    perfectForms: 0,
    habitualForms: 0,
    honorificUsage: 25,
    irregularVerbs: 5,
    conversationalVerbs: 18
  }
};

const DEFAULT_SETTINGS: AppSettings = {
  showBengali: true,
  showTransliteration: true,
  showEnglish: true,
  showWordByWord: true,
  showExamples: true,
  showAudio: true,
  showPronunciation: true,
  autoplayAudio: false,
  audioSpeed: 1.0,
  theme: 'dark',
  largeText: false,
  highContrast: false,
  compactLayout: false,
  animationsEnabled: true,
  dailyNotification: true,
  reviewNotification: true,
  streakNotification: true,
  achievementNotification: true
};

export default function App() {
  const [onboarded, setOnboarded] = useState<boolean>(false);
  const [onboardStep, setOnboardStep] = useState<number>(0);

  // App Master state
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [srsState, setSrsState] = useState<Record<string, SRSState>>({});

  // Curriculum State (Allow runtime edits via ADMIN)
  const [words, setWords] = useState<Word[]>(INITIAL_WORDS);
  const [sentences, setSentences] = useState<Sentence[]>(INITIAL_SENTENCES);

  // Router route
  const [activeView, setActiveView] = useState<string>('dashboard');

  // Active quiz session management
  const [activeQuizWords, setActiveQuizWords] = useState<Word[]>([]);

  // Grammar / Reading track state
  const [completedGrammar, setCompletedGrammar] = useState<string[]>([]);
  const [completedStories, setCompletedStories] = useState<string[]>([]);

  // Bootup init loading from storage
  useEffect(() => {
    try {
      const storedOnboard = localStorage.getItem('banglabridge_onboarded');
      if (storedOnboard === 'true') {
        setOnboarded(true);
      }

      const storedUser = localStorage.getItem('banglabridge_user_profile');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }

      const storedSettings = localStorage.getItem('banglabridge_settings');
      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      }

      const storedFav = localStorage.getItem('banglabridge_favorites');
      if (storedFav) {
        setFavorites(JSON.parse(storedFav));
      }

      const storedSRS = localStorage.getItem('banglabridge_srs');
      if (storedSRS) {
        setSrsState(JSON.parse(storedSRS));
      }

      const storedWords = localStorage.getItem('banglabridge_custom_words');
      if (storedWords) {
        setWords(JSON.parse(storedWords));
      }

      const storedSentences = localStorage.getItem('banglabridge_custom_sentences');
      if (storedSentences) {
        setSentences(JSON.parse(storedSentences));
      }

      const storedGrammar = localStorage.getItem('banglabridge_completed_grammar');
      if (storedGrammar) {
        setCompletedGrammar(JSON.parse(storedGrammar));
      }

      const storedStories = localStorage.getItem('banglabridge_completed_stories');
      if (storedStories) {
        setCompletedStories(JSON.parse(storedStories));
      }
    } catch (e) {
      console.error('Error loading initial localStorage values:', e);
    }

    // Eagerly pre-warm voice synthesiser to prevent any latencies on user trigger
    prewarmSpeech();
    
    // Web audio synthesis requires a user interaction gesture on mobile/desktop browsers,
    // so capture early interactions to pre-warm the engine instantly.
    const triggerPrewarm = () => {
      prewarmSpeech();
      // Remove listeners safely to retain minimal footprints
      window.removeEventListener('click', triggerPrewarm);
      window.removeEventListener('keydown', triggerPrewarm);
      window.removeEventListener('touchstart', triggerPrewarm);
    };
    
    window.addEventListener('click', triggerPrewarm);
    window.addEventListener('keydown', triggerPrewarm);
    window.addEventListener('touchstart', triggerPrewarm);
    
    return () => {
      window.removeEventListener('click', triggerPrewarm);
      window.removeEventListener('keydown', triggerPrewarm);
      window.removeEventListener('touchstart', triggerPrewarm);
    };
  }, []);

  // Save changes triggers
  const saveUserData = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    localStorage.setItem('banglabridge_user_profile', JSON.stringify(updatedUser));
  };

  const saveSettingsData = (updatedSettings: AppSettings) => {
    setSettings(updatedSettings);
    localStorage.setItem('banglabridge_settings', JSON.stringify(updatedSettings));
  };

  const saveFavoritesData = (updatedFav: string[]) => {
    setFavorites(updatedFav);
    localStorage.setItem('banglabridge_favorites', JSON.stringify(updatedFav));
  };

  const saveSrsData = (updatedSrs: Record<string, SRSState>) => {
    setSrsState(updatedSrs);
    localStorage.setItem('banglabridge_srs', JSON.stringify(updatedSrs));
  };

  // State mutation actions
  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    const next = { ...user, ...updates };
    saveUserData(next);
  };

  const handleUpdateSettings = (updates: Partial<AppSettings>) => {
    const next = { ...settings, ...updates };
    saveSettingsData(next);
  };

  const handleToggleFavorite = (wordId: string) => {
    let next: string[] = [];
    if (favorites.includes(wordId)) {
      next = favorites.filter(id => id !== wordId);
    } else {
      next = [...favorites, wordId];
    }
    saveFavoritesData(next);
  };

  const handleAddWord = (word: Word) => {
    const next = [...words, word];
    setWords(next);
    localStorage.setItem('banglabridge_custom_words', JSON.stringify(next));
  };

  const handleDeleteWord = (id: string) => {
    const next = words.filter(w => w.id !== id);
    setWords(next);
    localStorage.setItem('banglabridge_custom_words', JSON.stringify(next));
  };

  const handleAddSentence = (sentence: Sentence) => {
    const next = [...sentences, sentence];
    setSentences(next);
    localStorage.setItem('banglabridge_custom_sentences', JSON.stringify(next));
  };

  const handleDeleteSentence = (id: string) => {
    const next = sentences.filter(s => s.id !== id);
    setSentences(next);
    localStorage.setItem('banglabridge_custom_sentences', JSON.stringify(next));
  };

  const handleCompleteGrammar = (lessonId: string) => {
    if (completedGrammar.includes(lessonId)) return;
    const next = [...completedGrammar, lessonId];
    setCompletedGrammar(next);
    localStorage.setItem('banglabridge_completed_grammar', JSON.stringify(next));
    handleGainXP(50, `Completed grammar unit ${lessonId}`);
  };

  const handleCompleteStory = (storyId: string) => {
    if (completedStories.includes(storyId)) return;
    const next = [...completedStories, storyId];
    setCompletedStories(next);
    localStorage.setItem('banglabridge_completed_stories', JSON.stringify(next));
    handleGainXP(40, `Finished reading passage ${storyId}`);
  };

  const handleGainXP = (amt: number, details: string) => {
    const nextProfile = {
      ...user,
      xp: user.xp + amt,
      lessonsCompleted: user.lessonsCompleted + 1
    };
    saveUserData(nextProfile);
  };

  // Calculate SRS Review counts
  const getReviewsDue = (): Word[] => {
    const now = new Date();
    return words.filter(word => {
      const state = srsState[word.id];
      if (!state) return false; // not learned yet
      const due = new Date(state.dueDate);
      return due <= now;
    });
  };

  const reviewsDue = getReviewsDue();

  // Onboarding setup finish
  const handleOnboardingComplete = (onboardData: Partial<UserProfile>) => {
    const finalProfile: UserProfile = {
      ...DEFAULT_USER,
      ...onboardData,
      dateJoined: new Date().toISOString()
    };
    saveUserData(finalProfile);
    setOnboarded(true);
    localStorage.setItem('banglabridge_onboarded', 'true');
    setActiveView('dashboard');
  };

  const handleResetProgress = () => {
    localStorage.clear();
    setUser(DEFAULT_USER);
    setSettings(DEFAULT_SETTINGS);
    setFavorites([]);
    setSrsState({});
    setCompletedGrammar([]);
    setCompletedStories([]);
    setOnboarded(false);
    setOnboardStep(0);
  };

  const handleLaunchQuiz = (scopeWords: Word[]) => {
    setActiveQuizWords(scopeWords);
    setActiveView('quiz');
  };

  // Quiz end SRS calculator
  const handleFinishQuiz = (
    score: number, 
    total: number, 
    xpGained: number, 
    history: { wordId: string; correct: boolean }[]
  ) => {
    // 1. Calculate and update Spaced Repetition profiles
    const nextSrs = { ...srsState };
    const newlyLearnedWordIds: string[] = [];

    history.forEach(item => {
      const existing = nextSrs[item.wordId];
      // quality: 5 if correct, 1 if incorrect
      const quality = item.correct ? 5 : 1;
      const updated = calculateSM2(quality, existing, item.wordId);
      nextSrs[item.wordId] = updated;

      if (!user.wordsLearned.includes(item.wordId)) {
        newlyLearnedWordIds.push(item.wordId);
      }
    });

    saveSrsData(nextSrs);

    // 2. Award XP and save profiles
    const nextLearnedSet = Array.from(new Set([...user.wordsLearned, ...newlyLearnedWordIds]));
    
    const updatedProfile: UserProfile = {
      ...user,
      xp: user.xp + xpGained,
      wordsLearned: nextLearnedSet,
      lessonsCompleted: user.lessonsCompleted + 1,
      streak: user.streak === 0 ? 1 : user.streak, // simulate active streak increments
      longestStreak: Math.max(user.longestStreak, user.streak === 0 ? 1 : user.streak)
    };

    saveUserData(updatedProfile);
    setActiveView('dashboard');
    alert(`Quiz completed! You scored ${score}/${total} and gained +${xpGained} XP! Spaced Repetition parameters updated successfully.`);
  };

  // ACTIVE VEWS ROUTER
  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <DashboardView
            user={user}
            settings={settings}
            reviewsDueCount={reviewsDue.length}
            completedToday={user.lessonsCompleted > 0}
            onStartLesson={() => handleLaunchQuiz(words.slice(0, 10))}
            onStartSRSReview={() => handleLaunchQuiz(reviewsDue)}
            setView={setActiveView}
          />
        );
      case 'vocab':
        return (
          <LearnView
            words={words}
            settings={settings}
            favorites={favorites}
            toggleFavorite={handleToggleFavorite}
            onLaunchQuiz={handleLaunchQuiz}
          />
        );
      case 'quiz':
        return (
          <QuizView
            quizWords={activeQuizWords}
            settings={settings}
            onFinishQuiz={handleFinishQuiz}
            onCancel={() => setActiveView('dashboard')}
          />
        );
      case 'structure':
        return (
          <StructureLabView
            user={user}
            onUpdateProfile={handleUpdateProfile}
            onGainXP={handleGainXP}
          />
        );
      case 'verbs':
        return (
          <VerbSystemView
            user={user}
            onUpdateProfile={handleUpdateProfile}
            onGainXP={handleGainXP}
          />
        );
      case 'grammar':
        return (
          <GrammarView
            completedLessons={completedGrammar}
            onCompleteLesson={handleCompleteGrammar}
            onGainXP={handleGainXP}
          />
        );
      case 'reading':
        return (
          <ReadingView
            completedStories={completedStories}
            onCompleteStory={handleCompleteStory}
            onGainXP={handleGainXP}
          />
        );
      case 'writing':
        return <WritingView onGainXP={handleGainXP} />;
      case 'profile':
        return (
          <ProfileView
            user={user}
            onUpdateProfile={handleUpdateProfile}
            onResetProgress={handleResetProgress}
          />
        );
      case 'settings':
        return (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
          />
        );
      case 'leaderboard':
        return <LeaderboardView user={user} />;
      case 'admin':
        return (
          <AdminView
            words={words}
            sentences={sentences}
            onAddWord={handleAddWord}
            onDeleteWord={handleDeleteWord}
            onAddSentence={handleAddSentence}
            onDeleteSentence={handleDeleteSentence}
          />
        );
      case 'architecture':
        return <ArchitectureView />;
      default:
        return <div className="text-white p-6">Constructing requested view parameters...</div>;
    }
  };

  // Onboarding screens
  if (!onboarded) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12 antialiased">
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950/20 via-slate-950 to-emerald-950/25 pointer-events-none"></div>
        
        <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-8 shadow-2xl">
          {/* Brand Logo */}
          <div className="flex items-center gap-3.5 justify-center border-b border-slate-850 pb-5">
            <div className="w-12 h-12 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-2xl flex items-center justify-center font-bold text-slate-950 text-xl shadow-lg border border-emerald-400/20">
              বব্রি
            </div>
            <div className="text-left">
              <h1 className="font-extrabold text-xl md:text-2xl text-white tracking-tight leading-none">BanglaBridge</h1>
              <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-400 uppercase">Interactive PWA Bengali Coach</span>
            </div>
          </div>

          {/* STEP 0: Guest Registrations */}
          {onboardStep === 0 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="space-y-2 text-center">
                <span className="text-[10px] font-mono bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded text-indigo-400 font-bold uppercase">GUEST GATEWAY</span>
                <h3 className="font-bold text-lg text-slate-100">Claim your Guest Learner Account</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">Skip lengthy forms! Enter a name to establish a persistent study track automatically.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2 text-xs text-left">
                  <label id="displayName-label" className="text-slate-400 font-mono font-bold block uppercase">YOUR CHOSEN NAME</label>
                  <input
                    aria-labelledby="displayName-label"
                    type="text"
                    required
                    placeholder="e.g. Joy Shundor"
                    value={user.displayName}
                    onChange={(e) => handleUpdateProfile({ displayName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-slate-100 placeholder-slate-650 focus:outline-none focus:border-emerald-500 text-sm"
                  />
                </div>

                <div className="space-y-2 text-xs text-left">
                  <label id="username-label" className="text-slate-400 font-mono font-bold block uppercase">SYSTEM USERNAME</label>
                  <input
                    aria-labelledby="username-label"
                    type="text"
                    required
                    placeholder="e.g. joy_bengali_pioneer"
                    value={user.username}
                    onChange={(e) => handleUpdateProfile({ username: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-slate-100 placeholder-slate-650 focus:outline-none focus:border-emerald-500 text-xs font-mono"
                  />
                </div>
              </div>

              <button
                id="onboarding-next-step-0-btn"
                onClick={() => setOnboardStep(1)}
                disabled={!user.displayName || !user.username}
                className="w-full flex items-center justify-center gap-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold py-3.5 px-6 rounded-xl text-sm transition-all"
              >
                <span>Continue Onboarding</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 1: Goal Select */}
          {onboardStep === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="space-y-2 text-center row">
                <span className="text-[10px] font-mono bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded text-indigo-400 font-bold uppercase">MOTIVATIONS</span>
                <h3 className="font-bold text-lg text-slate-100">What is your Bengali learning goal?</h3>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {([
                  { id: 'Travel', label: 'Travel Essentials', desc: 'Survival greetings & transportation keywords' },
                  { id: 'Family', label: 'Family & Marriage', desc: 'Conjugations to converse with spouse, relatives' },
                  { id: 'Heritage', label: 'Heritage Language', desc: 'Preserving connections to ancestral roots' },
                  { id: 'Work', label: 'Business & Office', desc: 'Formal retail, exchange, and contracts speech' },
                  { id: 'General', label: 'General Curiosity', desc: 'Simply exploring phonetic secular linguistic traits' }
                ] as const).map(goal => {
                  const isS = user.learningGoal === goal.id;
                  return (
                    <button
                      id={`onboarding-goal-${goal.id}`}
                      key={goal.id}
                      onClick={() => handleUpdateProfile({ learningGoal: goal.id })}
                      className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isS 
                          ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300' 
                          : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <h4 className="text-xs font-bold leading-tight">{goal.label}</h4>
                      <p className="text-[10px] text-slate-500 leading-snug">{goal.desc}</p>
                    </button>
                  );
                })}
              </div>

              <button
                id="onboarding-next-step-1-btn"
                onClick={() => setOnboardStep(2)}
                className="w-full flex items-center justify-center gap-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold py-3.5 px-6 rounded-xl text-sm transition-all"
              >
                <span>Next Setup</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 2: Level Select */}
          {onboardStep === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="space-y-2 text-center">
                <span className="text-[10px] font-mono bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded text-indigo-400 font-bold uppercase">PROFICIENCY</span>
                <h3 className="font-bold text-lg text-slate-100">Select your existing level</h3>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {([
                  { id: 'Complete Beginner', label: 'Complete Beginner', desc: 'First time seeing Bengali letters' },
                  { id: 'Beginner', label: 'Beginner', desc: 'Understand Hello, Mom, Dad basics' },
                  { id: 'Intermediate', label: 'Intermediate', desc: 'Can order food but lag on verbs conjugations' },
                  { id: 'Advanced', label: 'Advanced Scholars', desc: 'Grasp tenses but seek native sentence models' }
                ] as const).map(lvl => {
                  const isS = user.currentLevel === lvl.id;
                  return (
                    <button
                      id={`onboarding-level-${lvl.id.replace(' ', '_')}`}
                      key={lvl.id}
                      onClick={() => handleUpdateProfile({ currentLevel: lvl.id })}
                      className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isS 
                          ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300' 
                          : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <h4 className="text-xs font-bold leading-tight">{lvl.label}</h4>
                      <p className="text-[10px] text-slate-500 leading-snug">{lvl.desc}</p>
                    </button>
                  );
                })}
              </div>

              <button
                id="onboarding-next-step-2-btn"
                onClick={() => setOnboardStep(3)}
                className="w-full flex items-center justify-center gap-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold py-3.5 px-6 rounded-xl text-sm transition-all"
              >
                <span>Next Setup</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 3: Learning Style select */}
          {onboardStep === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="space-y-2 text-center">
                <span className="text-[10px] font-mono bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded text-indigo-400 font-bold uppercase">METHODOLOGY</span>
                <h3 className="font-bold text-lg text-slate-100">Preferred Learning Style</h3>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {([
                  { id: 'Reading', label: 'Reading & Sight Comprehension', desc: 'Prioritize script character mapping and text logs' },
                  { id: 'Listening', label: 'Aural Speech & Accents', desc: 'Prioritize text-to-speech feedback audio speed checks' },
                  { id: 'Mixed', label: 'Mixed Curriculum Track', desc: 'Balanced quizzes, dictation scribble pads' }
                ] as const).map(style => {
                  const isS = user.preferredStyle === style.id;
                  return (
                    <button
                      id={`onboarding-style-${style.id}`}
                      key={style.id}
                      onClick={() => handleUpdateProfile({ preferredStyle: style.id as any })}
                      className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isS 
                          ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300' 
                          : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <h4 className="text-xs font-bold leading-tight">{style.label}</h4>
                      <p className="text-[10px] text-slate-500 leading-snug">{style.desc}</p>
                    </button>
                  );
                })}
              </div>

              <button
                id="onboarding-complete-btn"
                onClick={() => handleOnboardingComplete(user)}
                className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-500 text-slate-950 font-bold py-4 px-6 rounded-xl text-sm transition-all shadow-lg hover:shadow-emerald-500/15"
              >
                <Check className="w-5 h-5" />
                <span>Begin Learning Bangla!</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // STANDARD LOGGED IN SHELL DESIGN
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col md:flex-row antialiased">
      {/* 1. Permanent Desktop Sidebar */}
      <Sidebar 
        currentView={activeView} 
        setView={setActiveView} 
        user={user} 
      />

      {/* 2. Scrollable View Area container */}
      <main className="flex-1 overflow-y-auto px-4 py-6 md:p-8 space-y-6 pb-24 md:pb-8">
        
        {/* Mobile Header Banner */}
        <div className="flex justify-between items-center md:hidden border-b border-slate-855 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-slate-950 text-sm">
              বব্রি
            </div>
            <h1 className="font-extrabold text-sm text-white tracking-wide leading-none">BanglaBridge</h1>
          </div>

          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
            <span className="text-xs font-mono font-bold text-slate-300 pr-1">{user.streak} days</span>
          </div>
        </div>

        {/* Dynamic Inner View Renderer */}
        {renderActiveView()}
      </main>

      {/* 3. Mobile Navigation Dock bar */}
      <BottomNavbar 
        currentView={activeView} 
        setView={setActiveView} 
      />
    </div>
  );
}

