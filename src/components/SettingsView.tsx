/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Settings, Sliders, ToggleLeft, ToggleRight, Eye, Sun, 
  Moon, ChevronRight, Sparkles, Volume2, ShieldCheck, BellRing 
} from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (updates: Partial<AppSettings>) => void;
}

export default function SettingsView({ settings, onUpdateSettings }: SettingsViewProps) {
  const toggleKey = (key: keyof AppSettings) => {
    onUpdateSettings({
      [key]: !settings[key]
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Icon banner header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl flex items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>
        <div className="p-3 bg-teal-500/10 border border-teal-500/20 rounded-2xl text-teal-400">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-100 font-sans">Configurations Dashboard</h2>
          <p className="text-xs text-slate-400">Customize learning, display rules, layout visual styles, and mock notifications.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* SECTION 1: LEARNING CURRICULUM DISPLAY RULES */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
            <Eye className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm text-slate-100">Curriculum Viewing Rules</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Show Bengali */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">Bengali Script</h4>
                <p className="text-[10px] text-slate-400">Display standard script (বাংলা)</p>
              </div>
              <button onClick={() => toggleKey('showBengali')} className="text-emerald-400 cursor-pointer">
                {settings.showBengali ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
              </button>
            </div>

            {/* Show Transliteration */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">Phonetic Accents</h4>
                <p className="text-[10px] text-slate-400">Transliteration guide letters</p>
              </div>
              <button onClick={() => toggleKey('showTransliteration')} className="text-emerald-400 cursor-pointer">
                {settings.showTransliteration ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
              </button>
            </div>

            {/* Show English Meaning */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">English Meanings</h4>
                <p className="text-[10px] text-slate-400">Translation equivalents</p>
              </div>
              <button onClick={() => toggleKey('showEnglish')} className="text-emerald-400 cursor-pointer">
                {settings.showEnglish ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
              </button>
            </div>

            {/* Show Example Context */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">Example Sentences</h4>
                <p className="text-[10px] text-slate-400">Display sentence context blocks</p>
              </div>
              <button onClick={() => toggleKey('showExamples')} className="text-emerald-400 cursor-pointer">
                {settings.showExamples ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
              </button>
            </div>

            {/* Audio Controls */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">Pronunciation Audio Buttons</h4>
                <p className="text-[10px] text-slate-400">Speak triggers on cards</p>
              </div>
              <button onClick={() => toggleKey('showAudio')} className="text-emerald-400 cursor-pointer">
                {settings.showAudio ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
              </button>
            </div>

            {/* Autoplay */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">Autoplay Sound</h4>
                <p className="text-[10px] text-slate-400">Trigger vocal speak automatically</p>
              </div>
              <button onClick={() => toggleKey('autoplayAudio')} className="text-emerald-400 cursor-pointer">
                {settings.autoplayAudio ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
              </button>
            </div>
          </div>

          {/* Audio speed controls */}
          <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-3">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <label className="text-xs font-bold font-mono text-slate-300 uppercase">Text-to-Speech Vocal Pace speed</label>
            </div>
            <div className="flex gap-2">
              {([0.5, 0.75, 1.0, 1.25] as const).map(speed => (
                <button
                  key={speed}
                  onClick={() => onUpdateSettings({ audioSpeed: speed })}
                  className={`flex-1 py-2 text-center text-xs font-mono font-bold rounded-lg border transition-all cursor-pointer ${
                    settings.audioSpeed === speed 
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300' 
                      : 'bg-slate-900 border-slate-850 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {speed === 1.0 ? '1.0x (Normal)' : `${speed}x`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 2: THEME & DISPLAY ADAPTS */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
            <Sun className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm text-slate-100">Visuals & Layout Configurations</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Theme switcher */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">Theme Preference</h4>
                <p className="text-[10px] text-slate-400">Current visual vibe</p>
              </div>
              <div className="flex gap-1.5 font-mono text-[10px]">
                <button 
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className={`px-2 py-1 rounded border font-bold uppercase cursor-pointer ${
                    settings.theme === 'dark' ? 'bg-indigo-500/15 border-indigo-500 text-indigo-400' : 'bg-slate-900 border-slate-850 text-slate-500'
                  }`}
                >
                  Dark
                </button>
                <button 
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  style={{ display: 'none' }} /* Force Dark only system reference unless required */
                  className={`px-2 py-1 rounded border font-bold uppercase cursor-pointer ${
                    settings.theme === 'light' ? 'bg-indigo-500/15 border-indigo-500 text-indigo-400' : 'bg-slate-900 border-slate-850 text-slate-500'
                  }`}
                >
                  Light
                </button>
              </div>
            </div>

            {/* High Contrast */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">High Contrast Palette</h4>
                <p className="text-[10px] text-slate-400">Increase outline contrast</p>
              </div>
              <button onClick={() => toggleKey('highContrast')} className="text-emerald-400 cursor-pointer">
                {settings.highContrast ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
              </button>
            </div>

            {/* Animations EN/OFF */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">Interactive Animations</h4>
                <p className="text-[10px] text-slate-400">Fades and movement scales</p>
              </div>
              <button onClick={() => toggleKey('animationsEnabled')} className="text-emerald-400 cursor-pointer">
                {settings.animationsEnabled ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
              </button>
            </div>

            {/* Compact layout */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">Compact Dense Spacings</h4>
                <p className="text-[10px] text-slate-400">Reduce structural margin sizes</p>
              </div>
              <button onClick={() => toggleKey('compactLayout')} className="text-emerald-400 cursor-pointer">
                {settings.compactLayout ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
              </button>
            </div>
          </div>
        </div>

        {/* SECTION 3: MOCK NOTIFICATION SCHES */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
            <BellRing className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm text-slate-100">Notification Alerts (Synced)</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Daily review reminder */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">Daily Study Reminders</h4>
                <p className="text-[10px] text-slate-400">Push notifications for habits</p>
              </div>
              <button onClick={() => toggleKey('dailyNotification')} className="text-emerald-400 cursor-pointer">
                {settings.dailyNotification ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
              </button>
            </div>

            {/* Streak reminder */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-850">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">Streak Loss Warnings</h4>
                <p className="text-[10px] text-slate-400">Notify before daily reset occurs</p>
              </div>
              <button onClick={() => toggleKey('streakNotification')} className="text-emerald-400 cursor-pointer">
                {settings.streakNotification ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
              </button>
            </div>
          </div>
        </div>

        {/* Sync backup feedback indicator */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-850 flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold font-sans text-slate-200">Cross-Device Synchronization Complete</p>
            <p className="text-[10px] text-slate-400">All local toggles automatically back up and align to local metadata endpoints.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
