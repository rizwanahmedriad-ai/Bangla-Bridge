/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Home, BookOpen, GraduationCap, FileText, PenTool, 
  Trophy, Settings, ShieldAlert, Cpu, User, Flame, 
  Layers, Repeat
} from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  user: UserProfile;
}

export default function Sidebar({ currentView, setView, user }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'vocab', label: 'Vocabulary', icon: BookOpen },
    { id: 'verbs', label: 'Verb Conjugation', icon: Repeat },
    { id: 'structure', label: 'Sentence Lab', icon: Layers },
    { id: 'grammar', label: 'Grammar', icon: GraduationCap },
    { id: 'reading', label: 'Reading', icon: FileText },
    { id: 'writing', label: 'Writing', icon: PenTool },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'admin', label: 'Admin Panel', icon: ShieldAlert },
    { id: 'architecture', label: 'Developer Docs', icon: Cpu },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 text-slate-100 min-h-screen sticky top-0">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-xl flex items-center justify-center font-bold text-slate-900 text-lg shadow-lg">
          বব্রি
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
            BanglaBridge
          </h1>
          <p className="text-[10px] text-slate-400 font-mono tracking-wider">BANGLADESH LEARNING</p>
        </div>
      </div>

      {/* User Stats Summary */}
      <div className="p-4 mx-4 my-3 bg-slate-950/50 hover:bg-slate-950/80 transition-all rounded-xl border border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500 fill-orange-500 animate-pulse" />
          <div>
            <div className="text-xs text-slate-400 font-medium">Daily Streak</div>
            <div className="text-sm font-bold text-slate-200">
              {user.streak} {user.streak === 1 ? 'day' : 'days'}
            </div>
          </div>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg text-right">
          <div className="text-[10px] text-emerald-400 uppercase font-bold">XP</div>
          <div className="text-xs font-bold text-slate-100">{user.xp}</div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id || (item.id === 'vocab' && currentView === 'quiz');
          return (
            <button
              id={`sidebar-nav-${item.id}`}
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all group ${
                isActive 
                  ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/5 text-emerald-400 border-l-4 border-emerald-500 pl-3 shadow-md' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 pl-4'
              }`}
            >
              <Icon className={`w-4.5 h-4.5 transition-colors ${
                isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-300'
              }`} />
              <span>{item.label}</span>
              {item.id === 'architecture' && (
                <span className="ml-auto text-[9px] font-mono bg-blue-500/15 border border-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded uppercase font-bold tracking-widest">
                  DDL
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800 text-slate-500 text-[11px] text-center font-mono">
        v1.0.0 • Offline Persistence
      </div>
    </aside>
  );
}
