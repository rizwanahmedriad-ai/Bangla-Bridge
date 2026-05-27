/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, SlidersHorizontal, Volume2, Star, StarOff, 
  HelpCircle, Sparkles, BookOpen, AlertCircle, Play, 
  GraduationCap 
} from 'lucide-react';
import { Word, AppSettings } from '../types';
import { speakBengali } from '../utils/srs';

interface LearnViewProps {
  words: Word[];
  settings: AppSettings;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  onLaunchQuiz: (scopeWords: Word[]) => void;
}

export default function LearnView({ 
  words, 
  settings, 
  favorites, 
  toggleFavorite,
  onLaunchQuiz
}: LearnViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  
  // Audio state
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Derive categories dynamically
  const categories = ['All', ...Array.from(new Set(words.map(w => w.category)))];
  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  // Filter words
  const filteredWords = words.filter(word => {
    const matchesSearch = 
      word.bengali.toLowerCase().includes(search.toLowerCase()) ||
      word.english.toLowerCase().includes(search.toLowerCase()) ||
      word.translit.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || word.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'All' || word.difficulty === selectedDifficulty;
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const handleSpeak = async (word: Word) => {
    if (speakingId) return;
    setSpeakingId(word.id);
    await speakBengali(word.bengali, settings.audioSpeed);
    // Slight buffer for user clarity
    setTimeout(() => {
      setSpeakingId(null);
    }, 200);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Search and Filters Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search words by English, Bengali, or transliteration..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
            />
          </div>

          <div className="flex gap-2">
            {/* Quick action: Practice quiz */}
            <button
              onClick={() => onLaunchQuiz(filteredWords.length > 0 ? filteredWords.slice(0, 10) : words.slice(0, 10))}
              disabled={filteredWords.length === 0}
              className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 font-bold text-xs flex items-center gap-1.5 transition-all shadow shadow-emerald-500/10 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Practice Quiz (10)</span>
            </button>
          </div>
        </div>

        {/* Filter categories & difficulty */}
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Category:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg border font-medium transition-all cursor-pointer ${
                  selectedCategory === cat 
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs pt-2 border-t border-slate-800/50">
          <div className="flex items-center gap-1.5 text-slate-400">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Difficulty:</span>
          </div>
          <div className="flex gap-1.5">
            {difficulties.map(diff => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-3 py-1.5 rounded-lg border font-medium transition-all cursor pointer ${
                  selectedDifficulty === diff 
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid List of Vocabulary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredWords.map((word) => {
          const isFav = favorites.includes(word.id);
          return (
            <div 
              key={word.id}
              className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 hover:border-slate-700 hover:shadow-md transition-all flex flex-col justify-between group"
            >
              {/* Top Row: Category tag + Favorites button */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 uppercase font-mono">
                    {word.category}
                  </span>
                  <span className={`text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded-md ${
                    word.difficulty === 'Beginner' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    word.difficulty === 'Intermediate' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                    'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  } uppercase font-mono`}>
                    {word.difficulty}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => toggleFavorite(word.id)}
                    className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                      isFav 
                        ? 'bg-amber-500/15 border-amber-500/20 text-amber-400 hover:bg-amber-500/25' 
                        : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {isFav ? <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> : <StarOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Main Script Display Card */}
              <div className="space-y-1.5 py-2">
                {/* Bengali script */}
                {settings.showBengali && (
                  <h3 className="text-2xl font-bold font-sans text-white tracking-wide group-hover:text-emerald-400 transition-colors">
                    {word.bengali}
                  </h3>
                )}

                {/* Transliteration Guide */}
                {settings.showTransliteration && (
                  <p className="text-xs text-slate-400 font-mono italic">
                    {word.translit}
                  </p>
                )}

                {/* English Meanings */}
                {settings.showEnglish && (
                  <p className="text-sm font-semibold text-slate-200">
                    {word.english}
                  </p>
                )}
              </div>

              {/* Collapsible Example Sentence Area */}
              {settings.showExamples && (word.exampleBn || word.exampleEn) && (
                <div className="mt-3.5 pt-3.5 border-t border-slate-800/60 text-xs space-y-1 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/45">
                  <div className="text-[10px] font-mono font-bold text-slate-500 tracking-wider uppercase mb-1">Context Example:</div>
                  <p className="font-sans text-emerald-300/90 font-medium leading-relaxed">{word.exampleBn}</p>
                  <p className="font-mono text-[10px] text-slate-400 italic">{word.exampleTranslit}</p>
                  <p className="font-sans text-slate-300">{word.exampleEn}</p>
                </div>
              )}

              {/* Audio Pronunciation Control */}
              {settings.showAudio && (
                <div className="mt-4 pt-3 border-t border-slate-800/40 flex items-center justify-between">
                  {settings.showPronunciation && (
                    <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest bg-slate-950 px-2 py-0.5 rounded border border-slate-800/80">
                      SPEECH FORWARD
                    </span>
                  )}
                  <button
                    onClick={() => handleSpeak(word)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                      speakingId === word.id 
                        ? 'bg-slate-800 text-emerald-400 border-slate-700 animate-pulse' 
                        : 'bg-slate-950 text-slate-300 hover:text-slate-100 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Speak</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {filteredWords.length === 0 && (
          <div className="col-span-1 sm:col-span-2 text-center py-12 bg-slate-900 border border-slate-800 rounded-3xl space-y-2">
            <AlertCircle className="w-8 h-8 text-slate-600 mx-auto" />
            <h3 className="font-bold text-slate-400">No matching vocabulary found</h3>
            <p className="text-xs text-slate-500">Try adjusting your filters or typing another keyword!</p>
          </div>
        )}
      </div>
    </div>
  );
}
