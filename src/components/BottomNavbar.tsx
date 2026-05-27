/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, BookOpen, GraduationCap, FileText, User, Settings, Layers, Repeat } from 'lucide-react';

interface BottomNavbarProps {
  currentView: string;
  setView: (view: string) => void;
}

export default function BottomNavbar({ currentView, setView }: BottomNavbarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'vocab', label: 'Vocab', icon: BookOpen },
    { id: 'verbs', label: 'Verbs', icon: Repeat },
    { id: 'structure', label: 'Structure', icon: Layers },
    { id: 'grammar', label: 'Grammar', icon: GraduationCap },
    { id: 'reading', label: 'Reading', icon: FileText },
    { id: 'profile', label: 'Me', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 shadow-2xl z-40 flex justify-around py-2.5 pb-safe px-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentView === item.id || (item.id === 'vocab' && currentView === 'quiz');
        return (
          <button
            id={`bottom-nav-${item.id}`}
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex flex-col items-center gap-1 flex-1 py-1 transition-all rounded-lg ${
              isActive ? 'text-emerald-400' : 'text-slate-500'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-wide font-sans">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
