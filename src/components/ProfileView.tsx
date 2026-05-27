/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  User, Mail, Globe, Sparkles, Award, BarChart3, 
  Settings2, RefreshCw, PenTool, Check, Trash2, ShieldAlert 
} from 'lucide-react';
import { UserProfile, Achievement } from '../types';
import { INITIAL_ACHIEVEMENTS } from '../data/languages';

interface ProfileViewProps {
  user: UserProfile;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onResetProgress: () => void;
}

export default function ProfileView({ user, onUpdateProfile, onResetProgress }: ProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user.displayName);
  const [username, setUsername] = useState(user.username);
  const [country, setCountry] = useState(user.country);
  const [learningGoal, setLearningGoal] = useState(user.learningGoal);
  const [currentLevel, setCurrentLevel] = useState(user.currentLevel);
  const [preferredStyle, setPreferredStyle] = useState(user.preferredStyle);

  const handleUpdate = () => {
    onUpdateProfile({
      displayName,
      username,
      country,
      learningGoal,
      currentLevel,
      preferredStyle
    });
    setIsEditing(false);
  };

  // Evaluate which achievements are actually unlocked by user metrics
  const evaluateAchievements = (): (Achievement & { unlocked: boolean })[] => {
    return INITIAL_ACHIEVEMENTS.map(ach => {
      let currentVal = 0;
      if (ach.requirement.type === 'xp') currentVal = user.xp;
      else if (ach.requirement.type === 'streak') currentVal = user.streak;
      else if (ach.requirement.type === 'words') currentVal = user.wordsLearned.length;
      else if (ach.requirement.type === 'sentences') currentVal = user.sentencesLearned.length;
      else if (ach.requirement.type === 'lessons') currentVal = user.lessonsCompleted;
      else if (ach.requirement.type === 'quiz') currentVal = user.lessonsCompleted; // fallback

      const unlocked = currentVal >= ach.requirement.value;
      return { ...ach, unlocked };
    });
  };

  const achievements = evaluateAchievements();
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Upper Profile Info Card */}
      <div className="relative overflow-hidden bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
          {/* Avatar Container */}
          <div className="relative group shrink-0">
            <div className="w-24 h-24 bg-gradient-to-tr from-emerald-500 to-indigo-600 rounded-2xl flex items-center justify-center font-bold text-white text-3xl shadow-xl border-2 border-slate-800">
              {user.displayName ? user.displayName.slice(0, 2).toUpperCase() : user.username.slice(0,2).toUpperCase()}
            </div>
          </div>

          <div className="text-center sm:text-left space-y-1.5 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">{user.displayName || user.username}</h2>
              <span className="inline-block sm:ml-2 text-[10px] font-mono font-bold bg-indigo-500/15 border border-indigo-500/25 px-2 py-0.5 rounded text-indigo-400 self-center">
                ROLE: GUEST SCHOLAR
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              @{user.username} • Joined {new Date(user.dateJoined).toLocaleDateString()}
            </p>

            <div className="flex flex-wrap justify-center sm:justify-start gap-4 pt-2 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-emerald-400" />
                <span>Goal: <strong>{user.learningGoal}</strong></span>
              </span>
              <span className="flex items-center gap-1.5">
                <User className="w-4 h-4 text-emerald-400" />
                <span>Level: <strong>{user.currentLevel}</strong></span>
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 text-xs font-bold border border-slate-800 bg-slate-950 hover:bg-slate-850 text-slate-300 rounded-xl transition-all cursor-pointer"
          >
            {isEditing ? 'Close Editor' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {/* Edit Profile Panel */}
      {isEditing && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl space-y-4 animate-slideDown">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Settings2 className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm text-slate-100">Update Profile Particulars</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 text-xs">
              <label className="text-slate-400 font-mono font-bold uppercase">Display Name</label>
              <input 
                type="text" 
                value={displayName} 
                onChange={e => setDisplayName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 text-xs focus:outline-none focus:border-emerald-500" 
              />
            </div>
            <div className="space-y-1.5 text-xs">
              <label className="text-slate-400 font-mono font-bold uppercase">Username</label>
              <input 
                type="text" 
                value={username} 
                onChange={e => setUsername(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 text-xs focus:outline-none focus:border-emerald-500" 
              />
            </div>
            <div className="space-y-1.5 text-xs">
              <label className="text-slate-400 font-mono font-bold uppercase">Country of Origin</label>
              <input 
                type="text" 
                value={country} 
                onChange={e => setCountry(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 text-xs focus:outline-none focus:border-emerald-500" 
              />
            </div>
            <div className="space-y-1.5 text-xs">
              <label className="text-slate-400 font-mono font-bold uppercase">Learning Target</label>
              <select 
                value={learningGoal} 
                onChange={e => setLearningGoal(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 text-xs focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="Travel">Travel Essentials</option>
                <option value="Family">Family Communication</option>
                <option value="Heritage">Heritage / Diaspora Language</option>
                <option value="Work">Work / Professional Needs</option>
                <option value="Study">Academic / Study Essentials</option>
                <option value="General">General Leisure Interest</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              id="profile-save-btn"
              onClick={handleUpdate}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition-all shadow cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      )}

      {/* Statistics Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core Stats values */}
        <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center gap-1.5 border-b border-slate-850 pb-3">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm text-slate-100">Study Analytics Benchmarks</h3>
          </div>

          {/* Visual Custom SVG Stack Chart representing weekly hours or score accuracy */}
          <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl space-y-3.5">
            <div className="flex justify-between items-center text-xs text-slate-300">
              <span className="font-mono">PROFICIENCY RETENTION MATRICES</span>
              <span className="text-emerald-400 font-bold font-mono">88% Target Accuracy</span>
            </div>

            {/* Render a custom visual SVG line / polyline representation */}
            <div className="relative w-full h-32 bg-slate-900/60 rounded-xl overflow-hidden border border-slate-850 flex items-end px-4 pb-2">
              <svg className="absolute inset-0 w-full h-full p-2 text-emerald-500/25 pointer-events-none" viewBox="0 0 100 30" preserveAspectRatio="none">
                <path d="M 0 25 Q 20 5, 40 20 T 80 10 T 100 5 L 100 30 L 0 30 Z" fill="currentColor"></path>
                <polyline fill="none" stroke="#10b981" strokeWidth="1" points="0,25 20,10 40,20 60,8 80,15 100,5"></polyline>
              </svg>
              <div className="relative z-10 w-full flex justify-between text-[8px] font-mono text-slate-500">
                <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun (Active today)</span>
              </div>
            </div>
          </div>

          {/* Individual statistical keys */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl text-center space-y-0.5">
              <span className="text-[10px] text-slate-400 font-mono uppercase">Vocab Accuracy</span>
              <p className="text-lg font-bold text-white font-mono">92%</p>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl text-center space-y-0.5">
              <span className="text-[10px] text-slate-400 font-mono uppercase">Listening Score</span>
              <p className="text-lg font-bold text-white font-mono">85%</p>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl text-center space-y-0.5">
              <span className="text-[10px] text-slate-400 font-mono uppercase">Grammar Index</span>
              <p className="text-lg font-bold text-white font-mono">{user.lessonsCompleted * 10}%</p>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl text-center space-y-0.5">
              <span className="text-[10px] text-slate-400 font-mono uppercase">Letters Typed</span>
              <p className="text-lg font-bold text-white font-mono">48</p>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl text-center space-y-0.5">
              <span className="text-[10px] text-slate-400 font-mono uppercase">Continuous Active</span>
              <p className="text-lg font-bold text-white font-mono">{user.streak} days</p>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl text-center space-y-0.5">
              <span className="text-[10px] text-slate-400 font-mono uppercase">Lessons Completed</span>
              <p className="text-lg font-bold text-white font-mono">{user.lessonsCompleted}</p>
            </div>
          </div>
        </div>

        {/* Unlocked Achievements list */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <div className="flex items-center gap-1.5">
              <Award className="w-5 h-5 text-amber-500 fill-amber-500/20" />
              <h3 className="font-bold text-sm text-slate-100">Milestone Badges</h3>
            </div>
            <span className="text-[10px] font-mono bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded text-amber-500 font-bold">{unlockedCount}/{achievements.length}</span>
          </div>

          <div className="space-y-3.5 max-h-[20rem] overflow-y-auto pr-1">
            {achievements.map(ach => (
              <div 
                key={ach.id} 
                className={`p-3.5 rounded-xl border flex gap-3 transition-colors ${
                  ach.unlocked 
                    ? 'bg-amber-500/5 border-amber-500/15' 
                    : 'bg-slate-950/45 border-slate-900 opacity-60'
                }`}
              >
                <div className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center ${
                  ach.unlocked 
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                    : 'bg-slate-900 text-slate-600 border border-slate-850'
                }`}>
                  <Award className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className={`text-xs font-bold leading-tight ${ach.unlocked ? 'text-white' : 'text-slate-500'}`}>{ach.title}</h4>
                  <p className="text-[10px] text-slate-400 leading-snug">{ach.description}</p>
                  {ach.unlocked && <span className="text-[8px] font-bold font-mono text-emerald-400 uppercase tracking-widest block mt-1">Unlocked • +{ach.xpValue} XP</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Advanced operations: Reset Progress */}
      <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-3xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-xs font-bold text-red-400 flex items-center gap-1.5 uppercase font-mono">
            <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
            <span>Danger Management Corner</span>
          </h4>
          <p className="text-[11px] text-slate-400 leading-relaxed max-w-lg">Resetting deletes vocab card history, SRS repetitions, achievements, streaks and logs. This operation cannot be undone.</p>
        </div>
        <button
          onClick={() => {
            if (confirm('Are you absolutely sure you want to erase all learning histories and start fresh? This deletes streak progress, achievements, user-custom details, and review schedules.')) {
              onResetProgress();
            }
          }}
          className="px-4 py-2.5 bg-red-500/10 hover:bg-red-500 border border-red-500/20 hover:text-white rounded-xl text-xs font-bold text-red-400 transition-all shrink-0 cursor-pointer"
        >
          Reset Statistics
        </button>
      </div>
    </div>
  );
}
