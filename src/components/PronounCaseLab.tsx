/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, BookOpen, Volume2, ShieldCheck, 
  UserCheck, AlertCircle, RefreshCw, Layers 
} from 'lucide-react';
import { speakBengali } from '../utils/srs';

interface PronounCaseLabProps {
  onGainXP: (amt: number, details: string) => void;
}

interface CaseCombo {
  word: string;
  translit: string;
  meaning: string;
  suffix: string;
  explanation: string;
}

// Full mapping of pronouns across all 4 cases as described by user:
// 1. Nominative, 2. Accusative (-ke), 3. Genitive (-r/-er), 4. Locative (-te/-e)
const PRONOUN_CASES: Record<string, Record<string, CaseCombo>> = {
  'Ami': {
    nominative: {
      word: 'আমি',
      translit: 'Ami',
      meaning: 'I',
      suffix: 'Base form',
      explanation: 'Unchanged nominative subject. E.g., "I eat rice" -> "Ami bhat khai".'
    },
    accusative: {
      word: 'আমাকে',
      translit: 'Amake',
      meaning: 'Me / To me',
      suffix: '-ke (কে)',
      explanation: 'Formed by attaching the objective -ke to the base. E.g., "Give me water" -> "Amake pani din".'
    },
    genitive: {
      word: 'আমার',
      translit: 'Amar',
      meaning: 'My / Mine',
      explanation: 'Formed by attaching -r to the vocalic base "Ama-". E.g., "My brother" -> "Amar bhai".',
      suffix: '-r (র)'
    },
    locative: {
      word: 'আমাতে',
      translit: 'Amate',
      meaning: 'In me / Within me',
      suffix: '-te (তে)',
      explanation: 'Formed by attaching -te. Indicates position, presence or reference. E.g., "Trust in me" -> "Amate bisshash rakho".'
    }
  },
  'Amra': {
    nominative: {
      word: 'আমরা',
      translit: 'Amra',
      meaning: 'We',
      suffix: '-ra (রা) plural',
      explanation: 'Adds -ra plural suffix. Pronoun case mergers apply. E.g., "We read books" -> "Amra boi poṛi".'
    },
    accusative: {
      word: 'আমাদেরকে',
      translit: 'Amaderke',
      meaning: 'To us / Us',
      suffix: '-derke (দেরকে)',
      explanation: 'Objective plural marker. Note: inside spoken Bengali, this can be shortened to just "Amader" too!'
    },
    genitive: {
      word: 'আমাদের',
      translit: 'Amader',
      meaning: 'Our / Ours (also used as "to us")',
      suffix: '-der (দের)',
      explanation: 'In spoken spoken Bengali, "Amader" is highly versatile and handles both possession ("our home") and dative ("to us") depending on the sentence verb.'
    },
    locative: {
      word: 'আমাদের মধ্যে',
      translit: 'Amader moddhe',
      meaning: 'Among us / In us',
      suffix: 'Preposition-aided',
      explanation: 'Plural locatives usually leverage the Genitive + compound postposition word "moddhe" (inside/among).'
    }
  },
  'Tumi': {
    nominative: {
      word: 'তুমি',
      translit: 'Tumi',
      meaning: 'You (Familiar/Medium)',
      suffix: 'Base form',
      explanation: 'Standard addressing for friends, similar aged counterparts or relatives.'
    },
    accusative: {
      word: 'তোমাকে',
      translit: 'Tomake',
      meaning: 'You / To you',
      suffix: '-ke (কে)',
      explanation: 'Vowel stem vowel turns from u (তু-) into o (তো-) before adding -ke.'
    },
    genitive: {
      word: 'তোমার',
      translit: 'Tomar',
      meaning: 'Your / Yours',
      suffix: '-r (র)',
      explanation: 'The stem modifies to "Toma-", then attachments join smoothly.'
    },
    locative: {
      word: 'তোমাতে',
      translit: 'Tomate',
      meaning: 'In you / Within you',
      suffix: '-te (তে)',
      explanation: 'Used for literary or deep personal reference.'
    }
  },
  'Tui': {
    nominative: {
      word: 'তুই',
      translit: 'Tui',
      meaning: 'You (Intimate/Informal)',
      suffix: 'Base form',
      explanation: 'Used towards very close buddies, younger siblings or pets.'
    },
    accusative: {
      word: 'তোকে',
      translit: 'Toke',
      meaning: 'To you / You (informis)',
      suffix: '-ke (কে)',
      explanation: 'Highly brief objective pronoun used in close circles.'
    },
    genitive: {
      word: 'তোর',
      translit: 'Tor',
      meaning: 'Your (informal)',
      suffix: '-r (র)',
      explanation: 'Short vowel endings compress cleanly into a single syllable Tor!'
    },
    locative: {
      word: 'তোতে',
      translit: 'Tote',
      meaning: 'In you (informal)',
      suffix: '-te (তে)',
      explanation: 'Extremely direct reference indicator.'
    }
  },
  'Apni': {
    nominative: {
      word: 'আপনি',
      translit: 'Apni',
      meaning: 'You (Polite/Formal)',
      suffix: 'Base form',
      explanation: 'Highly respected form used with elders, strangers or professionals.'
    },
    accusative: {
      word: 'আপনাকে',
      translit: 'Apnake',
      meaning: 'To you / You',
      suffix: '-ke (কে)',
      explanation: 'Maintains base structure exactly, appending -ke seamlessly.'
    },
    genitive: {
      word: 'আপনার',
      translit: 'Apnar',
      meaning: 'Your / Yours (polite)',
      suffix: '-r (র)',
      explanation: 'Ends in a vowel, so attaching "-r" directly applies. E.g., "Apnar nam ki?"'
    },
    locative: {
      word: 'আপনাতে',
      translit: 'Apnate',
      meaning: 'Within you (polite)',
      suffix: '-te (তে)',
      explanation: 'Stately and respectful reference attribute.'
    }
  },
  'Shey': {
    nominative: {
      word: 'সে / সেয়',
      translit: 'Shey',
      meaning: 'He / She (Remote, Familiar)',
      suffix: 'Base form',
      explanation: 'Used to indicate a familiar third person who is far away or not present.'
    },
    accusative: {
      word: 'তাকে',
      translit: 'Take',
      meaning: 'Him / Her (Remote familiar)',
      suffix: '-ke (কে)',
      explanation: 'Nominative "Shey" alters root completely to form "Ta-" before adding -ke.'
    },
    genitive: {
      word: 'তার',
      translit: 'Tar',
      meaning: 'His / Her / Its',
      suffix: '-r (র)',
      explanation: 'Formed by putting the -r suffix on "Ta-". E.g., "His house".'
    },
    locative: {
      word: 'তাতে',
      translit: 'Tate',
      meaning: 'In him / In her / In that',
      suffix: '-te (তে)',
      explanation: 'Also commonly means "in that" or "as a result of that".'
    }
  },
  'Tini': {
    nominative: {
      word: 'তিনি',
      translit: 'Tini',
      meaning: 'He / She (Remote, Polite)',
      suffix: 'Respectful base',
      explanation: 'Used for respected figures (parents, teachers) who are far or absent.'
    },
    accusative: {
      word: 'তাঁকে',
      translit: 'Tãke',
      meaning: 'To him / To her (Polite, Nasal)',
      suffix: '-ke with Chandrabindu',
      explanation: 'CRITICAL NASAL NUANCE: The Chandrabindu (ঁ) adds a polite nasal sound (Tãke) reflecting social high regard!'
    },
    genitive: {
      word: 'তাঁর',
      translit: 'Tãr',
      meaning: 'His / Her (Polite, Nasal)',
      suffix: '-r with Chandrabindu',
      explanation: 'Respectful possession (Tãr) using the chandrabindu nasal marker. E.g., "Tãr maa" (His mother).'
    },
    locative: {
      word: 'তাঁতে',
      translit: 'Tãte',
      meaning: 'In him / Within her (Polite)',
      suffix: '-te with Chandrabindu',
      explanation: 'Elegantly addresses reference within a highly revered person.'
    }
  },
  'O': {
    nominative: {
      word: 'ও',
      translit: 'O',
      meaning: 'He / She (Proximate, Familiar)',
      suffix: 'Base form',
      explanation: 'Used for a familiar friend or person who is standing physically close (nearby).'
    },
    accusative: {
      word: 'ওকে',
      translit: 'Oke',
      meaning: 'Him / Her (Nearby familiar)',
      suffix: '-ke (কে)',
      explanation: 'Directly attaches -ke to the proximate pronoun "O".'
    },
    genitive: {
      word: 'ওর',
      translit: 'Or',
      meaning: 'Her / His / Its (Nearby familiar)',
      suffix: '-r (র)',
      explanation: 'Direct attachment of -r onto "O". E.g., "Or boi" (His book right here).'
    },
    locative: {
      word: 'ওতে',
      translit: 'Ote',
      meaning: 'In him / in that (Nearby)',
      suffix: '-te (তে)',
      explanation: 'Addresses a localized nearby reference.'
    }
  },
  'Uni': {
    nominative: {
      word: 'উনি',
      translit: 'Uni',
      meaning: 'He / She (Proximate, Polite)',
      suffix: 'Respectful base',
      explanation: 'Reverent address for an elder or respected individual sitting right nearby.'
    },
    accusative: {
      word: 'ওঁকে',
      translit: 'Õke',
      meaning: 'To him / her (Nearby polite)',
      suffix: '-ke with Chandrabindu',
      explanation: 'PROXIMATE NASAL NUANCE: Starts with "O" and adds the Chandlerbindu nasal mark "Õke" for physical presence respect.'
    },
    genitive: {
      word: 'ওঁর',
      translit: 'Õr',
      meaning: 'His / Her (Nearby polite)',
      suffix: '-r with Chandrabindu',
      explanation: 'Possession on proximate polite subjects. E.g., "Õr ghar" (Her room right here).'
    },
    locative: {
      word: 'ওঁতে',
      translit: 'Õte',
      meaning: 'Within him / her (Nearby polite)',
      suffix: '-te with Chandrabindu',
      explanation: 'High-respect local reference indicator.'
    }
  }
};

const POSSESSIVE_STEMS = [
  // Vowels
  { word: 'মা', translit: 'Maa', meaning: 'Mother', ending: 'vowel', correct: 'মার', correctTranslit: 'Maar', isConsonant: false },
  { word: 'বাড়ি', translit: 'Baari', meaning: 'House', ending: 'vowel', correct: 'বাড়ির', correctTranslit: 'Baarir', isConsonant: false },
  { word: 'ছেলে', translit: 'Chhele', meaning: 'Son / Boy', ending: 'vowel', correct: 'ছেলের', correctTranslit: 'Chheler', isConsonant: false },
  { word: 'গাড়ি', translit: 'Gari', meaning: 'Car', ending: 'vowel', correct: 'গাডির', correctTranslit: 'Garir', isConsonant: false },
  // Consonants
  { word: 'বই', translit: 'Boi', meaning: 'Book', ending: 'consonant', correct: 'বইয়ের', correctTranslit: 'Boier', isConsonant: true },
  { word: 'ভাই', translit: 'Bhai', meaning: 'Brother', ending: 'consonant', correct: 'ভাইয়ের', correctTranslit: 'Bhaier', isConsonant: true },
  { word: 'ঘর', translit: 'Ghor', meaning: 'Room', ending: 'consonant', correct: 'ঘরের', correctTranslit: 'Ghorer', isConsonant: true },
  { word: 'দোকান', translit: 'Dokan', meaning: 'Shop', ending: 'consonant', correct: 'দোকানের', correctTranslit: 'Dokaner', isConsonant: true }
];

const PROX_REMOTE_COMPARISON = [
  {
    distance: 'Remote (Far away or Absent)',
    familiar: { nom: 'সে (Shey)', obj: 'তাকে (Take)', gen: 'তার (Tar)', label: 'Standard Friend / Cousin' },
    polite: { nom: 'তিনি (Tini)', obj: 'তাঁকে (Tãke)', gen: 'তাঁর (Tãr)', label: 'Elder / Professional', nasalExtra: true }
  },
  {
    distance: 'Proximate (Right here nearby)',
    familiar: { nom: 'ও (O)', obj: 'ওকে (Oke)', gen: 'ওর (Or)', label: 'Friend right here next to you' },
    polite: { nom: 'উনি (Uni)', obj: 'ওঁকে (Õke)', gen: 'ওঁর (Õr)', label: 'Teacher / Senior seated nearby', nasalExtra: true }
  }
];

// 4 Custom Quizzes strictly targeting pronoun/case rules
const CHALLENGE_QUESTIONS = [
  {
    id: 'pcq1',
    question: 'If you want to say "He is not present" polite (absent person) and "his mom is coming," what are the matching pronouns?',
    options: [
      'Shey (Nominative) and Tar (Possessive)',
      'Tini (Nominative) and তাঁর (Tãr) (Possessive with the Chandrabindu)',
      'Uni (Nominative) and ওঁর (Õr) (Possessive)',
      'Tini (Nominative) and Take (Objective)'
    ],
    answer: 'Tini (Nominative) and তাঁর (Tãr) (Possessive with the Chandrabindu)',
    feedback: 'Spot on! "Tini" is the absent polite subject, and "Tãr" represents respectful possessiveness with the nasal Chandrabindu.',
    xpPoints: 15
  },
  {
    id: 'pcq2',
    question: 'How do you accurately spell "of the house" given that "house" is "Baari" (বাড়ি, ends with a vowel)?',
    options: [
      'Baarier (বাড়ির)',
      'Baarir (বাড়ির) - attaching just -r',
      'Baarite (বাড়িতে)',
      'Baarier (বাড়িয়ের)'
    ],
    answer: 'Baarir (বাড়ির) - attaching just -r',
    feedback: 'Excellent! Because "Baari" ends in the vowel "-i", we only attach "-r" directly (Baarir) according to vowel spelling logic.',
    xpPoints: 15
  },
  {
    id: 'pcq3',
    question: 'If a close classmate is standing physically right next to you, which proximate pronoun set should you use?',
    options: [
      'Shey -> Take -> Tar',
      'Tini -> Tãke -> Tãr',
      'O -> Oke -> Or',
      'Uni -> Õke -> Õr'
    ],
    answer: 'O -> Oke -> Or',
    feedback: 'Perfect! Because they are a classmate (familiar) and standing nearby (proximate), "O / Oke / Or" fits the conversational parameters.',
    xpPoints: 15
  },
  {
    id: 'pcq4',
    question: 'What is unique about the plural pronoun "Amader" in practical conversations?',
    options: [
      'It has no cases',
      'It can mean both "our" and "to us" (dative merging) depending on the context verb',
      'It is only used for objects',
      'It must always combine with the word "na" at the beginning'
    ],
    answer: 'It can mean both "our" and "to us" (dative merging) depending on the context verb',
    feedback: 'Astute observation! "Amader" handles both "our" and "to us" smoothly, showcasing spoken Bengali case merging.',
    xpPoints: 15
  }
];

export default function PronounCaseLab({ onGainXP }: PronounCaseLabProps) {
  const [selectedP, setSelectedP] = useState<string>('Ami');
  const [selectedCase, setSelectedCase] = useState<string>('nominative');

  const [activeTab, setActiveTab] = useState<'matrix' | 'distance' | 'possessive' | 'quiz'>('matrix');

  // Possessive logic interactive stem
  const [selectedStemIdx, setSelectedStemIdx] = useState<number>(0);
  const activeStem = POSSESSIVE_STEMS[selectedStemIdx];

  // Quiz States
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [selectedAns, setSelectedAns] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [scores, setScores] = useState<Record<string, boolean>>({});

  const currentCombination: CaseCombo = PRONOUN_CASES[selectedP][selectedCase];

  const handleSpeak = (text: string) => {
    speakBengali(text);
  };

  const handleCheckAnswer = () => {
    if (isSubmitted) return;
    const currentQ = CHALLENGE_QUESTIONS[quizIdx];
    const correct = selectedAns === currentQ.answer;
    setIsCorrect(correct);
    setIsSubmitted(true);

    if (correct && !scores[currentQ.id]) {
      setScores(prev => ({ ...prev, [currentQ.id]: true }));
      onGainXP(currentQ.xpPoints, `Mastered Pronoun Case Rule challenge ${quizIdx + 1}: +15 XP`);
    }
  };

  const handleNextQuiz = () => {
    setSelectedAns('');
    setIsSubmitted(false);
    setIsCorrect(false);
    setQuizIdx((prev) => (prev + 1) % CHALLENGE_QUESTIONS.length);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-mono font-bold tracking-widest uppercase mb-1">
          <Layers className="w-3.5 h-3.5 text-amber-500" />
          PRONOUN & CASE MASTER ENGINE
        </span>
        <h4 className="font-extrabold text-base text-slate-800 leading-tight">
          Explore Social Geometry & Semantic Role Formations
        </h4>
        <p className="text-xs text-slate-550 mt-1 leading-relaxed">
          Bangla pronouns change radically depending on social familiarity, physical distance, and sentence roles (subject, object, or owner).
        </p>
      </div>

      {/* Grid Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-2">
        {(['matrix', 'distance', 'possessive', 'quiz'] as const).map((tab) => {
          const labels: Record<string, string> = {
            matrix: '1. The Case Matrix',
            distance: '2. Proximate vs Remote',
            possessive: '3. Possessive Logic',
            quiz: '4. Case Checkpoint'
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
              {labels[tab]}
            </button>
          );
        })}
      </div>

      {/* TAB 1: INTERACTIVE CASE MATRIX */}
      {activeTab === 'matrix' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          {/* Menu Selector Column (5 cols) */}
          <div className="md:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="pronoun-select" className="block text-[10px] uppercase font-mono font-black text-slate-450 tracking-wider">
                Select Base Pronoun
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {Object.keys(PRONOUN_CASES).map((pKey) => (
                  <button
                    key={pKey}
                    onClick={() => setSelectedP(pKey)}
                    className={`py-2 px-1 rounded-xl border text-[11.5px] font-bold text-center transition-all cursor-pointer ${
                      selectedP === pKey
                        ? 'bg-amber-50 border-amber-500 text-amber-800'
                        : 'bg-white border-slate-150 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {pKey === 'Ami' && 'আমি (I)'}
                    {pKey === 'Amra' && 'আমরা (We)'}
                    {pKey === 'Tumi' && 'তুমি (You)'}
                    {pKey === 'Tui' && 'তুই (Tui)'}
                    {pKey === 'Apni' && 'আপনি (Apni)'}
                    {pKey === 'Shey' && 'সে / He'}
                    {pKey === 'Tini' && 'তিনি / He'}
                    {pKey === 'O' && ' ও / He'}
                    {pKey === 'Uni' && 'উনি / He'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] uppercase font-mono font-black text-slate-450 tracking-wider">
                Select Target Case
              </label>
              <div className="space-y-1.5">
                {([
                  { key: 'nominative', label: 'Nominative (Subject)', desc: 'The performer. No suffix.' },
                  { key: 'accusative', label: 'Accusative/Dative (Object)', desc: 'Receives action. Adds -ke (কে).' },
                  { key: 'genitive', label: 'Genitive (Possessive)', desc: 'Owns item. Adds -r/-er (র/এর).' },
                  { key: 'locative', label: 'Locative (Location/Ref)', desc: 'Position/Reference. Adds -te/-e (তে/এ).' }
                ] as const).map((c) => {
                  const isSel = selectedCase === c.key;
                  return (
                    <button
                      key={c.key}
                      onClick={() => setSelectedCase(c.key)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                        isSel
                          ? 'bg-slate-900 border-slate-950 text-white shadow-md'
                          : 'bg-white border-slate-200 text-slate-750 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <span className="block text-[11px] font-bold">{c.label}</span>
                        <span className="block text-[10px] opacity-80 font-normal mt-0.5">{c.desc}</span>
                      </div>
                      <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        isSel ? 'border-amber-400 bg-amber-400' : 'border-slate-300'
                      }`}>
                        {isSel && <div className="w-1.5 h-1.5 bg-slate-900 rounded-full" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Results Output Canvas (7 cols) */}
          <div className="md:col-span-7 bg-slate-50 rounded-2xl p-5 border border-slate-100 flex flex-col justify-between self-stretch min-h-[340px]">
            <div className="space-y-4">
              <div className="border-b border-slate-200 pb-3 flex justify-between items-center">
                <div>
                  <span className="text-[10px] uppercase font-mono font-black text-slate-400 block">GRAMMATICAL EQUATION RESULT</span>
                  <div className="text-xs font-bold text-slate-500 mt-0.5 capitalize">
                    {selectedP} Pronoun ➔ {selectedCase} case
                  </div>
                </div>
                <span className="text-[10px] uppercase font-mono bg-amber-100/60 border border-amber-200 text-amber-800 px-2.5 py-1 rounded-full font-bold">
                  Suffix: {currentCombination.suffix}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center py-6 text-center space-y-2">
                <span className="text-4xl font-extrabold text-slate-800 font-sans tracking-wide">
                  {currentCombination.word}
                </span>
                <span className="text-sm font-semibold text-amber-700 font-mono italic">
                  / {currentCombination.translit} /
                </span>
                <span className="text-xs bg-slate-200/50 text-slate-650 font-bold px-3 py-1 rounded-xl mt-1 select-all">
                  Meaning: "{currentCombination.meaning}"
                </span>
              </div>

              <div className="bg-white border border-slate-200/60 p-4 rounded-xl space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-800 font-extrabold">
                  <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                  <span>Grammar Suffix Mechanics</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  {currentCombination.explanation}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200/50 flex gap-2">
              <button
                id="pronoun-synthesis-btn"
                onClick={() => handleSpeak(currentCombination.word)}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Hear Pronunciation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROXIMATE VS REMOTE AND NASAL NUANCE */}
      {activeTab === 'distance' && (
        <div className="space-y-5">
          <div className="bg-indigo-950 text-white rounded-2xl p-4.5 space-y-2">
            <span className="inline-flex items-center gap-1 bg-indigo-900 border border-indigo-750 p-1 px-2 rounded-full text-[9px] font-bold font-mono tracking-widest text-indigo-300">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              THE SOCIAL GEOMETRY OF EXCELLENCE
            </span>
            <h4 className="font-extrabold text-sm text-indigo-100">Proximate vs. Remote Distance Model</h4>
            <p className="text-[11px] text-indigo-200/90 leading-relaxed font-sans">
              Unlike the flat grammatical space of English, Bengali maintains distinct tracks for whether a target is nearby (**Proximate**) or elsewhere/faraway (**Remote**), combined with politeness tiers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PROX_REMOTE_COMPARISON.map((sec, sIdx) => (
              <div 
                key={sIdx}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-3.5"
              >
                <div className="flex items-center gap-2 font-black text-xs text-slate-800 border-b border-slate-200 pb-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-600" />
                  <span>{sec.distance}</span>
                </div>

                <div className="space-y-3">
                  {/* Familiar Card */}
                  <div className="bg-white p-3 rounded-xl border border-slate-150 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">FAMILIAR/COMMON</span>
                      <span className="text-[9px] bg-slate-150 text-slate-700 font-mono py-0.5 px-2 rounded font-bold uppercase">{sec.familiar.label}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 text-center items-center">
                      <div className="bg-slate-50 p-1.5 rounded-lg">
                        <span className="block text-[8px] text-slate-400 uppercase font-mono font-bold">Subject</span>
                        <strong className="text-xs text-slate-800 font-sans">{sec.familiar.nom}</strong>
                      </div>
                      <div className="bg-slate-50 p-1.5 rounded-lg">
                        <span className="block text-[8px] text-slate-400 uppercase font-mono font-bold">Object (-ke)</span>
                        <strong className="text-xs text-slate-800 font-sans">{sec.familiar.obj}</strong>
                      </div>
                      <div className="bg-slate-50 p-1.5 rounded-lg">
                        <span className="block text-[8px] text-slate-400 uppercase font-mono font-bold">Owner (-r)</span>
                        <strong className="text-xs text-slate-800 font-sans">{sec.familiar.gen}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Polite Card */}
                  <div className="bg-amber-50/40 p-3 rounded-xl border border-amber-200/50 space-y-2 ring-1 ring-amber-100/40">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-amber-700 uppercase">POLITE / REVERENTIAL</span>
                      <span className="text-[9px] bg-amber-100 text-amber-800 font-mono py-0.5 px-2 rounded font-bold uppercase">{sec.polite.label}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 text-center items-center">
                      <div className="bg-white p-1.5 rounded-lg border border-amber-100">
                        <span className="block text-[8px] text-amber-700/80 uppercase font-mono font-bold">Subject</span>
                        <strong className="text-xs text-slate-800 font-sans">{sec.polite.nom}</strong>
                      </div>
                      <div className="bg-white p-1.5 rounded-lg border border-amber-150 relative">
                        <span className="block text-[8px] text-amber-700/80 uppercase font-mono font-bold">Object (-ke)</span>
                        <strong className="text-xs text-amber-800 font-sans">{sec.polite.obj}</strong>
                        <span className="absolute -top-1 -right-1 text-[8px] bg-amber-600 text-white rounded-full w-2.5 h-2.5 flex items-center justify-center font-mono font-black" title="Nasalized">ঁ</span>
                      </div>
                      <div className="bg-white p-1.5 rounded-lg border border-amber-150 relative">
                        <span className="block text-[8px] text-amber-700/80 uppercase font-mono font-bold">Owner (-r)</span>
                        <strong className="text-xs text-amber-800 font-sans">{sec.polite.gen}</strong>
                        <span className="absolute -top-1 -right-1 text-[8px] bg-amber-600 text-white rounded-full w-2.5 h-2.5 flex items-center justify-center font-mono font-black" title="Nasalized">ঁ</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Deep Nuance Bulletin */}
          <div className="bg-slate-900 text-slate-200 p-4.5 rounded-2xl border border-slate-800 space-y-2">
            <h5 className="text-[11.5px] font-extrabold text-amber-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              THE NASAL NUANCE (CHANDRABINDU ঁ EFFECT)
            </h5>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              To signal social respect to elders in the Object and Possessive cases, standard written Bengali embeds a **Chandrabindu (ঁ)** sound above the polite third-person root:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center whitespace-nowrap">
                <div>
                  <span className="block text-[8px] text-slate-500 font-mono">Familiar Objective</span>
                  <span className="font-extrabold text-slate-400">Take (তাকে)</span>
                </div>
                <span className="text-slate-600">➔</span>
                <div>
                  <span className="block text-[8px] text-amber-500 font-mono">Polite Nasalized</span>
                  <strong className="font-extrabold text-amber-400">Tãke (তাঁকে)</strong>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center whitespace-nowrap">
                <div>
                  <span className="block text-[8px] text-slate-500 font-mono">Familiar Possessive</span>
                  <span className="font-extrabold text-slate-400">Tar (তার)</span>
                </div>
                <span className="text-slate-600">➔</span>
                <div>
                  <span className="block text-[8px] text-amber-500 font-mono">Polite Nasalized</span>
                  <strong className="font-extrabold text-amber-400">Tãr (তাঁর)</strong>
                </div>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug pt-1 font-sans">
              A slight nasal hum on **Tãke** or **Tãr** instantly communicates elegance, high regard, and conversational expertise!
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: POSSESSIVE SPELLING LOGIC */}
      {activeTab === 'possessive' && (
        <div className="space-y-5">
          <div className="bg-amber-50/60 border border-amber-250 rounded-2xl p-4.5 text-xs text-slate-700 space-y-2 font-sans">
            <h5 className="font-bold text-amber-800">Spelling Rule: Vowel endings vs Consonant endings</h5>
            <p className="leading-relaxed">
              When adding ownership in Bengali, you must inspect how the base noun / pronoun ends in spelling:
            </p>
            <ul className="list-disc list-inside space-y-1 pl-1 text-[11px]">
              <li>If the word ends in a **Vowel**, attach a simple **-r (র)** element.</li>
              <li>If the word ends in a **Consonant**, attach the vocalic **-er (এর)** element.</li>
            </ul>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            
            {/* Left Button bank of Stems */}
            <div className="md:col-span-5 space-y-3">
              <label className="block text-[10px] uppercase font-mono font-black text-slate-450 tracking-wider">
                Select Base Suffix Stem
              </label>
              <div className="grid grid-cols-2 gap-2">
                {POSSESSIVE_STEMS.map((item, idx) => {
                  const isSel = idx === selectedStemIdx;
                  return (
                    <button
                      key={item.word}
                      onClick={() => setSelectedStemIdx(idx)}
                      className={`p-3 rounded-xl border text-xs text-left transition-all cursor-pointer ${
                        isSel
                          ? 'bg-slate-900 border-slate-950 text-white shadow-md'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-350 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold">{item.word}</span>
                        <span className={`text-[8.5px] font-mono px-1 py-0.5 rounded font-black tracking-tight ${
                          item.ending === 'vowel' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {item.ending === 'vowel' ? 'Vow' : 'Cons'}
                        </span>
                      </div>
                      <span className="block text-[10px] text-slate-400 font-mono mt-0.5">{item.translit} ({item.meaning})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Interactive result */}
            <div className="md:col-span-7 bg-slate-50 rounded-2xl p-5 border border-slate-100 flex flex-col justify-between self-stretch min-h-[260px]">
              <div className="space-y-4">
                <span className="text-[10px] uppercase font-mono font-black text-slate-400 block tracking-widest border-b border-slate-200 pb-1.5">
                  THE RULE APPLICATION SIMULATOR
                </span>

                <div className="flex flex-col items-center justify-center p-3 text-center space-y-1.5 animate-fadeIn">
                  <div className="flex items-center gap-2 text-2xl font-black text-slate-700 font-sans">
                    <span>{activeStem.word} ({activeStem.translit})</span>
                    <span className="text-slate-400 font-mono text-lg">+</span>
                    <span className="text-amber-700 font-mono text-base bg-amber-100/60 px-2 py-0.5 rounded-md">
                      {activeStem.isConsonant ? '-er (-এর)' : '-r (-র)'}
                    </span>
                  </div>
                  
                  <span className="text-indigo-600 font-mono text-xs font-bold animate-pulse">
                    Parsing boundary merges...
                  </span>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4.5 w-full space-y-1 shadow-sm text-center">
                    <span className="block text-[9px] uppercase font-mono font-black text-slate-400">Resulting Possessive Word</span>
                    <strong className="text-3xl font-extrabold text-slate-900 tracking-wide font-sans">{activeStem.correct}</strong>
                    <span className="block text-xs font-mono font-bold text-slate-500 italic">/ {activeStem.correctTranslit} /</span>
                    <span className="block text-xs text-slate-650 mt-1">Meaning: "{activeStem.meaning}'s" (Ownership)</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-550 italic leading-snug p-2.5 bg-white border border-slate-150 rounded-xl text-center">
                  💡 Ownership logic: "Maa is well" (Subject: মা), but "Maar mother is well" (Owner adds -r: মার).
                </p>
              </div>

              <div className="pt-2">
                <button
                  id="stem-speech-btn"
                  onClick={() => handleSpeak(activeStem.correct)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Hear Combination</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CASE CHECKPOINT QUIZ */}
      {activeTab === 'quiz' && (
        <div className="space-y-5 animate-fadeIn">
          <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center gap-3 border border-slate-800">
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400 border border-amber-500/20 shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-extrabold text-xs text-slate-200">Session Checkpoint Verification</h5>
              <p className="text-[10px] text-slate-400 leading-tight">Verify pronouns, cases, absolute nouns and Chandrabindu mechanics.</p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 space-y-4">
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono font-extrabold text-amber-700 tracking-widest uppercase block">
                CHALLENGE QUESTION {quizIdx + 1} OF {CHALLENGE_QUESTIONS.length}
              </span>
              <h5 className="text-xs font-bold text-slate-800 leading-snug">
                {CHALLENGE_QUESTIONS[quizIdx].question}
              </h5>
            </div>

            <div className="space-y-2">
              {CHALLENGE_QUESTIONS[quizIdx].options.map((opt) => {
                const isSel = selectedAns === opt;
                let optStyle = 'bg-white border-slate-200 text-slate-700 hover:border-slate-350 hover:bg-slate-50';
                if (isSel) optStyle = 'bg-amber-50 border-amber-500 text-amber-800 font-extrabold';
                
                if (isSubmitted) {
                  if (opt === CHALLENGE_QUESTIONS[quizIdx].answer) {
                    optStyle = 'bg-emerald-50 border-emerald-550 text-emerald-800 pointer-events-none font-extrabold';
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
                    onClick={() => setSelectedAns(opt)}
                    className={`w-full text-left p-3.5 rounded-xl border text-[11px] font-medium transition-all flex items-center justify-between cursor-pointer ${optStyle}`}
                  >
                    <span>{opt}</span>
                    <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                      isSel ? 'border-amber-600 bg-amber-600' : 'border-slate-350'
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
                  ? 'bg-emerald-50 border-emerald-250 text-emerald-800' 
                  : 'bg-rose-50 border-rose-250 text-rose-800'
              } animate-fadeIn`}>
                <span className="font-extrabold block mb-0.5">{isCorrect ? '✨ Brilliant! +15 XP' : '💡 Review Concept'}</span>
                <p>{CHALLENGE_QUESTIONS[quizIdx].feedback}</p>
              </div>
            )}

            <div className="pt-2 flex gap-3">
              {!isSubmitted ? (
                <button
                  disabled={!selectedAns}
                  onClick={handleCheckAnswer}
                  className="w-full bg-slate-800 hover:bg-slate-750 disabled:bg-slate-100 disabled:text-slate-400 text-white font-extrabold text-xs py-3.5 rounded-xl transition-all shadow active:scale-[0.99] cursor-pointer"
                >
                  Verify Formulation Integrity
                </button>
              ) : (
                <button
                  onClick={handleNextQuiz}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs py-3.5 rounded-xl transition-all shadow active:scale-[0.99] cursor-pointer"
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
