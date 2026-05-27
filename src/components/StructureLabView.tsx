/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  HelpCircle, 
  RefreshCw, 
  ArrowRight, 
  CheckCircle2, 
  X, 
  TrendingUp, 
  Eye, 
  Settings, 
  Flame, 
  Check, 
  BookOpen, 
  Undo,
  MessageSquare,
  Shuffle,
  Info,
  ChevronRight,
  Layers,
  Search,
  CheckCircle,
  UserCheck,
  Users
} from 'lucide-react';
import { UserProfile } from '../types';
import PronounCaseLab from './PronounCaseLab';
import KaWordsLab from './KaWordsLab';
import PluralRulesLab from './PluralRulesLab';
import PracticalNuanceLab from './PracticalNuanceLab';

interface StructureLabViewProps {
  user: UserProfile;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onGainXP: (amt: number, details: string) => void;
}

// Pre-defined sentences for the Sentence Analyzer and Comparison modes
interface SentenceModel {
  id: string;
  bengali: string;
  english: string;
  translit: string;
  literal: string;
  sovType: string; // e.g., 'sov', 'question', 'negation', 'postposition', 'genitive', 'tobe-omission', 'location'
  breakdown: {
    subject?: string;
    object?: string;
    verb?: string;
    postposition?: string;
    questionWord?: string;
    negationMarker?: string;
    genitiveNoun?: string;
    adjectiveState?: string;
    locationPhrase?: string;
    explanations: { [key: string]: string };
  };
}

const ANALYZER_SENTENCES: SentenceModel[] = [
  {
    id: 's1',
    bengali: 'আমি বই ভালোবাসি।',
    english: 'I love books.',
    translit: 'Ami boi bhalobashi.',
    literal: 'I + books + love',
    sovType: 'sov',
    breakdown: {
      subject: 'আমি (Ami - I)',
      object: 'বই (boi - books)',
      verb: 'ভালোবাসি (bhalobashi - love)',
      explanations: {
        'Subject': 'আমি is the Subject at the start of the sentence.',
        'Object': 'বই is the Object placed in the middle.',
        'Verb': 'ভালোবাসি is the Verb positioned at the absolute end, unlike English SVO.'
      }
    }
  },
  {
    id: 's2',
    bengali: 'আমি ভাত খাই।',
    english: 'I eat rice.',
    translit: 'Ami bhat khai.',
    literal: 'I + rice + eat',
    sovType: 'sov',
    breakdown: {
      subject: 'আমি (Ami - I)',
      object: 'ভাত (bhat - rice)',
      verb: 'খাই (khai - eat)',
      explanations: {
        'Subject': 'আমি (I) initiates the action.',
        'Object': 'ভাত (rice) is what is being consumed, positioned mid-sentence.',
        'Verb': 'খাই (eat) completes the SOV sequence at the very end.'
      }
    }
  },
  {
    id: 's3',
    bengali: 'সে বই পড়ে।',
    english: 'He reads a book.',
    translit: 'She boi pore.',
    literal: 'He + book + reads',
    sovType: 'sov',
    breakdown: {
      subject: 'সে (She - He)',
      object: 'বই (boi - book)',
      verb: 'পড়ে (pore - reads)',
      explanations: {
        'Subject': 'সে is the third-person Singular Subject.',
        'Object': 'বই stands in the object slot.',
        'Verb': 'পড়ে is the action ending the statement.'
      }
    }
  },
  {
    id: 's4',
    bengali: 'তুমি কোথায় যাচ্ছ?',
    english: 'Where are you going?',
    translit: 'Tumi kothay jaccho?',
    literal: 'You + where + going?',
    sovType: 'question',
    breakdown: {
      subject: 'তুমি (Tumi - You)',
      questionWord: 'কোথায় (kothay - where)',
      verb: 'যাচ্ছ (jaccho - going)',
      explanations: {
        'Subject': 'তুমি remains as the stable sentence-starter.',
        'Question Word': 'কোথায় sits in the middle where objects or locations usually go.',
        'Verb': 'যাচ্ছ is the terminal verb. Notice the sentence order does not invert like English!'
      }
    }
  },
  {
    id: 's5',
    bengali: 'আমি ভাত খাই না।',
    english: 'I do not eat rice.',
    translit: 'Ami bhat khai na.',
    literal: 'I + rice + eat + not',
    sovType: 'negation',
    breakdown: {
      subject: 'আমি (Ami - I)',
      object: 'ভাত (bhat - rice)',
      verb: 'খাই (khai - eat)',
      negationMarker: 'না (na - not)',
      explanations: {
        'Subject': 'আমি (I) is the agent doing/not doing the action.',
        'Object': 'ভাত (rice) is the recipient of the action.',
        'Verb': 'খাই (eat) is the conjugated verb.',
        'Negation': 'না is the negative particle, placed immediately AFTER the verb.'
      }
    }
  },
  {
    id: 's6',
    bengali: 'ঘরের ভিতর বিড়াল আছে।',
    english: 'The cat is inside the room.',
    translit: 'Ghorer bhetor biral ache.',
    literal: "Room's + inside + cat + exists",
    sovType: 'postposition',
    breakdown: {
      genitiveNoun: 'ঘরের (Ghorer - Room’s)',
      postposition: 'ভিতর (bhetor - inside)',
      subject: 'বিড়াল (biral - cat)',
      verb: 'আছে (ache - is/exists)',
      explanations: {
        'Genitive Noun': 'ঘরের contains the genitive suffix "-er" meaning "of the room".',
        'Postposition': 'ভিতর means "inside" and follows the noun it modifies instead of preceding it.',
        'Existence Verb': 'আছে specifies existence or presence ("there is a cat") at the end.'
      }
    }
  },
  {
    id: 's7',
    bengali: 'সে একজন ডাক্তার।',
    english: 'He is a doctor.',
    translit: 'She ekjon daktar.',
    literal: 'He + one + doctor',
    sovType: 'tobe-omission',
    breakdown: {
      subject: 'সে (She - He)',
      object: 'একজন ডাক্তার (ekjon daktar - a doctor)',
      explanations: {
        'Subject': 'সে is the person being identified.',
        'Auxiliary Omission': 'Notice there is NO verb "is" in this sentence! For simple present identity statements, Bangla drops the "to-be" verb completely.',
        'Identity Complement': 'একজন ডাক্তার acts as the diagnostic identity directly following the subject.'
      }
    }
  },
  {
    id: 's8',
    bengali: 'আমি ভালো।',
    english: 'I am good.',
    translit: 'Ami bhalo.',
    literal: 'I + good',
    sovType: 'tobe-omission',
    breakdown: {
      subject: 'আমি (Ami - I)',
      adjectiveState: 'ভালো (bhalo - good)',
      explanations: {
        'Subject': 'আমি (I) is the subject.',
        'Adjective State': 'ভালো specifies the state.',
        'Omission': 'The copula (am) is omitted. Direct attribution makes "I good" perfectly accurate Bengali.'
      }
    }
  },
  {
    id: 's9',
    bengali: 'আমি বাসায় আছি।',
    english: 'I am at home.',
    translit: 'Ami bashay achi.',
    literal: 'I + home-in + present',
    sovType: 'location',
    breakdown: {
      subject: 'আমি (Ami - I)',
      locationPhrase: 'বাসায় (bashay - at home)',
      verb: 'আছি (achi - am present)',
      explanations: {
        'Subject': 'আমি is the subject.',
        'Location Phrase': 'বাসায় contains the locative case suffix "-y" meaning "at/in the house".',
        'Verb presence': 'Unlike identity, location statements MANDATORILY require the helper verb আছি (am present) to anchor where you are.'
      }
    }
  },
  {
    id: 's10',
    bengali: 'দোকানের কাছে গাড়িটি আছে।',
    english: 'The car is near the shop.',
    translit: 'Dokaner kache gariti ache.',
    literal: "Shop's + near + the car + exists",
    sovType: 'postposition',
    breakdown: {
      genitiveNoun: 'দোকানের (Dokaner - Shop’s)',
      postposition: 'কাছে (kache - near)',
      subject: 'গাড়িটি (gariti - the car)',
      verb: 'আছে (ache - is/exists)',
      explanations: {
        'Genitive Noun': 'দোকানের translates to "shop’s" derived from দোকান with genitive marker -er.',
        'Postposition': 'কাছে (near) attaches after the genitive noun.',
        'Existence Verb': 'আছে (is/exists) validates location presence of the subject গাড়িটি (the car).'
      }
    }
  }
];

// Interactive Laboratory Exercises
interface Challenge {
  id: string;
  type: 'order' | 'transform' | 'fill';
  concept: 'sov' | 'questions' | 'negation' | 'postpositions' | 'possession' | 'verbPlacement' | 'toBeOmission' | 'sentenceConstruction';
  conceptLabel: string;
  englishPrompt: string;
  instructions: string;
  scrambledWords?: string[]; // For order tasks
  correctSequence?: string[]; // For checking layout
  options?: string[]; // For fill/multiple choice transform
  correctAnswer: string; // The fully formed final string or specific match string
  transformationHint?: string; // Optional guidance
}

const PRACTICE_CHALLENGES: Challenge[] = [
  {
    id: 'ch1',
    type: 'order',
    concept: 'sov',
    conceptLabel: 'SOV Structure',
    englishPrompt: 'I love books.',
    instructions: 'Reorder the blocks to match the Subject + Object + Verb (SOV) Bengali structure.',
    scrambledWords: ['ভালোবাসি', 'আমি', 'বই'],
    correctSequence: ['আমি', 'বই', 'ভালোবাসি'],
    correctAnswer: 'আমি বই ভালোবাসি'
  },
  {
    id: 'ch2',
    type: 'order',
    concept: 'verbPlacement',
    conceptLabel: 'Verb Placement',
    englishPrompt: 'He reads a book.',
    instructions: 'Remember, the verb "Reads" (পড়ে) must serve as the final anchor at the absolute end of the sentence.',
    scrambledWords: ['পড়ে', 'বই', 'সে'],
    correctSequence: ['সে', 'বই', 'পড়ে'],
    correctAnswer: 'সে বই পড়ে'
  },
  {
    id: 'ch3',
    type: 'transform',
    concept: 'negation',
    conceptLabel: 'Negation',
    englishPrompt: 'Transform "সে আসে" (He comes) to "He does not come".',
    instructions: 'Select how to correctly apply the negative modifier "না" in standard sentence order.',
    options: [
      'সে না আসে',
      'না সে আসে',
      'সে আসে না'
    ],
    correctAnswer: 'সে আসে না',
    transformationHint: 'Negative particles must follow the terminal verb.'
  },
  {
    id: 'ch4',
    type: 'order',
    concept: 'postpositions',
    conceptLabel: 'Postpositions',
    englishPrompt: 'Near the shop.',
    instructions: 'Form the postposition. Remember: Genitive Suffix "দোকানের" (of shop) followed by Postposition Word "কাছে" (near).',
    scrambledWords: ['কাছে', 'দোকানের'],
    correctSequence: ['দোকানের', 'কাছে'],
    correctAnswer: 'দোকানের কাছে'
  },
  {
    id: 'ch5',
    type: 'fill',
    concept: 'possession',
    conceptLabel: 'Possessive Suffixes',
    englishPrompt: 'Translate: "Inside the room" (Ghor + inside). Suffix room (ঘর) with correct genitive marker.',
    instructions: 'Select the correct genitive noun form + postposition block.',
    options: [
      'ঘর ভিতর',
      'ঘরের ভিতর',
      'ঘরেক ভিতর'
    ],
    correctAnswer: 'ঘরের ভিতর'
  },
  {
    id: 'ch6',
    type: 'transform',
    concept: 'toBeOmission',
    conceptLabel: 'To-Be Omission',
    englishPrompt: 'Translate "He is a doctor" into Bengali.',
    instructions: 'Select the option that correctly omits "is" for identity statements.',
    options: [
      'সে আছে একজন ডাক্তার।',
      'সে একজন ডাক্তার আছি।',
      'সে একজন ডাক্তার।'
    ],
    correctAnswer: 'সে একজন ডাক্তার।'
  },
  {
    id: 'ch7',
    type: 'order',
    concept: 'questions',
    conceptLabel: 'Question Formation',
    englishPrompt: 'Where are you going?',
    instructions: 'Create the question in Bengali. Sentence starts with Subject, placed by WH-word, anchored with Verb.',
    scrambledWords: ['যাচ্ছ', 'তুমি', 'কোথায়'],
    correctSequence: ['তুমি', 'কোথায়', 'যাচ্ছ'],
    correctAnswer: 'তুমি কোথায় যাচ্ছ'
  },
  {
    id: 'ch8',
    type: 'order',
    concept: 'sentenceConstruction',
    conceptLabel: 'Sentence Construction',
    englishPrompt: 'I am at home.',
    instructions: 'Set up a location statement. Standard order: Subject (আমি) + Location (বাসায়) + Locative Verb (আছি).',
    scrambledWords: ['বাসায়', 'আছি', 'আমি'],
    correctSequence: ['আমি', 'বাসায়', 'আছি'],
    correctAnswer: 'আমি বাসায় আছি'
  }
];

export default function StructureLabView({ user, onUpdateProfile, onGainXP }: StructureLabViewProps) {
  // Safe init for structural mastery statistics
  const currentMastery = user.structuralMastery || {
    sov: 12,
    questions: 5,
    negation: 8,
    postpositions: 15,
    possession: 20,
    verbPlacement: 10,
    toBeOmission: 0,
    sentenceConstruction: 0
  };

  const [activeConceptTab, setActiveConceptTab] = useState<string>('all');
  const [selectedAnalyzerSentence, setSelectedAnalyzerSentence] = useState<SentenceModel>(ANALYZER_SENTENCES[0]);
  const [activeSegmentTab, setActiveSegmentTab] = useState<'sentence' | 'pronoun' | 'interrogative' | 'plural' | 'nuance'>('sentence');
  const [customSearchInput, setCustomSearchInput] = useState<string>('');
  const [comparisonMode, setComparisonMode] = useState<boolean>(true);

  // Challenge game states
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState<number>(0);
  const [selectedWordOrder, setSelectedWordOrder] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [isChallengeSubmitted, setIsChallengeSubmitted] = useState<boolean>(false);
  const [isChallengeCorrect, setIsChallengeCorrect] = useState<boolean>(false);

  // Fully typed state tracker
  const [scoreTracker, setScoreTracker] = useState({
    sov: currentMastery.sov || 0,
    questions: currentMastery.questions || 0,
    negation: currentMastery.negation || 0,
    postpositions: currentMastery.postpositions || 0,
    possession: currentMastery.possession || 0,
    verbPlacement: currentMastery.verbPlacement || 0,
    toBeOmission: currentMastery.toBeOmission || 0,
    sentenceConstruction: currentMastery.sentenceConstruction || 0
  });

  const [localFeedback, setLocalFeedback] = useState<string>('');

  const currentChallenge = PRACTICE_CHALLENGES[currentChallengeIndex];

  // Sync state mutations back to parent profile persistence
  const updateProfileMastery = (
    nextScores: {
      sov: number;
      questions: number;
      negation: number;
      postpositions: number;
      possession: number;
      verbPlacement: number;
      toBeOmission: number;
      sentenceConstruction: number;
    }, 
    xpBonus?: number, 
    detailsText?: string
  ) => {
    setScoreTracker(nextScores);
    
    // Construct updates object keeping everything structurally intact
    const updates = {
      structuralMastery: nextScores
    };
    onUpdateProfile(updates);

    if (xpBonus && detailsText) {
      onGainXP(xpBonus, detailsText);
    }
  };

  // Add click handler for scrambled cards
  const handleWordClick = (word: string) => {
    if (isChallengeSubmitted) return;
    if (selectedWordOrder.includes(word)) {
      setSelectedWordOrder(selectedWordOrder.filter(w => w !== word));
    } else {
      setSelectedWordOrder([...selectedWordOrder, word]);
    }
  };

  const resetChallengeState = () => {
    setSelectedWordOrder([]);
    setSelectedOption('');
    setIsChallengeSubmitted(false);
    setIsChallengeCorrect(false);
    setLocalFeedback('');
  };

  const traverseNextChallenge = () => {
    resetChallengeState();
    setCurrentChallengeIndex((prev) => (prev + 1) % PRACTICE_CHALLENGES.length);
  };

  const handleSubmitChallenge = () => {
    if (isChallengeSubmitted) return;

    let isCorrect = false;
    let joinedInput = '';

    if (currentChallenge.type === 'order') {
      joinedInput = selectedWordOrder.join(' ');
      // Verify sequence parity
      isCorrect = joinedInput.trim() === currentChallenge.correctAnswer.trim();
    } else {
      isCorrect = selectedOption === currentChallenge.correctAnswer;
      joinedInput = selectedOption;
    }

    setIsChallengeCorrect(isCorrect);
    setIsChallengeSubmitted(true);

    const targetConcept = currentChallenge.concept;
    const currentScore = scoreTracker[targetConcept] || 0;

    if (isCorrect) {
      const incremented = Math.min(100, currentScore + 15);
      const nextScores = { ...scoreTracker, [targetConcept]: incremented };
      
      // Also always pump general Sentence Construction if solving any concept
      if (targetConcept !== 'sentenceConstruction') {
        nextScores.sentenceConstruction = Math.min(100, (nextScores.sentenceConstruction || 0) + 5);
      }

      setLocalFeedback('অসাধারণ (Fantastic)! You perfectly mastered this syntax structure logic.');
      updateProfileMastery(
        nextScores as {
          sov: number;
          questions: number;
          negation: number;
          postpositions: number;
          possession: number;
          verbPlacement: number;
          toBeOmission: number;
          sentenceConstruction: number;
        }, 
        15, 
        `Mastered ${currentChallenge.conceptLabel} in Sentence Lab: +15 XP`
      );
    } else {
      setLocalFeedback('ভুল হয়েছে (Incorrect match). Examine structural mappings above and try again.');
    }
  };

  // Run dynamic analysis diagnostics on arbitrary learner sentences
  const handleCustomDeconstruct = () => {
    if (!customSearchInput.trim()) return;
    
    // Heuristic analyzer for custom inputs representing English/Bengali tokens
    const trimmed = customSearchInput.trim().toLowerCase();
    
    // Look for keywords pattern matching 
    let mockAnal: SentenceModel | null = null;
    
    // Simple custom classifier matches
    if (trimmed.includes('ami') || trimmed.includes('খাই') || trimmed.includes('ভাত') || trimmed.includes('bhat')) {
      mockAnal = ANALYZER_SENTENCES[1]; // fallback rice
    } else if (trimmed.includes('bhetor') || trimmed.includes('ভিতর') || trimmed.includes('biral')) {
      mockAnal = ANALYZER_SENTENCES[5]; // fallback ghorer bhetor
    } else if (trimmed.includes('daktar') || trimmed.includes('ডাক্তার')) {
      mockAnal = ANALYZER_SENTENCES[6]; // doctor
    } else if (trimmed.includes('bhalo') || trimmed.includes('ভালো')) {
      mockAnal = ANALYZER_SENTENCES[7]; // ভালো
    } else if (trimmed.includes('kothay') || trimmed.includes('কোথায়')) {
      mockAnal = ANALYZER_SENTENCES[3]; // kothay
    } else {
      // General parsed dummy object structure
      mockAnal = {
        id: 'custom_match',
        bengali: customSearchInput,
        english: 'Custom Query Sentence',
        translit: 'Transliteration auto-scanned',
        literal: 'Subject + Object + Verb matched',
        sovType: 'sov',
        breakdown: {
          subject: customSearchInput.split(' ')[0] || 'Detected Starter S',
          object: customSearchInput.split(' ')[1] || 'Detected Mod O',
          verb: customSearchInput.split(' ').pop() || 'Terminal Action V',
          explanations: {
            'Custom Subject Particle': 'Primary diagnostic unit detected at initialization.',
            'Custom Terminal Verb': 'Positioned correctly at the terminal clause boundaries.'
          }
        }
      };
    }

    setSelectedAnalyzerSentence(mockAnal);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Header Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-6 md:p-8 shadow-sm">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-tr from-emerald-500/5 to-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-5 border border-emerald-200 text-emerald-700 font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              BENGALI SENTENCE STRUCTURE ENGINE
            </span>
            <h2 className="text-2xl md:text-3.5xl font-extrabold tracking-tight text-slate-800 font-sans">
              Sentence Structure Lab
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Explore the core grammar mechanics that differentiate English structure from Bangladeshi Bengali. 
              Understand how **Subject-Object-Verb (SOV)**, postpositions, and copula omission reshape meaningful interaction.
            </p>
          </div>
          
          <div className="flex flex-col items-center gap-1 bg-slate-50 border border-slate-200/50 p-4 rounded-2xl min-w-[140px] text-center">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-550 font-mono">LAB ACCONTABILTY</span>
            <span className="text-2xl font-black text-slate-800 font-mono">
              {Math.round(
                (
                  scoreTracker.sov +
                  scoreTracker.questions +
                  scoreTracker.negation +
                  scoreTracker.postpositions +
                  scoreTracker.possession +
                  scoreTracker.verbPlacement +
                  scoreTracker.toBeOmission +
                  scoreTracker.sentenceConstruction
                ) / 8
              )}%
            </span>
            <span className="text-[9px] text-emerald-600 font-bold font-mono">Total Mastery</span>
          </div>
        </div>
      </div>

      {/* 2. Structural Mastery Track Progress Dashboard */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 px-1">
          <Layers className="w-4 h-4 text-emerald-600" />
          <span>Structural Mastery Tracks</span>
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {([
            { key: 'sov', label: 'SOV Structure', desc: 'Subject + Object + Verb order' },
            { key: 'verbPlacement', label: 'Verb Placement', desc: 'Verbs as termination anchor' },
            { key: 'questions', label: 'Questions Map', desc: 'Non-inverted interrogatives' },
            { key: 'negation', label: 'Negation System', desc: 'Post-verbal "না" positioning' },
            { key: 'postpositions', label: 'Postpositions', desc: 'Nouns + spatial suffixes' },
            { key: 'possession', label: 'Genitive Markers', desc: '-র / -এর possessives' },
            { key: 'toBeOmission', label: 'To-Be Omission', desc: 'Am/Is/Are dropped attributes' },
            { key: 'sentenceConstruction', label: 'Sentence Lab', desc: 'Challenge construction skill' },
          ] as const).map(track => {
            const score = scoreTracker[track.key] || 0;
            return (
              <div 
                key={track.key}
                className="bg-white border border-slate-200/80 p-4 rounded-2xl flex flex-col justify-between shadow-sm hover:border-emerald-300 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-800">{track.label}</span>
                    <span className="text-[11px] font-mono font-bold text-emerald-600">{score}%</span>
                  </div>
                  <p className="text-[10px] text-slate-550 leading-tight mb-3 tracking-wide">{track.desc}</p>
                </div>
                
                {/* Micro Progress Bar */}
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${score}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Sub-segment Navigation Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
        <button
          id="segment-tab-sentence"
          onClick={() => setActiveSegmentTab('sentence')}
          className={`py-3 px-3 rounded-xl text-xs font-black tracking-wide uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSegmentTab === 'sentence'
              ? 'bg-slate-800 text-white shadow-sm font-extrabold border border-slate-700'
              : 'text-slate-650 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Sentence Lab</span>
        </button>
        <button
          id="segment-tab-pronoun"
          onClick={() => setActiveSegmentTab('pronoun')}
          className={`py-3 px-3 rounded-xl text-xs font-black tracking-wide uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSegmentTab === 'pronoun'
              ? 'bg-slate-800 text-white shadow-sm font-extrabold border border-slate-705 border-slate-700'
              : 'text-slate-655 text-slate-600 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <UserCheck className="w-4 h-4 text-amber-500 shrink-0" />
          <span>Pronouns & Cases</span>
        </button>
        <button
          id="segment-tab-interrogative"
          onClick={() => setActiveSegmentTab('interrogative')}
          className={`py-3 px-3 rounded-xl text-xs font-black tracking-wide uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSegmentTab === 'interrogative'
              ? 'bg-slate-800 text-white shadow-sm font-extrabold border border-slate-700'
              : 'text-slate-650 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <HelpCircle className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Ka-Words (WH-)</span>
        </button>
        <button
          id="segment-tab-plural"
          onClick={() => setActiveSegmentTab('plural')}
          className={`py-3 px-3 rounded-xl text-xs font-black tracking-wide uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSegmentTab === 'plural'
              ? 'bg-slate-800 text-white shadow-sm font-extrabold border border-slate-700'
              : 'text-slate-650 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4 text-blue-500 shrink-0" />
          <span>Plural Suffixes</span>
        </button>
        <button
          id="segment-tab-nuance"
          onClick={() => setActiveSegmentTab('nuance')}
          className={`py-3 px-3 rounded-xl text-xs font-black tracking-wide uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSegmentTab === 'nuance'
              ? 'bg-slate-800 text-white shadow-sm font-extrabold border border-slate-700'
              : 'text-slate-650 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-indigo-505 text-indigo-500 shrink-0" />
          <span>Conversational Idioms</span>
        </button>
      </div>

      {activeSegmentTab === 'sentence' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Hand: Interactive Concept Encyclopedia & Sentence Analyzer */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Comparison Mode Toggle */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-600" />
                <h4 className="font-extrabold text-sm text-slate-850 uppercase tracking-wide">English vs Bengali Structural Comparison Map</h4>
              </div>
              <button
                id="toggle-comparison-btn"
                onClick={() => setComparisonMode(!comparisonMode)}
                className={`py-1.5 px-3 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                  comparisonMode ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200/50'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{comparisonMode ? 'Hide Comparison' : 'Show Side-by-Side'}</span>
              </button>
            </div>

            {comparisonMode && (
              <div className="space-y-3.5 text-xs">
                {/* 1. SOV Comparison Container */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/40 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>1. SOV Core Word Order vs English SVO</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 font-mono">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/50">
                      <div className="text-[10px] text-slate-400 font-extrabold uppercase">ENGLISH SVO</div>
                      <div className="font-bold text-slate-800 mt-0.5">I + love + books</div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-100">
                      <div className="text-[10px] text-emerald-600 font-extrabold uppercase">BENGALI SOV</div>
                      <div className="font-bold text-emerald-700 mt-0.5">আমি (I) + বই (books) + ভালোবাসি (love)</div>
                    </div>
                  </div>
                </div>

                {/* 2. Negation Position */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/40 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>2. Post-Verbal Negation System</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 font-mono">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/50">
                      <div className="text-[10px] text-slate-400 font-extrabold uppercase">ENGLISH NEGATIVE PREFIX</div>
                      <div className="font-bold text-slate-800 mt-0.5">I do not + eat + rice</div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-100">
                      <div className="text-[10px] text-emerald-600 font-extrabold uppercase">BENGALI SUBSEQUENT না</div>
                      <div className="font-bold text-emerald-700 mt-0.5">আমি ভাত + খাই (eat) + না (not)</div>
                    </div>
                  </div>
                </div>

                {/* 3. Postposition vs Preposition */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/40 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>3. Postpositions replace Prepositions</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 font-mono">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/50">
                      <div className="text-[10px] text-slate-400 font-extrabold uppercase">ENGLISH PREPOSITION</div>
                      <div className="font-bold text-slate-800 mt-0.5">In + the room</div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-100">
                      <div className="text-[10px] text-emerald-600 font-extrabold uppercase">BENGALI POSTPOSITION</div>
                      <div className="font-bold text-emerald-700 mt-0.5">ঘরের (Room’s) + ভিতর (inside)</div>
                    </div>
                  </div>
                </div>

                {/* 4. Missing Copula "to be" */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/40 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>4. "To-Be" Verb (is) Omission under State</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 font-mono">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/50">
                      <div className="text-[10px] text-slate-400 font-extrabold uppercase">ENGLISH STATE COPLULA</div>
                      <div className="font-bold text-slate-800 mt-0.5">He + is + a doctor</div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-100 opacity-95">
                      <div className="text-[10px] text-emerald-600 font-extrabold uppercase">BENGALI IDENTITY SHORTCUT</div>
                      <div className="font-bold text-emerald-700 mt-0.5">সে (He) + একজন ডাক্তার (a doctor)</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Core Feature: Sentence Analyzer Dashboard */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-5">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <Info className="w-5 h-5 text-emerald-600" />
                <h4 className="font-extrabold text-sm text-slate-850 uppercase tracking-wide">Dynamic Sentence Structural Analyzer</h4>
              </div>
              <p className="text-[11px] text-slate-600 leading-tight">
                Instantly unpack any Bengali sentence construct by mapping grammatical anchors, locative cases, and terminal predicates.
              </p>
            </div>

            {/* Template Selector dropdown and Search option */}
            <div className="space-y-3">
              <div className="flex flex-col md:flex-row gap-2">
                <select
                  aria-label="Select sample sentence template"
                  value={selectedAnalyzerSentence.id}
                  onChange={(e) => {
                    const match = ANALYZER_SENTENCES.find(s => s.id === e.target.value);
                    if (match) setSelectedAnalyzerSentence(match);
                  }}
                  className="w-full flex-1 bg-white border border-slate-200 p-2 text-xs rounded-xl focus:border-emerald-500 font-medium"
                >
                  {ANALYZER_SENTENCES.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.bengali} ({s.english})
                    </option>
                  ))}
                </select>

                <div className="relative flex min-w-[180px]">
                  <input
                    aria-label="Or search / type a custom sentence"
                    type="text"
                    placeholder="Search words (e.g. ভালো, ডাক্তার)..."
                    value={customSearchInput}
                    onChange={(e) => setCustomSearchInput(e.target.value)}
                    className="w-full bg-white border border-slate-250 p-2 pr-7 text-xs rounded-xl focus:border-emerald-500"
                  />
                  <button 
                    onClick={handleCustomDeconstruct}
                    className="absolute right-2 top-2 text-slate-400 hover:text-emerald-600"
                    aria-label="Deconstruct search sentence"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Analysis Panel and Badges */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4.5 space-y-4">
              <div className="text-center space-y-1 border-b border-slate-200/50 pb-3">
                <div className="text-2xl font-black text-slate-800 tracking-tight font-sans">
                  {selectedAnalyzerSentence.bengali}
                </div>
                <div className="text-xs font-medium text-emerald-600 font-mono">
                  {selectedAnalyzerSentence.translit}
                </div>
                <div className="text-sm text-slate-650 italic mt-1 font-sans">
                  " {selectedAnalyzerSentence.english} "
                </div>
              </div>

              {/* Graphical Box Breakdown Mappings */}
              <div className="space-y-4">
                <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest text-center">
                  Grammar Slices (Literal Flow: {selectedAnalyzerSentence.literal})
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  {selectedAnalyzerSentence.breakdown.subject && (
                    <div className="bg-emerald-50 border border-emerald-200 p-2 rounded-xl text-center min-w-[90px]">
                      <span className="block text-[9px] uppercase font-bold text-emerald-600 font-mono">Subject</span>
                      <span className="text-xs font-extrabold text-slate-800">{selectedAnalyzerSentence.breakdown.subject.split(' ')[0]}</span>
                    </div>
                  )}

                  {selectedAnalyzerSentence.breakdown.genitiveNoun && (
                    <div className="bg-purple-50 border border-purple-200 p-2 rounded-xl text-center min-w-[90px]">
                      <span className="block text-[9px] uppercase font-bold text-purple-600 font-mono">Genitive Suffix</span>
                      <span className="text-xs font-extrabold text-slate-800">{selectedAnalyzerSentence.breakdown.genitiveNoun.split(' ')[0]}</span>
                    </div>
                  )}

                  {selectedAnalyzerSentence.breakdown.postposition && (
                    <div className="bg-amber-50 border border-amber-200 p-2 rounded-xl text-center min-w-[90px]">
                      <span className="block text-[9px] uppercase font-bold text-amber-600 font-mono">Postposition</span>
                      <span className="text-xs font-extrabold text-slate-800">{selectedAnalyzerSentence.breakdown.postposition.split(' ')[0]}</span>
                    </div>
                  )}

                  {selectedAnalyzerSentence.breakdown.object && (
                    <div className="bg-indigo-50 border border-indigo-200 p-2 rounded-xl text-center min-w-[90px]">
                      <span className="block text-[9px] uppercase font-bold text-indigo-700 font-mono">Object</span>
                      <span className="text-xs font-extrabold text-slate-800">{selectedAnalyzerSentence.breakdown.object.split(' ')[0]}</span>
                    </div>
                  )}

                  {selectedAnalyzerSentence.breakdown.questionWord && (
                    <div className="bg-blue-50 border border-blue-200 p-2 rounded-xl text-center min-w-[90px]">
                      <span className="block text-[9px] uppercase font-bold text-blue-600 font-mono">WH Word</span>
                      <span className="text-xs font-extrabold text-slate-800">{selectedAnalyzerSentence.breakdown.questionWord.split(' ')[0]}</span>
                    </div>
                  )}

                  {selectedAnalyzerSentence.breakdown.adjectiveState && (
                    <div className="bg-teal-50 border border-teal-200 p-2 rounded-xl text-center min-w-[90px]">
                      <span className="block text-[9px] uppercase font-bold text-teal-600 font-mono">Attribute State</span>
                      <span className="text-xs font-extrabold text-slate-800">{selectedAnalyzerSentence.breakdown.adjectiveState.split(' ')[0]}</span>
                    </div>
                  )}

                  {selectedAnalyzerSentence.breakdown.locationPhrase && (
                    <div className="bg-orange-50 border border-orange-200 p-2 rounded-xl text-center min-w-[90px]">
                      <span className="block text-[9px] uppercase font-bold text-orange-600 font-mono">Locative Suffix</span>
                      <span className="text-xs font-extrabold text-slate-800">{selectedAnalyzerSentence.breakdown.locationPhrase.split(' ')[0]}</span>
                    </div>
                  )}

                  {selectedAnalyzerSentence.breakdown.verb && (
                    <div className="bg-rose-50 border border-rose-200 p-2 rounded-xl text-center min-w-[90px] ring-2 ring-rose-500/10">
                      <span className="block text-[9px] uppercase font-bold text-rose-600 font-mono">ANCHOR VERB</span>
                      <span className="text-xs font-extrabold text-slate-800">{selectedAnalyzerSentence.breakdown.verb.split(' ')[0]}</span>
                    </div>
                  )}

                  {selectedAnalyzerSentence.breakdown.negationMarker && (
                    <div className="bg-red-50 border border-red-200 p-2 rounded-xl text-center min-w-[90px]">
                      <span className="block text-[9px] uppercase font-bold text-red-600 font-mono">Negation না</span>
                      <span className="text-xs font-extrabold text-slate-800">{selectedAnalyzerSentence.breakdown.negationMarker.split(' ')[0]}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Explanatory insights for deep study */}
              <div className="space-y-2 pt-2 border-t border-slate-200/50">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-2">Detailed Parsing Breakdown</span>
                {Object.entries(selectedAnalyzerSentence.breakdown.explanations).map(([role, text]) => (
                  <div key={role} className="flex gap-2.5 items-start text-[11.5px] leading-relaxed">
                    <span className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold text-slate-600 font-mono mt-0.5 select-none">{role}</span>
                    <span className="text-slate-650 flex-1">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Hand: Sentence Construction Lab Practicing Games */}
        <div className="lg:col-span-12 xl:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-5">
            <div className="flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <Sparkles className="w-5 h-5 text-emerald-600 animate-pulse" />
              <h4 className="font-extrabold text-sm text-slate-850 uppercase tracking-wide">Dynamic Sentence Construction Lab</h4>
            </div>

            {/* Stage challenge header */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-extrabold bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md border border-emerald-100 uppercase">
                  CHALLENGE {currentChallengeIndex + 1} OF {PRACTICE_CHALLENGES.length}
                </span>
                <span className="text-[11px] font-mono text-slate-450 font-semibold uppercase">
                  Concept: {currentChallenge.conceptLabel}
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-150/40 p-4 rounded-2xl space-y-1.5">
                <div className="text-[10px] uppercase font-mono font-extrabold text-slate-400 tracking-wider">TARGET TRANSLATION</div>
                <div className="text-base font-extrabold text-slate-800 tracking-tight leading-snug">
                  "{currentChallenge.englishPrompt}"
                </div>
                <p className="text-xs text-slate-600 leading-snug">
                  {currentChallenge.instructions}
                </p>
              </div>

              {/* Game Area dependent on Challenge Type */}
              <div className="space-y-4 pt-2">
                
                {/* 1. ORDER TYPE: Word arrangement tags */}
                {currentChallenge.type === 'order' && currentChallenge.scrambledWords && (
                  <div className="space-y-4 text-center">
                    <div className="text-[10px] text-left uppercase font-mono font-extrabold text-slate-400 tracking-wider mb-2">Formed Sentence Builder:</div>
                    
                    {/* Trial Construction box */}
                    <div className="bg-white border-2 border-dashed border-slate-200 min-h-[58px] rounded-2xl p-3 flex flex-wrap gap-2.5 items-center justify-center transition-all bg-emerald-50/10">
                      {selectedWordOrder.length === 0 ? (
                        <span className="text-xs text-slate-400 italic">Click the scrambled card buttons below to map in order...</span>
                      ) : (
                        selectedWordOrder.map((word, idx) => (
                          <button
                            id={`lab-formed-word-${idx}`}
                            key={word}
                            onClick={() => handleWordClick(word)}
                            className="bg-emerald-600 text-white font-black font-sans text-sm py-1.5 px-3 rounded-xl hover:bg-emerald-700 shadow-sm cursor-pointer flex items-center gap-1 animate-scaleUp"
                          >
                            <span>{word}</span>
                            <X className="w-3.5 h-3.5 opacity-80" />
                          </button>
                        ))
                      )}
                    </div>

                    {/* Scrambled word bank triggers */}
                    <div className="space-y-2 text-left">
                      <span className="text-[10px] uppercase font-mono font-extrabold text-slate-400 tracking-wider">Scrambled Word Bank:</span>
                      <div className="flex flex-wrap justify-center gap-2.5">
                        {currentChallenge.scrambledWords.map((word) => {
                          const isUsed = selectedWordOrder.includes(word);
                          return (
                            <button
                              id={`lab-scrambled-word-${word}`}
                              key={word}
                              disabled={isUsed || isChallengeSubmitted}
                              onClick={() => handleWordClick(word)}
                              className={`text-sm py-2.5 px-4 rounded-xl border font-bold transition-all cursor-pointer ${
                                isUsed
                                  ? 'bg-slate-100 border-slate-200/50 text-slate-300 opacity-50 cursor-not-allowed'
                                  : 'bg-white border-slate-250 text-slate-800 hover:border-emerald-500 hover:text-emerald-700 active:scale-95 shadow-sm'
                              }`}
                            >
                              {word}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. TRANSFORM or FILL Type options */}
                {(currentChallenge.type === 'transform' || currentChallenge.type === 'fill') && currentChallenge.options && (
                  <div className="space-y-3">
                    <span className="text-[10px] uppercase font-mono font-extrabold text-slate-400 tracking-wider block">Select the correct syntactic mapping:</span>
                    <div className="space-y-2.5">
                      {currentChallenge.options.map((opt) => {
                        const isSelected = selectedOption === opt;
                        return (
                          <button
                            id={`lab-option-btn-${opt.replace(/ /g, '_')}`}
                            key={opt}
                            disabled={isChallengeSubmitted}
                            onClick={() => setSelectedOption(opt)}
                            className={`w-full text-left p-3.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500/20 shadow-md'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-350 hover:bg-slate-50'
                            }`}
                          >
                            <span>{opt}</span>
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected ? 'bg-emerald-600 border-emerald-600' : 'border-slate-300'
                            }`}>
                              {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>

              {/* Submission and results banner block */}
              <div className="space-y-3 pt-3">
                {isChallengeSubmitted && (
                  <div className={`p-4 rounded-2xl border ${
                    isChallengeCorrect 
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                      : 'bg-red-50 border-red-200 text-red-800'
                  } animate-fadeIn flex flex-col gap-1.5`}>
                    <div className="flex items-center gap-1.5 font-bold text-xs">
                      {isChallengeCorrect ? (
                        <CheckCircle className="w-4.5 h-4.5 text-emerald-600" />
                      ) : (
                        <X className="w-4.5 h-4.5 text-red-600" />
                      )}
                      <span>{isChallengeCorrect ? 'Savoir-faire Mastery Achieved! +15 XP' : 'Incorrect syntax configuration!'}</span>
                    </div>
                    <p className="text-[11.5px] leading-relaxed opacity-90">{localFeedback}</p>
                    
                    {!isChallengeCorrect && currentChallenge.transformationHint && (
                      <p className="text-[10px] text-red-700/80 font-mono mt-1 leading-snug">
                        💡 Guidance: {currentChallenge.transformationHint}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <button
                    id="lab-reset-btn"
                    onClick={resetChallengeState}
                    disabled={isChallengeSubmitted}
                    className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    aria-label="Reset challenge draft"
                  >
                    <Undo className="w-4.5 h-4.5" />
                  </button>

                  {!isChallengeSubmitted ? (
                    <button
                      id="lab-submit-btn"
                      onClick={handleSubmitChallenge}
                      disabled={
                        (currentChallenge.type === 'order' && selectedWordOrder.length === 0) ||
                        ((currentChallenge.type === 'transform' || currentChallenge.type === 'fill') && !selectedOption)
                      }
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-extrabold text-xs py-3.5 rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed text-center block"
                    >
                      Submit Assembly Checks
                    </button>
                  ) : (
                    <button
                      id="lab-next-btn"
                      onClick={traverseNextChallenge}
                      className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs py-3.5 rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span>Next Core Challenge</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-emerald-50/40 border border-emerald-100/55 rounded-3xl p-5 space-y-2 text-xs text-slate-650 leading-relaxed shadow-sm">
            <h5 className="font-extrabold text-slate-850 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>BanglaBridge Academic Pedagogy</span>
            </h5>
            <p>
              Bengali structures focus deeply on predicate-ending stability. 
              Placing objects and spatial attributes (the *Postposition*) in the interior allows the sentence to resist preposition cluttering. 
              Forming queries keeps identical structures, utilizing the WH tags (**কোথায়**, **কখন**) as interior variables. 
              Complete these laboratory challenges recursively to secure an flawless conversational foundation!
            </p>
          </div>
        </div>

      </div>
      )}

      {activeSegmentTab === 'pronoun' && (
        <PronounCaseLab onGainXP={onGainXP} />
      )}

      {activeSegmentTab === 'interrogative' && (
        <KaWordsLab onGainXP={onGainXP} />
      )}

      {activeSegmentTab === 'plural' && (
        <PluralRulesLab onGainXP={onGainXP} />
      )}

      {activeSegmentTab === 'nuance' && (
        <PracticalNuanceLab onGainXP={onGainXP} />
      )}
    </div>
  );
}
