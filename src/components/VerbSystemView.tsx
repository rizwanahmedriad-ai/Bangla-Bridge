/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, 
  BookOpen, 
  HelpCircle, 
  Languages, 
  CheckCircle2, 
  Clock, 
  ChevronRight, 
  UserPlus, 
  Activity, 
  Layers, 
  Volume2, 
  Repeat, 
  Check, 
  X, 
  AlertCircle,
  TrendingUp,
  Award,
  BookMarked,
  RotateCcw,
  PlaneTakeoff,
  Users2,
  Tag
} from 'lucide-react';
import { UserProfile } from '../types';
import VerbConjugatorLab from './VerbConjugatorLab';

interface VerbSystemViewProps {
  user: UserProfile;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onGainXP: (amt: number, details: string) => void;
}

// 1. Static Configuration for Conversational Verbs & Conjugations
export interface ConjugationDetails {
  presentSimple: { bn: string; en: string };
  presentContinuous: { bn: string; en: string };
  presentPerfect: { bn: string; en: string };
  pastSimple: { bn: string; en: string };
  pastContinuous: { bn: string; en: string };
  pastPerfect: { bn: string; en: string };
  pastHabitual: { bn: string; en: string };
  futureSimple: { bn: string; en: string };
  futureContinuous: { bn: string; en: string };
}

export interface VerbInfo {
  root: string;
  meaning: string;
  pronunciation: string;
  isIrregular: boolean;
  suppletionNote?: string;
  exampleBn: string;
  exampleEn: string;
  exampleTranslit: string;
  helperUseBn?: string;
  helperUseEn?: string;
  conjugationsBySubject: {
    [subject: string]: ConjugationDetails;
  };
}

const CONVERSATIONAL_VERBS: Record<string, VerbInfo> = {
  'করা': {
    root: 'কর (Kor)',
    meaning: 'To Do',
    pronunciation: 'Kora',
    isIrregular: false,
    exampleBn: 'আমি কাজটি করি।',
    exampleEn: 'I do the work.',
    exampleTranslit: 'Ami kajti kori.',
    helperUseBn: 'আমি করতে পারি।',
    helperUseEn: 'I can do (it).',
    conjugationsBySubject: {
      'আমি (I)': {
        presentSimple: { bn: 'করি', en: 'I do' },
        presentContinuous: { bn: 'করছি', en: 'I am doing' },
        presentPerfect: { bn: 'করেছি', en: 'I have done' },
        pastSimple: { bn: 'করলাম', en: 'I did' },
        pastContinuous: { bn: 'করছিলাম', en: 'I was doing' },
        pastPerfect: { bn: 'করেছিলাম', en: 'I had done' },
        pastHabitual: { bn: 'করতাম', en: 'I used to do' },
        futureSimple: { bn: 'করবো', en: 'I will do' },
        futureContinuous: { bn: 'করতে থাকবো', en: 'I will be doing' }
      },
      'আমরা (We)': {
        presentSimple: { bn: 'করি', en: 'We do' },
        presentContinuous: { bn: 'করছি', en: 'We are doing' },
        presentPerfect: { bn: 'করেছি', en: 'We have done' },
        pastSimple: { bn: 'করলাম', en: 'We did' },
        pastContinuous: { bn: 'করছিলাম', en: 'We were doing' },
        pastPerfect: { bn: 'করেছিলাম', en: 'We had done' },
        pastHabitual: { bn: 'করতাম', en: 'We used to do' },
        futureSimple: { bn: 'করবো', en: 'We will do' },
        futureContinuous: { bn: 'করতে থাকবো', en: 'We will be doing' }
      },
      'তুমি (You-Fam)': {
        presentSimple: { bn: 'করো', en: 'You do' },
        presentContinuous: { bn: 'করছো', en: 'You are doing' },
        presentPerfect: { bn: 'করেছো', en: 'You have done' },
        pastSimple: { bn: 'করলে', en: 'You did' },
        pastContinuous: { bn: 'করছিলে', en: 'You were doing' },
        pastPerfect: { bn: 'করেছিলে', en: 'You had done' },
        pastHabitual: { bn: 'করতে', en: 'You used to do' },
        futureSimple: { bn: 'করবে', en: 'You will do' },
        futureContinuous: { bn: 'করতে থাকবে', en: 'You will be doing' }
      },
      'তুই (You-Inf)': {
        presentSimple: { bn: 'করিস', en: 'You do' },
        presentContinuous: { bn: 'করছিস', en: 'You are doing' },
        presentPerfect: { bn: 'করেছিস', en: 'You have done' },
        pastSimple: { bn: 'করলি', en: 'You did' },
        pastContinuous: { bn: 'করছিলি', en: 'You were doing' },
        pastPerfect: { bn: 'করেছিলি', en: 'You had done' },
        pastHabitual: { bn: 'করতি', en: 'You used to do' },
        futureSimple: { bn: 'করবি', en: 'You will do' },
        futureContinuous: { bn: 'করতে থাকবি', en: 'You will be doing' }
      },
      'আপনি (You-Pol)': {
        presentSimple: { bn: 'করেন', en: 'You do' },
        presentContinuous: { bn: 'করছেন', en: 'You are doing' },
        presentPerfect: { bn: 'করেছেন', en: 'You have done' },
        pastSimple: { bn: 'করলেন', en: 'You did' },
        pastContinuous: { bn: 'করছিলেন', en: 'You were doing' },
        pastPerfect: { bn: 'করেছিলেন', en: 'You had done' },
        pastHabitual: { bn: 'করতেন', en: 'You used to do' },
        futureSimple: { bn: 'করবেন', en: 'You will do' },
        futureContinuous: { bn: 'করতে থাকবেন', en: 'You will be doing' }
      },
      'সে (He/She-Fam)': {
        presentSimple: { bn: 'করে', en: 'He does' },
        presentContinuous: { bn: 'করছে', en: 'He is doing' },
        presentPerfect: { bn: 'করেছে', en: 'He has done' },
        pastSimple: { bn: 'করলো', en: 'He did' },
        pastContinuous: { bn: 'করছিল', en: 'He was doing' },
        pastPerfect: { bn: 'করেছিল', en: 'He had done' },
        pastHabitual: { bn: 'করতো', en: 'He used to do' },
        futureSimple: { bn: 'করবে', en: 'He will do' },
        futureContinuous: { bn: 'করতে থাকবে', en: 'He will be doing' }
      },
      'তিনি (He/She-Pol)': {
        presentSimple: { bn: 'করেন', en: 'He does' },
        presentContinuous: { bn: 'করছেন', en: 'He is doing' },
        presentPerfect: { bn: 'করেছেন', en: 'He has done' },
        pastSimple: { bn: 'করলেন', en: 'He did' },
        pastContinuous: { bn: 'করছিলেন', en: 'He was doing' },
        pastPerfect: { bn: 'করেছিলেন', en: 'He had done' },
        pastHabitual: { bn: 'করতেন', en: 'He used to do' },
        futureSimple: { bn: 'করবেন', en: 'He will do' },
        futureContinuous: { bn: 'করতে থাকবেন', en: 'He will be doing' }
      },
      'তারা (They)': {
        presentSimple: { bn: 'করে', en: 'They do' },
        presentContinuous: { bn: 'করছে', en: 'They are doing' },
        presentPerfect: { bn: 'করেছে', en: 'They have done' },
        pastSimple: { bn: 'করলো', en: 'They did' },
        pastContinuous: { bn: 'করছিল', en: 'They were doing' },
        pastPerfect: { bn: 'করেছিল', en: 'They had done' },
        pastHabitual: { bn: 'করতো', en: 'They used to do' },
        futureSimple: { bn: 'করবে', en: 'They will do' },
        futureContinuous: { bn: 'করতে থাকবে', en: 'They will be doing' }
      }
    }
  },
  'বলা': {
    root: 'বল (Bol)',
    meaning: 'To Speak / Say',
    pronunciation: 'Bola',
    isIrregular: false,
    exampleBn: 'আমি সত্যি বলি।',
    exampleEn: 'I speak the truth.',
    exampleTranslit: 'Ami shotti boli.',
    helperUseBn: 'আমি বাংলা বলতে পারি।',
    helperUseEn: 'I can speak Bengali.',
    conjugationsBySubject: {
      'আমি (I)': {
        presentSimple: { bn: 'বলি', en: 'I speak' },
        presentContinuous: { bn: 'বলছি', en: 'I am speaking' },
        presentPerfect: { bn: 'বলেছি', en: 'I have spoken' },
        pastSimple: { bn: 'বললাম', en: 'I spoke' },
        pastContinuous: { bn: 'বলছিলাম', en: 'I was speaking' },
        pastPerfect: { bn: 'বলেছিলাম', en: 'I had spoken' },
        pastHabitual: { bn: 'বলতাম', en: 'I used to speak' },
        futureSimple: { bn: 'বলবো', en: 'I will speak' },
        futureContinuous: { bn: 'বলতে থাকবো', en: 'I will be speaking' }
      },
      'আমরা (We)': {
        presentSimple: { bn: 'বলি', en: 'We speak' },
        presentContinuous: { bn: 'বলছি', en: 'We are speaking' },
        presentPerfect: { bn: 'বলেছি', en: 'We have spoken' },
        pastSimple: { bn: 'বললাম', en: 'We spoke' },
        pastContinuous: { bn: 'বলছিলাম', en: 'We were speaking' },
        pastPerfect: { bn: 'বলেছিলাম', en: 'We had spoken' },
        pastHabitual: { bn: 'বলতাম', en: 'We used to speak' },
        futureSimple: { bn: 'বলবো', en: 'We will speak' },
        futureContinuous: { bn: 'বলতে থাকবো', en: 'We will be speaking' }
      },
      'তুমি (You-Fam)': {
        presentSimple: { bn: 'বলো', en: 'You speak' },
        presentContinuous: { bn: 'বলছো', en: 'You are speaking' },
        presentPerfect: { bn: 'বলেছো', en: 'You have spoken' },
        pastSimple: { bn: 'বললে', en: 'You spoke' },
        pastContinuous: { bn: 'বলছিলে', en: 'You were speaking' },
        pastPerfect: { bn: 'বলেছিলে', en: 'You had spoken' },
        pastHabitual: { bn: 'বলতে', en: 'You used to speak' },
        futureSimple: { bn: 'বলবে', en: 'You will speak' },
        futureContinuous: { bn: 'বলতে থাকবে', en: 'You will be speaking' }
      },
      'তুই (You-Inf)': {
        presentSimple: { bn: 'বলিস', en: 'You speak' },
        presentContinuous: { bn: 'বলছিস', en: 'You are speaking' },
        presentPerfect: { bn: 'বলেছিস', en: 'You have spoken' },
        pastSimple: { bn: 'বললি', en: 'You spoke' },
        pastContinuous: { bn: 'বলছিলি', en: 'You were speaking' },
        pastPerfect: { bn: 'বলেছিলি', en: 'You had spoken' },
        pastHabitual: { bn: 'বলতি', en: 'You used to speak' },
        futureSimple: { bn: 'বলবি', en: 'You will speak' },
        futureContinuous: { bn: 'বলতে থাকবি', en: 'You will be speaking' }
      },
      'আপনি (You-Pol)': {
        presentSimple: { bn: 'বলেন', en: 'You speak' },
        presentContinuous: { bn: 'বলছেন', en: 'You are speaking' },
        presentPerfect: { bn: 'বলেছেন', en: 'You have spoken' },
        pastSimple: { bn: 'বললেন', en: 'You spoke' },
        pastContinuous: { bn: 'বলছিলেন', en: 'You were speaking' },
        pastPerfect: { bn: 'বলেছিলেন', en: 'You had spoken' },
        pastHabitual: { bn: 'বলতেন', en: 'You used to speak' },
        futureSimple: { bn: 'বলবেন', en: 'You will speak' },
        futureContinuous: { bn: 'বলতে থাকবেন', en: 'You will be speaking' }
      },
      'সে (He/She-Fam)': {
        presentSimple: { bn: 'বলে', en: 'He speaks' },
        presentContinuous: { bn: 'বলছে', en: 'He is speaking' },
        presentPerfect: { bn: 'বলেছে', en: 'He has spoken' },
        pastSimple: { bn: 'বললো', en: 'He spoke' },
        pastContinuous: { bn: 'বলছিল', en: 'He was speaking' },
        pastPerfect: { bn: 'বলেছিল', en: 'He had spoken' },
        pastHabitual: { bn: 'বলতো', en: 'He used to speak' },
        futureSimple: { bn: 'বলবে', en: 'He will speak' },
        futureContinuous: { bn: 'বলতে থাকবে', en: 'He will be speaking' }
      },
      'তিনি (He/She-Pol)': {
        presentSimple: { bn: 'বলেন', en: 'He speaks' },
        presentContinuous: { bn: 'বলছেন', en: 'He is speaking' },
        presentPerfect: { bn: 'বলেছেন', en: 'He has spoken' },
        pastSimple: { bn: 'বললেন', en: 'He spoke' },
        pastContinuous: { bn: 'বলছিলেন', en: 'He was speaking' },
        pastPerfect: { bn: 'বলেছিলেন', en: 'He had spoken' },
        pastHabitual: { bn: 'বলতেন', en: 'He used to speak' },
        futureSimple: { bn: 'বলবেন', en: 'He will speak' },
        futureContinuous: { bn: 'বলতে থাকবেন', en: 'He will be speaking' }
      },
      'তারা (They)': {
        presentSimple: { bn: 'বলে', en: 'They speak' },
        presentContinuous: { bn: 'বলছে', en: 'They are speaking' },
        presentPerfect: { bn: 'বলেছে', en: 'They have spoken' },
        pastSimple: { bn: 'বললো', en: 'They spoke' },
        pastContinuous: { bn: 'বলছিল', en: 'They were speaking' },
        pastPerfect: { bn: 'বলেছিল', en: 'They had spoken' },
        pastHabitual: { bn: 'বলতো', en: 'They used to speak' },
        futureSimple: { bn: 'বলবে', en: 'They will speak' },
        futureContinuous: { bn: 'বলতে থাকবে', en: 'They will be speaking' }
      }
    }
  },
  'যাওয়া': {
    root: 'যা (Ja) / গিয়ে (Giye)',
    meaning: 'To Go (Irregular Root)',
    pronunciation: 'Jawa',
    isIrregular: true,
    suppletionNote: 'Notice root suppletion structure: Present and Future forms utilize base root যা (Ja). Past forms shift completely to the alternate stem গিয়ে (Giye) / গেল (Gel) / গে (Ge). This is the primary irregular verb in Bengali.',
    exampleBn: 'আমি স্কুলে যাই।',
    exampleEn: 'I go to school.',
    exampleTranslit: 'Ami skule jai.',
    helperUseBn: 'আমি যেতে পারি।',
    helperUseEn: 'I can go.',
    conjugationsBySubject: {
      'আমি (I)': {
        presentSimple: { bn: 'যাই', en: 'I go' },
        presentContinuous: { bn: 'যাচ্ছি', en: 'I am going' },
        presentPerfect: { bn: 'গিয়েছি', en: 'I have gone' },
        pastSimple: { bn: 'গেলাম', en: 'I went' },
        pastContinuous: { bn: 'যাচ্ছিলাম', en: 'I was going' },
        pastPerfect: { bn: 'গিয়েছিলাম', en: 'I had gone' },
        pastHabitual: { bn: 'যেতাম', en: 'I used to go' },
        futureSimple: { bn: 'যাবো', en: 'I will go' },
        futureContinuous: { bn: 'যেতে থাকবো', en: 'I will be going' }
      },
      'আমরা (We)': {
        presentSimple: { bn: 'যাই', en: 'We go' },
        presentContinuous: { bn: 'যাচ্ছি', en: 'We are going' },
        presentPerfect: { bn: 'গিয়েছি', en: 'We have gone' },
        pastSimple: { bn: 'গেলাম', en: 'We went' },
        pastContinuous: { bn: 'যাচ্ছিলাম', en: 'We were going' },
        pastPerfect: { bn: 'গিয়েছিলাম', en: 'We had gone' },
        pastHabitual: { bn: 'যেতাম', en: 'We used to go' },
        futureSimple: { bn: 'যাবো', en: 'We will go' },
        futureContinuous: { bn: 'যেতে থাকবো', en: 'We will be going' }
      },
      'তুমি (You-Fam)': {
        presentSimple: { bn: 'যাও', en: 'You go' },
        presentContinuous: { bn: 'যাচ্ছো', en: 'You are going' },
        presentPerfect: { bn: 'গিয়েছো', en: 'You have gone' },
        pastSimple: { bn: 'গেলে', en: 'You went' },
        pastContinuous: { bn: 'যাচ্ছিলে', en: 'You were going' },
        pastPerfect: { bn: 'গিয়েছিলে', en: 'You had gone' },
        pastHabitual: { bn: 'যেতে', en: 'You used to go' },
        futureSimple: { bn: 'যাবে', en: 'You will go' },
        futureContinuous: { bn: 'যেতে থাকবে', en: 'You will be going' }
      },
      'তুই (You-Inf)': {
        presentSimple: { bn: 'যাস', en: 'You go' },
        presentContinuous: { bn: 'যাচ্ছিস', en: 'You are going' },
        presentPerfect: { bn: 'গিয়েছিস', en: 'You have gone' },
        pastSimple: { bn: 'গেলি', en: 'You went' },
        pastContinuous: { bn: 'যাচ্ছিলি', en: 'You were going' },
        pastPerfect: { bn: 'গিয়েছিলি', en: 'You had gone' },
        pastHabitual: { bn: 'যেতি', en: 'You used to go' },
        futureSimple: { bn: 'যাবি', en: 'You will go' },
        futureContinuous: { bn: 'যেতে থাকবি', en: 'You will be going' }
      },
      'আপনি (You-Pol)': {
        presentSimple: { bn: 'যান', en: 'You go' },
        presentContinuous: { bn: 'যাচ্ছেন', en: 'You are going' },
        presentPerfect: { bn: 'গিয়েছেন', en: 'You have gone' },
        pastSimple: { bn: 'গেলেন', en: 'You went' },
        pastContinuous: { bn: 'যাচ্ছিলেন', en: 'You were going' },
        pastPerfect: { bn: 'গিয়েছিলেন', en: 'You had gone' },
        pastHabitual: { bn: 'যেতেন', en: 'You used to go' },
        futureSimple: { bn: 'যাবেন', en: 'You will go' },
        futureContinuous: { bn: 'যেতে থাকবেন', en: 'You will be going' }
      },
      'সে (He/She-Fam)': {
        presentSimple: { bn: 'যায়', en: 'He goes' },
        presentContinuous: { bn: 'যাচ্ছে', en: 'He is going' },
        presentPerfect: { bn: 'গিয়েছে', en: 'He has gone' },
        pastSimple: { bn: 'গেল', en: 'He went' },
        pastContinuous: { bn: 'যাচ্ছিল', en: 'He was doing' },
        pastPerfect: { bn: 'গিয়েছিল', en: 'He had gone' },
        pastHabitual: { bn: 'যেতো', en: 'He used to go' },
        futureSimple: { bn: 'যাবে', en: 'He will go' },
        futureContinuous: { bn: 'যেতে থাকবে', en: 'He will be going' }
      },
      'তিনি (He/She-Pol)': {
        presentSimple: { bn: 'যান', en: 'He goes' },
        presentContinuous: { bn: 'যাচ্ছেন', en: 'He is going' },
        presentPerfect: { bn: 'giyechen (গিয়েছেন)', en: 'He has gone' },
        pastSimple: { bn: 'গেলেন', en: 'He went' },
        pastContinuous: { bn: 'যাচ্ছিলেন', en: 'He was going' },
        pastPerfect: { bn: 'গিয়েছিলেন', en: 'He had gone' },
        pastHabitual: { bn: 'যেতেন', en: 'He used to go' },
        futureSimple: { bn: 'যাবেন', en: 'He will go' },
        futureContinuous: { bn: 'যেতে থাকবেন', en: 'He will be going' }
      },
      'তারা (They)': {
        presentSimple: { bn: 'যায়', en: 'They go' },
        presentContinuous: { bn: 'যাচ্ছে', en: 'They are going' },
        presentPerfect: { bn: 'গিয়েছে', en: 'They have gone' },
        pastSimple: { bn: 'গেল', en: 'They went' },
        pastContinuous: { bn: 'যাচ্ছিল', en: 'They were going' },
        pastPerfect: { bn: 'গিয়েছিল', en: 'They had gone' },
        pastHabitual: { bn: 'যেতো', en: 'They used to go' },
        futureSimple: { bn: 'যাবে', en: 'They will go' },
        futureContinuous: { bn: 'যেতে থাকবে', en: 'They will be going' }
      }
    }
  },
  'আসা': {
    root: 'আস (Ash)',
    meaning: 'To Come',
    pronunciation: 'Asha',
    isIrregular: false,
    exampleBn: 'আমি এখানে আসি।',
    exampleEn: 'I come here.',
    exampleTranslit: 'Ami ekhane ashi.',
    helperUseBn: 'আমি আসতে পারি।',
    helperUseEn: 'I can come.',
    conjugationsBySubject: {
      'আমি (I)': {
        presentSimple: { bn: 'আসি', en: 'I come' },
        presentContinuous: { bn: 'আসছি', en: 'I am coming' },
        presentPerfect: { bn: 'এসেছি', en: 'I have come' },
        pastSimple: { bn: 'আসলাম', en: 'I came' },
        pastContinuous: { bn: 'আসছিলাম', en: 'I was coming' },
        pastPerfect: { bn: 'এসেছিলাম', en: 'I had come' },
        pastHabitual: { bn: 'আসতাম', en: 'I used to come' },
        futureSimple: { bn: 'আসবো', en: 'I will come' },
        futureContinuous: { bn: 'আসতে থাকবো', en: 'I will be coming' }
      },
      'আমরা (We)': {
        presentSimple: { bn: 'আসি', en: 'We come' },
        presentContinuous: { bn: 'আসছি', en: 'We are coming' },
        presentPerfect: { bn: 'এসেছি', en: 'We have come' },
        pastSimple: { bn: 'আসলাম', en: 'We came' },
        pastContinuous: { bn: 'আসছিলাম', en: 'We were coming' },
        pastPerfect: { bn: 'এসেছিলাম', en: 'We had come' },
        pastHabitual: { bn: 'আসতাম', en: 'We used to come' },
        futureSimple: { bn: 'আসবো', en: 'We will come' },
        futureContinuous: { bn: 'আসতে থাকবো', en: 'We will be coming' }
      },
      'তুমি (You-Fam)': {
        presentSimple: { bn: 'আসো', en: 'You come' },
        presentContinuous: { bn: 'আসছো', en: 'You are coming' },
        presentPerfect: { bn: 'এসেছো', en: 'You have come' },
        pastSimple: { bn: 'আসলে', en: 'You came' },
        pastContinuous: { bn: 'আসছিলে', en: 'You were coming' },
        pastPerfect: { bn: 'এসেছিলে', en: 'You had come' },
        pastHabitual: { bn: 'আসতে', en: 'You used to come' },
        futureSimple: { bn: 'আসবে', en: 'You will come' },
        futureContinuous: { bn: 'আসতে থাকবে', en: 'You will be coming' }
      },
      'তুই (You-Inf)': {
        presentSimple: { bn: 'আসিস', en: 'You come' },
        presentContinuous: { bn: 'আসছিস', en: 'You are coming' },
        presentPerfect: { bn: 'এসেছিস', en: 'You have come' },
        pastSimple: { bn: 'আসলি', en: 'You came' },
        pastContinuous: { bn: 'আসছিলি', en: 'You were coming' },
        pastPerfect: { bn: 'এসেছিলি', en: 'You had come' },
        pastHabitual: { bn: 'আসতি', en: 'You used to come' },
        futureSimple: { bn: 'আসবি', en: 'You will come' },
        futureContinuous: { bn: 'আসতে থাকবি', en: 'You will be coming' }
      },
      'আপনি (You-Pol)': {
        presentSimple: { bn: 'আসেন', en: 'You come' },
        presentContinuous: { bn: 'আসছেন', en: 'You are coming' },
        presentPerfect: { bn: 'এসেছেন', en: 'You have come' },
        pastSimple: { bn: 'আসলেন', en: 'You came' },
        pastContinuous: { bn: 'আসছিলেন', en: 'You were coming' },
        pastPerfect: { bn: 'এসেছিলেন', en: 'You had come' },
        pastHabitual: { bn: 'আসতেন', en: 'You used to come' },
        futureSimple: { bn: 'আসবেন', en: 'You will come' },
        futureContinuous: { bn: 'আসতে থাকবেন', en: 'You will be coming' }
      },
      'সে (He/She-Fam)': {
        presentSimple: { bn: 'আসে', en: 'He comes' },
        presentContinuous: { bn: 'আসছে', en: 'He is coming' },
        presentPerfect: { bn: 'এসেছে', en: 'He has come' },
        pastSimple: { bn: 'আসলো', en: 'He came' },
        pastContinuous: { bn: 'আসছিল', en: 'He was coming' },
        pastPerfect: { bn: 'এসেছিল', en: 'He had come' },
        pastHabitual: { bn: 'আসতো', en: 'He used to come' },
        futureSimple: { bn: 'আসবে', en: 'You will come' },
        futureContinuous: { bn: 'আসতে থাকবে', en: 'You will be coming' }
      },
      'তিনি (He/She-Pol)': {
        presentSimple: { bn: 'আসেন', en: 'He comes' },
        presentContinuous: { bn: 'আসছেন', en: 'He is coming' },
        presentPerfect: { bn: 'এসেছেন', en: 'He has come' },
        pastSimple: { bn: 'আসলেন', en: 'He came' },
        pastContinuous: { bn: 'আসছিলেন', en: 'He was coming' },
        pastPerfect: { bn: 'এসেছিলেন', en: 'He had come' },
        pastHabitual: { bn: 'আসতেন', en: 'He used to come' },
        futureSimple: { bn: 'আসবেন', en: 'He will come' },
        futureContinuous: { bn: 'আসতে থাকবেন', en: 'He will be coming' }
      },
      'তারা (They)': {
        presentSimple: { bn: 'আসে', en: 'They come' },
        presentContinuous: { bn: 'আসছে', en: 'They are coming' },
        presentPerfect: { bn: 'এসেছে', en: 'They have come' },
        pastSimple: { bn: 'আসলো', en: 'They came' },
        pastContinuous: { bn: 'আসছিল', en: 'They were coming' },
        pastPerfect: { bn: 'এসেছিল', en: 'They had come' },
        pastHabitual: { bn: 'আসতো', en: 'They used to come' },
        futureSimple: { bn: 'আসবে', en: 'They will come' },
        futureContinuous: { bn: 'আসতে থাকবে', en: 'They will be coming' }
      }
    }
  },
  'বোঝা': {
    root: 'বুঝ (Bujh)',
    meaning: 'To Understand',
    pronunciation: 'Bojha',
    isIrregular: false,
    exampleBn: 'আমি বাংলা বুঝি।',
    exampleEn: 'I understand Bengali.',
    exampleTranslit: 'Ami Bangla buzhi.',
    helperUseBn: 'আমি বুঝতে পারি।',
    helperUseEn: 'I can understand (it).',
    conjugationsBySubject: {
      'আমি (I)': {
        presentSimple: { bn: 'বুঝি', en: 'I understand' },
        presentContinuous: { bn: 'বুঝছি', en: 'I am understanding' },
        presentPerfect: { bn: 'বুঝেছি', en: 'I have understood' },
        pastSimple: { bn: 'বুঝলাম', en: 'I understood' },
        pastContinuous: { bn: 'বুঝছিলাম', en: 'I was understanding' },
        pastPerfect: { bn: 'বুঝেছিলাম', en: 'I had understood' },
        pastHabitual: { bn: 'বুঝতাম', en: 'I used to understand' },
        futureSimple: { bn: 'বুঝবো', en: 'I will understand' },
        futureContinuous: { bn: 'বুঝতে থাকবো', en: 'I will be understanding' }
      },
      'আমরা (We)': {
        presentSimple: { bn: 'বুঝি', en: 'We understand' },
        presentContinuous: { bn: 'বুঝছি', en: 'We are understanding' },
        presentPerfect: { bn: 'বুঝেছি', en: 'We have understood' },
        pastSimple: { bn: 'বুঝলাম', en: 'We understood' },
        pastContinuous: { bn: 'বুঝছিলাম', en: 'We were understanding' },
        pastPerfect: { bn: 'বুঝেছিলাম', en: 'We had understood' },
        pastHabitual: { bn: 'বুঝতাম', en: 'We used to understand' },
        futureSimple: { bn: 'বুঝবো', en: 'We will understand' },
        futureContinuous: { bn: 'বুঝতে থাকবো', en: 'We will be understanding' }
      },
      'তুমি (You-Fam)': {
        presentSimple: { bn: ' বোঝো', en: 'You understand' },
        presentContinuous: { bn: 'বুঝছো', en: 'You are understanding' },
        presentPerfect: { bn: 'বুঝেছো', en: 'You have understood' },
        pastSimple: { bn: 'বুঝলে', en: 'You understood' },
        pastContinuous: { bn: 'বুঝছিলে', en: 'You were understanding' },
        pastPerfect: { bn: 'বুঝেছিলে', en: 'You had understood' },
        pastHabitual: { bn: 'বুঝতে', en: 'You used to understand' },
        futureSimple: { bn: 'বুঝবে', en: 'You will understand' },
        futureContinuous: { bn: 'বুঝতে থাকবে', en: 'You will be understanding' }
      },
      'তুই (You-Inf)': {
        presentSimple: { bn: 'বুঝিস', en: 'You understand' },
        presentContinuous: { bn: 'বুঝছিস', en: 'You are understanding' },
        presentPerfect: { bn: 'বুঝেছিস', en: 'You have understood' },
        pastSimple: { bn: 'বুঝলি', en: 'You understood' },
        pastContinuous: { bn: 'বুঝছিলি', en: 'You were understanding' },
        pastPerfect: { bn: 'বুঝেছিলি', en: 'You had understood' },
        pastHabitual: { bn: 'বুঝতি', en: 'You used to understand' },
        futureSimple: { bn: 'বুঝবি', en: 'You will understand' },
        futureContinuous: { bn: 'বুঝতে থাকবি', en: 'You will be understanding' }
      },
      'আপনি (You-Pol)': {
        presentSimple: { bn: 'বুঝেন', en: 'You understand' },
        presentContinuous: { bn: 'বুঝছেন', en: 'You are understanding' },
        presentPerfect: { bn: 'বুঝেছেন', en: 'You have understood' },
        pastSimple: { bn: 'বুঝলেন', en: 'You understood' },
        pastContinuous: { bn: 'বুঝছিলেন', en: 'You were understanding' },
        pastPerfect: { bn: 'বুঝেছিলেন', en: 'You had understood' },
        pastHabitual: { bn: 'বুঝতেন', en: 'You used to understand' },
        futureSimple: { bn: 'বুঝবেন', en: 'You will understand' },
        futureContinuous: { bn: 'বুঝতে থাকবেন', en: 'You will be understanding' }
      },
      'সে (He/She-Fam)': {
        presentSimple: { bn: 'বোঝে', en: 'He understands' },
        presentContinuous: { bn: 'বুঝছে', en: 'He is understanding' },
        presentPerfect: { bn: 'বুঝেছে', en: 'He has understood' },
        pastSimple: { bn: 'বুঝল', en: 'He understood' },
        pastContinuous: { bn: 'বুঝছিল', en: 'He was understanding' },
        pastPerfect: { bn: 'বুঝেছিল', en: 'He had understood' },
        pastHabitual: { bn: 'বুঝতো', en: 'He used to understand' },
        futureSimple: { bn: 'বুঝবে', en: 'He will understand' },
        futureContinuous: { bn: 'বুঝতে থাকবে', en: 'You will be understanding' }
      },
      'তিনি (He/She-Pol)': {
        presentSimple: { bn: 'বুঝেন', en: 'He understands' },
        presentContinuous: { bn: 'বুঝছেন', en: 'He is understanding' },
        presentPerfect: { bn: 'বুঝেছেন', en: 'He has understood' },
        pastSimple: { bn: 'বুঝলেন', en: 'He understood' },
        pastContinuous: { bn: 'বুঝছিলেন', en: 'He was understanding' },
        pastPerfect: { bn: 'বুঝেছিলেন', en: 'He had understood' },
        pastHabitual: { bn: 'বুঝতেন', en: 'He used to understand' },
        futureSimple: { bn: 'বুঝবেন', en: 'He will understand' },
        futureContinuous: { bn: 'বুঝতে থাকবেন', en: 'You will be understanding' }
      },
      'তারা (They)': {
        presentSimple: { bn: 'বোঝে', en: 'They understand' },
        presentContinuous: { bn: 'বুঝছে', en: 'They are understanding' },
        presentPerfect: { bn: 'বুঝেছে', en: 'They have understood' },
        pastSimple: { bn: 'বুঝল', en: 'They understood' },
        pastContinuous: { bn: 'বুঝছিল', en: 'They were understanding' },
        pastPerfect: { bn: 'বুঝেছিল', en: 'They had understood' },
        pastHabitual: { bn: 'বুঝতো', en: 'They used to understand' },
        futureSimple: { bn: 'বুঝবে', en: 'They will understand' },
        futureContinuous: { bn: 'বুঝতে থাকবে', en: 'You will be understanding' }
      }
    }
  }
};

// 2. Interactive Real Conversation Practice Paths
interface ConversationalScenario {
  id: string;
  situation: string;
  themeColor: string;
  steps: {
    bn: string;
    translit: string;
    en: string;
    targetVerb: string;
    conjugationReason: string;
  }[];
}

const CONVERSATION_PATHS: ConversationalScenario[] = [
  {
    id: 'intro',
    situation: 'Introducing Yourself (পরিচয় দেওয়া)',
    themeColor: 'emerald',
    steps: [
      {
        bn: 'আমি আমেরিকা থেকে এসেছি।',
        translit: 'Ami America money theke eshechi.',
        en: 'I have come from America.',
        targetVerb: 'আসা (To Come) -> এসেছি (Present Perfect)',
        conjugationReason: 'First person subject "আমি" with finished transit event is "এসেছি".'
      },
      {
        bn: 'আমি এখন ঢাকাতে বাস করি।',
        translit: 'Ami ekhon Dhakate bash kori.',
        en: 'I live in Dhaka now.',
        targetVerb: 'করা (To Do) -> করি (Simple Present)',
        conjugationReason: 'Habitual/general present statement uses simple form "করি" for I.'
      },
      {
        bn: 'আমি বাংলা শিখছি।',
        translit: 'Ami Bangla shikhchi.',
        en: 'I am learning Bengali.',
        targetVerb: 'শিখা (To Learn) -> শিখছি (Present Continuous)',
        conjugationReason: 'Contains "ছ" (ch) suffix - indicating an ongoing custom activity.'
      }
    ]
  },
  {
    id: 'travel',
    situation: 'Travel & Directions (ভ্রমণ ও দিকনির্দেশনা)',
    themeColor: 'blue',
    steps: [
      {
        bn: 'গাড়িটি কখন আসবে?',
        translit: 'Gariti kothay ashbe?',
        en: 'When will the car arrive?',
        targetVerb: 'আসা (To Come) -> আসবে (Future Simple)',
        conjugationReason: 'Uses "ব" (b) suffix - indicating third person familiar future query.'
      },
      {
        bn: 'আমি একটু পর যাবো।',
        translit: 'Ami ektu por jabo.',
        en: 'I will go in a little bit.',
        targetVerb: 'যাওয়া (To Go) -> যাবো (Future Simple)',
        conjugationReason: 'First person planning statement incorporates the "-বো" ending.'
      },
      {
        bn: 'সেখানে কিভাবে যেতে পারি?',
        translit: 'Shekhane kibhabe jete pari?',
        en: 'How can I go there?',
        targetVerb: 'পারা (Auxiliary Can) -> পারি (Present Simple)',
        conjugationReason: 'Helper pairing utilizing infinitive "যেতে" (to go) + "পারি" (can).'
      }
    ]
  },
  {
    id: 'family',
    situation: 'Family & Food (পরিবার ও খাবার)',
    themeColor: 'purple',
    steps: [
      {
        bn: 'মা রসগোল্লা তৈরি করছেন।',
        translit: 'Ma rosogolla toiri korchen.',
        en: 'Mother is preparing Rasgullas.',
        targetVerb: 'করা (To Do) -> করছেন (Present Continuous Polite)',
        conjugationReason: 'Mother receives polite respect third-person marker "-ছেন".'
      },
      {
        bn: 'আমরা একসাথে দুপুরের ভাত খেলাম।',
        translit: 'Amra ekshathe dupurer bhat khelam.',
        en: 'We ate lunch rice together.',
        targetVerb: 'খাওয়া (To Eat) -> খেলাম (Past Simple)',
        conjugationReason: 'Uses "ল" (l) past marker paired with first-person pronoun plural.'
      }
    ]
  }
];

export default function VerbSystemView({ user, onUpdateProfile, onGainXP }: VerbSystemViewProps) {
  // Sync verb mastery scores safely
  const initialMastery = user.verbMastery || {
    presentTense: 15,
    pastTense: 0,
    futureTense: 0,
    continuousForms: 10,
    perfectForms: 0,
    habitualForms: 0,
    honorificUsage: 25,
    irregularVerbs: 5,
    conversationalVerbs: 18
  };

  const [scores, setScores] = useState(initialMastery);
  
  // Navigation layouts
  const [activeSegment, setActiveSegment] = useState<'lessons' | 'conjugator' | 'honorific' | 'conversation'>('lessons');
  
  // Conversational path walkthrough states
  const [activePathId, setActivePathId] = useState<string>('intro');
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  // Honorific detector simulation questions
  const HONORIFIC_QUESTIONS = [
    {
      whom: 'Speaking to your school Headmaster or Teacher (Requesting them to say something)',
      respectLevel: 'High (Polite) - Request/Command',
      pronoun: 'আপনি (Apni)',
      correctSuffix: '-উন (-un)',
      correctVerb: 'বলুন',
      meaning: 'Please say / please speak',
      options: ['বল', 'বলো', 'বলুন'],
      feedback: 'When asking someone to do something respectfully (Apni), the verb root takes the polite suffix -un (ুুি) to form "বলুন". "বলো" is used for standard familiar commands, and "বল" is intimate.'
    },
    {
      whom: 'Speaking casually with your childhood best friend (Asking them to do the work)',
      respectLevel: 'Medium (Familiar) - General Statement',
      pronoun: 'তুমি (Tumi)',
      correctSuffix: '-ও (-o)',
      correctVerb: 'কোরো',
      meaning: 'You do / Please do',
      options: ['কোরিস', 'কোরো', 'করুন'],
      feedback: 'তুমি is the familiar standard for peers and friends. Suffixes end in -ও, forming "কোরো" or "করো". "করুন" is polite, and "কোরিস" is very familiar/intimate.'
    },
    {
      whom: 'Making a general statement describing what your manager does',
      respectLevel: 'High (Polite) - General Statement',
      pronoun: 'আপনি (Apni)',
      correctSuffix: '-েন (-en)',
      correctVerb: 'করেন',
      meaning: 'You do (general statement)',
      options: ['করিস', 'করো', 'করেন'],
      feedback: 'In general present statements, formal "আপনি" conjugates with the suffix -en (েুি) forming "করেন", whereas standard is "করো" and intimate is "করিস".'
    },
    {
      whom: 'Speaking informally to a younger sibling or younger cousin',
      respectLevel: 'Intimate / Informal',
      pronoun: 'তুই (Tui)',
      correctSuffix: '-িস (-is / -li / -bi)',
      correctVerb: 'বলিস',
      meaning: 'You say',
      options: ['বলিস', 'বলো', 'বলেন'],
      feedback: 'তুই is intimate or very informal, designated for close younger relatives/friends. Suffix ends in -িস.'
    },
    {
      whom: 'Speaking of a highly respected elder figure (e.g., Professor, Grandparent)',
      respectLevel: 'High (Polite Third-Person) - General Statement',
      pronoun: 'তিনি (Tini)',
      correctSuffix: '-ন (-n)',
      correctVerb: 'বলেন',
      meaning: 'He/She speaks',
      options: ['বলে', 'বলিস', 'বলেন'],
      feedback: 'তিনি (polite He/She) uses the exact same polite verb conjugation endings as আপনি, anchoring on that final -n (বলেন).'
    },
    {
      whom: 'Speaking of your close friend or a younger colleague',
      respectLevel: 'Medium (Familiar Third-Person) - General Statement',
      pronoun: 'সে (Shey)',
      correctSuffix: '-ে (-e)',
      correctVerb: 'করে',
      meaning: 'He/She does',
      options: ['করেন', 'করিস', 'করে'],
      feedback: 'Familiar Third-Person pronouns (সে / ও) use the typical simple ending -e (e.g., Shey kore — He/She does).'
    },
    {
      whom: 'Referencing "his/her book" when speaking of a respected elder',
      respectLevel: 'High (Polite Nasal Nuance)',
      pronoun: 'তাঁর (Tãr)',
      correctSuffix: 'Nasal Chandrabindu ঁ',
      correctVerb: 'তাঁর বই',
      meaning: 'His/her book (respectful)',
      options: ['তার বই', 'তোর বই', 'তাঁর বই'],
      feedback: 'In polite Bengali, third-person formal pronouns utilize a nasal "ñ" sound represented by a chandrabindu in script, e.g., "তাঁর" (tãr) versus familiar "তার" (tar).'
    },
    {
      whom: 'Referring respectfully to a superior at work: "Give this to him"',
      respectLevel: 'High (Polite Third-Person Direct)',
      pronoun: 'তাঁকে (Tãke)',
      correctSuffix: 'Nasal Chandrabindu ঁ',
      correctVerb: 'তাঁকে দিন',
      meaning: 'Give (it) to him (respectful request)',
      options: ['তোকে দে', 'তাকে দাও', 'তাঁকে দিন'],
      feedback: 'Polite "তাঁকে" (tãke) uses the nasal chandrabindu to show reverence. Also, notice we say "দিন" (din, polite) instead of "দাও" (daw, familiar)!'
    }
  ];

  const [currentHonorificIdx, setCurrentHonorificIdx] = useState<number>(0);
  const [selectedHonorificOpt, setSelectedHonorificOpt] = useState<string>('');
  const [hSubmitted, setHSubmitted] = useState<boolean>(false);
  const [isHCorrect, setIsHCorrect] = useState<boolean>(false);
  const [selectedPolitenessTier, setSelectedPolitenessTier] = useState<'tui' | 'tumi' | 'apni' | 'third_fam' | 'third_pol'>('apni');

  // Reverse Conjugation drill state
  const CONJUGATION_DRILLS = [
    {
      conjugated: 'করছিলাম',
      root: 'করা (To Do)',
      tense: 'Past Continuous',
      person: 'First Person (আমি)',
      suffixMarker: 'ল + ছ',
      translation: 'I was doing'
    },
    {
      conjugated: 'বলবেন',
      root: 'বলা (To Speak)',
      tense: 'Simple Future',
      person: 'Polite (আপনি/তিনি)',
      suffixMarker: 'ব + ন',
      translation: 'You/They will speak'
    },
    {
      conjugated: 'গিয়েছি',
      root: 'যাওয়া (To Go - Irregular Root!)',
      tense: 'Present Perfect',
      person: 'First Person (আমি)',
      suffixMarker: 'গিয়ে + ছ',
      translation: 'I have gone'
    },
    {
      conjugated: 'আসবো',
      root: 'আসা (To Come)',
      tense: 'Simple Future',
      person: 'First Person (আমি)',
      suffixMarker: 'ব',
      translation: 'I will come'
    }
  ];

  const [drillIdx, setDrillIdx] = useState<number>(0);
  const [drillAnswer, setDrillAnswer] = useState<string>('');
  const [drillFeedback, setDrillFeedback] = useState<string>('');
  const [drillSubmitted, setDrillSubmitted] = useState<boolean>(false);

  // Profile Sync
  const updateVerbMastery = (updated: typeof initialMastery, xpEarned?: number, textEarned?: string) => {
    setScores(updated);
    onUpdateProfile({ verbMastery: updated });
    if (xpEarned && textEarned) {
      onGainXP(xpEarned, textEarned);
    }
  };

  const handleNextHonorific = () => {
    setSelectedHonorificOpt('');
    setHSubmitted(false);
    setCurrentHonorificIdx((prev) => (prev + 1) % HONORIFIC_QUESTIONS.length);
  };

  const checkHonorific = (opt: string) => {
    if (hSubmitted) return;
    const item = HONORIFIC_QUESTIONS[currentHonorificIdx];
    const correct = opt === item.correctVerb;
    
    setSelectedHonorificOpt(opt);
    setIsHCorrect(correct);
    setHSubmitted(true);

    if (correct) {
      const nextScores = { ...scores, honorificUsage: Math.min(100, scores.honorificUsage + 12) };
      updateVerbMastery(nextScores, 10, 'Honorific respect selector solved! +10 XP');
    }
  };

  const handleCheckDrill = (tenseSelected: string) => {
    if (drillSubmitted) return;
    const drill = CONJUGATION_DRILLS[drillIdx];
    const correct = tenseSelected === drill.tense;

    setDrillAnswer(tenseSelected);
    setDrillSubmitted(true);

    if (correct) {
      setDrillFeedback(`অসাধারণ! ${drill.conjugated} is indeed the ${drill.tense} form of ${drill.root}.`);
      const keyMap: Record<string, keyof typeof scores> = {
        'Past Continuous': 'pastTense',
        'Simple Future': 'futureTense',
        'Present Perfect': 'perfectForms'
      };
      
      const targetScoreKey = keyMap[drill.tense] || 'conversationalVerbs';
      const updated = {
        ...scores,
        [targetScoreKey]: Math.min(100, (scores[targetScoreKey] || 0) + 15),
        continuousForms: drill.tense.includes('Continuous') ? Math.min(100, scores.continuousForms + 10) : scores.continuousForms
      };
      updateVerbMastery(updated, 15, `Detected conjugated pattern ${drill.conjugated}: +15 XP`);
    } else {
      setDrillFeedback(`Incorrect. The correct tense for "${drill.conjugated}" is ${drill.tense} (${drill.translation}).`);
    }
  };

  const activePath = CONVERSATION_PATHS.find(p => p.id === activePathId) || CONVERSATION_PATHS[0];

  return (
    <div className="space-y-8 pb-12">
      
      {/* 1. Header Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-6 md:p-8 shadow-sm">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-tr from-emerald-500/5 to-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              GRAMMATICAL ADAPTATION ENGNE
            </span>
            <h2 className="text-2xl md:text-3.5xl font-extrabold tracking-tight text-slate-800 font-sans">
              Bengali Verbs & Conjugation
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Master the formulaic structures of Bengali verbs. Learn the cognitive hacks: 
              <strong className="text-slate-800"> "ল" for Past</strong>, 
              <strong className="text-slate-800"> "ছ" for Continuous</strong>, and 
              <strong className="text-slate-800"> "ব" for Future</strong>. Update respect pronouns dynamically depending on respect settings.
            </p>
          </div>
          
          <div className="flex flex-col items-center gap-1 bg-slate-50 border border-slate-200/50 p-4 rounded-2xl min-w-[140px] text-center">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 font-mono">CONJUGATION MASTERY</span>
            <span className="text-2xl font-black text-slate-800 font-mono">
              {Math.round(
                (
                  scores.presentTense +
                  scores.pastTense +
                  scores.futureTense +
                  scores.continuousForms +
                  scores.perfectForms +
                  scores.habitualForms +
                  scores.honorificUsage +
                  scores.irregularVerbs +
                  scores.conversationalVerbs
                ) / 9
              )}%
            </span>
            <span className="text-[9px] text-emerald-600 font-bold font-mono">Competency Score</span>
          </div>
        </div>
      </div>

      {/* Segmented Navigation bar */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1">
        {([
          { id: 'lessons', label: 'Tense Hacks & Lessons', icon: BookMarked },
          { id: 'conjugator', label: 'Interactive Conjugator', icon: Repeat },
          { id: 'honorific', label: 'Honorific Suffixes', icon: Users2 },
          { id: 'conversation', label: 'Realistic Situations', icon: PlaneTakeoff }
        ] as const).map(tab => {
          const Icon = tab.icon;
          const isSelected = activeSegment === tab.id;
          return (
            <button
              id={`tab-btn-${tab.id}`}
              key={tab.id}
              onClick={() => setActiveSegment(tab.id)}
              className={`flex items-center gap-1.5 py-3 px-5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                isSelected 
                  ? 'border-emerald-600 text-emerald-700 font-extrabold bg-emerald-50/10' 
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Area Rendering */}

      {/* SEGMENT 1: DEEP DRILLS & RECOGNITION HACKS */}
      {activeSegment === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-7 space-y-6">
            
            {/* Visual Formula Highlight Hack */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
              <div className="space-y-1">
                <h4 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                  <Languages className="w-4.5 h-4.5 text-emerald-600" />
                  The Triple-Letter Mastery Formula (হ্যাকস)
                </h4>
                <p className="text-xs text-slate-550 leading-relaxed">
                  Avoid memorizing countless verbs. Keep these three mnemonic spelling flags checked inside any Bengali verb suffix to identify continuous, past, and future indicators:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
                {/* Continuous */}
                <div className="bg-indigo-50 border border-indigo-200/50 p-4 rounded-2xl flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] uppercase font-extrabold text-indigo-700 tracking-wider">SUFFIX FLAG</span>
                    <h5 className="text-xl font-black text-indigo-850 mt-1">ছ (ch)</h5>
                    <p className="text-[11px] text-slate-600 mt-1.5 leading-tight">Flags an action that is **Continuous / Ongoing**.</p>
                  </div>
                  <div className="mt-4 bg-white px-2.5 py-1.5 rounded-xl border border-indigo-100 flex justify-between items-center text-xs">
                    <span className="font-sans text-slate-800">কর<span className="text-indigo-600 font-extrabold bg-indigo-50 px-1 rounded">ছ</span>ি</span>
                    <span className="text-[10px] text-indigo-700">I am doing</span>
                  </div>
                </div>

                {/* Past */}
                <div className="bg-purple-50 border border-purple-200/50 p-4 rounded-2xl flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] uppercase font-extrabold text-purple-700 tracking-wider">SUFFIX FLAG</span>
                    <h5 className="text-xl font-black text-purple-850 mt-1">ল (l)</h5>
                    <p className="text-[11px] text-slate-600 mt-1.5 leading-tight">Flags an action that belongs to the **Past**.</p>
                  </div>
                  <div className="mt-4 bg-white px-2.5 py-1.5 rounded-xl border border-purple-100 flex justify-between items-center text-xs">
                    <span className="font-sans text-slate-800">কর<span className="text-purple-600 font-extrabold bg-purple-50 px-1 rounded">ল</span>াম</span>
                    <span className="text-[10px] text-purple-700">I did it</span>
                  </div>
                </div>

                {/* Future */}
                <div className="bg-amber-50 border border-amber-200/50 p-4 rounded-2xl flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] uppercase font-extrabold text-amber-700 tracking-wider">SUFFIX FLAG</span>
                    <h5 className="text-xl font-black text-amber-850 mt-1">ব (b)</h5>
                    <p className="text-[11px] text-slate-600 mt-1.5 leading-tight">Flags an action that belongs in the **Future**.</p>
                  </div>
                  <div className="mt-4 bg-white px-2.5 py-1.5 rounded-xl border border-amber-100 flex justify-between items-center text-xs">
                    <span className="font-sans text-slate-800">কর<span className="text-amber-700 font-extrabold bg-amber-50 px-1 rounded">ব</span>ো</span>
                    <span className="text-[10px] text-amber-700">I will do</span>
                  </div>
                </div>
              </div>

              {/* Timeline visual section layout */}
              <div className="bg-slate-50 rounded-2xl p-4.5 border border-slate-100 space-y-3">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Structural Timeline Mapping</span>
                
                <div className="flex items-center justify-between text-xs font-semibold px-2 relative">
                  <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200/80 -translate-y-1/2 -z-10"></div>
                  
                  <div className="bg-purple-100 border border-purple-200 py-1.5 px-3 rounded-xl text-center shadow-sm">
                    <div className="text-[9px] uppercase font-bold text-purple-700">PAST</div>
                    <span className="font-bold text-slate-800 font-mono">Past stem with "-ল"</span>
                  </div>

                  <div className="bg-indigo-100 border border-indigo-200 py-1.5 px-3 rounded-xl text-center shadow-sm">
                    <div className="text-[9px] uppercase font-bold text-indigo-700">PRESENT/CONT</div>
                    <span className="font-bold text-slate-800 font-mono">Present stem with "-ছ"</span>
                  </div>

                  <div className="bg-amber-100 border border-amber-200 py-1.5 px-3 rounded-xl text-center shadow-sm">
                    <div className="text-[9px] uppercase font-bold text-amber-700">FUTURE</div>
                    <span className="font-bold text-slate-800 font-mono">Future stem with "-ব"</span>
                  </div>
                </div>
              </div>

              {/* Irregular Root shift breakdown  */}
              <div className="border shadow-none border-red-150 rounded-2xl p-4 flex gap-3 text-xs bg-red-50/20">
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-slate-800 font-mono">Wait! Suppletion Irregular Structure Alarm</span>
                  <p className="text-slate-600 leading-relaxed text-[11px]">
                    The core verb <strong className="text-slate-800">যাওয়া (To Go)</strong> is an irregular suppletive. Its root shifts completely between the Present stem <strong className="text-rose-600 font-mono">যা (ja)</strong> and Past stem <strong className="text-rose-600 font-mono">গিয়ে (giye)/গেলে (gele)</strong>. For instance:
                    <br />
                    • Present: আমি <strong className="text-emerald-700">যাই</strong> (I go) &nbsp;|&nbsp; • Past: আমি <strong className="text-rose-700">গিয়েছিলাম</strong> (I had gone) 
                  </p>
                </div>
              </div>
            </div>

            {/* Helper verbs details */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-emerald-600" />
                <h4 className="font-extrabold text-slate-800 text-sm">Essential Auxiliary Helper Verb: পারা (Can / Be Able To)</h4>
              </div>
              <p className="text-xs text-slate-605 leading-relaxed">
                Just like English uses "can", Bengali uses <strong className="text-slate-800">পারা</strong> immediately after an infinitive verb (ending in <strong className="text-emerald-600">-তে</strong>) to form permissions, skills, or conversational possibilities. This is one of the most vital forms for rapid oral fluency:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-150/45 text-center text-xs">
                  <span className="block text-[9px] uppercase font-mono font-bold text-slate-400">DO</span>
                  <div className="font-bold text-slate-800 mt-1">করতে পারি</div>
                  <span className="text-[10px] text-slate-600">I can do</span>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-150/45 text-center text-xs">
                  <span className="block text-[9px] uppercase font-mono font-bold text-slate-400">SPEAl</span>
                  <div className="font-bold text-slate-800 mt-1">বলতে পারি</div>
                  <span className="text-[10px] text-slate-600">I can speak</span>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-150/45 text-center text-xs">
                  <span className="block text-[9px] uppercase font-mono font-bold text-slate-400">GO</span>
                  <div className="font-bold text-slate-800 mt-1">যেতে পারি</div>
                  <span className="text-[10px] text-slate-600">I can go</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Hand: Suffix recognition drills game */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <span className="text-[10px] uppercase font-mono font-extrabold text-emerald-600">PATTERN IDENTIFIER</span>
                <h4 className="font-extrabold text-sm text-slate-800">Conjugated Verb Decoder Drills</h4>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-50 rounded-2xl p-4.5 border border-slate-100 space-y-2 text-center">
                  <span className="text-[10px] uppercase font-mono text-slate-400 font-extrabold block">WHAT IS THE TENSE & PERSON OF:</span>
                  <div className="text-3xl font-black text-rose-600 tracking-tight font-sans">
                    {CONJUGATION_DRILLS[drillIdx].conjugated}
                  </div>
                  <span className="text-xs text-slate-600 font-mono block mt-1">
                    (Formula clues: Stem includes "{CONJUGATION_DRILLS[drillIdx].suffixMarker}" features)
                  </span>
                </div>

                <div className="space-y-2.5">
                  <span className="text-[10px] uppercase font-mono font-extrabold text-slate-400 tracking-widest block">Choose the matching tense:</span>
                  {['Present Simple', 'Past Continuous', 'Simple Future', 'Present Perfect'].map((tVal) => {
                    const isSelected = drillAnswer === tVal;
                    return (
                      <button
                        id={`drill-opt-${tVal.replace(/ /g, '_')}`}
                        key={tVal}
                        disabled={drillSubmitted}
                        onClick={() => handleCheckDrill(tVal)}
                        className={`w-full text-left p-3.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? drillAnswer === CONJUGATION_DRILLS[drillIdx].tense
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                              : 'bg-rose-50 border-rose-500 text-rose-800'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span>{tVal}</span>
                        {isSelected && (
                          <span>
                            {drillAnswer === CONJUGATION_DRILLS[drillIdx].tense ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <X className="w-4 h-4 text-rose-600" />
                            )}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {drillSubmitted && (
                  <div className="space-y-3.5 animate-fadeIn">
                    <p className={`p-4 rounded-2xl text-[11px] leading-relaxed border ${
                      drillAnswer === CONJUGATION_DRILLS[drillIdx].tense 
                        ? 'bg-emerald-50 border-emerald-250 text-emerald-800' 
                        : 'bg-rose-50 border-rose-250 text-rose-800'
                    }`}>
                      {drillFeedback}
                    </p>

                    <button
                      id="next-drill-btn"
                      onClick={() => {
                        setDrillAnswer('');
                        setDrillSubmitted(false);
                        setDrillIdx((prev) => (prev + 1) % CONJUGATION_DRILLS.length);
                      }}
                      className="w-full bg-slate-800 hover:bg-slate-705 text-white font-extrabold text-xs py-3.5 rounded-xl transition-all cursor-pointer text-center block"
                    >
                      Next Pattern Drill
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Verb Mastery overview board */}
            <div className="bg-white border border-slate-205 rounded-3xl p-5 shadow-sm space-y-4">
              <span className="text-[10px] uppercase font-mono font-extrabold text-slate-400 tracking-wider">Dynamic Mastery Grid</span>
              <div className="grid grid-cols-2 gap-3.5 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="block text-[9px] uppercase font-mono text-slate-500 font-extrabold">Present Tense</span>
                  <span className="font-extrabold text-slate-855 font-mono text-sm">{scores.presentTense}%</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="block text-[9px] uppercase font-mono text-slate-550 font-extrabold">Past Tense</span>
                  <span className="font-extrabold text-slate-855 font-mono text-sm">{scores.pastTense}%</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="block text-[9px] uppercase font-mono text-slate-550 font-extrabold">Future Tense</span>
                  <span className="font-extrabold text-slate-855 font-mono text-sm">{scores.futureTense}%</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="block text-[9px] uppercase font-mono text-slate-500 font-extrabold">Respect Levels</span>
                  <span className="font-extrabold text-slate-850 font-mono text-sm">{scores.honorificUsage}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SEGMENT 2: THE INTERACTIVE CONJUGATOR DIALOGUE GIZMO */}
      {activeSegment === 'conjugator' && (
        <VerbConjugatorLab onGainXP={onGainXP} />
      )}


      {/* SEGMENT 3: HONORIFIC SUFFIX DETECTOR */}
      {activeSegment === 'honorific' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <span className="text-[10px] uppercase font-mono font-extrabold text-emerald-600">HONORIFIC DETECTOR SIMULATOR</span>
                <h4 className="font-extrabold text-sm text-slate-805">Scenario Appropriateness Drills</h4>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4.5 space-y-2">
                  <div className="text-[10px] font-mono uppercase font-black text-slate-400">SCENARIO SOCIAL CONTEXT</div>
                  <h5 className="text-base font-black text-indigo-900 tracking-tight">
                    {HONORIFIC_QUESTIONS[currentHonorificIdx].whom}
                  </h5>
                  <div className="inline-flex gap-2 items-center text-xs mt-1.5 font-bold font-mono text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-100">
                    <Users2 className="w-3.5 h-3.5" />
                    <span>Target Respect: {HONORIFIC_QUESTIONS[currentHonorificIdx].respectLevel}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400 block">Select the correct Pronoun and corresponding Verb conjugation ending:</span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {HONORIFIC_QUESTIONS[currentHonorificIdx].options.map((opt) => {
                      const isSelected = selectedHonorificOpt === opt;
                      return (
                        <button
                          id={`honorific-opt-${opt}`}
                          key={opt}
                          disabled={hSubmitted}
                          onClick={() => checkHonorific(opt)}
                          className={`p-4 rounded-xl border text-center flex flex-col justify-center items-center transition-all cursor-pointer ${
                            isSelected
                              ? isHCorrect
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-extrabold'
                                : 'bg-rose-50 border-rose-500 text-rose-800 font-extrabold'
                              : 'bg-white border-slate-205 text-slate-700 hover:border-slate-350 shadow-sm'
                          }`}
                        >
                          <span className="block text-[10px] text-slate-400 lowercase font-mono">ending</span>
                          <span className="text-base font-black tracking-tight mt-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {hSubmitted && (
                  <div className="space-y-3.5 animate-fadeIn">
                    <p className={`p-4 rounded-2xl text-[11px] border leading-relaxed ${
                      isHCorrect 
                        ? 'bg-emerald-50 border-emerald-250 text-emerald-800' 
                        : 'bg-rose-50 border-rose-250 text-rose-800'
                    }`}>
                      <strong>{isHCorrect ? 'Excellent!' : 'Caution:'}</strong> {HONORIFIC_QUESTIONS[currentHonorificIdx].feedback}
                    </p>

                    <button
                      id="next-honorific-btn"
                      onClick={handleNextHonorific}
                      className="w-full bg-slate-800 hover:bg-slate-705 text-white font-extrabold text-xs py-3.5 rounded-xl text-center block"
                    >
                      Next Scenario Challenge
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
              <span className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">Respect Level Summary Chart</span>
              
              <div className="space-y-3.5 text-xs">
                <div className="border border-slate-100 p-3 rounded-xl space-y-1">
                  <div className="text-[10px] font-extrabold text-indigo-700 uppercase">1. HIGH RESPECT (POLITE)</div>
                  <p className="text-slate-650 leading-tight">Used for trainers, seniors, strangers, and elders. Pronouns are <strong>আপনি / তিনি</strong>. Conjugations end exclusively with <strong>-ন</strong>.</p>
                </div>

                <div className="border border-slate-100 p-3 rounded-xl space-y-1">
                  <div className="text-[10px] font-extrabold text-emerald-700 uppercase">2. CASUAL/FAMILIAR</div>
                  <p className="text-slate-650 leading-tight">Used for friends, colleagues, parents, and siblings. Pronoun is <strong>তুমি / সে</strong>. Conjugation verbs end on <strong>-ও / -এ</strong>.</p>
                </div>

                <div className="border border-slate-100 p-3 rounded-xl space-y-1">
                  <div className="text-[10px] font-extrabold text-purple-700 uppercase">3. INTIMATE/INFORMAL</div>
                  <p className="text-slate-650 leading-tight">Used for close family juniors or intimate peers. Pronoun is <strong>তুই / ও</strong>. Conjugations end in <strong>-ইস / -স</strong>.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SEGMENT 4: REAL CONVERSATION SITUATIONAL PATHWALK */}
      {activeSegment === 'conversation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-4 space-y-4 font-sans">
            <span className="text-[10px] font-mono tracking-wider font-extrabold text-slate-450 block px-1">SELECT SPOKEN SITUATION Track</span>
            
            <div className="space-y-2.5">
              {CONVERSATION_PATHS.map((path) => {
                const isActive = activePathId === path.id;
                return (
                  <button
                    id={`path-btn-${path.id}`}
                    key={path.id}
                    onClick={() => {
                      setActivePathId(path.id);
                      setActiveStepIndex(0);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-sm'
                        : 'bg-white border-slate-150 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span className="block text-[8px] uppercase font-mono font-bold text-slate-400">Path Track</span>
                      <span className="text-xs font-black tracking-tight">{path.situation}</span>
                    </div>
                    <ChevronRight className={`w-4 h-4 transition-all ${isActive ? 'translate-x-1 text-emerald-600' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive slide player */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-extrabold">INTERACTIVE SLIDE player</span>
                  <h4 className="text-sm font-bold text-slate-805 mt-0.5">{activePath.situation}</h4>
                </div>
                <div className="text-xs font-mono font-bold text-slate-400">
                  Step {activeStepIndex + 1} of {activePath.steps.length}
                </div>
              </div>

              {/* Player box */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 space-y-4 text-center">
                
                <div className="space-y-1.5 py-2">
                  <h5 className="text-2.5xl font-black text-slate-800 tracking-tight font-sans">
                    {activePath.steps[activeStepIndex].bn}
                  </h5>
                  <div className="text-xs text-emerald-700 font-semibold font-mono">
                    ({activePath.steps[activeStepIndex].translit})
                  </div>
                  <p className="text-sm text-slate-600 italic mt-2">
                    " {activePath.steps[activeStepIndex].en} "
                  </p>
                </div>

                <div className="bg-white border border-emerald-100/50 p-4 rounded-xl text-left text-xs space-y-2 max-w-xl mx-auto">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-755">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Conjugation Structural Mapping Insight:</span>
                  </div>
                  <div className="space-y-1 text-slate-650 text-[11px] leading-relaxed">
                    <div>
                      <span className="font-mono bg-slate-100 text-slate-600 px-1 py-0.5 font-bold rounded text-[10px]">VERB TYPE</span> {activePath.steps[activeStepIndex].targetVerb}
                    </div>
                    <div>
                      <span className="font-mono bg-slate-100 text-slate-600 px-1 py-0.5 font-bold rounded text-[10px]">REASON</span> {activePath.steps[activeStepIndex].conjugationReason}
                    </div>
                  </div>
                </div>
              </div>

              {/* Progress sliders buttons */}
              <div className="flex items-center justify-between pt-2">
                <button
                  id="convo-prev-step-btn"
                  disabled={activeStepIndex === 0}
                  onClick={() => setActiveStepIndex((prev) => prev - 1)}
                  className="bg-slate-100 font-extrabold text-slate-600 hover:text-slate-800 disabled:opacity-40 hover:bg-slate-200 text-xs py-2.5 px-5 rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  Previous Slide
                </button>

                {activeStepIndex < activePath.steps.length - 1 ? (
                  <button
                    id="convo-next-step-btn"
                    onClick={() => {
                      setActiveStepIndex((prev) => prev + 1);
                      onGainXP(10, `Completed Conversational stage in ${activePath.situation}: +10 XP`);
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-2.5 px-6 rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Next Slide Step
                  </button>
                ) : (
                  <button
                    id="convo-finish-btn"
                    onClick={() => {
                      const nextScores = { ...scores, conversationalVerbs: Math.min(100, scores.conversationalVerbs + 15) };
                      updateVerbMastery(nextScores, 25, `Finished entire Conversation Track ${activePath.situation}: +25 XP`);
                      setActiveStepIndex(0);
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-2.5 px-6 rounded-xl shadow-xl hover:scale-101 transition-all cursor-pointer"
                  >
                    Finish Conversation Track 🏁
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
