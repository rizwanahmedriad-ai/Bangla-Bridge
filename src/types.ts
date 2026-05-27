/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  email: string;
  country: string;
  nativeLanguage: string;
  learningGoal: 'Travel' | 'Family' | 'Heritage' | 'Work' | 'Study' | 'General';
  currentLevel: 'Complete Beginner' | 'Beginner' | 'Intermediate' | 'Advanced';
  preferredStyle: 'Reading' | 'Listening' | 'Speaking' | 'Mixed';
  xp: number;
  streak: number;
  longestStreak: number;
  wordsLearned: string[]; // List of word IDs
  sentencesLearned: string[]; // List of sentence IDs
  lessonsCompleted: number;
  dateJoined: string;
  profilePic: string;
  structuralMastery?: {
    sov: number;
    questions: number;
    negation: number;
    postpositions: number;
    possession: number;
    verbPlacement: number;
    toBeOmission: number;
    sentenceConstruction: number;
  };
  verbMastery?: {
    presentTense: number;
    pastTense: number;
    futureTense: number;
    continuousForms: number;
    perfectForms: number;
    habitualForms: number;
    honorificUsage: number;
    irregularVerbs: number;
    conversationalVerbs: number;
  };
}

export interface AppSettings {
  // Display Toggles
  showBengali: boolean;
  showTransliteration: boolean;
  showEnglish: boolean;
  showWordByWord: boolean;
  showExamples: boolean;
  showAudio: boolean;
  showPronunciation: boolean;
  autoplayAudio: boolean;
  audioSpeed: 0.5 | 0.75 | 1.0 | 1.25;

  // Appearance
  theme: 'light' | 'dark' | 'system';
  largeText: boolean;
  highContrast: boolean;
  compactLayout: boolean;
  animationsEnabled: boolean;

  // Notifications
  dailyNotification: boolean;
  reviewNotification: boolean;
  streakNotification: boolean;
  achievementNotification: boolean;
}

export interface Word {
  id: string;
  bengali: string;
  translit: string;
  english: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  exampleBn: string;
  exampleEn: string;
  exampleTranslit: string;
  audioText?: string;
  tags: string[];
}

export interface Sentence {
  id: string;
  bengali: string;
  translit: string;
  english: string;
  wordByWord: { bn: string; en: string; translit: string }[];
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  audioText?: string;
  category: string;
}

export interface GrammarLesson {
  id: string;
  title: string;
  category: string;
  explanation: string;
  examples: {
    bn: string;
    translit: string;
    en: string;
    explanation?: string;
  }[];
  quiz: {
    question: string;
    options: string[];
    answer: string;
    direction?: string;
  }[];
}

export interface ReadingUnit {
  id: string;
  title: string;
  category: 'Story' | 'Dialogue' | 'Cultural Note';
  bengaliText: string;
  translitText: string;
  englishText: string;
  paragraphs?: {
    bn: string;
    translit: string;
    en: string;
    wordByWord?: { bn: string; en: string; translit: string }[];
  }[];
  culturalNote?: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName: string;
  xpValue: number;
  requirement: {
    type: 'xp' | 'streak' | 'words' | 'sentences' | 'quiz' | 'lessons';
    value: number;
  };
}

export interface SRSState {
  wordId: string;
  interval: number; // in days
  repetitions: number;
  easeFactor: number;
  dueDate: string; // ISO String
  lastReviewed: string; // ISO String
}

export interface LeaderboardUser {
  id: string;
  username: string;
  displayName: string;
  xp: number;
  streak: number;
  avatar: string;
  rank: number;
  isCurrentUser?: boolean;
}

export interface FriendRelation {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  xp: number;
  streak: number;
  status: 'friend' | 'pending_sent' | 'pending_received';
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  type: 'Lesson' | 'Review' | 'Quiz' | 'Writing' | 'Reading';
  xpGained: number;
  details: string;
}
