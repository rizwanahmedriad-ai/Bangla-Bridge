/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, CheckCircle, Volume2, HelpCircle, 
  MapPin, Clock, RefreshCw, Eye, BookOpen, AlertCircle, TrendingUp 
} from 'lucide-react';
import { speakBengali } from '../utils/srs';

interface PracticalNuanceLabProps {
  onGainXP: (amt: number, details: string) => void;
}

const HOYE_MODES = [
  {
    mode: 'Completion',
    title: 'Task is finished/done',
    exampleBn: 'কাজটা হয়েছে।',
    exampleTr: 'Kaj-ta hoyeche.',
    explanationBg: 'Used in a busy workplace or task context to signal ultimate completion.',
    translation: 'The work is done / finished.'
  },
  {
    mode: 'Occurrence',
    title: 'An event or state happened',
    exampleBn: 'একটা ভুল হয়েছে।',
    exampleTr: 'Ekta bhul hoyeche.',
    explanationBg: 'Describes an accidental event, error, or state transition that completed.',
    translation: 'A mistake has happened / has occurred.'
  },
  {
    mode: 'Sufficiency',
    title: 'That is enough / Stop!',
    exampleBn: 'আর লাগবে না, হয়েছে।',
    exampleTr: 'Ar lagbe na, hoyeche.',
    explanationBg: 'Commonly spoken while hosts pour food or tea to indicate standard satiety or sufficiency.',
    translation: 'No more needed, that’s enough.'
  },
  {
    mode: 'Change of State',
    title: 'Growth or transformation',
    exampleBn: 'ছেলেটা অনেক বড় হয়েছে।',
    exampleTr: 'Chele-ta onek boro hoyeche.',
    explanationBg: 'Tracks growth, transition in stature, or transformation overall.',
    translation: 'The boy has become very big (grown up).'
  }
];

const HOYE_TIMELINE = [
  { tense: 'General Truth (Happens)', word: 'হয় (Hoy)', example: 'এখানে বৃষ্টি হয়। (Rain happens here.)' },
  { tense: 'Ongoing Action (Is happening)', word: 'হচ্ছে (Hocche)', example: 'বাজে কাজ হচ্ছে। (Bad work is happening.)' },
  { tense: 'Completed Action (Has happened)', word: 'হয়েছে (Hoyeche)', example: 'কাজটা হয়েছে। (The work is done.)' },
  { tense: 'Future Action (Will happen)', word: 'হবে (Hobe)', example: 'কাল খেলা হবে। (Tomorrow the game will happen.)' }
];

const POSSESSION_EXISTENCE_LOGIC = {
  achi: {
    title: 'Achi (আছি) — "I am"',
    ruleBg: 'Strictly reserved for first person ("Ami") describing emotional/physical states or locations.',
    examples: [
      { bn: 'আমি ভালো আছি।', tr: 'Ami bhalo achi.', en: 'I am well.' },
      { bn: 'আমি বাসায় আছি।', tr: 'Ami bashay achi.', en: 'I am at home.' }
    ]
  },
  ache: {
    title: 'Ache (আছে) — "Is / Has / Exists"',
    ruleBg: 'Used for third-person subjects, inanimate objects, and the specialized construction of possession.',
    possessiveExplanation: 'Bengali translates "I have [noun]" as "To me, [noun] exists" (Amar [noun] ache). The verb actually acts on the target object.',
    examples: [
      { bn: 'আমার টাকা আছে।', tr: 'Amar taka ache.', en: 'I have money. (Literally: To me, money exists.)' },
      { bn: 'টেবিলে বই আছে।', tr: 'Tebile boi ache.', en: 'There is a book on the table.' }
    ]
  }
};

const DIRECTION_NUANCES = [
  {
    id: 'cholo',
    word: 'চলো (Cholo)',
    type: 'Come on / Let’s go (General)',
    description: 'A general call to mobilize, start moving, or exhort action.',
    exampleBn: 'চলো, দেরি হচ্ছে!',
    exampleTr: 'Cholo, deri hocche!',
    exampleEn: "Come on, it's getting late!"
  },
  {
    id: 'cholo_jai',
    word: 'চলো যাই (Cholo Jai)',
    type: "Let’s go [To a specific destination]",
    description: 'Signifies a mutual action to travel specifically to some physical target.',
    exampleBn: 'চলো বাজারে যাই।',
    exampleTr: 'Cholo bajare jai.',
    exampleEn: "Let's go to the market together."
  }
];

const NUANCE_QUIZ = [
  {
    id: 'nq1',
    question: 'You are visiting friends, and the host is pouring tea into your cup. You have enough. What is the most idiomatic phrase to say "That’s enough"?',
    options: [
      'Cholo, bhalo achi',
      'Ar lagbe na, hoyeche (আর লাগবে না, হয়েছে)',
      'Ekta bhul hoyeche',
      'Amar bhalo hoy'
    ],
    answer: 'Ar lagbe na, hoyeche (আর লাগবে না, হয়েছে)',
    feedback: 'Excellent! "Ar lagbe na, hoyeche" leverages the sufficiency mode of the "Hoye" verb, meaning "No more is needed, it is done / enough."',
    xp: 15
  },
  {
    id: 'nq2',
    question: 'How does Bengali formulate "I have a car" (Car = morga)?',
    options: [
      'Ami gari achi (আমি গাড়ি আছি)',
      'Amar gari ache (আমার গাড়ি আছে) [To me, car exists]',
      'Ami gari hocche',
      'Amar gari achi'
    ],
    answer: 'Amar gari ache (আমার গাড়ি আছে) [To me, car exists]',
    feedback: 'Correct! There is no direct "have" verb. Instead, Bengali relies on the genitive pronoun ("Amar") + noun + the existence verb ("ache"), literally: "To me, a car exists."',
    xp: 15
  },
  {
    id: 'nq3',
    question: 'Which word in the "Hoye" family tracks active events that are currently taking place ("is happening")?',
    options: [
      'Hoy (হয়)',
      'Hobe (হবে)',
      'Hocche (হচ্ছে)',
      'Hoyeche (হয়েছে)'
    ],
    answer: 'Hocche (হচ্ছে)',
    feedback: 'Superb! "Hocche" is the ongoing continuous form, equivalent to "is happening". "Hoy" refers to general truths, and "Hoyeche" refers to completed perfect action.',
    xp: 15
  },
  {
    id: 'nq4',
    question: 'What is the subtle difference between "Cholo" and "Cholo Jai"?',
    options: [
      '"Cholo" is only for animals, and "Cholo Jai" is for humans.',
      '"Cholo" is a general mobilization exhortation (Come on!), whereas "Cholo Jai" is a joint trip to a specific destination.',
      'There is no grammatical difference; they are exact homophones.',
      '"Cholo" belongs to first past tense, "Cholo Jai" is future tense.'
    ],
    answer: '"Cholo" is a general mobilization exhortation (Come on!), whereas "Cholo Jai" is a joint trip to a specific destination.',
    feedback: 'Spot on! "Cholo" acts like "Let’s roll / Come on / Let’s move," whereas "Cholo Jai" pairs with a location to form a joint destination-oriented call.'
  }
];

export default function PracticalNuanceLab({ onGainXP }: PracticalNuanceLabProps) {
  const [activeTab, setActiveTab] = useState<'hoye' | 'possession' | 'direction' | 'quiz'>('hoye');
  const [selectedHoyeIdx, setSelectedHoyeIdx] = useState<number>(0);
  const [activePossMode, setActivePossMode] = useState<'achi' | 'ache'>('achi');

  // Quiz states
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [completedScores, setCompletedScores] = useState<Record<string, boolean>>({});

  const activeHoyeMode = HOYE_MODES[selectedHoyeIdx];

  const handleSpeak = (text: string) => {
    speakBengali(text);
  };

  const handleVerifyQuiz = () => {
    if (isSubmitted) return;
    const currentQ = NUANCE_QUIZ[quizIdx];
    const correct = selectedAnswer === currentQ.answer;
    setIsCorrect(correct);
    setIsSubmitted(true);

    if (correct && !completedScores[currentQ.id]) {
      setCompletedScores(prev => ({ ...prev, [currentQ.id]: true }));
      onGainXP(currentQ.xp, `Mastered Conversational Nuance challenge ${quizIdx + 1}: +15 XP`);
    }
  };

  const traverseNextQuiz = () => {
    setSelectedAnswer('');
    setIsSubmitted(false);
    setIsCorrect(false);
    setQuizIdx((prev) => (prev + 1) % NUANCE_QUIZ.length);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-sm space-y-6">
      
      <div className="border-b border-slate-100 pb-4">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-mono font-bold tracking-widest uppercase mb-1">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
          IDIOMATIC CONVERSATIONAL NUANCES
        </span>
        <h4 className="font-extrabold text-base text-slate-800 leading-tight">
          Howa Chronology, Relational Existence, & Action Spurring
        </h4>
        <p className="text-xs text-slate-550 mt-1 leading-relaxed">
          Master the subtle differences that separate literal sentence assembly from natural, idiomatic Bengali expressions.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-2">
        <button
          onClick={() => setActiveTab('hoye')}
          className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'hoye' 
              ? 'bg-slate-800 border-slate-800 text-white shadow-sm' 
              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-800'
          }`}
        >
          1. The "Hoye" Family
        </button>
        <button
          onClick={() => setActiveTab('possession')}
          className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'possession' 
              ? 'bg-slate-800 border-slate-800 text-white shadow-sm' 
              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-800'
          }`}
        >
          2. Possession vs. Existence
        </button>
        <button
          onClick={() => setActiveTab('direction')}
          className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'direction' 
              ? 'bg-slate-800 border-slate-800 text-white shadow-sm' 
              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-800'
          }`}
        >
          3. Cholo vs. Cholo Jai
        </button>
        <button
          onClick={() => setActiveTab('quiz')}
          className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'quiz' 
              ? 'bg-slate-800 border-slate-800 text-white shadow-sm' 
              : 'bg-white border-slate-100 text-slate-600 hover:text-slate-850'
          }`}
        >
          4. Nuance Challenge
        </button>
      </div>

      {/* SUBTAB 1: HOYE */}
      {activeTab === 'hoye' && (
        <div className="space-y-6">
          <div className="bg-emerald-50/40 border border-emerald-150 rounded-xl p-4 text-xs text-slate-700 leading-relaxed font-sans">
            <strong className="text-emerald-800 block mb-1">Interactive Case Study: The Hoye (হয়ে) Semantic Powerhouse</strong>
            <strong>Hoyeche (হয়েছে)</strong> is the perfective form of the verb <em>Howa</em> (to be/happen). Spoken Bengali loads this word with four independent, crucial conversational meanings.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Left side modes selection */}
            <div className="md:col-span-5 space-y-2">
              <span className="block text-[9px] uppercase font-mono font-black text-slate-400 tracking-wider">
                Select Semantic Mode
              </span>
              <div className="space-y-1.5">
                {HOYE_MODES.map((hm, idx) => {
                  const isSel = selectedHoyeIdx === idx;
                  return (
                    <button
                      key={hm.mode}
                      onClick={() => setSelectedHoyeIdx(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex justify-between items-center cursor-pointer ${
                        isSel 
                          ? 'bg-slate-900 border-slate-950 text-white shadow-md' 
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <strong className="block text-sm font-sans">{hm.mode}</strong>
                        <span className="text-[10px] opacity-75">{hm.title}</span>
                      </div>
                      <span className={`text-[10px] font-bold py-0.5 px-2 rounded ${
                        isSel ? 'bg-amber-400 text-slate-900' : 'bg-slate-100 text-slate-500'
                      }`}>
                        Active
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right side live analysis */}
            <div className="md:col-span-7 bg-slate-50 rounded-2xl border border-slate-100 p-5 p-6 flex flex-col justify-between self-stretch min-h-[350px]">
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Contextual Phrase Parsing</span>
                  <h5 className="text-xs font-bold text-slate-650 mt-0.5">Mode: {activeHoyeMode.mode}</h5>
                </div>

                <div className="py-4 space-y-1 text-center">
                  <span className="block text-3xl font-black text-slate-800 tracking-wide font-sans">{activeHoyeMode.exampleBn}</span>
                  <strong className="block text-sm text-emerald-800 font-mono italic">/ {activeHoyeMode.exampleTr} /</strong>
                  <p className="text-xs text-slate-600 font-bold block mt-3">English Translation: "{activeHoyeMode.translation}"</p>
                </div>

                <div className="p-3 bg-amber-50/40 border border-amber-100 rounded-xl text-[11px] leading-relaxed text-slate-650">
                  <strong>Semantic Grammar:</strong> {activeHoyeMode.explanationBg}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <button
                  onClick={() => handleSpeak(activeHoyeMode.exampleBn)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs font-extrabold py-3 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Hear Speech Nuance</span>
                </button>
              </div>
            </div>
          </div>

          {/* Time Sequence Banner */}
          <div className="bg-indigo-950 text-indigo-100 rounded-2xl p-4.5 space-y-3">
            <h5 className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              THE BROAD - "HOYE" VERB TIMELINE MATRIX
            </h5>
            <p className="text-xs text-indigo-200">Howa conjugates dynamically depending on whether the action describes fact, status, or time:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-1">
              {HOYE_TIMELINE.map((t) => (
                <div key={t.tense} className="bg-indigo-900 border border-indigo-805 p-3 rounded-xl space-y-1 font-sans">
                  <span className="text-[9px] font-mono text-indigo-300 font-black block leading-none uppercase">{t.tense}</span>
                  <strong className="text-sm text-yellow-350 text-amber-350 block font-bold mt-0.5">{t.word}</strong>
                  <p className="text-[10px] text-indigo-200 italic leading-snug">{t.example}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: ACHI VS ACHE */}
      {activeTab === 'possession' && (
        <div className="space-y-6">
          <div className="bg-emerald-50/50 border border-emerald-250 p-4.5 rounded-xl text-xs text-slate-755 leading-relaxed font-sans">
            <strong className="text-emerald-800 block mb-1">Root Verb: Ach (আছ) — Existence & Possession Logic</strong>
            Unlike English, Bengali shares a single root verb for "to be near" and "to have". You must choose the exact ending based on first-person state vs third-person presence.
          </div>

          <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200/50">
            <button
              onClick={() => setActivePossMode('achi')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black tracking-wide uppercase transition-all cursor-pointer ${
                activePossMode === 'achi' 
                  ? 'bg-slate-900 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              First Person Level (Achi)
            </button>
            <button
              onClick={() => setActivePossMode('ache')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black tracking-wide uppercase transition-all cursor-pointer ${
                activePossMode === 'ache' 
                  ? 'bg-slate-900 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              Ownership / Existence Level (Ache)
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
            <h5 className="font-extrabold text-sm text-slate-805 tracking-wide flex items-center gap-1.5 border-b border-slate-2 w-full pb-1.5">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              {POSSESSION_EXISTENCE_LOGIC[activePossMode].title}
            </h5>
            <p className="text-xs text-slate-600 leading-relaxed font-sans">
              <strong>Core Rule:</strong> {POSSESSION_EXISTENCE_LOGIC[activePossMode].ruleBg}
            </p>

            {POSSESSION_EXISTENCE_LOGIC[activePossMode].possessiveExplanation && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed">
                <strong>The Logic of Possession:</strong> {POSSESSION_EXISTENCE_LOGIC[activePossMode].possessiveExplanation}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {POSSESSION_EXISTENCE_LOGIC[activePossMode].examples.map((ex, idx) => (
                <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between shadow-sm group">
                  <div className="space-y-1 pr-3">
                    <p className="text-base font-extrabold text-slate-800 font-sans tracking-wide">{ex.bn}</p>
                    <p className="text-xs font-mono text-slate-450 italic">/ {ex.tr} /</p>
                    <p className="text-[11px] text-slate-600 font-semibold mt-1">"{ex.en}"</p>
                  </div>
                  <button
                    onClick={() => handleSpeak(ex.bn)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: CHOLO VS CHOLO JAI */}
      {activeTab === 'direction' && (
        <div className="space-y-5">
          <div className="bg-emerald-50/50 border border-emerald-250 p-4 rounded-xl text-xs text-slate-700 leading-relaxed font-sans">
            <strong className="text-emerald-800 block mb-1">Directional Command Nuance splits</strong>
            Do not mix up general mobilize calls with literal joint transit. Although both involve movement, they carry distinct semantic frames in speech.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {DIRECTION_NUANCES.map((item) => (
              <div key={item.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center bg-white border border-slate-200/50 px-3 py-1.5 rounded-xl">
                    <strong className="text-2xl font-black text-slate-805 font-sans tracking-wide">{item.word}</strong>
                    <span className="text-[10px] font-mono font-black uppercase text-emerald-700">{item.type}</span>
                  </div>
                  <p className="text-xs text-slate-550 leading-relaxed font-sans">{item.description}</p>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-slate-200/50 text-center space-y-0.5">
                  <p className="text-base font-extrabold text-slate-800 leading-none">{item.exampleBn}</p>
                  <p className="text-xs font-mono text-slate-450 italic leading-none mt-1">/ {item.exampleTr} /</p>
                  <p className="text-[11.5px] text-slate-600 font-medium block mt-1.5 font-sans">English: "{item.exampleEn}"</p>
                </div>

                <button
                  onClick={() => handleSpeak(item.exampleBn)}
                  className="w-full bg-slate-800 hover:bg-slate-750 text-white font-extrabold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Speak Exhortation</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 4: QUIZ */}
      {activeTab === 'quiz' && (
        <div className="space-y-5">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 shrink-0">
              <HelpCircle className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <h5 className="font-extrabold text-xs text-slate-200">Academy Checkpoint: Conversational Nuances</h5>
              <p className="text-[10px] text-slate-400 leading-tight">Validate Hoye-modes, Achi vs. Ache structures, and Cholo direction boundaries.</p>
            </div>
          </div>

          <div className="bg-slate-55 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-4">
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono font-extrabold text-emerald-600 tracking-widest uppercase block">
                CHALLENGE QUESTION {quizIdx + 1} OF {NUANCE_QUIZ.length}
              </span>
              <h5 className="text-xs font-bold text-slate-800 leading-snug">
                {NUANCE_QUIZ[quizIdx].question}
              </h5>
            </div>

            <div className="space-y-2">
              {NUANCE_QUIZ[quizIdx].options.map((opt) => {
                const isSel = selectedAnswer === opt;
                let optStyle = 'bg-white border-slate-200 text-slate-700 hover:border-slate-350 hover:bg-slate-50';
                if (isSel) optStyle = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-extrabold';
                
                if (isSubmitted) {
                  if (opt === NUANCE_QUIZ[quizIdx].answer) {
                    optStyle = 'bg-green-50 border-green-550 text-green-800 font-extrabold pointer-events-none';
                  } else if (isSel) {
                    optStyle = 'bg-rose-50 border-rose-550 text-rose-800 pointer-events-none';
                  } else {
                    optStyle = 'bg-white border-slate-150 text-slate-400 pointer-events-none';
                  }
                }

                return (
                  <button
                    key={opt}
                    disabled={isSubmitted}
                    onClick={() => setSelectedAnswer(opt)}
                    className={`w-full text-left p-3.5 rounded-xl border text-[11px] font-medium transition-all flex items-center justify-between cursor-pointer ${optStyle}`}
                  >
                    <span>{opt}</span>
                    <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                      isSel ? 'border-emerald-600 bg-emerald-600' : 'border-slate-350'
                    }`}>
                      {isSel && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {isSubmitted && (
              <div className={`p-4 rounded-xl text-[11px] leading-relaxed border ${
                isCorrect 
                  ? 'bg-green-50 border-green-250 text-green-800' 
                  : 'bg-rose-50 border-rose-250 text-rose-800'
              } animate-fadeIn`}>
                <span className="font-extrabold block mb-0.5">{isCorrect ? '✨ Magnificent Work! +15 XP' : '💡 Review Rule'}</span>
                <p>{NUANCE_QUIZ[quizIdx].feedback}</p>
              </div>
            )}

            <div className="pt-2 flex gap-3">
              {!isSubmitted ? (
                <button
                  disabled={!selectedAnswer}
                  onClick={handleVerifyQuiz}
                  className="w-full bg-slate-805 bg-slate-800 hover:bg-slate-750 disabled:bg-slate-100 disabled:text-slate-400 text-white font-extrabold text-xs py-3.5 rounded-xl transition-all shadow active:scale-[0.99] cursor-pointer"
                >
                  Verify Conversational Answer
                </button>
              ) : (
                <button
                  onClick={traverseNextQuiz}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-3.5 rounded-xl transition-all shadow active:scale-[0.99] cursor-pointer"
                >
                  Next Challenge Question ➔
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
