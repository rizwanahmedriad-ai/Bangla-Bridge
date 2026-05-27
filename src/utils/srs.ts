/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SRSState } from '../types';

/**
 * SuperMemo SM-2 Spaced Repetition Algorithm
 * @param quality Response quality from 0 (forgot completely) to 5 (perfect recall)
 * @param current Current SRS state of the item
 * @returns Updated SRS state with next interval and due date
 */
export function calculateSM2(quality: number, current?: SRSState, wordId: string = ''): SRSState {
  const now = new Date();
  
  // Default values for a new card
  const state: SRSState = current ? { ...current } : {
    wordId,
    interval: 0,
    repetitions: 0,
    easeFactor: 2.5,
    dueDate: now.toISOString(),
    lastReviewed: now.toISOString()
  };

  state.lastReviewed = now.toISOString();

  if (quality < 3) {
    // Incorrect answer: reset interval and repetitions
    state.repetitions = 0;
    state.interval = 1; // repeat tomorrow
  } else {
    // Correct answer: increment repetitions and increase interval
    if (state.repetitions === 0) {
      state.interval = 1;
    } else if (state.repetitions === 1) {
      state.interval = 4; // SM-2 typically uses 6, but 4 is ideal for quick lessons
    } else {
      state.interval = Math.ceil(state.interval * state.easeFactor);
    }
    state.repetitions += 1;
  }

  // Calculate new Ease Factor (EF)
  // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  const rawEF = state.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  state.easeFactor = Math.max(1.3, Number(rawEF.toFixed(2)));

  // Calculate next due date
  const due = new Date();
  due.setDate(due.getDate() + state.interval);
  state.dueDate = due.toISOString();

  return state;
}

// Global cached voices to eliminate getVoices latency
let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && window.speechSynthesis) {
  const loadVoices = () => {
    try {
      cachedVoices = window.speechSynthesis.getVoices();
    } catch (_) {}
  };
  loadVoices();
  window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
}

/**
 * Warm up the browser's TTS engine immediately to eliminate cold-start speech delay.
 * Plays an ultra-fast silent word and caches Bengali voice selection.
 */
export function prewarmSpeech(): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    // Force eager voice loading
    cachedVoices = window.speechSynthesis.getVoices();
    
    // Create and speak an empty utterance with volume 0 to heat up the device synthesis process
    const warmUtterance = new SpeechSynthesisUtterance(' ');
    warmUtterance.volume = 0;
    warmUtterance.rate = 2.0;

    const bnVoice = cachedVoices.find(v => v.lang.startsWith('bn-') || v.lang.toLowerCase().includes('bengali'));
    if (bnVoice) {
      warmUtterance.voice = bnVoice;
    } else {
      warmUtterance.lang = 'bn-BD';
    }

    window.speechSynthesis.speak(warmUtterance);
  } catch (e) {
    console.warn('Speech engine prewarm skipped or inactive:', e);
  }
}

/**
 * Browser text-to-speech helper for Bengali (Bangla)
 */
export function speakBengali(text: string, speed: number = 1.0): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      console.warn('Speech synthesis is not supported in this browser.');
      resolve(false);
      return;
    }

    try {
      // Cancel current speaking
      window.speechSynthesis.cancel();

      // Clean up text (remove English or punctuation if any, just speak target)
      const cleanText = text.split('/')[0].trim();
      
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = speed;
      
      // Try to find a Bengali voice from our eager cache, or fetch fresh
      if (cachedVoices.length === 0) {
        cachedVoices = window.speechSynthesis.getVoices();
      }
      
      const bnVoice = cachedVoices.find(v => v.lang.startsWith('bn-') || v.lang.toLowerCase().includes('bengali'));
      
      if (bnVoice) {
        utterance.voice = bnVoice;
      } else {
        utterance.lang = 'bn-BD'; // fallback lang
      }

      utterance.onend = () => resolve(true);
      utterance.onerror = () => resolve(false);

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error('Speech synthesis failed:', e);
      resolve(false);
    }
  });
}
