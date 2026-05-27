/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Word, Sentence, GrammarLesson, ReadingUnit, Achievement } from '../types';

export const INITIAL_WORDS: Word[] = [
  // Greetings
  {
    id: 'w1',
    bengali: 'হ্যালো',
    translit: 'Hêllō / Hello',
    english: 'Hello (General greeting)',
    category: 'Greetings',
    difficulty: 'Beginner',
    exampleBn: 'হ্যালো, আপনি কেমন আছেন?',
    exampleTranslit: 'Hêllō, apni kemôn achen?',
    exampleEn: 'Hello, how are you (formal)?',
    tags: ['social', 'greeting']
  },
  {
    id: 'w2',
    bengali: 'আসসালামু আলাইকুম',
    translit: 'Assalamu Alaikum',
    english: 'Hello / Peace be upon you (Muslim greeting)',
    category: 'Greetings',
    difficulty: 'Beginner',
    exampleBn: 'আসসালামু আলাইকুম ভাই, কেমন আছেন?',
    exampleTranslit: 'Assalamu alaikum bhai, kemôn achen?',
    exampleEn: 'Peace be upon you brother, how are you?',
    tags: ['social', 'greeting']
  },
  {
    id: 'w3',
    bengali: 'ধন্যবাদ',
    translit: 'Dhōnnōbad',
    english: 'Thank you',
    category: 'Greetings',
    difficulty: 'Beginner',
    exampleBn: 'সাহায্যের জন্য আপনাকে অনেক ধন্যবাদ।',
    exampleTranslit: 'Sahajjer jōnnō apnake Onek dhōnnōbad.',
    exampleEn: 'Thank you very much for your help.',
    tags: ['courtesy', 'essential']
  },
  {
    id: 'w4',
    bengali: 'স্বাগতম',
    translit: 'Shagōtōm',
    english: 'Welcome',
    category: 'Greetings',
    difficulty: 'Beginner',
    exampleBn: 'আমাদের বাড়িতে আপনাদের স্বাগতম।',
    exampleTranslit: 'Amader barite apnader shagōtōm.',
    exampleEn: 'Welcome to our home.',
    tags: ['courtesy', 'greeting']
  },
  {
    id: 'w5',
    bengali: 'শুভ সকাল',
    translit: 'Shubhō shōkal',
    english: 'Good morning',
    category: 'Greetings',
    difficulty: 'Beginner',
    exampleBn: 'শুভ সকাল! আজ ওয়েদার খুব ভালো।',
    exampleTranslit: 'Shubhō shōkal! Aj weather khub bhalo.',
    exampleEn: 'Good morning! The weather is very good today.',
    tags: ['greeting', 'time']
  },

  // Family
  {
    id: 'w6',
    bengali: 'মা',
    translit: 'Ma',
    english: 'Mother',
    category: 'Family',
    difficulty: 'Beginner',
    exampleBn: 'আমার মা খুব সুন্দর রান্না করেন।',
    exampleTranslit: 'Amar ma khub shundōr ranna kōren.',
    exampleEn: 'My mother cooks very beautifully.',
    tags: ['relationships', 'family']
  },
  {
    id: 'w7',
    bengali: 'বাবা',
    translit: 'Baba',
    english: 'Father',
    category: 'Family',
    difficulty: 'Beginner',
    exampleBn: 'আমার বাবা অফিসে গেছেন।',
    exampleTranslit: 'Amar baba office-e gechen.',
    exampleEn: 'My father has gone to the office.',
    tags: ['relationships', 'family']
  },
  {
    id: 'w8',
    bengali: 'ভাই',
    translit: 'Bhai',
    english: 'Brother',
    category: 'Family',
    difficulty: 'Beginner',
    exampleBn: 'আমার একটি বড় ভাই আছে।',
    exampleTranslit: 'Amar ekṭi bōṛō bhai ache.',
    exampleEn: 'I have an older brother.',
    tags: ['relationships', 'family']
  },
  {
    id: 'w9',
    bengali: 'বোন',
    translit: 'Bon',
    english: 'Sister',
    category: 'Family',
    difficulty: 'Beginner',
    exampleBn: 'তোমার বোন কি ছাত্র?',
    exampleTranslit: 'Tomar bon ki chatro?',
    exampleEn: 'Is your sister a student?',
    tags: ['relationships', 'family']
  },

  // Food
  {
    id: 'w10',
    bengali: 'ভাত',
    translit: 'Bhat',
    english: 'Rice (cooked)',
    category: 'Food',
    difficulty: 'Beginner',
    exampleBn: 'আমি প্রতিদিন দুপুরে ভাত খাই।',
    exampleTranslit: 'Ami protidin dupure bhat khai.',
    exampleEn: 'I eat rice every afternoon.',
    tags: ['eat', 'meal', 'essential']
  },
  {
    id: 'w11',
    bengali: 'জল / পানি',
    translit: 'Jol / Pani',
    english: 'Water',
    category: 'Food',
    difficulty: 'Beginner',
    exampleBn: 'আমাকে এক গ্লাস পানি দিন, প্লিজ।',
    exampleTranslit: 'Amake ek glass pani din, please.',
    exampleEn: 'Give me a glass of water, please.',
    tags: ['drink', 'essential']
  },
  {
    id: 'w12',
    bengali: 'মাছ',
    translit: 'Mach',
    english: 'Fish',
    category: 'Food',
    difficulty: 'Beginner',
    exampleBn: 'বাঙালিরা মাছ খেতে খুব ভালোবাসে।',
    exampleTranslit: 'Bangalirra mach khete khub bhalobashe.',
    exampleEn: 'Bengalis love eating fish very much.',
    tags: ['eat', 'cuisine']
  },
  {
    id: 'w13',
    bengali: 'মিষ্টি',
    translit: 'Mishti',
    english: 'Sweets / Sweet',
    category: 'Food',
    difficulty: 'Intermediate',
    exampleBn: 'বাংলাদেশের রসগোল্লা প্রচণ্ড মিষ্টি।',
    exampleTranslit: 'Bangladesher roshogolla prochōṇḍo mishti.',
    exampleEn: "Bangladesh's Roshogolla is extremely sweet.",
    tags: ['eat', 'dessert']
  },

  // Travel & Transportation
  {
    id: 'w14',
    bengali: 'রাস্তা',
    translit: 'Rasta',
    english: 'Road / Street',
    category: 'Travel',
    difficulty: 'Beginner',
    exampleBn: 'এই রাস্তাটি ঢাকা যায়।',
    exampleTranslit: 'Ei rastati Dhaka jay.',
    exampleEn: 'This road goes to Dhaka.',
    tags: ['direction', 'navigation']
  },
  {
    id: 'w15',
    bengali: 'কোথায়',
    translit: 'Kothay',
    english: 'Where',
    category: 'Travel',
    difficulty: 'Beginner',
    exampleBn: 'নিকটবর্তী রেল স্টেশনটি কোথায়?',
    exampleTranslit: 'Nikoṭborti rail station-ti kothay?',
    exampleEn: 'Where is the nearest railway station?',
    tags: ['question', 'essential']
  },
  {
    id: 'w16',
    bengali: 'কত',
    translit: 'Koto',
    english: 'How much / How many',
    category: 'Shopping',
    difficulty: 'Beginner',
    exampleBn: 'এই জামাটির দাম কত?',
    exampleTranslit: 'Ei jamatir dam koto?',
    exampleEn: 'How much is the price of this shirt?',
    tags: ['question', 'shopping']
  },
  {
    id: 'w17',
    bengali: 'রিকশা',
    translit: 'Riksha',
    english: 'Rickshaw',
    category: 'Transportation',
    difficulty: 'Beginner',
    exampleBn: 'আমরা রিকশা করে বাজারে যাব।',
    exampleTranslit: 'Amra riksha kore bajare jabo.',
    exampleEn: 'We will go to the market by rickshaw.',
    tags: ['vehicle', 'culture']
  },

  // Time & Numbers
  {
    id: 'w18',
    bengali: 'এক',
    translit: 'Ek',
    english: 'One (1)',
    category: 'Numbers',
    difficulty: 'Beginner',
    exampleBn: 'আমাকে মাত্র এক দিন সময় দিন।',
    exampleTranslit: 'Amake matro ek din somoy din.',
    exampleEn: 'Give me only one day of time.',
    tags: ['number', 'counting']
  },
  {
    id: 'w19',
    bengali: 'দুই',
    translit: 'Dui',
    english: 'Two (2)',
    category: 'Numbers',
    difficulty: 'Beginner',
    exampleBn: 'এখানে দুটি আম আছে।',
    exampleTranslit: 'Ekhane duṭi am ache.',
    exampleEn: 'There are two mangoes here.',
    tags: ['number', 'counting']
  },
  {
    id: 'w20',
    bengali: 'তিন',
    translit: 'Tin',
    english: 'Three (3)',
    category: 'Numbers',
    difficulty: 'Beginner',
    exampleBn: 'সে তিন ঘণ্টা ধরে পড়ছে।',
    exampleTranslit: 'Se tin ghōnṭa dhore poṛche.',
    exampleEn: 'He has been studying for three hours.',
    tags: ['number', 'time']
  },
  {
    id: 'w21',
    bengali: 'এখন',
    translit: 'Ekhon',
    english: 'Now',
    category: 'Time',
    difficulty: 'Beginner',
    exampleBn: 'আমি এখন পড়তে বসব।',
    exampleTranslit: 'Ami ekhon poṛte boshbo.',
    exampleEn: 'I will sit down to study now.',
    tags: ['time', 'essential']
  },
  {
    id: 'w22',
    bengali: 'বই',
    translit: 'Boi',
    english: 'Book',
    category: 'School',
    difficulty: 'Beginner',
    exampleBn: 'নতুন বইটি খুব শিক্ষণীয়।',
    exampleTranslit: 'Notun boiti khub shikkhoniyo.',
    exampleEn: 'The new book is very educational.',
    tags: ['education', 'learning']
  },
  {
    id: 'w23',
    bengali: 'কাজ',
    translit: 'Kaj',
    english: 'Work / Job',
    category: 'Work',
    difficulty: 'Intermediate',
    exampleBn: 'সঠিক সময়ে কাজ শেষ করা উচিত।',
    exampleTranslit: 'Sōṭhik somoye kaj shesh kōra uchit.',
    exampleEn: 'It is proper to complete work at the correct time.',
    tags: ['professional', 'daily']
  },
  {
    id: 'w24',
    bengali: 'সুন্দর',
    translit: 'Shundōr',
    english: 'Beautiful / Pretty',
    category: 'Nature',
    difficulty: 'Beginner',
    exampleBn: 'সুন্দরবন পৃথিবীর বৃহত্তম ম্যানগ্রোভ বন।',
    exampleTranslit: 'Shundōrbōn prithibir brihōttōm mangrove bōn.',
    exampleEn: 'The Sundarbans is the largest mangrove forest in the world.',
    tags: ['adjective', 'nature']
  },
  {
    id: 'w25',
    bengali: 'ভাষা',
    translit: 'Bhasha',
    english: 'Language',
    category: 'Culture',
    difficulty: 'Intermediate',
    exampleBn: 'বাংলা আমার মাতৃভাষা।',
    exampleTranslit: 'Bangla amar matri-bhasha.',
    exampleEn: 'Bengali is my mother tongue.',
    tags: ['culture', 'social']
  }
];

export const INITIAL_SENTENCES: Sentence[] = [
  {
    id: 's1',
    bengali: 'আপনার নাম কি?',
    translit: 'Apnar nam ki?',
    english: 'What is your name (formal)?',
    wordByWord: [
      { bn: 'আপনার', translit: 'Apnar', en: 'Your (formal)' },
      { bn: 'নাম', translit: 'nam', en: 'name' },
      { bn: 'কি?', translit: 'ki?', en: 'what?' }
    ],
    level: 'Beginner',
    category: 'Greetings'
  },
  {
    id: 's2',
    bengali: 'আমার নাম রাজীব।',
    translit: 'Amar nam Rajib.',
    english: 'My name is Rajib.',
    wordByWord: [
      { bn: 'আমার', translit: 'Amar', en: 'My' },
      { bn: 'নাম', translit: 'nam', en: 'name' },
      { bn: 'রাজীব।', translit: 'Rajib.', en: 'Rajib (Proper noun)' }
    ],
    level: 'Beginner',
    category: 'Greetings'
  },
  {
    id: 's3',
    bengali: 'আমি তোমাকে ভালোবাসি।',
    translit: 'Ami tomake bhalobashi.',
    english: 'I love you.',
    wordByWord: [
      { bn: 'আমি', translit: 'Ami', en: 'I' },
      { bn: 'তোমাকে', translit: 'tomake', en: 'you (informal/medium)' },
      { bn: 'ভালোবাসি।', translit: 'bhalobashi.', en: 'love (verb)' }
    ],
    level: 'Beginner',
    category: 'Family'
  },
  {
    id: 's4',
    bengali: 'এই রিকশাওয়ালা, গুলশান যাবেন?',
    translit: 'Ei rikshawala, Gulshan jaben?',
    english: 'Hey rickshawpuller, will you go to Gulshan?',
    wordByWord: [
      { bn: 'এই', translit: 'Ei', en: 'Hey / This' },
      { bn: 'রিকশাওয়ালা,', translit: 'rikshawala,', en: 'rickshaw driver' },
      { bn: 'গুলশান', translit: 'Gulshan', en: 'Gulshan (neighborhood)' },
      { bn: 'যাবেন?', translit: 'jaben?', en: 'will you go? (formal)' }
    ],
    level: 'Intermediate',
    category: 'Travel'
  },
  {
    id: 's5',
    bengali: 'আমি ধনেপাতা ছাড়া ঝালমুড়ি পছন্দ করি।',
    translit: 'Ami dhonepata chara jhalmuri pochondo kori.',
    english: 'I prefer Jhalmuri (spicy puffed rice) without coriander leaves.',
    wordByWord: [
      { bn: 'আমি', translit: 'Ami', en: 'I' },
      { bn: 'ধনেপাতা', translit: 'dhonepata', en: 'coriander/cilantro' },
      { bn: 'ছাড়া', translit: 'chara', en: 'without' },
      { bn: 'ঝালমুড়ি', translit: 'jhalmuri', en: 'Jhalmuri (traditional snack)' },
      { bn: 'পছন্দ করি।', translit: 'pochondo kori.', en: 'like/prefer (verb)' }
    ],
    level: 'Advanced',
    category: 'Food'
  }
];

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  {
    id: 'g1',
    title: 'Chapter 1: The Bengali Soundscape & Alphabet',
    category: 'Alphabet & Pronunciation',
    explanation: `Bangla is an Indo-Aryan language. It has its own script called the 'Bangla script' (derived from Brahmi).
Unlike English, it is a **phonetic script**—meaning it is written exactly how it should sound!

### Key Characteristics:
1. **No Capital Letters**: Letter cases do not exist in Bangla.
2. **Abugida Structure**: Each consonant contains an inherent vowel "o" (sounded like 'aw' in 'law' or 'o' in 'hot').
3. **Vowels (Shoroborno)**: There are 11 vowels. When vowels follow consonants, they shrink into symbols called **Kar** signs (e.g., 'aa' becomes 'akar' - া).
4. **Consonants (Byonjonborno)**: There are 39 consonants categorized by vocal articulation (gutturals, palatals, retroflex, dentals, and labials).`,
    examples: [
      { bn: 'আ', translit: 'Aa', en: 'Vowel "Aa" (sounds like "a" in father)' },
      { bn: 'ক', translit: 'Kô', en: 'Consonant "K" with inherent "o" sound (sounds like ko)' },
      { bn: 'কা', translit: 'Kaa', en: 'Consonant "K" + Vowel sign "Akar" (sounds like "car")' },
      { bn: 'কি', translit: 'Ki', en: 'Consonant "K" + Vowel sign "Ikar" (sounds like "key")' }
    ],
    quiz: [
      {
        question: 'What is the inherent vowel sound in every standalone Bengali consonant?',
        options: ['Ah', 'Aw / O', 'Ee', 'Uh'],
        answer: 'Aw / O',
        direction: 'Concept Test'
      },
      {
        question: 'How do vowels appear when attached immediately to a consonant in writing?',
        options: ['Written fully behind the consonant', 'Substituted as diacritic vowel signs (Kar)', 'They are completely omitted', 'They double the consonant size'],
        answer: 'Substituted as diacritic vowel signs (Kar)',
        direction: 'Concept Test'
      }
    ]
  },
  {
    id: 'g2',
    title: 'Chapter 2: Subject-Object-Verb (SOV) Structure',
    category: 'Sentence Structure',
    explanation: `In English, sentences follow the Subject-Verb-Object (SVO) order. For example:
* **English**: I (Subject) eat (Verb) rice (Object).

In Bengali, the verb is **always pulled to the absolute end** of the sentence, in a **Subject-Object-Verb (SOV)** pattern:
* **Bengali**: আমি (Subject-I) ভাত (Object-rice) খাই (Verb-eat) -> *Ami bhat khai.*

### Quick Tips:
- If there is an adjective or possessive pronoun, it goes immediately **before** the noun it describes.
  - "My sister" -> *Amar bon* (My - Amar, sister - bon).
- To make a sentence negative, add **না (na)** or **নি (ni)** immediately *after* the verb at the very end.`,
    examples: [
      { bn: 'আমি ভাত খাই।', translit: 'Ami bhat khai.', en: 'I eat rice. (Subject [Ami] + Object [Bhat] + Verb [Khai])' },
      { bn: 'আমি ভাত খাই না।', translit: 'Ami bhat khai na.', en: 'I do not eat rice. (Negative [na] follows the verb)' },
      { bn: 'সে বই পড়ে।', translit: 'Se boi poṛe.', en: 'He reads books. (Subject [Se] + Object [Boi] + Verb [Poṛe])' }
    ],
    quiz: [
      {
        question: 'Translate "I read books" keeping the SOV sentence order. ("I" = Ami, "books" = boi, "read" = poṛi)',
        options: ['Ami boi poṛi', 'Ami poṛi boi', 'Boi ami poṛi', 'Poṛi ami boi'],
        answer: 'Ami boi poṛi',
        direction: 'English → Bengali'
      },
      {
        question: 'Where is the negation word "না" (na) placed in a standard Bengali sentence?',
        options: ['Before the subject', 'Between the subject and object', 'Immediately after the verb at the end', 'Attached as a prefix before the verb'],
        answer: 'Immediately after the verb at the end',
        direction: 'Concept Test'
      }
    ]
  },
  {
    id: 'g3',
    title: 'Chapter 3: Three Tiers of Formality',
    category: 'Social Grammar',
    explanation: `Bengali society places high value on hierarchy and social relations, which reflects heavily in pronouns and verbs!
There are **three tiers** of addressing someone:

1. **Formal (আপনি - Apni)**: Used with elders, bosses, strangers, and professional environments. Verbs end in -েন (en).
2. **Semi-formal / Medium (তুমি - Tumi)**: Used with friends, spouse, and close relatives of similar age. Verbs end in -ও (o) or -ো.
3. **Very Informal / Intimate (তুই - Tui)**: Used towards very close friends, children, or sometimes in anger (can sound rude if used incorrectly). Verbs end in -িস (ish) or -স.

Depending on the pronoun you choose, the verb ending **must** match!`,
    examples: [
      { bn: 'আপনি কেমন আছেন?', translit: 'Apni kemôn achen?', en: 'How are you? (Formal pronoun "Apni" paired with verb ending "achen")' },
      { bn: 'তুমি কেমন আছ?', translit: 'Tumi kemôn acho?', en: 'How are you? (Medium pronoun "Tumi" paired with verb ending "acho")' },
      { bn: 'তুই কেমন আছিস?', translit: 'Tui kemôn achish?', en: 'How are you? (Intimate pronoun "Tui" paired with verb ending "achish")' }
    ],
    quiz: [
      {
        question: 'Which pronoun should you always use with a stranger, an elderly person, or in a retail shop?',
        options: ['Tumi (তুমি)', 'Apni (আপনি)', 'Tui (তুই)', 'Tumi and Tui interchangeable'],
        answer: 'Apni (আপনি)',
        direction: 'Social Usage'
      },
      {
        question: 'If you address a close classmate of your age, what is the best pronouns and verb pair?',
        options: ['Apni / achen', 'Tumi / acho', 'Tui / achen', 'Apni / acho'],
        answer: 'Tumi / acho',
        direction: 'Social Usage'
      }
    ]
  }
];

export const READING_UNITS: ReadingUnit[] = [
  {
    id: 'r1',
    title: 'A Rickshaw Ride in Old Dhaka',
    category: 'Dialogue',
    level: 'Beginner',
    bengaliText: 'পুরান ঢাকা শহর খুব ইতিহাস এবং রিকশায় চড়ে ঘোরা আনন্দদায়ক।',
    translitText: 'Puran Dhaka shohor khub ittihash ebong rikshay choṛe ghora anondodayok.',
    englishText: 'Old Dhaka city is full of history and wandering around in a rickshaw is satisfying.',
    paragraphs: [
      {
        bn: 'রবিন: ভাই, লালবাগ কেল্লা যাবেন? ভাড়া কত?',
        translit: 'Robin: Bhai, Lalbagh Kella jaben? Bhara koto?',
        en: 'Robin: Brother, will you go to Lalbagh Fort? How much is the fare?'
      },
      {
        bn: 'রিকশাওয়ালা: হ্যাঁ যাবো, ভাড়া আশি টাকা দিন।',
        translit: 'Rikshawala: Hya jabo, bhara ashi taka din.',
        en: 'Rickshaw Puller: Yes I will, please give eighty Taka fare.'
      },
      {
        bn: 'রবিন: একটু কম রাখা যায় না? সত্তর টাকা নিন!',
        translit: 'Robin: Ektu kom rakha jay na? Shottor taka nin!',
        en: "Robin: Can't you charge a bit less? Take seventy Taka!"
      },
      {
        bn: 'রিকশাওয়ালা: আচ্ছা ঠিক আছে, উঠুন। রাস্তা অনেক জ্যাম।',
        translit: 'Rikshawala: Accha thik ache, uthun. Rasta onek jam.',
        en: 'Rickshaw Puller: Okay fine, climb in. There is a lot of traffic on the road.'
      }
    ],
    culturalNote: 'Rickshaws are the visual icons of Bangladeshi streets. Dhaka is known as the Rickshaw Capital of the World, with over five hundred thousand daily colorful vehicles running!'
  },
  {
    id: 'r2',
    title: 'Traditional Bengali Cuisine of Mustard & Hilsa',
    category: 'Cultural Note',
    level: 'Intermediate',
    bengaliText: 'বাঙালিদের জীবন মাছ ও ভাতের সাথে জড়িত। আমাদের জাতীয় মাছ ইলিশ।',
    translitText: 'Bangalirder jibon mach o bhater sathe jorito. Amader jatiyo mach Ilish.',
    englishText: 'The life of Bengalis is deeply connected with fish and rice. Our national fish is Hilsa.',
    paragraphs: [
      {
        bn: 'বাঙালি সংস্কৃতিতে খাবার একটি বড় স্থান দখল করে আছে।',
        translit: 'Bangali shongskritite khabar ekṭi bōṛō sthan dokhol kore ache.',
        en: 'Food occupies a very major place in Bengali culture.'
      },
      {
        bn: 'বিশেষ করে "সরিষা ইলিশ" এবং গরম ভাত সকলের অত্যন্ত প্রিয় খাবার।',
        translit: 'Bishesh kore "Shorisha Ilish" ebong gorom bhat shokoler ottonto priyo khabar.',
        en: 'Particularly "Mustard Hilsa" and hot steamed rice are extremely beloved dishes for everyone.'
      },
      {
        bn: 'পহেলা বৈশাখে বাঙালিরা পান্তা ভাত আর ইলিশ মাছ ভাজি খেয়ে নতুন বছর উদযাপন করে।',
        translit: 'Pohela Boishakhe bangalira panta bhat ar ilish mach bhaji kheye notun bochor udjapon kore.',
        en: 'During Pohela Boishakh (Bengali New Year), Bengalis eat soaked fermented rice (Panta bhat) and fried Hilsa fish to celebrate the new year.'
      }
    ],
    culturalNote: 'The Bengali proverb "Mache Bhete Bangali" literally translates to "Fish and Rice makes a Bengali", reflecting the agrarian, riverine heritage of Bangladesh.'
  }
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'a1',
    title: 'First Step',
    description: 'Complete your first practice lesson or quiz.',
    iconName: 'Flame',
    xpValue: 100,
    requirement: { type: 'lessons', value: 1 }
  },
  {
    id: 'a2',
    title: 'Word Collector',
    description: 'Learn at least 10 basic Bengali words.',
    iconName: 'BookOpen',
    xpValue: 200,
    requirement: { type: 'words', value: 10 }
  },
  {
    id: 'a3',
    title: 'Fluent Speaker Initials',
    description: 'Master 3 key situational sentences.',
    iconName: 'Sparkles',
    xpValue: 250,
    requirement: { type: 'sentences', value: 3 }
  },
  {
    id: 'a4',
    title: 'Determined Student',
    description: 'Maintain a 3-day active practice streak.',
    iconName: 'Award',
    xpValue: 400,
    requirement: { type: 'streak', value: 3 }
  },
  {
    id: 'a5',
    title: 'XP Champion',
    description: 'Accumulate a career total of 1000 XP.',
    iconName: 'TrendingUp',
    xpValue: 500,
    requirement: { type: 'xp', value: 1000 }
  }
];
