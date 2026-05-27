/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Flame, Award, BookOpen, Clock, Play, CheckCircle2, 
  ArrowRight, ShieldAlert, Sparkles, AlertCircle, BarChart3 
} from 'lucide-react';
import { UserProfile, AppSettings } from '../types';

interface DashboardViewProps {
  user: UserProfile;
  settings: AppSettings;
  reviewsDueCount: number;
  completedToday: boolean;
  onStartLesson: () => void;
  onStartSRSReview: () => void;
  setView: (view: string) => void;
}

export default function DashboardView({
  user,
  settings,
  reviewsDueCount,
  completedToday,
  onStartLesson,
  onStartSRSReview,
  setView
}: DashboardViewProps) {
  // Determine level rank title
  const getLevelTitle = (xp: number) => {
    if (xp >= 5000) return 'Expert';
    if (xp >= 3000) return 'Fluent';
    if (xp >= 1500) return 'Communicator';
    if (xp >= 800) return 'Speaker';
    if (xp >= 450) return 'Explorer';
    if (xp >= 150) return 'Learner';
    return 'Beginner';
  };

  const levelTitle = getLevelTitle(user.xp);
  
  // Progress to next rank
  const getXpBenchmarks = (xp: number) => {
    const limits = [0, 150, 450, 800, 1500, 3000, 5000, 10000];
    const currentLimitIndex = limits.findIndex((l, index) => xp < l || index === limits.length - 1) - 1;
    const base = limits[currentLimitIndex] || 0;
    const target = limits[currentLimitIndex + 1] || 10000;
    const progress = Math.min(100, Math.max(0, ((xp - base) / (target - base)) * 100));
    return { base, target, progress };
  };

  const { target: nextXpTarget, progress: levelPct } = getXpBenchmarks(user.xp);

  // Daily learning quote
  const dailyTip = {
    title: 'Did you know?',
    text: 'Bengali (Bangla) has a rich, modern, and deeply secular history. The preservation of the Bengali language was the core driver of the 1952 Language Movement in Dhaka (Language Martyrs Day), which inspired UNESCO to declare February 21st as International Mother Language Day!'
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Banner / Welcome Greeting */}
      <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-6 md:p-8 shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50/40 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/50 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              GUEST ACCOUNT ONLINE
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800 font-sans">
              হ্যালো / আসসালামু আলাইকুম, <span className="text-emerald-600">{user.displayName || user.username}</span>!
            </h2>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              Your goal is <strong className="text-slate-800 font-semibold">{user.learningGoal}</strong>. Let's make progress on your {user.currentLevel.toLowerCase()} track today!
            </p>
          </div>

          <div className="flex gap-4">
            <button
              id="dashboard-start-lesson-btn"
              onClick={onStartLesson}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-6 py-3.5 rounded-xl shadow-xl shadow-emerald-100 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white text-white" />
              <span>Continue Lesson</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Key Tracker Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Streak */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-3.5 shadow-sm">
          <div className="w-11 h-11 bg-orange-500/10 border border-orange-500/20 rounded-xl flex items-center justify-center">
            <Flame className="w-5 h-5 text-orange-500 fill-orange-500 animate-pulse" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-mono uppercase tracking-wider">Active Streak</div>
            <div className="text-lg font-bold text-slate-100 font-mono">{user.streak} <span className="text-xs font-normal text-slate-400">days</span></div>
          </div>
        </div>

        {/* XP Points */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-3.5 shadow-sm">
          <div className="w-11 h-11 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center">
            <Award className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-mono uppercase tracking-wider">Total XP</div>
            <div className="text-lg font-bold text-slate-100 font-mono">{user.xp}</div>
          </div>
        </div>

        {/* Words Learned */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-3.5 shadow-sm">
          <div className="w-11 h-11 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-mono uppercase tracking-wider">Words Mastered</div>
            <div className="text-lg font-bold text-slate-100 font-mono">{user.wordsLearned.length}</div>
          </div>
        </div>

        {/* Sentences Mastered */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-3.5 shadow-sm">
          <div className="w-11 h-11 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center">
            <Clock className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-mono uppercase tracking-wider">Sentences</div>
            <div className="text-lg font-bold text-slate-100 font-mono">{user.sentencesLearned.length}</div>
          </div>
        </div>
      </div>

      {/* Main Row: Progress Left, Right Review Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Career Level Rank progress & Daily target progress */}
        <div className="md:col-span-2 space-y-6">
          {/* Skill Title & Milestone Progess */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-100">Learning Milestone</h3>
                <p className="text-xs text-slate-400">XP required to unlock new proficiency titles</p>
              </div>
              <span className="bg-indigo-500/15 border border-indigo-500/20 px-2.5 py-1 rounded-lg text-xs font-bold text-indigo-400 font-mono">
                {levelTitle}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-300 font-mono">
                <span>{user.xp} XP current</span>
                <span>{nextXpTarget} XP target</span>
              </div>
              {/* Custom SVG/Tailwind Progress bar */}
              <div className="w-full bg-slate-950 h-3.5 rounded-full overflow-hidden border border-slate-800 p-[2px]">
                <div 
                  className="bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500 h-full rounded-full transition-all duration-700"
                  style={{ width: `${levelPct}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Core Daily Checklist Tracker */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-100">Daily Study Circle</h3>
                <p className="text-xs text-slate-400">Complete curriculum blocks reset daily</p>
              </div>
              {completedToday && (
                <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-lg">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div 
                onClick={() => setView('vocab')} 
                className="p-3.5 rounded-xl bg-slate-950 hover:bg-slate-950/70 border border-slate-800 flex items-center justify-between cursor-pointer group transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${user.wordsLearned.length > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                    {user.wordsLearned.length > 0 ? <CheckCircle2 className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200 group-hover:text-emerald-400 transition-colors">Study Category Words</h4>
                    <p className="text-[10px] text-slate-400">At least 10 basic terms needed</p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-slate-500 group-hover:text-slate-300">{Math.min(10, user.wordsLearned.length)}/10</span>
              </div>

              <div 
                onClick={() => setView('grammar')} 
                className="p-3.5 rounded-xl bg-slate-950 hover:bg-slate-950/70 border border-slate-800 flex items-center justify-between cursor-pointer group transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${user.lessonsCompleted > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                    {user.lessonsCompleted > 0 ? <CheckCircle2 className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200 group-hover:text-emerald-400 transition-colors">Finish Grammar Quiz</h4>
                    <p className="text-[10px] text-slate-400">Conjugation rules & structure</p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-slate-500 group-hover:text-slate-300">{user.lessonsCompleted > 0 ? '1' : '0'}/1</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: SRS spaced repetition counts & custom tips */}
        <div className="space-y-6">
          {/* Spaced Repetition (SRS) Status Indicator card */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
                <BarChart3 className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Flashcard Review</h3>
                <p className="text-[11px] text-slate-400">SuperMemo SM-2 smart intervals</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold font-mono text-white">{reviewsDueCount}</div>
                <div className="text-[10px] text-slate-400">words need recall review</div>
              </div>
              <button
                disabled={reviewsDueCount === 0}
                onClick={onStartSRSReview}
                className={`text-xs font-bold px-4 py-2 rounded-lg py-2 transition-all ${
                  reviewsDueCount > 0 
                    ? 'bg-orange-500 hover:bg-orange-400 text-slate-950 shadow shadow-orange-500/20 active:scale-[0.97] cursor-pointer' 
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                Review Now
              </button>
            </div>
          </div>

          {/* Daily Cultural Historical Context Note */}
          <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-2.5">
            <span className="text-[10px] uppercase font-bold text-amber-500 font-mono tracking-wider">{dailyTip.title}</span>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">{dailyTip.text}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
