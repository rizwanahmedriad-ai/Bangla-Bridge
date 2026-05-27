/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  PenTool, Volume2, CheckCircle2, AlertCircle, 
  Trash2, ArrowRight, HelpCircle, Sparkles, Keyboard 
} from 'lucide-react';
import { speakBengali } from '../utils/srs';

interface WritingViewProps {
  onGainXP: (xp: number, details: string) => void;
}

interface WritingExercise {
  id: string;
  englishPrompt: string;
  correctBangla: string;
  phoneticPronunciation: string;
  hints: string;
}

const WRITING_DRILLS: WritingExercise[] = [
  { id: 'wd1', englishPrompt: "Write down the translation of: 'Mother'", correctBangla: "মা", phoneticPronunciation: "Ma", hints: "Starts with the letter 'M' equivalent (ম) and has an 'A' modifier sign (া)." },
  { id: 'wd2', englishPrompt: "Write down the translation of: 'Father'", correctBangla: "বাবা", phoneticPronunciation: "Baba", hints: "Composed of two identical clusters: consonant letter 'B' (ব) + 'kar' vowel sign 'Akar' (া)." },
  { id: 'wd3', englishPrompt: "Write down the translation of: 'Book'", correctBangla: "বই", phoneticPronunciation: "Boi", hints: "Composed of consonant letter 'B' (ব) followed by standalone independent vowel 'I' (ই)." },
  { id: 'wd4', englishPrompt: "Write down the translation of: 'Water' (Sanskrit lineage)", correctBangla: "জল", phoneticPronunciation: "Jol", hints: "Consonant 'J' (জ) followed by consonant 'L' (ল)." },
  { id: 'wd5', englishPrompt: "Write down the translation of: 'Fish'", correctBangla: "মাছ", phoneticPronunciation: "Mach", hints: "Letter 'M' (ম) + vowel 'Akar' (া) + palatal voiceless aspirate consonant 'Ch' (ছ)." }
];

export default function WritingView({ onGainXP }: WritingViewProps) {
  const [drillIdx, setDrillIdx] = useState(0);
  const drill = WRITING_DRILLS[drillIdx];

  const [inputText, setInputText] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Bengali keyboard layout groups
  const vowels = ['অ', 'আ', 'ই', 'ঈ', 'উ', 'ঊ', 'ঋ', 'এ', 'ঐ', 'অ', 'ও', 'ঔ'];
  const consonantsRow1 = ['ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ', 'ঝ', 'ঞ'];
  const consonantsRow2 = ['ট', 'ঠ', 'ড', 'ঢ', 'ণ', 'ত', 'থ', 'দ', 'ধ', 'ন'];
  const consonantsRow3 = ['প', 'ফ', 'ব', 'ভ', 'ম', 'য', 'র', 'ল', 'শ', 'ষ', 'স', 'হ'];
  const vowelSigns = [
    { label: 'া Akar (aa)', symbol: 'া' },
    { label: 'ি Ikar (i)', symbol: 'ি' },
    { label: 'ী Iikar (ii)', symbol: 'ী' },
    { label: 'ু Ukar (u)', symbol: 'ু' },
    { label: 'ূ Uukar (uu)', symbol: 'ূ' },
    { label: 'ে Ekar (e)', symbol: 'ে' },
    { label: 'ৈ Oikar (oi)', symbol: 'ৈ' },
    { label: 'ো Okar (o)', symbol: 'ো' },
    { label: 'ৌ Oukar (ou)', symbol: 'ৌ' }
  ];
  const extras = ['ৎ', 'ং', 'ঃ', 'ঁ', '।', 'ড়', 'ঢ়', 'য়'];

  const handleKeyPress = (char: string) => {
    if (isChecked) return;
    setInputText(prev => prev + char);
  };

  const handleDeleteLast = () => {
    if (isChecked) return;
    setInputText(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (isChecked) return;
    setInputText('');
  };

  const handleSpeakWord = () => {
    speakBengali(drill.correctBangla);
  };

  const handleVerify = () => {
    if (!inputText.trim()) return;
    
    const correct = inputText.trim() === drill.correctBangla;
    setIsCorrect(correct);
    setIsChecked(true);

    if (correct) {
      onGainXP(30, `Passed dictation typing write exercise: ${drill.correctBangla}`);
    }
  };

  const handleNextDrill = () => {
    setDrillIdx((drillIdx + 1) % WRITING_DRILLS.length);
    setInputText('');
    setIsChecked(false);
    setIsCorrect(false);
    setShowHint(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl flex items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-indigo-400">
          <PenTool className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-100 font-sans">Scribble & Typo Clinic</h2>
          <p className="text-xs text-slate-400">Improve phonetic transcription and visual layout patterns using our custom physical keyboard layout helpers!</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Active Dictation Box Card on the left */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <span className="text-[9px] font-bold font-mono py-1 px-2.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 uppercase">
                DIFFICULTY: STARTUP
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold font-mono tracking-widest text-slate-400 uppercase">DICTATION PRACTICE:</h3>
              <p className="text-base font-bold text-slate-100">{drill.englishPrompt}</p>
            </div>

            {/* Vocal assist audio */}
            <div className="flex items-center gap-3 p-4 bg-slate-100/5 border border-slate-800 rounded-2xl">
              <button
                onClick={handleSpeakWord}
                className="w-10 h-10 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
              </button>
              <div>
                <p className="text-xs font-semibold text-slate-200">Listening Assist</p>
                <p className="text-[10px] text-slate-400 font-mono text-indigo-300">Speak the target word automatically and align phonetics.</p>
              </div>
            </div>

            {/* Input field text box */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400 font-mono">
                <span>INPUT BENGALI TEXT:</span>
                <span>{inputText.length} letters</span>
              </div>
              <input
                type="text"
                disabled={isChecked}
                placeholder="Type here or tap the letters from the Bengeli helper keys below..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full bg-slate-950/80 border-2 border-slate-800 focus:border-indigo-500 rounded-xl px-5 py-4 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/15 font-sans tracking-wide text-lg"
              />
            </div>

            {/* Correct/Incorrect validator messages */}
            {isChecked && (
              <div className={`p-4 rounded-xl flex items-start gap-3 border ${
                isCorrect ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
                {isCorrect ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" /> : <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />}
                <div className="text-xs space-y-1">
                  <h4 className="font-bold">{isCorrect ? 'Excellent match accuracy! +30 XP' : 'Discrepancy Detected'}</h4>
                  <p className="text-slate-300">The correct Bengali characters are: <strong className="text-white text-sm font-sans font-bold tracking-wide">{drill.correctBangla}</strong> (pronounced <span className="font-mono text-emerald-400">{drill.phoneticPronunciation}</span>)</p>
                </div>
              </div>
            )}

            {/* CTA panel buttons */}
            <div className="flex gap-2 justify-between">
              <button
                onClick={() => setShowHint(!showHint)}
                className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
              >
                {showHint ? 'Hide Hints' : 'Reveal Hints'}
              </button>

              {!isChecked ? (
                <button
                  onClick={handleVerify}
                  disabled={!inputText}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white disabled:text-slate-500 text-xs font-bold rounded-xl transition-all shadow shadow-indigo-500/10 cursor-pointer"
                >
                  Verify Verification
                </button>
              ) : (
                <button
                  onClick={handleNextDrill}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-bold rounded-xl transition-all shadow cursor-pointer"
                >
                  Continue Exercises
                </button>
              )}
            </div>

            {drill.hints && showHint && (
              <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10 text-xs text-slate-300 leading-relaxed font-sans">
                <span className="font-mono text-orange-400 font-bold block mb-1">PRO-TIPS INFO:</span>
                {drill.hints}
              </div>
            )}
          </div>
        </div>

        {/* Glossary guides + character information */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-sm space-y-3 relative">
          <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-800 pb-2.5">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Phonetic Sound Cheat</span>
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            In Bangla, the letters are visual composites. To write the word <strong className="text-emerald-400">"মা" (Mother)</strong>:
          </p>
          <ol className="text-xs text-slate-400 space-y-1 list-decimal list-inside pl-1">
            <li>Type consonant <strong className="text-indigo-400">ম</strong> ("Mo" sound)</li>
            <li>Type vowel sign <strong className="text-indigo-400">া</strong> ("aa" Akar modifier)</li>
            <li>Result: <strong className="text-white">মা</strong> (Ma).</li>
          </ol>
        </div>
      </div>

      {/* GORGEOUS BENGALI VIRTUAL KEYBOARD HELPER BASEMENT BOARD */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-850 pb-3">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="font-bold text-slate-100 text-sm">Bengali Character Injector Helper</h3>
              <p className="text-[10px] text-slate-400">Tapping keys inserts native characters directly into the input box above.</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handleDeleteLast}
              className="px-3 py-1.5 bg-slate-950 hover:bg-slate-850 rounded-lg text-[10px] font-bold text-slate-400 hover:text-slate-100 border border-slate-800/60 transition-colors cursor-pointer"
            >
              Backspace
            </button>
            <button
              onClick={handleClear}
              className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-lg text-[10px] font-bold text-red-500 transition-colors cursor-pointer"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Keyboard groups layout */}
        <div className="space-y-4">
          {/* Vowels row */}
          <div className="space-y-1.5">
            <span className="text-[9px] font-mono font-bold text-slate-500 tracking-wider block uppercase">VOWELS (SHOROBORNO)</span>
            <div className="flex flex-wrap gap-1.5">
              {vowels.map(v => (
                <button
                  key={v}
                  onClick={() => handleKeyPress(v)}
                  className="w-10 h-10 bg-slate-950 hover:bg-slate-800 text-slate-200 hover:text-emerald-400 font-bold border border-slate-850 rounded-lg text-sm transition-colors cursor-pointer active:scale-90 flex items-center justify-center font-sans shadow"
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Consonants Rows */}
          <div className="space-y-1.5">
            <span className="text-[9px] font-mono font-bold text-slate-500 tracking-wider block uppercase">CONSONANTS (BYONJONBORNO)</span>
            <div className="space-y-1.5">
              <div className="flex flex-wrap gap-1.5">
                {consonantsRow1.map(c => (
                  <button
                    key={c}
                    onClick={() => handleKeyPress(c)}
                    className="w-9 h-9 bg-slate-950 hover:bg-indigo-950 border border-slate-850 rounded-lg text-sm text-slate-200 hover:text-emerald-400 font-bold transition-colors cursor-pointer active:scale-90 flex items-center justify-center font-sans shadow"
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {consonantsRow2.map(c => (
                  <button
                    key={c}
                    onClick={() => handleKeyPress(c)}
                    className="w-9 h-9 bg-slate-950 hover:bg-indigo-950 border border-slate-850 rounded-lg text-sm text-slate-200 hover:text-emerald-400 font-bold transition-colors cursor-pointer active:scale-90 flex items-center justify-center font-sans shadow"
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {consonantsRow3.map(c => (
                  <button
                    key={c}
                    onClick={() => handleKeyPress(c)}
                    className="w-9 h-9 bg-slate-950 hover:bg-indigo-950 border border-slate-850 rounded-lg text-sm text-slate-200 hover:text-emerald-400 font-bold transition-colors cursor-pointer active:scale-90 flex items-center justify-center font-sans shadow"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Vowel Modifiers row */}
          <div className="space-y-1.5">
            <span className="text-[9px] font-mono font-bold text-slate-500 tracking-wider block uppercase">VOWEL SIGN MODIFIERS (KAR SPECIALS)</span>
            <div className="flex flex-wrap gap-1.5">
              {vowelSigns.map(v => (
                <button
                  key={v.symbol}
                  onClick={() => handleKeyPress(v.symbol)}
                  className="px-3.5 h-9 bg-slate-950 hover:bg-emerald-950 text-xs font-sans text-slate-300 hover:text-emerald-400 font-bold border border-slate-850 rounded-lg transition-colors cursor-pointer active:scale-90 flex items-center gap-1 shadow"
                >
                  <span className="text-emerald-400 font-bold text-sm bg-slate-900 px-1 py-0.5 rounded">{v.symbol}</span>
                  <span className="text-[10px] text-slate-400 font-mono tracking-tighter">{v.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Extras / Diacritics row */}
          <div className="space-y-1.5">
            <span className="text-[9px] font-mono font-bold text-slate-500 tracking-wider block uppercase">MISC & DIACRITICS</span>
            <div className="flex flex-wrap gap-1.5">
              {extras.map(x => (
                <button
                  key={x}
                  onClick={() => handleKeyPress(x)}
                  className="w-10 h-10 bg-slate-950 hover:bg-slate-800 text-slate-200 hover:text-indigo-400 font-bold border border-slate-850 rounded-lg text-sm transition-colors cursor-pointer active:scale-95 flex items-center justify-center font-sans shadow"
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
