/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShieldAlert, Plus, Trash2, Edit, CheckCircle2, 
  HelpCircle, Sparkles, Terminal, Activity, Users, Database 
} from 'lucide-react';
import { Word, Sentence } from '../types';

interface AdminViewProps {
  words: Word[];
  sentences: Sentence[];
  onAddWord: (word: Word) => void;
  onDeleteWord: (id: string) => void;
  onAddSentence: (sentence: Sentence) => void;
  onDeleteSentence: (id: string) => void;
}

interface ApiLog {
  timestamp: string;
  method: 'GET' | 'POST' | 'DELETE' | 'PUT';
  endpoint: string;
  status: number;
}

export default function AdminView({
  words,
  sentences,
  onAddWord,
  onDeleteWord,
  onAddSentence,
  onDeleteSentence
}: AdminViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'vocab' | 'sentences' | 'logs'>('vocab');

  // New word form state
  const [bengali, setBengali] = useState('');
  const [translit, setTranslit] = useState('');
  const [english, setEnglish] = useState('');
  const [category, setCategory] = useState('Greetings');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [exampleBn, setExampleBn] = useState('');
  const [exampleEn, setExampleEn] = useState('');
  const [wordFeedback, setWordFeedback] = useState<string | null>(null);

  // New sentence form state
  const [sentenceBn, setSentenceBn] = useState('');
  const [sentenceTrans, setSentenceTrans] = useState('');
  const [sentenceEn, setSentenceEn] = useState('');
  const [sentenceLevel, setSentenceLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [sentenceFeedback, setSentenceFeedback] = useState<string | null>(null);

  // REST API request log simulations
  const [apiLogs, setApiLogs] = useState<ApiLog[]>([
    { timestamp: '14:22:10', method: 'GET', endpoint: '/api/v1/vocabulary/', status: 200 },
    { timestamp: '14:22:15', method: 'GET', endpoint: '/api/v1/sentences/levels', status: 200 },
    { timestamp: '14:23:01', method: 'POST', endpoint: '/api/v1/user/stats/xp', status: 201 },
    { timestamp: '14:24:35', method: 'PUT', endpoint: '/api/v1/profile/sync', status: 200 }
  ]);

  const triggerApiLog = (method: 'GET' | 'POST' | 'DELETE' | 'PUT', endpoint: string, status: number) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString();
    setApiLogs(prev => [
      { timestamp: timeStr, method, endpoint, status },
      ...prev
    ]);
  };

  const handleCreateWord = () => {
    if (!bengali || !translit || !english) return;

    const newWord: Word = {
      id: `custom_w_${Date.now()}`,
      bengali,
      translit,
      english,
      category,
      difficulty,
      exampleBn,
      exampleEn,
      exampleTranslit: translit,
      tags: ['custom', category.toLowerCase()]
    };

    onAddWord(newWord);
    triggerApiLog('POST', `/api/v1/vocabulary/word/${newWord.id}`, 201);
    setWordFeedback(`Word "${bengali}" successfully pushed to the local cache!`);
    
    // reset form
    setBengali('');
    setTranslit('');
    setEnglish('');
    setExampleBn('');
    setExampleEn('');

    setTimeout(() => {
      setWordFeedback(null);
    }, 4000);
  };

  const handleCreateSentence = () => {
    if (!sentenceBn || !sentenceTrans || !sentenceEn) return;

    const newSentence: Sentence = {
      id: `custom_s_${Date.now()}`,
      bengali: sentenceBn,
      translit: sentenceTrans,
      english: sentenceEn,
      wordByWord: [],
      level: sentenceLevel,
      category: 'General'
    };

    onAddSentence(newSentence);
    triggerApiLog('POST', `/api/v1/sentences/sentence/${newSentence.id}`, 201);
    setSentenceFeedback(`Sentence "${sentenceEn}" pushed successfully!`);

    setSentenceBn('');
    setSentenceTrans('');
    setSentenceEn('');

    setTimeout(() => {
      setSentenceFeedback(null);
    }, 4000);
  };

  const handleRemoveWord = (id: string, bnText: string) => {
    onDeleteWord(id);
    triggerApiLog('DELETE', `/api/v1/vocabulary/word/${id}`, 200);
    alert(`Erase completed: "${bnText}"`);
  };

  const handleRemoveSentence = (id: string, sentenceText: string) => {
    onDeleteSentence(id);
    triggerApiLog('DELETE', `/api/v1/sentences/sentence/${id}`, 200);
    alert(`Erase completed: "${sentenceText}"`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl flex items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 animate-pulse">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-100 font-sans">CMS & Core Platform Admin</h2>
          <p className="text-xs text-slate-400">Content updates immediately bypass binaries. Add or prune dynamic cards dynamically!</p>
        </div>
      </div>

      {/* Internal sub-tabs */}
      <div className="bg-slate-950 p-2 border border-slate-850 rounded-2xl flex gap-1.5 max-w-md font-mono text-[11px] font-bold shadow-sm">
        <button
          onClick={() => setActiveSubTab('vocab')}
          className={`flex items-center gap-1 px-4 py-2 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'vocab' ? 'bg-red-500/15 border border-red-500/20 text-red-400' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>VOCABULARY CRUD (MOCK)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('sentences')}
          className={`flex items-center gap-1 px-4 py-2 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'sentences' ? 'bg-red-500/15 border border-red-500/20 text-red-400' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>SENTENCES CODE</span>
        </button>

        <button
          onClick={() => setActiveSubTab('logs')}
          className={`flex items-center gap-1 px-4 py-2 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'logs' ? 'bg-red-500/15 border border-red-500/20 text-red-400' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>API LOGGER logs</span>
        </button>
      </div>

      {/* RENDER DYNAMIC FORM DETAILS */}
      {activeSubTab === 'vocab' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Form input on left */}
          <div className="md:col-span-1 bg-slate-940 bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4">
            <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider font-mono">Create new Word item</h3>
            
            <div className="space-y-3.5 text-xs font-sans">
              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold block uppercase text-[10px]">Bengali characters</label>
                <input 
                  type="text" 
                  value={bengali} 
                  onChange={e => setBengali(e.target.value)} 
                  placeholder="e.g. বই"
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-slate-100 placeholder-slate-650" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold block uppercase text-[10px]">Accents Translit</label>
                <input 
                  type="text" 
                  value={translit} 
                  onChange={e => setTranslit(e.target.value)} 
                  placeholder="e.g. Boi"
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-slate-100 placeholder-slate-650" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold block uppercase text-[10px]">English Definition</label>
                <input 
                  type="text" 
                  value={english} 
                  onChange={e => setEnglish(e.target.value)} 
                  placeholder="e.g. Book"
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-slate-100 placeholder-slate-650" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold block uppercase text-[10px]">Lesson Category</label>
                <select 
                  value={category} 
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-slate-100 cursor-pointer"
                >
                  <option value="Greetings">Greetings</option>
                  <option value="Family">Family</option>
                  <option value="Food">Food & Meals</option>
                  <option value="Travel">Travel & Directions</option>
                  <option value="Numbers">Numbers</option>
                  <option value="Nature">Nature</option>
                  <option value="Culture">Culture</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold block uppercase text-[10px]">Difficulty Track</label>
                <select 
                  value={difficulty} 
                  onChange={e => setDifficulty(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-slate-100 cursor-pointer"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold block uppercase text-[10px]">Example (Bengali)</label>
                <input 
                  type="text" 
                  value={exampleBn} 
                  onChange={e => setExampleBn(e.target.value)} 
                  placeholder="e.g. নতুন বইটি খুব শিক্ষণীয়।"
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-slate-100 placeholder-slate-650" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold block uppercase text-[10px]">Example (English)</label>
                <input 
                  type="text" 
                  value={exampleEn} 
                  onChange={e => setExampleEn(e.target.value)} 
                  placeholder="e.g. The book is very educational."
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-slate-100 placeholder-slate-650" 
                />
              </div>

              {wordFeedback && (
                <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 font-bold block">
                  {wordFeedback}
                </div>
              )}

              <button
                id="admin-create-word-btn"
                onClick={handleCreateWord}
                className="w-full flex items-center justify-center gap-1.5 px-5 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Publish to DB</span>
              </button>
            </div>
          </div>

          {/* List display on right (md:col-span-2) */}
          <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4">
            <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider font-mono">Platform vocabulary inventory DB</h3>
            
            <div className="grid grid-cols-1 gap-2.5 max-h-[30rem] overflow-y-auto pr-1">
              {words.map(w => (
                <div key={w.id} className="p-3 bg-slate-950 border border-slate-850/80 rounded-xl flex items-center justify-between text-xs font-sans hover:border-slate-750 transition-colors">
                  <div className="space-y-0.5 pr-2">
                    <p className="text-base font-bold text-white tracking-wide">{w.bengali}</p>
                    <p className="font-mono text-[10px] text-slate-400 italic">{w.translit} • means {w.english}</p>
                    <span className="inline-block text-[8px] font-bold font-mono px-1.5 rounded uppercase tracking-widest bg-slate-900 border border-slate-850 text-slate-500">{w.category}</span>
                  </div>

                  <button
                    onClick={() => handleRemoveWord(w.id, w.bengali)}
                    className="p-2 bg-red-500/10 hover:bg-red-500 border border-red-500/10 hover:text-white rounded-lg text-red-500 transition-colors cursor-pointer"
                    title="Delete item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SENTENCES TAB */}
      {activeSubTab === 'sentences' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          <div className="md:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4">
            <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider font-mono">Create new Sentence item</h3>
            
            <div className="space-y-3.5 text-xs font-sans">
              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold block uppercase text-[10px]">Bengali Sentence</label>
                <input 
                  type="text" 
                  value={sentenceBn} 
                  onChange={e => setSentenceBn(e.target.value)} 
                  placeholder="e.g. আপনাদের দিনটি শুভ হোক"
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-slate-100 placeholder-slate-650" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold block uppercase text-[10px]">Accents Translit</label>
                <input 
                  type="text" 
                  value={sentenceTrans} 
                  onChange={e => setSentenceTrans(e.target.value)} 
                  placeholder="e.g. Apnader dinti shubho hok"
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-slate-100 placeholder-slate-650" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold block uppercase text-[10px]">English Equivalents</label>
                <input 
                  type="text" 
                  value={sentenceEn} 
                  onChange={e => setSentenceEn(e.target.value)} 
                  placeholder="e.g. Have a nice day"
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-slate-100 placeholder-slate-650" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold block uppercase text-[10px]">Proficency level</label>
                <select 
                  value={sentenceLevel} 
                  onChange={e => setSentenceLevel(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-slate-100 cursor-pointer"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              {sentenceFeedback && (
                <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 font-bold block">
                  {sentenceFeedback}
                </div>
              )}

              <button
                id="admin-create-sentence-btn"
                onClick={handleCreateSentence}
                className="w-full flex items-center justify-center gap-1.5 px-5 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Sentence</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4">
            <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider font-mono">Platform Sentences database</h3>
            
            <div className="grid grid-cols-1 gap-2.5 max-h-[30rem] overflow-y-auto pr-1">
              {sentences.map(s => (
                <div key={s.id} className="p-3 bg-slate-950 border border-slate-850/80 rounded-xl flex items-center justify-between text-xs font-sans hover:border-slate-750 transition-colors">
                  <div className="space-y-0.5 pr-2">
                    <p className="text-base font-bold text-white font-sans tracking-wide leading-relaxed">{s.bengali}</p>
                    <p className="font-mono text-[10px] text-slate-400 italic">{s.translit}</p>
                    <p className="text-xs text-slate-300">means: {s.english}</p>
                    <span className="inline-block text-[8px] font-bold font-mono px-1.5 rounded uppercase bg-slate-900 border border-slate-850 text-indigo-400 block mt-1">{s.level}</span>
                  </div>

                  <button
                    onClick={() => handleRemoveSentence(s.id, s.bengali)}
                    className="p-2 bg-red-500/10 hover:bg-red-500 border border-red-500/10 hover:text-white rounded-lg text-red-500 transition-colors cursor-pointer animate-fadeIn"
                    title="Delete item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* REST API LOGS */}
      {activeSubTab === 'logs' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4">
          <div className="flex items-center gap-1.5 justify-between">
            <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-red-500" /> Live REST API Request Proxy logs
            </h3>
            <button 
              onClick={() => setApiLogs([])}
              className="px-2 py-1 bg-slate-950 text-[9px] text-slate-400 hover:text-white rounded font-mono border border-slate-850 cursor-pointer"
            >
              Clear
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 font-mono text-xs text-green-400 space-y-2 max-h-[22rem] overflow-y-auto">
            {apiLogs.map((log, lIdx) => (
              <div key={lIdx} className="flex flex-col sm:flex-row sm:items-center gap-2 border-b border-slate-900/40 pb-2">
                <span className="text-slate-500">{log.timestamp}</span>
                <span className={`px-1.5 py-0.5 rounded font-bold uppercase text-[9px] ${
                  log.method === 'POST' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                  log.method === 'GET' ? 'bg-green-500/10 text-green-400 border border-green-500/25' :
                  'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>{log.method}</span>
                <span className="text-slate-300 font-medium">{log.endpoint}</span>
                <span className="sm:ml-auto text-slate-400 font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-850">STATUS {log.status}</span>
              </div>
            ))}

            {apiLogs.length === 0 && (
              <p className="text-slate-600 text-center py-6">Incoming connections standby...</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
