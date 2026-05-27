/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, HelpCircle, Volume2, ShieldCheck, 
  MessageSquare, AlertCircle, ShoppingCart, Clock 
} from 'lucide-react';
import { speakBengali } from '../utils/srs';

interface KaWordsLabProps {
  onGainXP: (amt: number, details: string) => void;
}

interface KaWordDetail {
  bangla: string;
  translit: string;
  english: string;
  exampleBn: string;
  exampleTranslit: string;
  exampleEn: string;
}

const CORE_KA_WORDS: Record<string, KaWordDetail> = {
  'Ki': {
    bangla: 'কী',
    translit: 'Kī',
    english: 'What',
    exampleBn: 'তোমার নাম কী?',
    exampleTranslit: 'Tomar nam kī?',
    exampleEn: 'What is your name?'
  },
  'Ke': {
    bangla: 'কে',
    translit: 'Ke',
    english: 'Who (singular)',
    exampleBn: 'ওখানে কে দাঁড়িয়ে আছে?',
    exampleTranslit: 'Okhane ke daṛiye ache?',
    exampleEn: 'Who is standing over there?'
  },
  'Kothay': {
    bangla: 'কোথায়',
    translit: 'Kothay',
    english: 'Where',
    exampleBn: 'তুমি কোথায় যাচ্ছ?',
    exampleTranslit: 'Tumi kothay jaccho?',
    exampleEn: 'Where are you going?'
  },
  'Keno': {
    bangla: 'কেন',
    translit: 'Keno',
    english: 'Why',
    exampleBn: 'তুমি কাঁদছ কেন?',
    exampleTranslit: 'Tumi kãdcho keno?',
    exampleEn: 'Why are you crying?'
  },
  'Kokhon': {
    bangla: 'কখন',
    translit: 'Kokhon',
    english: 'When',
    exampleBn: 'সে কখন আসবে?',
    exampleTranslit: 'She kokhon ashbe?',
    exampleEn: 'When will he come?'
  },
  'Kibhabe': {
    bangla: 'কীভাবে',
    translit: 'Kibhabe',
    english: 'How (process / method)',
    exampleBn: 'আমি কীভাবে গুলশান যাব?',
    exampleTranslit: 'Ami kibhabe Gulshan jabo?',
    exampleEn: 'How do I go to Gulshan? (Which way / method)'
  },
  'Kemon': {
    bangla: 'কেমন',
    translit: 'Kemon',
    english: 'How (quality / state / health)',
    exampleBn: 'আপনি কেমন আছেন?',
    exampleTranslit: 'Apni kemon achen?',
    exampleEn: 'How are you? (formal state)'
  }
};

const DOUBLE_WH_WORDS = [
  { double: 'কে কে (Ke ke)', meaning: 'Who all? (Plural persons)', example: 'আজ কে কে আসবে? (Who all are coming today?)' },
  { double: 'কী কী (Kī kī)', meaning: 'What things? / What all? (Plural items)', example: 'তুমি কী কী কিনেছ? (What all did you buy?)' },
  { double: 'কোথায় কোথায় (Kothay kothay)', meaning: 'Which various places?', example: 'তোমরা কোথায় কোথায় যাবে? (Which various places will you go to?)' },
  { double: 'কারা (Kara) [Single-Word Plural]', meaning: 'Who are they? (General plural)', example: 'ওরা কারা? (Who are they?)' }
];

const KOY_VS_KOTO_SCENARIOS = [
  {
    id: 'scen1',
    title: 'Counting eggs / objects',
    type: 'countable',
    wordUsed: 'Koy (কয়) + classifier "-ta"',
    result: 'কয়টি / কয়টা (Koy-ta)',
    exampleSentence: 'তুমি কয়টা ডিম খাবে?',
    exampleTranslit: 'Tumi koy-ta ddim khabe?',
    exampleEn: 'How many eggs will you eat?',
    logic: 'Used strictly for countable physical items. "ddim" (eggs) can be counted 1, 2, 3, so Koy attaches the object classifier -ta.'
  },
  {
    id: 'scen2',
    title: 'Counting friends / people',
    type: 'countable',
    wordUsed: 'Koy (কয়) + classifier "-jon"',
    result: 'কয়জন (Koy-jon)',
    exampleSentence: 'সেখানে কয়জন মানুষ আছে?',
    exampleTranslit: 'Shekhane koy-jon manush ache?',
    exampleEn: 'How many people are there?',
    logic: 'Countable humans require the person classifier "-jon" attached immediately after the interrogative Koy.'
  },
  {
    id: 'scen3',
    title: 'Asking the current time',
    type: 'countable',
    wordUsed: 'Koy (কয়) + hour classifier "-ta"',
    result: 'কয়টা (Koyta baje)',
    exampleSentence: 'এখন কয়টা বাজে?',
    exampleTranslit: 'Ekhon koyta baje?',
    exampleEn: 'What time is it? (Literally: How many hours strike?)',
    logic: 'Telling time relies on the countable classifier "-ta" representing hour units. "Koyta baje?" is the ultimate standard phrase.'
  },
  {
    id: 'scen4',
    title: 'Asking price / money amount',
    type: 'uncountable',
    wordUsed: 'Koto (কত)',
    result: 'কত (Koto)',
    exampleSentence: 'এটার দাম কত?',
    exampleTranslit: 'Etar dam koto?',
    exampleEn: 'How much is the price of this?',
    logic: 'Price or money represents a generic scale or uncountable amount, hence the direct "Koto" is used without classifiers.'
  },
  {
    id: 'scen5',
    title: 'Uncountable volume (Milk / Water)',
    type: 'uncountable',
    wordUsed: 'Koto (কত)',
    result: 'কত (Koto)',
    exampleSentence: 'তোমার কত দুধ লাগবে?',
    exampleTranslit: 'Tomar koto dudh lagbe?',
    exampleEn: 'How much milk do you need?',
    logic: 'Liquid volumetric weights cannot be counted element-by-element (1 milk, 2 milks), so the uncountable Koto applies.'
  }
];

const INTERROGATIVE_CASES = [
  { caseName: 'Nominative (Subject)', word: 'কে (Ke)', meaning: 'Who', example: 'কে যাবে? (Who will go?)' },
  { caseName: 'Genitive (Possessive)', word: 'কার (Kar)', meaning: 'Whose', example: 'এটা কার বাড়ি? (Whose house is this?)' },
  { caseName: 'Objective (Dative)', word: 'কাকে (Kake)', meaning: 'Whom / To whom', example: 'তুমি কাকে খুঁজছ? (Whom are you searching for?)' }
];

const KA_QUIZZES = [
  {
    id: 'kaq1',
    question: 'How do you ask a friend if they want to eat (expecting a Yes/No reply) vs asking what specifically they want to eat?',
    options: [
      'Use short "Ki" (কি) for Yes/No, and long "Kī" (কী) for specific information.',
      'Use "Kothay" for Yes/No and "Kemon" for specific details.',
      'Always use "Ki" and "Kī" interchangeably with no separation of sound.',
      'Use "Ke" for Yes/No and "Kake" for info.'
    ],
    answer: 'Use short "Ki" (কি) for Yes/No, and long "Kī" (কী) for specific information.',
    feedback: 'Fascinatingly accurate! Standard spoken Bengali draws a profound line: "Tumi ki bhat khabe?" (Will you eat rice? - Yes/No) uses short "Ki", whereas "Tumi kī khabe?" (What will you eat? - specific items) uses long "Kī".',
    xp: 15
  },
  {
    id: 'kaq2',
    question: 'Which interrogative combo asks "Who all is coming to the family feast tonight?" implying plurality?',
    options: [
      'Kothay kothay',
      'Ke ke (কে কে)',
      'Kara kara',
      'Kii kii'
    ],
    answer: 'Ke ke (কে কে)',
    feedback: 'Spectacular! Repeating Ke as "Ke ke" asks "Who all" are joining, signaling plurality or distribution.',
    xp: 15
  },
  {
    id: 'kaq3',
    question: 'How do you formulate "How many apples do you want?" ("apple" is a countable physical object)?',
    options: [
      'Koto apple lagbe?',
      'Koy-jon apple lagbe?',
      'Koy-ta apple lagbe? (কয়টা আপেল)',
      'Kake apple baji?'
    ],
    answer: 'Koy-ta apple lagbe? (কয়টা আপেল)',
    feedback: 'Excellent choice! "Apple" is countable, so we use "Koy" + object classifier "-ta" to form "Koy-ta apple".',
    xp: 15
  },
  {
    id: 'kaq4',
    question: 'What is the correct case-modified Ka-word translates to "Whose book is this?"',
    options: [
      'Kake (কাকে)',
      'Kar (কার) [Genitive of Ke]',
      'Ke (কে)',
      'Kothay (কোথায়)'
    ],
    answer: 'Kar (কার) [Genitive of Ke]',
    feedback: 'Perfect! "Kar" is the possessive form of "Ke" (Who), meaning "Whose".',
    xp: 15
  }
];

export default function KaWordsLab({ onGainXP }: KaWordsLabProps) {
  const [activeTab, setActiveTab] = useState<'dictionary' | 'koykoto' | 'plural' | 'quiz'>('dictionary');
  const [selectedKa, setSelectedKa] = useState<string>('Ki');

  // Countable vs Uncountable state
  const [scenIdx, setScenIdx] = useState<number>(0);
  const activeScen = KOY_VS_KOTO_SCENARIOS[scenIdx];

  // Yes No toggle simulation
  const [isYesNoMode, setIsYesNoMode] = useState<boolean>(true);

  // Quiz States
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [ans, setAns] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [userScores, setUserScores] = useState<Record<string, boolean>>({});

  const activeKaDetail = CORE_KA_WORDS[selectedKa];

  const handleSpeak = (text: string) => {
    speakBengali(text);
  };

  const handleCheckQuiz = () => {
    if (isSubmitted) return;
    const currentQ = KA_QUIZZES[quizIdx];
    const correct = ans === currentQ.answer;
    setIsCorrect(correct);
    setIsSubmitted(true);

    if (correct && !userScores[currentQ.id]) {
      setUserScores(prev => ({ ...prev, [currentQ.id]: true }));
      onGainXP(currentQ.xp, `Mastered Bengali Interrogative challenge ${quizIdx + 1}: +15 XP`);
    }
  };

  const handleNextQuiz = () => {
    setAns('');
    setIsSubmitted(false);
    setIsCorrect(false);
    setQuizIdx((prev) => (prev + 1) % KA_QUIZZES.length);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-sm space-y-6">
      
      <div className="border-b border-slate-100 pb-4">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-mono font-bold tracking-widest uppercase mb-1">
          <HelpCircle className="w-3.5 h-3.5 text-emerald-500" />
          INTERROGATIVE "KA-WORDS" DIALECTIC LAB
        </span>
        <h4 className="font-extrabold text-base text-slate-800 leading-tight">
          Master Questions: Plural Distribution & Suffix Invasions
        </h4>
        <p className="text-xs text-slate-550 mt-1 leading-relaxed">
          Almost all Bengali questions start with the letter **ক (K)**. Unlike English, these WH-words stay nested in the sentence adjacent to expected answers.
        </p>
      </div>

      {/* Navigation tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-105 pb-2">
        {(['dictionary', 'koykoto', 'plural', 'quiz'] as const).map((tab) => {
          const tabNames: Record<string, string> = {
            dictionary: '1. Core "Ka-words"',
            koykoto: '2. Koy vs Koto',
            plural: '3. Plural Digraphs',
            quiz: '4. Interrogative Quiz'
          };
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                isActive 
                  ? 'bg-slate-800 border-slate-800 text-white shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              {tabNames[tab]}
            </button>
          );
        })}
      </div>

      {/* TAB 1: CORE KA WORDS & NUANCE */}
      {activeTab === 'dictionary' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            
            {/* Left Button Deck */}
            <div className="md:col-span-5 space-y-2">
              <span className="block text-[10px] uppercase font-mono font-black text-slate-450 tracking-wider">
                Select Interrogative Word
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {Object.keys(CORE_KA_WORDS).map((key) => {
                  const detail = CORE_KA_WORDS[key];
                  const isSel = selectedKa === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setSelectedKa(key)}
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                        isSel
                          ? 'bg-slate-900 border-slate-950 text-white shadow-md'
                          : 'bg-white border-slate-200 text-slate-755 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <strong className="text-base font-extrabold font-sans leading-none">{detail.bangla}</strong>
                        <span className="text-[10.5px] font-mono text-slate-400 block mt-0.5">/ {detail.translit} /</span>
                      </div>
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                        isSel ? 'bg-amber-400 text-slate-900' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {detail.english}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Panel: Word parsing and speech synthesis */}
            <div className="md:col-span-7 bg-slate-50 border border-slate-100 rounded-2xl p-5 flex flex-col justify-between self-stretch min-h-[350px]">
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-2 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] uppercase font-mono font-black text-slate-400">ACTIVE INTERROGATIVE FIELD</span>
                    <h5 className="text-xs font-bold text-slate-650 mt-0.5">Mapping "{activeKaDetail.english}" into sentence flow</h5>
                  </div>
                  <HelpCircle className="w-5 h-5 text-emerald-600 animate-pulse" />
                </div>

                <div className="text-center py-4 space-y-1">
                  <span className="block text-4xl font-black text-slate-800 font-sans tracking-wide">
                    {activeKaDetail.bangla}
                  </span>
                  <span className="block text-sm font-semibold text-emerald-800 font-mono italic">
                    / {activeKaDetail.translit} /
                  </span>
                </div>

                {/* Example sentence widget */}
                <div className="bg-white border border-slate-200/60 p-4 rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-850">
                    <MessageSquare className="w-4 h-4 text-emerald-500" />
                    <span>In-Sentence Placement Practice:</span>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-center font-sans space-y-1">
                    <p className="text-lg font-extrabold text-slate-800 tracking-wide">{activeKaDetail.exampleBn}</p>
                    <p className="text-xs font-mono text-slate-450 italic">/ {activeKaDetail.exampleTranslit} /</p>
                    <p className="text-xs text-slate-600">English: "{activeKaDetail.exampleEn}"</p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/50 flex gap-2">
                <button
                  id="ka-speech-btn"
                  onClick={() => handleSpeak(activeKaDetail.exampleBn)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Hear Full Question Speech</span>
                </button>
              </div>
            </div>
          </div>

          {/* Core Short/Long Vowel "Ki" Module Nuance */}
          <div className="bg-indigo-950 text-indigo-100 rounded-2xl p-4.5 space-y-3">
            <h5 className="text-xs font-extrabold text-amber-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              THE DIALECTIC NUANCE OF "KI" VS "KĪ" (কি বনাম কী)
            </h5>
            <p className="text-xs text-indigo-200/95 leading-relaxed font-sans">
              Spoken Bengali distinguishes whether you expect a simple **Yes/No** or a piece of **Specific Information** purely by the written vowel length (short "i" vs long "ī" / ক-ইকার vs ক-ঈকার):
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Short Vowel কি */}
              <div className="bg-indigo-900 border border-indigo-800 p-3.5 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono font-black tracking-wider text-indigo-300">
                  <span>SHORT VOWEL: কি (Ki)</span>
                  <span className="bg-indigo-950 px-1.5 py-0.5 rounded text-indigo-400">YES / NO</span>
                </div>
                <p className="text-[11px] leading-snug">Answers can only be "Yes" or "No". E.g.:</p>
                <div className="bg-indigo-955/60 p-2 rounded text-indigo-100 font-sans text-xs">
                  <strong>Tumi কি bhat khabe?</strong>
                  <span className="block text-[10px] text-indigo-300 font-mono">"Will you eat rice? (Yes/No)"</span>
                </div>
              </div>

              {/* Long Vowel কী */}
              <div className="bg-indigo-900 border border-indigo-800 p-3.5 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono font-black tracking-wider text-indigo-300">
                  <span>LONG VOWEL: কী (Kī)</span>
                  <span className="bg-amber-450 text-indigo-950 px-1.5 py-0.5 rounded font-bold">INFO REQ</span>
                </div>
                <p className="text-[11px] leading-snug">Answers require specific factual description. E.g.:</p>
                <div className="bg-indigo-955/60 p-2 rounded text-indigo-100 font-sans text-xs">
                  <strong>Tumi কী khabe?</strong>
                  <span className="block text-[10px] text-indigo-300 font-mono">"What will you eat? [list items]"</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: KOY VS KOTO - THE QUANTIFIER WIZARD */}
      {activeTab === 'koykoto' && (
        <div className="space-y-5 animate-fadeIn">
          <div className="bg-amber-50/50 border border-amber-205 rounded-xl p-4.5 text-xs text-slate-700 leading-relaxed font-sans">
            <strong className="text-amber-800 block mb-1">Countable (Koy - কয়) vs. Uncountable/General (Koto - কত)</strong>
            Do not mix these up! Use **Koy (কয়)** for units you can explicitly count (1, 2, 3) followed by a classifier (like object *-ta* or person *-jon*). Use **Koto (কত)** for uncountables, general prices, weights, or volumes.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            
            {/* Scenarios column */}
            <div className="md:col-span-5 space-y-2">
              <span className="block text-[10px] uppercase font-mono font-black text-slate-450 tracking-wider">
                Select Quantity Scenario
              </span>
              <div className="space-y-1.5">
                {KOY_VS_KOTO_SCENARIOS.map((sc, index) => {
                  const isSel = scenIdx === index;
                  return (
                    <button
                      key={sc.id}
                      onClick={() => setScenIdx(index)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                        isSel
                          ? 'bg-slate-900 border-slate-950 text-white shadow-md'
                          : 'bg-white border-slate-200 text-slate-755 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <span className="block text-xs font-bold font-sans">{sc.title}</span>
                        <span className="block text-[10.5px] font-mono opacity-80 mt-0.5">Category: {sc.type}</span>
                      </div>
                      {sc.id === 'scen3' ? (
                        <Clock className={`w-4 h-4 shrink-0 ${isSel ? 'text-amber-400' : 'text-slate-400'}`} />
                      ) : (
                        <ShoppingCart className={`w-4 h-4 shrink-0 ${isSel ? 'text-amber-400' : 'text-slate-400'}`} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Results Column */}
            <div className="md:col-span-7 bg-slate-50 rounded-2xl p-5 border border-slate-100 flex flex-col justify-between self-stretch min-h-[300px]">
              <div className="space-y-4">
                <span className="text-[10px] uppercase font-mono font-black text-slate-400 block tracking-widest border-b border-slate-200 pb-1.5">
                  THE QUANTIFIER CLASSIFIER EMULATOR
                </span>

                <div className="space-y-3.5">
                  <div className="bg-white border border-slate-200/70 p-4.5 rounded-2xl shadow-sm text-center space-y-1">
                    <span className="text-[8px] uppercase font-mono font-black text-slate-400 block">Correct Question Marker</span>
                    <strong className="text-3xl font-black text-emerald-700 font-sans">{activeScen.result}</strong>
                    <span className="block text-[10px] font-mono text-slate-500 font-bold uppercase">Formula: {activeScen.wordUsed}</span>
                  </div>

                  <div className="bg-white border border-slate-200/60 p-4.5 rounded-xl space-y-1">
                    <span className="block text-[9px] uppercase font-mono font-black text-slate-450">Conversational Example:</span>
                    <p className="text-base font-extrabold text-slate-800 tracking-wide font-sans">{activeScen.exampleSentence}</p>
                    <p className="text-xs font-mono text-slate-450 italic">/ {activeScen.exampleTranslit} /</p>
                    <p className="text-xs text-slate-600 font-semibold mt-1">English: "{activeScen.exampleEn}"</p>
                  </div>

                  <div className="p-3 bg-amber-50/40 border border-amber-100 rounded-xl text-[11px] leading-relaxed text-slate-650">
                    <strong>Logic Check:</strong> {activeScen.logic}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  id="quant-speech-btn"
                  onClick={() => handleSpeak(activeScen.exampleSentence)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Synthesize Sentence Audio</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PLURAL DIGRAPHS & CASE ENDINGS */}
      {activeTab === 'plural' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left side: Double WH distributive */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4">
              <div className="border-b border-slate-200 pb-2">
                <span className="text-[9px] font-mono font-black text-emerald-600 block uppercase">Distributive Repetitions</span>
                <h5 className="text-xs font-black text-slate-850">Double WH-Words (কে কে/কী কী)</h5>
              </div>
              <p className="text-[11px] text-slate-550 leading-relaxed font-sans">
                Bengali heavily utilizes duplicate WH tags to express distributive plurals ("What various things" or "Who all is involved"). Let's check:
              </p>
              <div className="space-y-2.5 text-xs">
                {DOUBLE_WH_WORDS.map((item) => (
                  <div key={item.double} className="bg-white p-3 rounded-xl border border-slate-200/50 space-y-1">
                    <div className="flex justify-between items-center text-[10.5px] font-black text-slate-800 font-mono">
                      <span>{item.double}</span>
                      <span className="text-emerald-700 text-[10px] font-sans font-bold">{item.meaning}</span>
                    </div>
                    <p className="text-slate-600 text-[11px] font-sans">{item.example}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right side: Case modifications of Ka words */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4">
              <div className="border-b border-slate-200 pb-2">
                <span className="text-[9px] font-mono font-black text-indigo-650 block">Grammatical Case Adapters</span>
                <h5 className="text-xs font-black text-slate-855">Interrogative Cases Matrix</h5>
              </div>
              <p className="text-[11px] text-slate-550 leading-relaxed font-sans">
                Because Bengali uses a rigorous case system, interrogatives morph based on their syntactic role in the sentence (Subject vs Owner vs Objective):
              </p>
              <div className="space-y-2.5 text-xs">
                {INTERROGATIVE_CASES.map((item) => (
                  <div key={item.caseName} className="bg-white p-3 rounded-xl border border-slate-200/50 space-y-1">
                    <div className="flex justify-between items-center text-[10.5px] font-black text-slate-800 font-sans">
                      <span className="uppercase text-[9px] font-mono text-slate-400">{item.caseName}</span>
                      <strong className="text-indigo-700 font-extrabold">{item.word} ({item.meaning})</strong>
                    </div>
                    <p className="text-slate-650 text-[11px] font-sans">Example: {item.example}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: INTERROGATIVE QUIZ */}
      {activeTab === 'quiz' && (
        <div className="space-y-5">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20 shrink-0">
              <HelpCircle className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <h5 className="font-extrabold text-xs text-slate-200">Session Checkpoint: Interrogative Ka-Words</h5>
              <p className="text-[10px] text-slate-400 leading-tight">Validate Ki vs Kī, Koy vs Koto countable systems, and plural double WH forms.</p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono font-extrabold text-emerald-600 tracking-widest uppercase block">
                CHALLENGE QUESTION {quizIdx + 1} OF {KA_QUIZZES.length}
              </span>
              <h5 className="text-xs font-bold text-slate-800 leading-snug">
                {KA_QUIZZES[quizIdx].question}
              </h5>
            </div>

            <div className="space-y-2">
              {KA_QUIZZES[quizIdx].options.map((opt) => {
                const isSel = ans === opt;
                let optStyle = 'bg-white border-slate-200 text-slate-700 hover:border-slate-350 hover:bg-slate-50';
                if (isSel) optStyle = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-extrabold';
                
                if (isSubmitted) {
                  if (opt === KA_QUIZZES[quizIdx].answer) {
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
                    onClick={() => setAns(opt)}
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
                <p>{KA_QUIZZES[quizIdx].feedback}</p>
              </div>
            )}

            <div className="pt-2 flex gap-3">
              {!isSubmitted ? (
                <button
                  disabled={!ans}
                  onClick={handleCheckQuiz}
                  className="w-full bg-slate-800 hover:bg-slate-750 disabled:bg-slate-100 disabled:text-slate-400 text-white font-extrabold text-xs py-3.5 rounded-xl transition-all shadow active:scale-[0.99] cursor-pointer"
                >
                  Verify Answer Formulation
                </button>
              ) : (
                <button
                  onClick={handleNextQuiz}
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
