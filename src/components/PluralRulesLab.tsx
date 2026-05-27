/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, CheckCircle2, Volume2, ShieldAlert, 
  HelpCircle, RefreshCw, Layers, Check, Users, Box 
} from 'lucide-react';
import { speakBengali } from '../utils/srs';

interface PluralRulesLabProps {
  onGainXP: (amt: number, details: string) => void;
}

interface NounItem {
  singular: string;
  translit: string;
  english: string;
  type: 'people' | 'object' | 'animal';
}

const SAMPLE_NOUNS: NounItem[] = [
  { singular: 'ছেলে', translit: 'Chele', english: 'Boy', type: 'people' },
  { singular: 'বন্ধু', translit: 'Bondhu', english: 'Friend', type: 'people' },
  { singular: 'ছাত্রী', translit: 'Chatri', english: 'Student (female)', type: 'people' },
  { singular: 'বই', translit: 'Boi', english: 'Book', type: 'object' },
  { singular: 'কলম', translit: 'Kalam', english: 'Pen', type: 'object' },
  { singular: 'গরু', translit: 'Goru', english: 'Cow', type: 'animal' }
];

const NUMBERS = [
  { value: '', label: 'No Number (General Plural)' },
  { value: 'দুইটি', translit: 'Duita', label: 'Two (Duita / দুইটি)' },
  { value: 'তিনটি', translit: 'Tinta', label: 'Three (Tinta / তিনটি)' },
  { value: 'চারটি', translit: 'Charta', label: 'Four (Charta / চারটি)' }
];

const SUFFIXES = [
  { id: '-ra', label: '-Ra (রা)', target: 'people', role: 'Subject/Nominative' },
  { id: '-der', label: '-Der (দের)', target: 'people', role: 'Possessive/Objective' },
  { id: '-gulo', label: '-Gulo (গুলো)', target: 'object_animal', role: 'Inanimate/General Plural' },
  { id: '-guli', label: '-Guli (গুলি)', target: 'object_animal', role: 'Elegant Inanimate Plural' }
];

const PLURAL_QUIZ = [
  {
    id: 'pq1',
    question: 'How do you say "Three books" in correct Bengali?',
    options: [
      'Tinta boi-gulo (তিনটি বইগুলো)',
      'Tinta boi (তিনটি বই)',
      'BOI-gulo-three',
      'Tinta boi-ra (তিনটি বইরা)'
    ],
    answer: 'Tinta boi (তিনটি বই)',
    feedback: 'Correct! Due to the Number Rule, when a specific quantity like "Tinta" (Three) precedes the noun, you MUST omit the plural suffix. "Tinta boi-gulo" is repetitive and incorrect (like "Three booksies").',
    xp: 15
  },
  {
    id: 'pq2',
    question: 'What is the correct possessive plural form for Group of Boys ("The boys\' books")?',
    options: [
      'Chele-ra boi',
      'Chele-gulo boi',
      'Chele-der boi (ছেলেদের বই)',
      'Chele boi-gulo'
    ],
    answer: 'Chele-der boi (ছেলেদের বই)',
    feedback: 'Excellent! -Der is used as the possessive/objective suffix for human animate nouns (Chele -> Chele-der).',
    xp: 15
  },
  {
    id: 'pq3',
    question: 'Why must you be cautious when using the suffix "-Gulo" with people (e.g. saying "Chele-gulo" instead of "Chele-ra")?',
    options: [
      'It is grammatically illegal and refuses to parse.',
      'It implies there are exactly five boys.',
      'It feels casual or slightly dismissive, grouping human beings together like objects.',
      'It can only be used in formal poetry.'
    ],
    answer: 'It feels casual or slightly dismissive, grouping human beings together like objects.',
    feedback: 'Spot on! While sometimes heard in casual slang, grouping people with "-gulo" sounds slightly dismissive or objective, so "-ra" is preferred for polite or standard speech.',
    xp: 15
  },
  {
    id: 'pq4',
    question: 'If you want to say "I have children" in general possession, what is the best natural formulation?',
    options: [
      'Ami baccha-gulo achi',
      'Amar baccha ache (আমার বাচ্চা আছে) [Singular as collective]',
      'Amar bacchara ache-gulo',
      'Amar baccha-der thake'
    ],
    answer: 'Amar baccha ache (আমার বাচ্চা আছে) [Singular as collective]',
    feedback: 'Brilliant! In general statements of possession, the singular form of the noun acts naturally as a collective plural.',
    xp: 15
  }
];

export default function PluralRulesLab({ onGainXP }: PluralRulesLabProps) {
  const [activeTab, setActiveTab] = useState<'interactive' | 'table' | 'quiz'>('interactive');
  
  // Interactive Simulator States
  const [selectedNounIndex, setSelectedNounIndex] = useState<number>(0);
  const [selectedNumIndex, setSelectedNumIndex] = useState<number>(0);
  const [selectedSuffixId, setSelectedSuffixId] = useState<string>('-ra');

  // Quiz States
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [completedQuizIds, setCompletedQuizIds] = useState<Record<string, boolean>>({});

  const activeNoun = SAMPLE_NOUNS[selectedNounIndex];
  const activeNum = NUMBERS[selectedNumIndex];
  const activeSuffix = SUFFIXES.find(s => s.id === selectedSuffixId) || SUFFIXES[0];

  const handleSpeak = (text: string) => {
    speakBengali(text);
  };

  // Generate constructed result and evaluate rules
  const evaluatePluralConstruction = () => {
    const hasNum = activeNum.value !== '';
    let banglaPlural = '';
    let translitPlural = '';
    let englishPlural = '';
    const warnings: string[] = [];
    let isGrammaticallyCorrect = true;

    // Apply basic noun and suffix
    const rawNounBn = activeNoun.singular;
    const rawNounTr = activeNoun.translit;
    
    let suffixTextBn = '';
    let suffixTextTr = '';
    
    if (selectedSuffixId === '-ra') { suffixTextBn = 'রা'; suffixTextTr = '-ra'; }
    if (selectedSuffixId === '-der') { suffixTextBn = 'দের'; suffixTextTr = '-der'; }
    if (selectedSuffixId === '-gulo') { suffixTextBn = 'গুলো'; suffixTextTr = '-gulo'; }
    if (selectedSuffixId === '-guli') { suffixTextBn = 'গুলি'; suffixTextTr = '-guli'; }

    // Evaluative Rules
    const isAnimate = activeNoun.type === 'people';
    const isSuffixAnimate = activeSuffix.target === 'people';

    if (hasNum) {
      // Rule 2: Specific Numbers with suffix is INCORRECT
      banglaPlural = `${activeNum.value} ${rawNounBn}`;
      translitPlural = `${activeNum.translit} ${rawNounTr}`;
      englishPlural = `${activeNum.label.split(' ')[0]} ${activeNoun.english}s`;

      warnings.push(`Warning (Number Rule): Since a specific quantity modifier ("${activeNum.translit}") is prefixed, you MUST OMIT the plural suffix "${suffixTextTr}". Using "${rawNounBn}${suffixTextBn}" here is grammatically incorrect.`);
      isGrammaticallyCorrect = false;
    } else {
      // Normal construction
      banglaPlural = `${rawNounBn}${suffixTextBn}`;
      translitPlural = `${rawNounTr}${suffixTextTr}`;
      
      if (activeSuffix.id === '-der') {
        englishPlural = `The ${activeNoun.english}s' / To the ${activeNoun.english}s`;
      } else if (activeSuffix.id === '-gulo' || activeSuffix.id === '-guli') {
        englishPlural = `The ${activeNoun.english}s (plural)`;
      } else {
        englishPlural = `${activeNoun.english}s (as subject)`;
      }

      // Check animate vs inanimate compatibility
      if (isAnimate && !isSuffixAnimate) {
        warnings.push(`Caution (Social/Animate Nuance): While attaching "-gulo/-guli" to persons (like "${rawNounBn}-gulo") is technically possible in street slang, it carries a dismissive, casual undertone, treating people like physical inventory. Use "-ra" or "-der" for polite human plurals.`);
      } else if (!isAnimate && isSuffixAnimate) {
        warnings.push(`Error (Animate Constraints): You cannot attach the human subject suffix "${suffixTextTr}" to the inanimate item/animal "${rawNounTr}". Subjective "-ra" belongs strictly to human entities.`);
        isGrammaticallyCorrect = false;
      }
    }

    return {
      bangla: banglaPlural,
      translit: translitPlural,
      english: englishPlural,
      correct: isGrammaticallyCorrect,
      warnings
    };
  };

  const simulation = evaluatePluralConstruction();

  const handleVerifyQuiz = () => {
    if (isSubmitted) return;
    const q = PLURAL_QUIZ[quizIdx];
    const correct = selectedAnswer === q.answer;
    setIsCorrect(correct);
    setIsSubmitted(true);

    if (correct && !completedQuizIds[q.id]) {
      setCompletedQuizIds(prev => ({ ...prev, [q.id]: true }));
      onGainXP(q.xp, `Mastered Plurality Suffix Checkpoint Challenge ${quizIdx + 1}: +15 XP`);
    }
  };

  const traverseNextQuiz = () => {
    setSelectedAnswer('');
    setIsSubmitted(false);
    setIsCorrect(false);
    setQuizIdx((prev) => (prev + 1) % PLURAL_QUIZ.length);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-mono font-bold tracking-widest uppercase mb-1">
          <Layers className="w-3.5 h-3.5 text-amber-550" />
          PLURALIZATION & CLASSIFIER SYSTEMS
        </span>
        <h4 className="font-extrabold text-base text-slate-800 leading-tight">
          Animate vs. Inanimate Suffixes & The Number Rule
        </h4>
        <p className="text-xs text-slate-550 mt-1 leading-relaxed">
          Learn how nouns modify recursively based on whether they are human subjects, objects, or paired with numerical amounts.
        </p>
      </div>

      {/* Lab Tabs */}
      <div className="flex gap-2 border-b border-slate-100 pb-2">
        <button
          onClick={() => setActiveTab('interactive')}
          className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'interactive' 
              ? 'bg-slate-805 bg-slate-800 border-slate-800 text-white shadow-sm' 
              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-800'
          }`}
        >
          1. Dynamic Sandbox
        </button>
        <button
          onClick={() => setActiveTab('table')}
          className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'table' 
              ? 'bg-slate-800 border-slate-800 text-white shadow-sm' 
              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-800'
          }`}
        >
          2. Comparison Table
        </button>
        <button
          onClick={() => setActiveTab('quiz')}
          className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'quiz' 
              ? 'bg-slate-800 border-slate-800 text-white shadow-sm' 
              : 'bg-white border-slate-100 text-slate-600 hover:text-slate-850'
          }`}
        >
          3. Checkpoint Quiz
        </button>
      </div>

      {/* Tab 1: Interactive Grid Constructor */}
      {activeTab === 'interactive' && (
        <div className="space-y-6">
          <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-xl text-xs text-slate-700 leading-relaxed font-sans">
            <strong className="text-amber-800 block mb-1">Rule 1: Animate vs Inanimate Plurals</strong>
            Use **-Ra** (Nominative) or **-Der** (Possessive) strictly for **Animate Human Beings**. Use **-Gulo/-Guli** for **Inanimate Objects or Animals**.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Selection inputs */}
            <div className="md:col-span-5 space-y-4">
              {/* Select Noun */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-mono font-black text-slate-400 block tracking-wide">
                  Step 1: Choose Noun
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {SAMPLE_NOUNS.map((noun, index) => {
                    const isSel = selectedNounIndex === index;
                    return (
                      <button
                        key={noun.singular}
                        onClick={() => setSelectedNounIndex(index)}
                        className={`text-left p-2.5 rounded-xl border transition-all flex justify-between items-center cursor-pointer ${
                          isSel 
                            ? 'bg-slate-900 border-slate-950 text-white shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-750 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold font-sans leading-none">{noun.singular}</p>
                          <span className="text-[10px] font-mono opacity-80 mt-1 block">/ {noun.translit} /</span>
                        </div>
                        <span className={`text-[8px] uppercase px-1.5 py-0.5 rounded font-black font-mono leading-none ${
                          noun.type === 'people' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                        }`}>
                          {noun.type === 'people' ? 'Human' : noun.type}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Select Quantity Prefix */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-mono font-black text-slate-400 block tracking-wide">
                  Step 2: Apply Quantity Multiplier (Prefix)
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {NUMBERS.map((num, idx) => {
                    const isSel = selectedNumIndex === idx;
                    return (
                      <button
                        key={num.label}
                        onClick={() => setSelectedNumIndex(idx)}
                        className={`text-left px-3 py-2 rounded-xl text-xs border transition-all flex items-center justify-between cursor-pointer ${
                          isSel 
                            ? 'bg-slate-900 border-slate-950 text-white' 
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-bold">{num.label}</span>
                        {isSel && <Check className="w-3.5 h-3.5 text-amber-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Select Plural Suffix */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-mono font-black text-slate-400 block tracking-wide">
                  Step 3: Apply Suffix
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {SUFFIXES.map((suffix) => {
                    const isSel = selectedSuffixId === suffix.id;
                    return (
                      <button
                        key={suffix.id}
                        onClick={() => setSelectedSuffixId(suffix.id)}
                        className={`text-left px-3 py-2.5 rounded-xl border text-xs transition-all flex justify-between items-center cursor-pointer ${
                          isSel 
                            ? 'bg-slate-900 border-slate-950 text-white' 
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <strong className="font-sans block text-sm">{suffix.label}</strong>
                          <span className="text-[10px] opacity-75 block">{suffix.role}</span>
                        </div>
                        <span className="text-[9px] uppercase font-mono bg-slate-100 text-slate-500 py-0.5 px-1.5 rounded">
                          {suffix.target === 'people' ? 'For Human' : 'For Obj/Anim'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Simulated Live Output Screen */}
            <div className="md:col-span-7 bg-slate-50 border border-slate-200 rounded-3xl p-5 flex flex-col justify-between self-stretch min-h-[420px]">
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-2 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-slate-400">REALTIME DECODER Flow</span>
                    <h5 className="text-xs font-bold text-slate-700 mt-0.5">Grammatical Validity Evaluation</h5>
                  </div>
                  <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />
                </div>

                {/* Output Screen */}
                <div className="bg-white border border-slate-250/50 p-6 rounded-2xl text-center shadow-sm space-y-2 relative overflow-hidden">
                  <span className="text-[8px] uppercase font-mono font-black text-slate-400 block tracking-widest">Constructed Plural Fragment</span>
                  <div className="space-y-0.5">
                    <p className="text-3xl font-extrabold text-slate-800 font-sans tracking-wide">
                      {simulation.bangla}
                    </p>
                    <p className="text-sm font-semibold text-emerald-800 font-mono italic">
                      / {simulation.translit} /
                    </p>
                    <p className="text-xs text-slate-655 font-medium">English: "{simulation.english}"</p>
                  </div>
                </div>

                {/* Accuracy Status Badge */}
                <div className={`p-4 rounded-xl flex items-start gap-2.5 border text-xs leading-relaxed ${
                  simulation.correct 
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                    : 'bg-rose-50 border-rose-250 text-rose-800'
                }`}>
                  {simulation.correct ? (
                    <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldAlert className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <strong className="block font-bold">
                      {simulation.correct 
                        ? '✓ Syntactically Correct Formulation' 
                        : '⚠ Avoid Repetitive Pluralization'
                      }
                    </strong>
                    {simulation.warnings.length > 0 ? (
                      <div className="space-y-1.5 mt-1 font-sans">
                        {simulation.warnings.map((w, index) => (
                          <p key={index} className="text-[11px] font-medium">{w}</p>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-550 mt-1">
                        Excellent integration of plural morphology. Suffix compatibility parameters are perfectly aligned with subject animacy values.
                      </p>
                    )}
                  </div>
                </div>

                {/* Collective Nouns In Possession Insight */}
                <div className="p-3.5 bg-sky-50 border border-sky-200/60 rounded-xl text-[11px] leading-relaxed text-slate-650">
                  <span className="uppercase text-[8px] tracking-wide font-black font-mono text-sky-800 block mb-0.5">Syntax Pro-Tip: Collective Possession</span>
                  To express "I have children" in general terms of your current life state, use the singular: <strong className="text-sky-950 font-sans">"Amar baccha ache" (আমার বাচ্চা আছে)</strong>. In generic statements of possession, the singular act as a collective plural safely.
                </div>
              </div>

              <div className="pt-4">
                <button
                  id="speak-plural-btn"
                  onClick={() => handleSpeak(simulation.bangla)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Synthesize Output Speech</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Structured Comparison Matrix */}
      {activeTab === 'table' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl text-slate-350 text-xs flex gap-2.5 items-center">
            <Users className="w-5 h-5 text-amber-500 shrink-0" />
            <p>This comparison table maps Singular, Plural Subject (Nominative), and Plural Possessive structures side-by-side to highlight distinct animate vs. inanimate suffixes.</p>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-sm">
            <table className="w-full text-left text-xs text-slate-750 font-sans border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-800 font-bold uppercase select-none">
                  <th className="p-3">Category</th>
                  <th className="p-3">Singular</th>
                  <th className="p-3">Plural (Subject)</th>
                  <th className="p-3">Plural (Possessive)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="p-3 font-semibold text-emerald-800">People (Pronoun)</td>
                  <td className="p-3"><strong>Ami (আমি)</strong> <br/><span className="text-[10px] text-slate-500">I</span></td>
                  <td className="p-3"><strong>Am-ra (আমরা)</strong> <br/><span className="text-[10px] text-slate-550">We (Subject)</span></td>
                  <td className="p-3"><strong>Ama-der (আমাদের)</strong> <br/><span className="text-[10px] text-slate-550">Our / To us (Possessive)</span></td>
                </tr>
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="p-3 font-semibold text-emerald-800">People (Noun)</td>
                  <td className="p-3"><strong>Chatri (ছাত্রী)</strong> <br/><span className="text-[10px] text-slate-550">Student (Female)</span></td>
                  <td className="p-3"><strong>Chatri-ra (ছাত্রী-রা)</strong> <br/><span className="text-[10px] text-slate-555">Students (Subject)</span></td>
                  <td className="p-3"><strong>Chatri-der (ছাত্রী-দের)</strong> <br/><span className="text-[10px] text-slate-555">Students' (Possessive)</span></td>
                </tr>
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="p-3 font-semibold text-sky-800">Objects</td>
                  <td className="p-3"><strong>Boi (বই)</strong> <br/><span className="text-[10px] text-slate-550">Book</span></td>
                  <td className="p-3"><strong>Boi-gulo (বই-গুলো)</strong> <br/><span className="text-[10px] text-slate-555">The books (Subject)</span></td>
                  <td className="p-3"><strong>Boi-gulo-r (বই-গুলো-র)</strong> <br/><span className="text-[10px] text-slate-555">The books' (Possessive)</span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-amber-50 border border-amber-205/85 rounded-2xl p-4 text-xs font-sans text-slate-700 leading-relaxed">
            <strong className="text-amber-800 block mb-1">Key Takeaway:</strong>
            Notice that Objects use **-Gulo** (representing "the") and build possession on top of it by attaching the standard genitive suffix **-r** on the end: <strong className="text-slate-900">"Boi-gulo-r"</strong>. People use the specialized **-ra** for subjective action, and morph to **-der** for possessive contexts.
          </div>
        </div>
      )}

      {/* Tab 3: Plural Quizzes */}
      {activeTab === 'quiz' && (
        <div className="space-y-5">
          <div className="bg-slate-900 text-slate-100 p-4 rounded-xl flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 shrink-0">
              <HelpCircle className="w-5 h-5 animate-spin text-emerald-500" />
            </div>
            <div>
              <h5 className="font-extrabold text-xs text-slate-200">Academy Checkpoint: Plural Suffix Rules</h5>
              <p className="text-[10px] text-slate-450">Validate the Number Rule, Animate vs. Inanimate, and singular-collective possession exceptions.</p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono font-extrabold text-emerald-600 tracking-widest uppercase block">
                CHALLENGE QUESTION {quizIdx + 1} OF {PLURAL_QUIZ.length}
              </span>
              <h5 className="text-xs font-bold text-slate-800 leading-snug">
                {PLURAL_QUIZ[quizIdx].question}
              </h5>
            </div>

            <div className="space-y-2">
              {PLURAL_QUIZ[quizIdx].options.map((opt) => {
                const isSel = selectedAnswer === opt;
                let optStyle = 'bg-white border-slate-200 text-slate-700 hover:border-slate-350 hover:bg-slate-50';
                if (isSel) optStyle = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-extrabold';
                
                if (isSubmitted) {
                  if (opt === PLURAL_QUIZ[quizIdx].answer) {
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
                <span className="font-extrabold block mb-0.5">{isCorrect ? '✨ Magnificent Work! +15 XP' : '💡 Plural Synthesis Guideline'}</span>
                <p>{PLURAL_QUIZ[quizIdx].feedback}</p>
              </div>
            )}

            <div className="pt-2 flex gap-3">
              {!isSubmitted ? (
                <button
                  disabled={!selectedAnswer}
                  onClick={handleVerifyQuiz}
                  className="w-full bg-slate-805 bg-slate-800 hover:bg-slate-750 disabled:bg-slate-100 disabled:text-slate-400 text-white font-extrabold text-xs py-3.5 rounded-xl transition-all shadow active:scale-[0.99] cursor-pointer"
                >
                  Confirm Choice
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
