/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, RotateCcw, Volume2, HelpCircle, 
  Settings, Check, Compass, Radio, Layers, Flame, BookOpen
} from 'lucide-react';
import { speakBengali } from '../utils/srs';

interface VerbConjugatorLabProps {
  onGainXP: (amt: number, details: string) => void;
}

interface VerbData {
  bengali: string;
  stem: string;
  meaning: string;
  translit: string;
  irregular: boolean;
  suppletionNote?: string;
}

// Custom on-the-fly standard transliteration mappings for consonant stems & suffixes
const transliterateCustom = (text: string): string => {
  if (!text) return '';
  
  // Clean text first
  let res = '';
  // Simple phonetic character map
  const charMap: { [key: string]: string } = {
    'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng',
    'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'ny',
    'ট': 't', 'ঠ': 'th', 'ড': 'd', 'ঢ': 'dh', 'ণ': 'n',
    'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n',
    'প': 'p', 'ফ': 'ph', 'ব': 'b', 'ভ': 'bh', 'ম': 'm',
    'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h',
    'ড়': 'r', 'ঢ়': 'rh', 'য়': 'y', 'ৎ': 't', 'ং': 'ng', 'ঃ': 'h', 'ঁ': 'n',
    'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ৃ': 'ri',
    'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou',
    'অ': 'o', 'আ': 'a', 'ই': 'i', 'ঈ': 'i', 'উ': 'u', 'ঊ': 'u', 'ঋ': 'ri',
    'এ': 'e', 'ঐ': 'oi', 'ও': 'o', 'ঔ': 'ou'
  };

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (charMap[char]) {
      res += charMap[char];
    } else if (char !== '্') {
      res += char; // Keep as is if not matching (e.g. latin text)
    }
  }
  return res;
};

const getPhoneticTranslit = (bn: string): string => {
  if (!bn) return '';
  const trimmed = bn.trim();
  
  // Explicit phrase configurations to provide perfect human accuracy
  const phraseMap: { [key: string]: string } = {
    // Pronouns
    'আমি': 'Ami',
    'তুই': 'Tui',
    'তুমি': 'Tumi',
    'আপনি': 'Apni',
    'সে': 'Shey',
    'তিনি': 'Tini',

    // করা
    'কর': 'kor',
    'করি': 'kori',
    'করিস': 'korish',
    'করো': 'koro',
    'করেন': 'koren',
    'করে': 'kore',
    'করছি': 'korchhi',
    'করছিস': 'korchhish',
    'করছো': 'korchho',
    'করছেন': 'korchhen',
    'করছে': 'korchhe',
    'করেছি': 'korechhi',
    'করেছিস': 'korechhish',
    'করেছো': 'korechho',
    'করেছেন': 'korechhen',
    'করেছে': 'korechhe',
    'করলাম': 'korlam',
    'করলি': 'korli',
    'করলে': 'korle',
    'করলেন': 'korlen',
    'করলো': 'korlo',
    'করছিলাম': 'korchhilam',
    'করছিলি': 'korchhili',
    'করছিলে': 'korchhile',
    'করছিলেন': 'korchhilen',
    'করছিল': 'korchhilo',
    'করেছিলাম': 'korechhilam',
    'করেছিলি': 'korechhili',
    'করেছিলে': 'korechhile',
    'করেছিলেন': 'korechhilen',
    'করেছিল': 'korechhilo',
    'করতাম': 'kortam',
    'করতি': 'korti',
    'করতে': 'korte',
    'করতেন': 'korten',
    'করত': 'korto',
    'করবো': 'korbo',
    'করবি': 'korbi',
    'করবে': 'korbe',
    'করবেন': 'korben',
    'করতে থাকবো': 'korte thakbo',
    'করতে থাকবি': 'korte thakbi',
    'করতে থাকবে': 'korte thakbe',
    'করতে থাকবেন': 'korte thakben',

    // বলা
    'বল': 'bol',
    'বলি': 'boli',
    'বলিস': 'bolish',
    'বলো': 'bolo',
    'বলen': 'bolen',
    'বলেন': 'bolen',
    'বলে': 'bole',
    'বলছি': 'bolchhi',
    'বলছিস': 'bolchhish',
    'বলছো': 'bolchho',
    'বলছেন': 'bolchhen',
    'বলছে': 'bolchhe',
    'বলেছি': 'bolechhi',
    'বলেছিস': 'bolechhish',
    'বলেছো': 'bolechho',
    'বলেছেন': 'bolechhen',
    'বলেছে': 'bolechhe',
    'বললাম': 'bollam',
    'বললি': 'bolli',
    'বললে': 'bolle',
    'বললেন': 'bollen',
    'বললো': 'bollo',
    'বলছিলাম': 'bolchhilam',
    'বলছিলি': 'bolchhili',
    'বলছিলে': 'bolchhile',
    'বলছিলেন': 'bolchhilen',
    'বলছিল': 'bolchhilo',
    'বলেছিলাম': 'bolechhilam',
    'বলেছিলি': 'bolechhili',
    'বলেছিলে': 'bolechhile',
    'বলেছিলেন': 'bolechhilen',
    'বলেছিল': 'bolechhilo',
    'বলতাম': 'boltam',
    'বলতি': 'bolti',
    'বলতে': 'bolte',
    'বলতেন': 'bolten',
    'বলত': 'bolto',
    'বলবো': 'bolbo',
    'বলবি': 'bolbi',
    'বলবে': 'bolbe',
    'বলবেন': 'bolben',
    'বলতে থাকবো': 'bolte thakbo',
    'বলতে থাকবি': 'bolte thakbi',
    'বলতে থাকবে': 'bolte thakbe',
    'বলতে থাকবেন': 'bolte thakben',

    // আসা
    'আস': 'ash',
    'আসি': 'ashi',
    'আসিস': 'ashish',
    'আসো': 'asho',
    'আসেন': 'ashen',
    'আসে': 'ashe',
    'আসছি': 'ashchhi',
    'আসছিস': 'ashchhish',
    'আসছো': 'ashchho',
    'আসছেন': 'ashchhen',
    'আসছে': 'ashchhe',
    'এসেছি': 'esechhi',
    'এসেছিস': 'esechhish',
    'এসেছো': 'esechho',
    'এসেছেন': 'esechhen',
    'এসেছে': 'esechhe',
    'আসলাম': 'ashlam',
    'আসলি': 'ashli',
    'আসলে': 'ashle',
    'আসলেন': 'ashlen',
    'আসলো': 'ashlo',
    'আসছিলাম': 'ashchhilam',
    'আসছিলি': 'ashchhili',
    'আসছিলে': 'ashchhile',
    'আসছিলেন': 'ashchhilen',
    'আসছিল': 'ashchhilo',
    'এসেছিলাম': 'esechhilam',
    'এসেছিলি': 'esechhili',
    'এসেছিলে': 'esechhile',
    'এসেছিলেন': 'esechhilen',
    'এসেছিল': 'esechhilo',
    'আসতাম': 'ashtam',
    'আসতি': 'ashti',
    'আসতে': 'ashte',
    'আসতেন': 'ashten',
    'আসত': 'ashto',
    'আসবো': 'ashbo',
    'আসবি': 'ashbi',
    'আসবে': 'ashbe',
    'আসবেন': 'ashben',
    'আসতে থাকবো': 'ashte thakbo',
    'আসতে থাকবি': 'ashte thakbi',
    'আসতে থাকবে': 'ashte thakbe',
    'আসতে থাকবেন': 'ashte thakben',

    // দেখা
    'দেখ': 'dekh',
    'দেখি': 'dekhi',
    'দেখিস': 'dekhish',
    'দেখো': 'dekho',
    'দেখেন': 'dekhen',
    'দেখে': 'dekhe',
    'দেখছি': 'dekhchhi',
    'দেখছিস': 'dekhchhish',
    'দেখছো': 'dekhchho',
    'দেখছেন': 'dekhchhen',
    'দেখছে': 'dekhchhe',
    'দেখেছি': 'dekechhi',
    'দেখেছিস': 'dekechhish',
    'দেখেছো': 'dekechho',
    'দেখেছেন': 'dekechhen',
    'দেখেছে': 'dekechhe',
    'দেখলাম': 'dekhlam',
    'দেখলি': 'dekhli',
    'দেখলে': 'dekhle',
    'দেখলেন': 'dekhlen',
    'দেখলো': 'dekhlo',
    'দেখছিলাম': 'dekchhilam',
    'দেখছিলি': 'dekchhili',
    'দেখছিলে': 'dekchhile',
    'দেখছিলেন': 'dekchhilen',
    'দেখছিল': 'dekchhilo',
    'দেখেছিলাম': 'dekechhilam',
    'দেখেছিলি': 'dekechhili',
    'দেখেছিলে': 'dekechhile',
    'দেখেছিলেন': 'dekechhilen',
    'দেখেছিল': 'dekechhilo',
    'দেখতাম': 'dektam',
    'দেখতি': 'dekti',
    'দেখতে': 'dekte',
    'দেখতেন': 'dekten',
    'দেখত': 'dekto',
    'দেখবো': 'dekhbo',
    'দেখবি': 'dekhbi',
    'দেখবে': 'dekhbe',
    'দেখবেন': 'dekhben',
    'দেখতে থাকবো': 'dekte thakbo',
    'দেখতে থাকবি': 'dekte thakbi',
    'দেখতে থাকবে': 'dekte thakbe',
    'দেখতে থাকবেন': 'dekte thakben',

    // লেখা
    'লেখ': 'lekh',
    'লেখি': 'lekhi',
    'লেখিস': 'lekhish',
    'লেখো': 'lekho',
    'লেখেন': 'lekhen',
    'লেখে': 'lekhe',
    'লেখছি': 'lekhchhi',
    'লেখছিস': 'lekhchhish',
    'লেখছো': 'lekhchho',
    'লেখছেন': 'lekhchhen',
    'লেখছে': 'lekhchhe',
    'লিখেছি': 'likhechhi',
    'লিখেছিস': 'likhechhish',
    'লিখেছো': 'likhechho',
    'লিখেছেন': 'likhechhen',
    'লিখেছে': 'likhechhe',
    'লেখলাম': 'lekhlam',
    'লেখলি': 'lekhli',
    'লেখলে': 'lekhle',
    'লেখলেন': 'lekhlen',
    'লেখলো': 'lekhlo',
    'লেখছিলাম': 'lekhchhilam',
    'লেখছিলি': 'lekhchhili',
    'লেখছিলে': 'lekhchhile',
    'লেখছিলেন': 'lekhchhilen',
    'লেখছিল': 'lekhchhilo',
    'লিখেছিলাম': 'likhechhilam',
    'লিখেছিলি': 'likhechhili',
    'লিখেছিলে': 'likhechhile',
    'লিখেছিলেন': 'likhechhilen',
    'লিখেছিল': 'likhechhilo',
    'লেখতাম': 'lekhtam',
    'লেখতি': 'lekhti',
    'লেখতে': 'lekhte',
    'লেখতেন': 'lekhten',
    'লেখত': 'lekhto',
    'লেখবো': 'lekhbo',
    'লেখবি': 'lekhbi',
    'লেখবে': 'lekhbe',
    'লেখবেন': 'lekhben',
    'লেখতে থাকবো': 'lekhte thakbo',
    'লেখতে থাকবি': 'lekhte thakbi',
    'লেখতে থাকবে': 'lekhte thakbe',
    'লেখতে থাকবেন': 'lekhte thakben',

    // পড়া
    'পড়': 'por',
    'পড়ি': 'pori',
    'পড়িস': 'porish',
    'পড়ো': 'poro',
    'পড়েন': 'poren',
    'পড়ে': 'pore',
    'পড়ছি': 'porchhi',
    'পড়ছিস': 'porchhish',
    'পড়ছো': 'porchho',
    'পড়ছেন': 'porchhen',
    'পড়ছে': 'porchhe',
    'পড়েছি': 'porechhi',
    'পড়েছিস': 'porechhish',
    'পড়েছো': 'porechho',
    'পড়েছেন': 'porechhen',
    'পড়েছে': 'porechhe',
    'পড়লাম': 'porlam',
    'পড়লি': 'porli',
    'পড়লে': 'porle',
    'পড়লেন': 'porlen',
    'পড়লো': 'porlo',
    'পড়ছিলাম': 'porchhilam',
    'পড়ছিলি': 'porchhili',
    'পড়ছিলে': 'porchhile',
    'পড়ছিলেন': 'porchhilen',
    'পড়ছিল': 'porchhilo',
    'পড়েছিলাম': 'porechhilam',
    'পড়েছিলি': 'porechhili',
    'পড়েছিলে': 'porechhile',
    'পড়েছিলেন': 'porechhilen',
    'পড়েছিল': 'porechhilo',
    'পড়তাম': 'portam',
    'পড়তি': 'porti',
    'পড়তে': 'porte',
    'পড়তেন': 'porten',
    'পড়ত': 'porto',
    'পড়বো': 'porbo',
    'পড়বি': 'porbi',
    'পড়বে': 'porbe',
    'পড়বেন': 'porben',
    'পড়তে থাকবো': 'porte thakbo',
    'পড়তে থাকবি': 'porte thakbi',
    'পড়তে থাকবে': 'porte thakbe',
    'পড়তে থাকবেন': 'porte thakben',

    // শেখা
    'শেখ': 'shekh',
    'শেখি': 'shekhi',
    'শেখিস': 'shekhish',
    'শেখো': 'shekho',
    'শেখেন': 'shekhen',
    'শেখে': 'shekhe',
    'শেখছি': 'shekhchhi',
    'শেখছিস': 'shekhchhish',
    '...': '...',
    'শেখছো': 'shekhchho',
    '... ': '...',
    'শেখছেন': 'shekhchhen',
    'শেখছে': 'shekhchhe',
    'শিখেছি': 'shikhechhi',
    'শিখেছিস': 'shikhechhish',
    'শিখেছো': 'shikhechho',
    'শিখেছেন': 'shikhechhen',
    'শিখেছে': 'shikhechhe',
    'শেখলাম': 'shekhlam',
    '...  ': '...',
    'শেখলি': 'shekhli',
    'শেখলে': 'shekhle',
    'শেখলেন': 'shekhlen',
    'শেখলো': 'shekhlo',
    '...   ': '...',
    'শেখছিলাম': 'shekhchhilam',
    'শেখছিলি': 'shekhchhili',
    'শেখছিলে': 'shekhchhile',
    'শেখছিলেন': 'shekhchhilen',
    'শেখছিল': 'shekhchhilo',
    'শিখেছিলাম': 'shikhechhilam',
    'শিখেছিলি': 'shikhechhili',
    'শিখেছিলে': 'shikhechhile',
    'শিখেছিলেন': 'shikhechhilen',
    'শিখেছিল': 'shikhechhilo',
    'শেখতাম': 'shekhtam',
    '...    ': '...',
    'শেখতি': 'shekhti',
    '...     ': '...',
    'শেখতে': 'shekhte',
    'শেখতেন': 'shekhten',
    '...      ': '...',
    'শেখত': 'shekhto',
    'শেখবো': 'shekhbo',
    'শেখবি': 'shekhbi',
    'শেখবে': 'shekhbe',
    '...       ': '...',
    'শেখবেন': 'shekhben',
    'শেখতে থাকবো': 'shekhte thakbo',
    'শেখতে থাকবি': 'shekhte thakbi',
    'শেখতে থাকবে': 'shekhte thakbe',
    '...        ': '...',
    '...         ': '...',
    'শেখতে থাকবেন': 'shekhte thakben',

    // বোঝা
    'বুঝ': 'bujh',
    'বোঝ': 'bojh',
    'বুঝি': 'bujhi',
    'বুঝিস': 'bujhish',
    'বোঝো': 'bozho',
    'বুঝেন': 'bujhen',
    'বোঝে': 'bozhe',
    'বুঝছি': 'bujhchhi',
    'বুঝছিস': 'bujhchhish',
    'বুঝছো': 'bujhchho',
    'বুঝছেন': 'bujhchhen',
    'বুঝছে': 'bujhchhe',
    'বুঝেছি': 'bujhechhi',
    'বুঝেছিস': 'bujhechhish',
    'বুঝেছো': 'bujhechho',
    'বুঝেছেন': 'bujhechhen',
    'বুঝেছে': 'bujhechhe',
    'বুঝলাম': 'bujhlam',
    'বুঝলি': 'bujhli',
    'বুঝলে': 'bujhle',
    'বুঝলেন': 'bujhlen',
    'বুঝলো': 'bujhlo',
    'বুঝছিলাম': 'bujhchhilam',
    'বুঝছিলি': 'bujhchhili',
    'বুঝছিলে': 'bujchhile',
    'বুঝছিলেন': 'bujhhchilen',
    'বুঝছিল': 'bujchhilo',
    'বুঝেছিলাম': 'bujhechhilam',
    'বুঝেছিলি': 'bujhechhili',
    'বুঝেছিলে': 'bujhechhile',
    'বুঝেছিলেন': 'bujhechhilen',
    'বুঝেছিল': 'bujhechhilo',
    'বুঝতাম': 'bujhtam',
    'বুঝতি': 'bujhti',
    'বুঝতে': 'bujhte',
    'বুঝতেন': 'bujhten',
    'বুঝত': 'bujhto',
    'বুঝবো': 'bujhbo',
    'বুঝবি': 'bujhbi',
    'বুঝবে': 'bujhbe',
    'বুঝবেন': 'bujhben',
    'বুঝতে থাকবো': 'bujhte thakbo',
    '...          ': '...',
    'বুঝতে থাকবি': 'bujhte thakbi',
    '...           ': '...',
    'বুঝতে থাকবে': 'bujhte thakbe',
    '...            ': '...',
    'বুঝতে থাকবেন': 'bujhte thakben',

    // যাওয়া
    'যা': 'ja',
    '게': 'ge',
    'げ': 'ge',
    'গিয়ে': 'giye',
    'যে': 'je',
    'যেতে': 'jete',
    'যাই': 'jai',
    'যাস': 'jash',
    'যাও': 'jao',
    'যান': 'jan',
    'যায়': 'jay',
    'যাচ্ছ': 'jachchh',
    'যাচ্ছি': 'jachchhi',
    'যাচ্ছিস': 'jachchhish',
    'যাচ্ছো': 'jachchho',
    'যাচ্ছেন': 'jachchhen',
    'যাচ্ছে': 'jachchhe',
    'গিয়েছ': 'giyechh',
    'গিয়েছি': 'giyechhi',
    'গিয়েছিস': 'giyechhish',
    'গিয়েছো': 'giyechho',
    'গিয়েছেন': 'giyechhen',
    'গিয়েছে': 'giyechhe',
    'গেলাম': 'gelam',
    'গেলি': 'geli',
    'গেলে': 'gele',
    'গেলেন': 'gelen',
    'গেল': 'gelo',
    'যাচ্ছিল': 'jachchhhilo',
    'যাচ্ছিলাম': 'jachchhilam',
    'যাচ্ছিলি': 'jachchhili',
    'যাচ্ছিলে': 'jachchhile',
    'যাচ্ছিলেন': 'jachchhilen',
    'গিয়েছিল': 'giyechhilo',
    'গিয়েছিলাম': 'giyechhilam',
    'গিয়েছিলি': 'giyechhili',
    'গিয়েছিলে': 'giyechhile',
    'গিয়েছিলেন': 'giyechhilen',
    'যেত': 'jeto',
    'যেতাম': 'jetam',
    'যেতি': 'jeti',
    'যেতেন': 'jeten',
    'যাবো': 'jabo',
    'যাবি': 'jabi',
    'যাবে': 'jabe',
    'যাবেন': 'jaben',
    'যেতে থাকবো': 'jete thakbo',
    'যেতে থাকবি': 'jete thakbi',
    'যেতে থাকবে': 'jete thakbe',
    'যেতে থাকবেন': 'jete thakben',
  };

  if (phraseMap[trimmed]) {
    return phraseMap[trimmed];
  }

  // Handle spaces for multiple words
  if (trimmed.includes(' ')) {
    return trimmed.split(' ').map(w => getPhoneticTranslit(w)).join(' ');
  }

  return transliterateCustom(trimmed);
};

interface VerbData {
  bengali: string;
  stem: string;
  meaning: string;
  translit: string;
  irregular: boolean;
  suppletionNote?: string;
}

const SUPPORTED_ROOTS: VerbData[] = [
  { bengali: 'করা', stem: 'কর', meaning: 'To Do', translit: 'Kora', irregular: false },
  { bengali: 'বলা', stem: 'বল', meaning: 'To Speak / Say', translit: 'Bola', irregular: false },
  { bengali: 'আসা', stem: 'আস', meaning: 'To Come', translit: 'Asha', irregular: false },
  { bengali: 'বোঝা', stem: 'বুঝ', meaning: 'To Understand', translit: 'Bojha', irregular: false },
  { bengali: 'দেখা', stem: 'দেখ', meaning: 'To See / Watch', translit: 'Dekha', irregular: false },
  { bengali: 'লেখা', stem: 'লেখ', meaning: 'To Write', translit: 'Lekha', irregular: false },
  { bengali: 'পড়া', stem: 'পড়', meaning: 'To Read / Study', translit: 'Pora', irregular: false },
  { bengali: 'শেখা', stem: 'শেখ', meaning: 'To Learn', translit: 'Shekha', irregular: false },
  { bengali: 'যাওয়া', stem: 'যা/গে/গিয়ে', meaning: 'To Go', translit: 'Jawa', irregular: true, suppletionNote: 'This is irregular! Present forms use "যা" (ja), Simple Past uses "গে" (ge) -> "গেলাম", Perfect aspects use "গিয়ে" (giye).' }
];

type PersonType = '1' | '2' | '3';
type PolitenessType = 'intimate' | 'familiar' | 'polite';
type TenseType = 'present' | 'past' | 'future';
type AspectType = 'simple' | 'continuous' | 'perfect' | 'habitual';

export default function VerbConjugatorLab({ onGainXP }: VerbConjugatorLabProps) {
  // Input Selection States
  const [selectedVerbIdx, setSelectedVerbIdx] = useState<number>(0);
  const [person, setPerson] = useState<PersonType>('1');
  const [politeness, setPoliteness] = useState<PolitenessType>('familiar');
  const [tense, setTense] = useState<TenseType>('present');
  const [aspect, setAspect] = useState<AspectType>('simple');
  const [customVerbActive, setCustomVerbActive] = useState<boolean>(false);
  const [customStem, setCustomStem] = useState<string>('লেখ');
  const [customMeaning, setCustomMeaning] = useState<string>('To Write');

  // Mini Drill/Game States
  const [drillTarget, setDrillTarget] = useState<{
    verb: VerbData;
    person: PersonType;
    politeness: PolitenessType;
    tense: TenseType;
    aspect: AspectType;
    answerBn: string;
    answerEn: string;
    pronoun: string;
  } | null>(null);
  const [userGuess, setUserGuess] = useState<string>('');
  const [drillFeedback, setDrillFeedback] = useState<{ status: 'idle' | 'correct' | 'incorrect'; message: string }>({ status: 'idle', message: '' });

  const activeVerb = SUPPORTED_ROOTS[selectedVerbIdx];

  // Auto-disable politeness level UI helper if first person is clicked
  useEffect(() => {
    if (person === '1') {
      // First person has no politeness changes in Bengali verb conjugation
    }
  }, [person]);

  // Adjust aspect if habitual past is chosen (since habitual is only valid in Past tense)
  useEffect(() => {
    if (aspect === 'habitual' && tense !== 'past') {
      setAspect('simple');
    }
  }, [tense]);

  // Rule-based Conjugator Engine
  const generateConjugation = (
    verb: VerbData,
    person: PersonType,
    politeness: PolitenessType,
    tense: TenseType,
    aspect: AspectType,
    isCustom: boolean = false
  ) => {
    const stem = isCustom ? customStem.trim() : verb.stem;
    const isJawa = !isCustom && verb.bengali === 'যাওয়া';

    let pronoun = '';
    let pronunciationLabel = '';

    // Get correct pronoun (subject)
    if (person === '1') {
      pronoun = 'আমি (Ami)';
    } else if (person === '2') {
      if (politeness === 'intimate') pronoun = 'তুই (Tui)';
      else if (politeness === 'familiar') pronoun = 'তুমি (Tumi)';
      else pronoun = 'আপনি (Apni)';
    } else {
      if (politeness === 'polite') pronoun = 'তিনি (Tini)';
      else pronoun = 'সে (Shey)';
    }

    // Dynamic Suffix Markers and Stems Logic
    let calculatedBn = '';
    let formulaStem = stem;
    let formulaMarker = '';
    let formulaEnding = '';

    if (isJawa) {
      if (tense === 'present') {
        if (aspect === 'simple') {
          formulaStem = 'যা';
          if (person === '1') { calculatedBn = 'যাই'; formulaEnding = 'ই'; }
          else if (person === '2') {
            if (politeness === 'intimate') { calculatedBn = 'যাস'; formulaEnding = 'স'; }
            else if (politeness === 'familiar') { calculatedBn = 'যাও'; formulaEnding = 'ও'; }
            else { calculatedBn = 'যান'; formulaEnding = 'ন'; }
          } else {
            if (politeness === 'polite') { calculatedBn = 'যান'; formulaEnding = 'ন'; }
            else { calculatedBn = 'যায়'; formulaEnding = 'য়'; }
          }
        } else if (aspect === 'continuous') {
          formulaStem = 'যা';
          formulaMarker = 'চ্ছ';
          const end = getContinuousEnding(person, politeness);
          calculatedBn = 'যাচ্ছ' + end.bn;
          formulaEnding = end.bn;
        } else { // present perfect
          formulaStem = 'গিয়ে';
          formulaMarker = 'ছ';
          const end = getPerfectEnding(person, politeness);
          calculatedBn = 'গিয়েছ' + end.bn;
          formulaEnding = end.bn;
        }
      } else if (tense === 'past') {
        if (aspect === 'simple') {
          formulaStem = 'গে';
          formulaMarker = 'ল';
          const end = getPastEnding(person, politeness);
          calculatedBn = 'গে' + 'ল' + end.bn;
          formulaEnding = end.bn;
        } else if (aspect === 'continuous') {
          formulaStem = 'যা';
          formulaMarker = 'চ্ছিল';
          const end = getPastEnding(person, politeness);
          calculatedBn = 'যাচ্ছিল' + end.bn;
          formulaEnding = end.bn;
        } else if (aspect === 'perfect') {
          formulaStem = 'গিয়ে';
          formulaMarker = 'ছিল';
          const end = getPastEnding(person, politeness);
          calculatedBn = 'গিয়েছিল' + end.bn;
          formulaEnding = end.bn;
        } else { // habitual
          formulaStem = 'যে';
          formulaMarker = 'ত';
          const end = getPastEnding(person, politeness);
          calculatedBn = 'যেত' + end.bn;
          formulaEnding = end.bn;
        }
      } else { // future
        if (aspect === 'simple') {
          formulaStem = 'যা';
          formulaMarker = 'ব';
          const end = getFutureEnding(person, politeness);
          calculatedBn = 'যা' + (person === '1' ? 'বো' : ('বে' + end.bn));
          if (person === '1') formulaEnding = 'বো';
          else if (person === '2' && politeness === 'intimate') { calculatedBn = 'যাবি'; formulaEnding = 'ি'; }
          else { formulaEnding = end.bn; }
        } else { // future continuous
          formulaStem = 'যেতে';
          formulaMarker = 'থাক';
          const baseEnd = getFutureEnding(person, politeness);
          let extra = person === '1' ? 'বো' : ('বে' + baseEnd.bn);
          if (person === '2' && politeness === 'intimate') extra = 'বি';
          calculatedBn = 'যেতে থাক' + extra;
          formulaEnding = extra;
        }
      }
    } else {
      // Regular Consonant Stem Conjugation (e.g. কর, বল, দেখ, লেখ)
      // Check vowel harmony shifts (e.g. বোঝা/বুঝ, দেখা/দেখ)
      let currentStem = stem;
      
      // Vowel Harmony: বুঝ shifts to বোঝ, শেখ shifts to শেখ etc. in some forms
      // General rule: 1st person or Continuous forms often keep narrow vowel (u/i) while 2nd/3rd fam/intimate can shift to (o/e)
      
      if (tense === 'present') {
        if (aspect === 'simple') {
          if (person === '1') {
            calculatedBn = currentStem + 'ি';
            formulaEnding = 'ি';
          } else if (person === '2') {
            if (politeness === 'intimate') {
              calculatedBn = currentStem + 'িস';
              formulaEnding = 'িস';
            } else if (politeness === 'familiar') {
              // Harmony check: e.g. কর -> করো, বল -> বলো
              const mutated = applyVowelShiftFamiliar(currentStem);
              calculatedBn = mutated + 'ো';
              formulaEnding = 'ো';
            } else {
              calculatedBn = currentStem + 'েন';
              formulaEnding = 'েন';
            }
          } else {
            if (politeness === 'polite') {
              calculatedBn = currentStem + 'েন';
              formulaEnding = 'েন';
            } else {
              const mutated = applyVowelShiftFamiliar(currentStem);
              calculatedBn = mutated + 'ে';
              formulaEnding = 'ে';
            }
          }
        } else if (aspect === 'continuous') {
          formulaMarker = 'ছি / ছ';
          const endDetails = getContinuousEnding(person, politeness);
          calculatedBn = currentStem + endDetails.full;
          formulaEnding = endDetails.full;
        } else { // present perfect
          formulaMarker = 'েছি / েছ';
          const endDetails = getPerfectEnding(person, politeness);
          calculatedBn = currentStem + endDetails.full;
          formulaEnding = endDetails.full;
        }
      } else if (tense === 'past') {
        if (aspect === 'simple') {
          formulaMarker = 'ল';
          const end = getPastEnding(person, politeness);
          calculatedBn = currentStem + 'ল' + end.bn;
          formulaEnding = 'ল' + end.bn;
        } else if (aspect === 'continuous') {
          formulaMarker = 'ছিলাম / ছিল';
          const end = getPastEnding(person, politeness);
          calculatedBn = currentStem + 'ছিল' + end.bn;
          formulaEnding = 'ছিল' + end.bn;
        } else if (aspect === 'perfect') {
          formulaMarker = 'েছিলাম / েছিল';
          const end = getPastEnding(person, politeness);
          calculatedBn = currentStem + 'েছিল' + end.bn;
          formulaEnding = 'েছিল' + end.bn;
        } else { // habitual
          formulaMarker = 'ত';
          const end = getPastEnding(person, politeness);
          // Habitual ends with -t + ending
          calculatedBn = currentStem + 'ত' + end.bn;
          formulaEnding = 'ত' + end.bn;
        }
      } else { // future
        if (aspect === 'simple') {
          formulaMarker = 'ব';
          const end = getFutureEnding(person, politeness);
          if (person === '1') {
            calculatedBn = currentStem + 'বো';
            formulaEnding = 'বো';
          } else if (person === '2' && politeness === 'intimate') {
            calculatedBn = currentStem + 'বি';
            formulaEnding = 'বি';
          } else {
            calculatedBn = currentStem + 'বে' + end.bn;
            formulaEnding = 'বে' + end.bn;
          }
        } else { // future continuous (verb + -te thakbo)
          formulaMarker = 'তে থাক';
          const baseEnd = getFutureEnding(person, politeness);
          let extra = person === '1' ? 'বো' : ('বে' + baseEnd.bn);
          if (person === '2' && politeness === 'intimate') extra = 'বি';
          calculatedBn = currentStem + 'তে থাক' + extra;
          formulaEnding = 'তে থাক' + extra;
        }
      }
    }

    // Generate readable translation helper
    const verbLabelEn = isCustom ? customMeaning : verb.meaning;
    const pronounEn = person === '1' ? 'I' : 
                      person === '2' ? (politeness === 'intimate' ? 'You (intimate)' : politeness === 'familiar' ? 'You (familiar)' : 'You (formal)') :
                      (politeness === 'polite' ? 'He/She (polite)' : 'He/She (familiar)');
    
    let tenseAspectLabel = `${aspect} ${tense}`;
    if (tense === 'past' && aspect === 'habitual') tenseAspectLabel = 'habitual past';

    const resultTr = getPhoneticTranslit(calculatedBn);
    const stemTr = getPhoneticTranslit(formulaStem);
    const endingTr = formulaEnding ? getPhoneticTranslit(formulaEnding) : '';

    return {
      pronoun,
      pronounLabel: pronounEn,
      result: calculatedBn,
      resultTr,
      stem: formulaStem,
      stemTr,
      marker: formulaMarker,
      ending: formulaEnding,
      endingTr,
      tenseLabel: tenseAspectLabel,
      verbEnglish: verbLabelEn
    };
  };

  const applyVowelShiftFamiliar = (stem: string) => {
    // General Bengali vowel harmony shifts
    if (stem === 'বুঝ') return 'বোঝ';
    if (stem === 'শুন') return 'শোন';
    if (stem === 'উঠ') return 'ওঠ';
    return stem;
  };

  // Suffix Helpers
  const getContinuousEnding = (p: PersonType, pol: PolitenessType) => {
    if (p === '1') return { bn: 'ি', full: 'ছি' };
    if (p === '2') {
      if (pol === 'intimate') return { bn: 'িস', full: 'ছিস' };
      if (pol === 'familiar') return { bn: 'ো', full: 'ছো' };
      return { bn: 'েন', full: 'ছেন' };
    }
    // Person 3
    if (pol === 'polite') return { bn: 'েন', full: 'ছেন' };
    return { bn: 'ে', full: 'ছে' };
  };

  const getPerfectEnding = (p: PersonType, pol: PolitenessType) => {
    if (p === '1') return { bn: 'ি', full: 'েছি' };
    if (p === '2') {
      if (pol === 'intimate') return { bn: 'িস', full: 'েছিস' };
      if (pol === 'familiar') return { bn: 'ো', full: 'েছো' };
      return { bn: 'েন', full: 'েছেন' };
    }
    // Person 3
    if (pol === 'polite') return { bn: 'েন', full: 'েছেন' };
    return { bn: 'ে', full: 'েছে' };
  };

  const getPastEnding = (p: PersonType, pol: PolitenessType) => {
    if (p === '1') return { bn: 'াম', en: 'am' };
    if (p === '2') {
      if (pol === 'intimate') return { bn: 'ি', en: 'i' };
      if (pol === 'familiar') return { bn: 'ে', en: 'e' };
      return { bn: 'েন', en: 'en' };
    }
    if (pol === 'polite') return { bn: 'েন', en: 'en' };
    return { bn: 'ো', en: 'o' }; // e.g. করলো
  };

  const getFutureEnding = (p: PersonType, pol: PolitenessType) => {
    if (p === '1') return { bn: 'ো', en: 'o' };
    if (p === '2') {
      if (pol === 'intimate') return { bn: 'ি', en: 'i' };
      if (pol === 'familiar') return { bn: 'ে', en: 'e' };
      return { bn: 'েন', en: 'en' };
    }
    if (pol === 'polite') return { bn: 'েন', en: 'en' };
    return { bn: 'ে', en: 'e' };
  };

  const activeConjugation = generateConjugation(activeVerb, person, politeness, tense, aspect, customVerbActive);

  // Generate a random conjugation drill
  const initRandomDrill = () => {
    const randomVerb = SUPPORTED_ROOTS[Math.floor(Math.random() * SUPPORTED_ROOTS.length)];
    const randomPerson = (['1', '2', '3'] as PersonType[])[Math.floor(Math.random() * 3)];
    const randomPoliteness = (['intimate', 'familiar', 'polite'] as PolitenessType[])[Math.floor(Math.random() * 3)];
    const randomTense = (['present', 'past', 'future'] as TenseType[])[Math.floor(Math.random() * 3)];
    
    // Choose aspect safely
    let randomAspect: AspectType = 'simple';
    const aspectPool: AspectType[] = ['simple', 'continuous', 'perfect'];
    if (randomTense === 'past') aspectPool.push('habitual');
    randomAspect = aspectPool[Math.floor(Math.random() * aspectPool.length)];

    const result = generateConjugation(randomVerb, randomPerson, randomPoliteness, randomTense, randomAspect, false);

    setDrillTarget({
      verb: randomVerb,
      person: randomPerson,
      politeness: randomPoliteness,
      tense: randomTense,
      aspect: randomAspect,
      answerBn: result.result,
      answerEn: `${result.pronounLabel} ${result.tenseLabel} of "${randomVerb.meaning}"`,
      pronoun: result.pronoun.split(' ')[0]
    });
    setUserGuess('');
    setDrillFeedback({ status: 'idle', message: '' });
  };

  const checkDrillAnswer = () => {
    if (!drillTarget) return;
    const cleanGuess = userGuess.trim();
    const isCorrect = cleanGuess === drillTarget.answerBn;

    if (isCorrect) {
      setDrillFeedback({
        status: 'correct',
        message: `✨ Marvelous! "${drillTarget.pronoun} ${cleanGuess}" (${getPhoneticTranslit(drillTarget.pronoun)} ${getPhoneticTranslit(cleanGuess)}) is the perfect conjugation.`
      });
      onGainXP(15, `Succeeded Verb Conjugator Sandbox Quest: +15 XP`);
    } else {
      setDrillFeedback({
        status: 'incorrect',
        message: `💡 Give it another try! Clue: Suffix requires stem "${drillTarget.verb.stem}" (${getPhoneticTranslit(drillTarget.verb.stem)}) formatted to tense "${drillTarget.tense} (${drillTarget.aspect})". Correct answer is: ${drillTarget.answerBn} (${getPhoneticTranslit(drillTarget.answerBn)})`
      });
    }
  };

  useEffect(() => {
    initRandomDrill();
  }, []);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-sm space-y-6">
      
      {/* Title */}
      <div className="border-b border-slate-100 pb-4">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-mono font-bold tracking-widest uppercase mb-1">
          <Settings className="w-3.5 h-3.5 text-blue-550" />
          CONJUGATION ARCHITECTURE
        </span>
        <h4 className="font-extrabold text-base text-slate-805 leading-tight">
          Interactive Parameter Conjugation Engine
        </h4>
        <p className="text-xs text-slate-550 mt-1 leading-relaxed">
          Configure grammatical parameters recursively to study how tense, aspect, person, and social respect modify raw verb stems.
        </p>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Parameters Dial Dial */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Custom Switch Tab */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setCustomVerbActive(false)}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                !customVerbActive ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              Conversational Roots
            </button>
            <button
              onClick={() => setCustomVerbActive(true)}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                customVerbActive ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              Custom Regular Verb (Sandbox)
            </button>
          </div>

          {/* Verb Selector */}
          {!customVerbActive ? (
            <div className="space-y-1.5">
              <label htmlFor="lab-verb-select" className="block text-[10px] uppercase font-mono font-black text-slate-400 tracking-wide">
                1. Choose Core Verb
              </label>
              <select
                id="lab-verb-select"
                value={selectedVerbIdx}
                onChange={(e) => setSelectedVerbIdx(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-250/70 p-2.5 rounded-xl text-xs font-bold focus:bg-white text-slate-800 cursor-pointer"
              >
                {SUPPORTED_ROOTS.map((v, index) => (
                  <option key={v.bengali} value={index}>
                    {v.bengali} | {v.translit} ({v.meaning})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="block text-[9px] uppercase font-mono font-black text-slate-400">Custom Stem Parameters</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="custom-stem-input" className="block text-[9px] font-bold text-slate-500 mb-1">Bengali stem (e.g. লেখ)</label>
                  <input
                    id="custom-stem-input"
                    type="text"
                    value={customStem}
                    onChange={(e) => setCustomStem(e.target.value)}
                    className="w-full bg-white border border-slate-250 p-2 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label htmlFor="custom-meaning-input" className="block text-[9px] font-bold text-slate-500 mb-1">English meaning</label>
                  <input
                    id="custom-meaning-input"
                    type="text"
                    value={customMeaning}
                    onChange={(e) => setCustomMeaning(e.target.value)}
                    className="w-full bg-white border border-slate-250 p-2 rounded-lg text-xs font-bold"
                  />
                </div>
              </div>
              <p className="text-[10px] text-slate-500">
                Type any regular consonant-ending stem. The generator will run a suffix analysis using Bengali morphological syntax rules.
              </p>
            </div>
          )}

          {/* Person Selector */}
          <div className="space-y-1.5">
            <span className="block text-[10px] uppercase font-mono font-black text-slate-400 tracking-wide">
              2. Select Person
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { id: '1', label: '1st Person', pronoun: 'I / We' },
                { id: '2', label: '2nd Person', pronoun: 'You' },
                { id: '3', label: '3rd Person', pronoun: 'He/She/They' }
              ] as const).map(pItem => (
                <button
                  key={pItem.id}
                  onClick={() => setPerson(pItem.id)}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    person === pItem.id
                      ? 'bg-slate-900 border-slate-950 text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <strong className="block text-xs leading-tight">{pItem.label}</strong>
                  <span className="text-[9px] opacity-75">{pItem.pronoun}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Politeness / Respect Selector (disabled if 1st person) */}
          <div className="space-y-1.5 opacity-100 transition-opacity">
            <span className="block text-[10px] uppercase font-mono font-black text-slate-400 tracking-wide flex justify-between">
              <span>3. Honorific Respect Level</span>
              {person === '1' && <span className="text-amber-600 lowercase font-mono text-[9px] normal-case">Not applicable for First Person</span>}
            </span>
            <div className={`grid grid-cols-3 gap-1.5 ${person === '1' ? 'pointer-events-none opacity-50' : ''}`}>
              {([
                { id: 'intimate', label: 'Intimate', text: 'Tui / তুই' },
                { id: 'familiar', label: 'Familiar', text: 'Tumi / তুমি' },
                { id: 'polite', label: 'Polite / Formal', text: 'Apni / আপনি' }
              ] as const).map(polItem => {
                // Adjust for 3rd person polite bounds if needed
                let labelText: string = polItem.text;
                if (person === '3') {
                  if (polItem.id === 'intimate') return null; // intimate is rarely distinct conjugations for 3rd person from familiar, but let's hide or merge
                  if (polItem.id === 'familiar') labelText = 'Shey / সে';
                  if (polItem.id === 'polite') labelText = 'Tini / তিনি';
                }
                const isSelected = politeness === polItem.id;
                return (
                  <button
                    key={polItem.id}
                    onClick={() => setPoliteness(polItem.id)}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      person === '3' ? 'col-span-1.5 col-span-1' : ''
                    } ${
                      isSelected
                        ? 'bg-slate-905 bg-slate-900 border-slate-950 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <strong className="block text-xs leading-none">{polItem.label}</strong>
                    <span className="text-[10px] font-mono leading-none mt-1.5 block opacity-80">{labelText}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tense Selector */}
          <div className="space-y-1.5">
            <span className="block text-[10px] uppercase font-mono font-black text-slate-400 tracking-wide">
              4. Choose Timeline Tense
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { id: 'present', label: 'Present', flag: 'ছ (ch)' },
                { id: 'past', label: 'Past', flag: 'ল (l)' },
                { id: 'future', label: 'Future', flag: 'ব (b)' }
              ] as const).map(tVal => (
                <button
                  key={tVal.id}
                  onClick={() => setTense(tVal.id)}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    tense === tVal.id
                      ? 'bg-slate-900 border-slate-950 text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <strong className="block text-xs leading-none">{tVal.label}</strong>
                  <span className="text-[9px] text-amber-500 font-mono mt-1.5 block leading-none">{tVal.flag} Clue</span>
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Selector */}
          <div className="space-y-1.5">
            <span className="block text-[10px] uppercase font-mono font-black text-slate-400 tracking-wide">
              5. Grammatical Aspect Detail
            </span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
              {[
                { id: 'simple', label: 'Simple' },
                { id: 'continuous', label: 'Continuous' },
                { id: 'perfect', label: 'Perfect' },
                { id: 'habitual', label: 'Habitual' }
              ].map(asp => {
                const isHabitual = asp.id === 'habitual';
                const isPastTense = tense === 'past';
                const disabled = isHabitual && !isPastTense;

                return (
                  <button
                    key={asp.id}
                    disabled={disabled}
                    onClick={() => setAspect(asp.id as AspectType)}
                    className={`p-2 rounded-xl border text-center transition-all text-xs cursor-pointer ${
                      disabled ? 'opacity-35 pointer-events-none bg-slate-50 border-slate-100 text-slate-400' : ''
                    } ${
                      aspect === asp.id
                        ? 'bg-slate-900 border-slate-950 text-white shadow-sm font-extrabold'
                        : 'bg-white border-slate-200 text-slate-750 hover:bg-slate-50'
                    }`}
                  >
                    <span>{asp.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Side: Construction Output Screen */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Display Output Terminal */}
          <div className="bg-slate-50 border border-slate-205 rounded-3xl p-5 flex flex-col justify-between min-h-[440px] shadow-sm">
            <div className="space-y-4">
              
              <div className="border-b border-slate-250 pb-2 flex justify-between items-center bg-slate-100/30 p-2.5 rounded-xl">
                <div>
                  <span className="text-[8px] uppercase font-mono font-bold tracking-widest text-slate-400">Morphology Equation</span>
                  <h5 className="text-xs font-bold text-slate-700 mt-0.5">Automated Structural Generation</h5>
                </div>
                <div className="bg-white/80 backdrop-blur-sm shadow-xs border border-slate-200 text-[10px] font-mono font-bold px-2 py-1 rounded">
                  Root Stem: "{activeConjugation.stem}" ({activeConjugation.stemTr})
                </div>
              </div>

              {/* Formula block equations */}
              <div className="bg-white border border-slate-200/60 p-5 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center space-y-4 font-sans">
                
                {/* Visual Math formula addition of suffix cards */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-500 font-mono select-none">
                  <div className="bg-slate-150 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 font-sans text-slate-805 flex flex-col items-center">
                    <span className="text-[9px] block opacity-50 uppercase tracking-wide">Pronoun</span>
                    <strong>{activeConjugation.pronoun.split(' ')[0]}</strong>
                    <span className="text-[10px] text-slate-500 font-semibold font-mono">({getPhoneticTranslit(activeConjugation.pronoun.split(' ')[0])})</span>
                  </div>
                  <span className="font-extrabold text-slate-400 text-sm md:text-base">+</span>
                  <div className="bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 text-emerald-800 font-sans flex flex-col items-center">
                    <span className="text-[10px] block opacity-50 uppercase tracking-wide">Root Stem</span>
                    <strong>{activeConjugation.stem}</strong>
                    <span className="text-[10px] text-emerald-600 font-semibold font-mono">({activeConjugation.stemTr})</span>
                  </div>
                  {activeConjugation.ending && (
                    <>
                      <span className="font-extrabold text-slate-400 text-sm md:text-base">+</span>
                      <div className="bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-150 text-indigo-700 flex flex-col items-center">
                        <span className="text-[9px] block opacity-50 uppercase tracking-wide">Ending</span>
                        <strong>-{activeConjugation.ending}</strong>
                        <span className="text-[10px] text-indigo-600 font-semibold font-mono">(-{activeConjugation.endingTr})</span>
                      </div>
                    </>
                  )}
                  <span className="font-extrabold text-slate-400 text-sm md:text-base">=</span>
                </div>

                {/* Final Conjugation Result */}
                <div className="text-center space-y-1">
                  <span className="text-[9px] block uppercase font-mono font-black tracking-widest text-slate-400">Calculated Output Speech</span>
                  <p className="text-3xl md:text-4.5xl font-black text-slate-805 font-sans tracking-wide">
                    {activeConjugation.pronoun.split(' ')[0]} {activeConjugation.result}
                  </p>
                  <p className="text-sm font-semibold text-emerald-800 font-mono italic">
                    Pronunciation: /{getPhoneticTranslit(activeConjugation.pronoun.split(' ')[0])} {activeConjugation.resultTr}/
                  </p>
                  <p className="text-xs text-slate-550 pt-1">
                    English meaning: <strong className="text-slate-750">"{activeConjugation.pronounLabel} {activeConjugation.tenseLabel} of '{activeConjugation.verbEnglish}'"</strong>
                  </p>
                </div>

              </div>

              {/* Informative Rule Insights */}
              <div className="bg-blue-50/50 border border-blue-150 rounded-2xl p-4 flex gap-3 text-xs leading-normal font-sans">
                <Compass className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-slate-800 block">Suffix Grammatical Marker Nuance</span>
                  <p className="text-[11px] text-slate-600">
                    {tense === 'present' && `Present Simple uses native direct endings. Present Continuous anchors using the marker -ch (${activeConjugation.ending?.includes('ছ') ? 'ছ' : 'ছ'}), which is highly conversational.`}
                    {tense === 'past' && `Notice the letter "-l" (${activeConjugation.ending?.includes('ল') ? 'ল' : 'ল'}) inserted inside your ending? "L" is the universal historical flag for Bengali past simple and continuous formulations.`}
                    {tense === 'future' && `Notice the letter "-b" (ব) inserted inside the verb? "B" is the strict marker for future tense intentions across all subject ranges.`}
                  </p>
                </div>
              </div>

              {/* If irregular is active */}
              {activeVerb.irregular && !customVerbActive && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed font-sans flex items-start gap-2">
                  <Flame className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <strong>Irregular Suppletion Shift alert:</strong> {activeVerb.suppletionNote}
                  </div>
                </div>
              )}

            </div>

            {/* Speaking voice utility wrapper */}
            <div className="pt-4 border-t border-slate-200">
              <button
                id="speak-conjugation-generator-btn"
                onClick={() => speakBengali(`${activeConjugation.pronoun.split(' ')[0]} ${activeConjugation.result}`)}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <Volume2 className="w-4.5 h-4.5 text-amber-400" />
                <span>Hear Synthesized Output Speech</span>
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* Checkpoint Challenge Sandbox section */}
      {drillTarget && (
        <div className="border border-slate-200 rounded-3xl p-5 bg-gradient-to-br from-slate-900 to-indigo-950 text-white space-y-4 shadow-sm animate-fadeIn">
          
          <div className="flex justify-between items-start border-b border-indigo-900/60 pb-3">
            <div className="space-y-0.5">
              <span className="text-[9px] tracking-widest uppercase font-mono font-bold text-amber-400 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 animate-bounce fill-amber-400" />
                CONJUGATION MASTERY CHALLENGE
              </span>
              <h5 className="text-sm font-extrabold text-slate-100">Prove Your Suffix Synthesising Prowess</h5>
            </div>
            <button
              onClick={initRandomDrill}
              className="px-2.5 py-1 text-[10px] font-bold bg-white/10 hover:bg-white/20 transition-all rounded-lg select-none cursor-pointer border border-white/5"
            >
              Skip / Roll New Verb
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            
            <div className="md:col-span-6 space-y-2 font-sans bg-indigo-950/40 p-4 rounded-xl border border-indigo-900/40">
              <span className="text-[10px] font-mono uppercase text-slate-400">Target Requirements:</span>
              <p className="text-[12.5px] leading-relaxed">
                Conjugate the root verb <strong className="text-amber-300 font-sans">"{drillTarget.verb.bengali} | {drillTarget.verb.translit}"</strong> ({drillTarget.verb.meaning}) to match:
              </p>
              <div className="flex flex-wrap gap-2 pt-1 font-mono text-[10px]">
                <span className="bg-indigo-900 px-2 py-0.5 rounded text-indigo-200 border border-indigo-800">
                  Pronoun Subject: {drillTarget.pronoun} ({getPhoneticTranslit(drillTarget.pronoun)})
                </span>
                <span className="bg-indigo-900 px-2 py-0.5 rounded text-indigo-200 border border-indigo-800">
                  Tense Aspect: {drillTarget.tense} {drillTarget.aspect}
                </span>
                <span className="bg-indigo-900 px-2 py-0.5 rounded text-indigo-400 border border-indigo-800">
                  Politeness: {drillTarget.politeness}
                </span>
              </div>
            </div>

            <div className="md:col-span-6 space-y-3">
              <div className="flex gap-2.5 items-center">
                <span className="text-base font-bold font-mono text-slate-350 flex items-center gap-1">
                  <span>{drillTarget.pronoun}</span>
                  <span className="text-xs opacity-60">({getPhoneticTranslit(drillTarget.pronoun)})</span>
                </span>
                <div className="relative flex-1">
                  <input
                    id="lab-drill-guess-input"
                    type="text"
                    value={userGuess}
                    disabled={drillFeedback.status === 'correct'}
                    onChange={(e) => setUserGuess(e.target.value)}
                    placeholder="Type Bengali conjugated ending (e.g. করি)"
                    className="w-full bg-slate-800/80 border border-slate-700 font-sans font-bold text-sm px-3.5 py-2.5 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  {drillFeedback.status === 'correct' && (
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-450 font-bold text-xs flex items-center gap-1 text-emerald-400">
                      <Check className="w-4.5 h-4.5" /> Core Synthesised
                    </span>
                  )}
                </div>
              </div>

              {drillFeedback.status !== 'idle' && (
                <div className={`p-3 rounded-xl border text-[11px] leading-relaxed ${
                  drillFeedback.status === 'correct'
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-250 text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
                } animate-fadeIn`}>
                  <strong>{drillFeedback.status === 'correct' ? '🎉 Superb! +15 XP' : '💡 Conjugation Clue'}</strong>
                  <p className="mt-0.5">{drillFeedback.message}</p>
                </div>
              )}

              <div className="flex gap-2">
                {drillFeedback.status !== 'correct' ? (
                  <button
                    onClick={checkDrillAnswer}
                    disabled={!userGuess}
                    className="w-full bg-emerald-600 hover:bg-emerald-555 hover:bg-emerald-500 text-white font-extrabold text-xs py-2.5 rounded-xl transition-all font-sans cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    Confirm Synced Ending
                  </button>
                ) : (
                  <button
                    onClick={initRandomDrill}
                    className="w-full bg-white text-slate-900 hover:bg-slate-100 font-extrabold text-xs py-2.5 rounded-xl transition-all font-sans cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    Load Next Quest Challenge ➔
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
