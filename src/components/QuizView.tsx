/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Volume2, CheckCircle2, AlertCircle, ArrowRight, Sparkles, 
  BookOpen, HelpCircle, RefreshCw, Trophy, ArrowLeft 
} from 'lucide-react';
import { Word, AppSettings } from '../types';
import { speakBengali } from '../utils/srs';

interface QuizViewProps {
  quizWords: Word[];
  settings: AppSettings;
  onFinishQuiz: (score: number, totalQuestions: number, xpGained: number, srsUpdates: { wordId: string; correct: boolean }[]) => void;
  onCancel: () => void;
}

interface Question {
  word: Word;
  type: 'mcq' | 'typing' | 'matching' | 'fill_in_the_blank';
  direction: 'bn_en' | 'en_bn' | 'bn_trans' | 'trans_bn' | 'audio_en';
  questionPrompt: string;
  correctAnswer: string;
  options?: string[];
  audioTriggerText?: string;
  fillSentence?: {
    sentence: string;
    gapIndex: number;
    options: string[];
    correctWord: string;
  };
}

export default function QuizView({ 
  quizWords, 
  settings, 
  onFinishQuiz,
  onCancel 
}: QuizViewProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [matchingLeft, setMatchingLeft] = useState<string | null>(null);
  const [matchingRight, setMatchingRight] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]); // stores paired word IDs
  
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  
  // Results tally
  const [score, setScore] = useState(0);
  const [quizHistory, setQuizHistory] = useState<{ wordId: string; correct: boolean }[]>([]);

  // Generate unique quiz questions dynamically on launch
  useEffect(() => {
    if (quizWords.length === 0) return;

    const generated: Question[] = quizWords.map((word, index) => {
      // Rotate through different question types and directions
      const seed = (index + Math.floor(Math.random() * 5)) % 5;
      
      let type: 'mcq' | 'typing' | 'matching' | 'fill_in_the_blank' = 'mcq';
      let direction: 'bn_en' | 'en_bn' | 'bn_trans' | 'trans_bn' | 'audio_en' = 'bn_en';
      let prompt = '';
      let correctAnswer = '';
      let options: string[] = [];

      // Collect 3 incorrect options from other words
      const getIncorrectOptions = (key: 'english' | 'bengali' | 'translit', correctVal: string) => {
        const others = quizWords.filter(w => w.id !== word.id).map(w => w[key]);
        const uniqueOthers = Array.from(new Set(others)).filter(val => val !== correctVal);
        return uniqueOthers.sort(() => 0.5 - Math.random()).slice(0, 3);
      };

      if (seed === 0) {
        // Bengali -> English MCQ
        type = 'mcq';
        direction = 'bn_en';
        prompt = `What does "${word.bengali}" translate to in English?`;
        correctAnswer = word.english;
        options = [word.english, ...getIncorrectOptions('english', word.english)].sort(() => 0.5 - Math.random());
      } else if (seed === 1) {
        // English -> Bengali Typing
        type = 'typing';
        direction = 'en_bn';
        prompt = `Write the Bengali letters for: "${word.english}"`;
        correctAnswer = word.bengali;
      } else if (seed === 2) {
        // Bengali -> Transliteration MCQ
        type = 'mcq';
        direction = 'bn_trans';
        prompt = `Select the correct phonetic pronunciation (transliteration) for: "${word.bengali}"`;
        correctAnswer = word.translit;
        options = [word.translit, ...getIncorrectOptions('translit', word.translit)].sort(() => 0.5 - Math.random());
      } else if (seed === 3) {
        // Audio -> English MCQ
        type = 'mcq';
        direction = 'audio_en';
        prompt = `Listen to the audio and select the matching English definition:`;
        correctAnswer = word.english;
        options = [word.english, ...getIncorrectOptions('english', word.english)].sort(() => 0.5 - Math.random());
        // For standard auto-audios
        speakBengali(word.bengali, settings.audioSpeed);
      } else {
        // Fill in the blank (or matching context)
        type = 'fill_in_the_blank';
        direction = 'bn_en';
        prompt = `Fill in the missing Bengali word in the context: "${word.exampleEn}"`;
        correctAnswer = word.bengali;
        
        // Find position of the word in its example sentence
        const sentence = word.exampleBn;
        const correctWord = word.bengali;
        const optList = [word.bengali, ...getIncorrectOptions('bengali', word.bengali)].sort(() => 0.5 - Math.random());
        options = optList;
      }

      return {
        word,
        type,
        direction,
        questionPrompt: prompt,
        correctAnswer,
        options,
        audioTriggerText: word.bengali
      };
    });

    setQuestions(generated);
    setCurrentIdx(0);
    setIsAnswered(false);
    setScore(0);
    setQuizHistory([]);
  }, [quizWords]);

  const activeQuestion = questions[currentIdx];

  // Auto-play audio on question changes if requested
  useEffect(() => {
    if (!activeQuestion) return;
    if (activeQuestion.direction === 'audio_en' || settings.autoplayAudio) {
      speakBengali(activeQuestion.word.bengali, settings.audioSpeed);
    }
  }, [currentIdx, activeQuestion]);

  const handleSpeakActive = () => {
    if (activeQuestion) {
      speakBengali(activeQuestion.word.bengali, settings.audioSpeed);
    }
  };

  const handleCheckAnswer = () => {
    if (!activeQuestion || isAnswered) return;

    let correct = false;
    
    if (activeQuestion.type === 'mcq' || activeQuestion.type === 'fill_in_the_blank') {
      correct = selectedOption === activeQuestion.correctAnswer;
    } else if (activeQuestion.type === 'typing') {
      const cleanTyped = typedAnswer.trim();
      const cleanCorrect = activeQuestion.correctAnswer.trim();
      correct = cleanTyped === cleanCorrect || 
                activeQuestion.word.translit.toLowerCase().includes(cleanTyped.toLowerCase()) ||
                activeQuestion.word.english.toLowerCase().includes(cleanTyped.toLowerCase());
    }

    setIsCorrect(correct);
    setIsAnswered(true);
    
    if (correct) {
      setScore(prev => prev + 1);
    }

    // Save history for spacing algorithm update
    setQuizHistory(prev => [
      ...prev,
      { wordId: activeQuestion.word.id, correct }
    ]);
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
      setTypedAnswer('');
      setIsAnswered(false);
    } else {
      // End of quiz, calculate XP progress
      const xpGained = score * 15 + (score === questions.length ? 50 : 0); // 15 XP per correct answer + 50 perfect bonus
      onFinishQuiz(score, questions.length, xpGained, quizHistory);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center h-[50vh]">
        <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin mb-4" />
        <p className="text-sm text-slate-400">Loading customized learning drill cards...</p>
      </div>
    );
  }

  const progressPercent = Math.round((currentIdx / questions.length) * 100);

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-12">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <button 
          onClick={onCancel}
          className="flex items-center gap-1 text-slate-400 hover:text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Quiz</span>
        </button>

        <span className="text-xs font-mono font-bold text-slate-400">
          Question {currentIdx + 1} of {questions.length}
        </span>
      </div>

      {/* Interactive Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] text-slate-500 font-mono">
          <span>PROGRESS</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800/80 p-[1.5px]">
          <div 
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Question Card Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl relative overflow-hidden">
        {/* Absolute ambient sphere */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>

        {/* Question Prompt */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold font-mono text-emerald-400 uppercase tracking-widest px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20">
            {activeQuestion.type === 'typing' ? 'TYPING COMPREHENSION' : 
             activeQuestion.type === 'mcq' ? 'MULTIPLE CHOICE' : 'CONTEXT BLANK'}
          </span>
          <h2 className="text-lg md:text-xl font-bold text-slate-100 tracking-tight leading-snug">
            {activeQuestion.questionPrompt}
          </h2>
        </div>

        {/* Audio helper icon display if interactive */}
        {(activeQuestion.direction === 'audio_en' || settings.showAudio) && (
          <div className="flex items-center justify-center p-6 bg-slate-950/60 rounded-2xl border border-slate-800/50">
            <button
              onClick={handleSpeakActive}
              className="w-14 h-14 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-full flex items-center justify-center cursor-pointer transition-all shadow-lg active:scale-95 group"
            >
              <Volume2 className="w-6 h-6 group-hover:scale-110 transition-transform" />
            </button>
            <span className="ml-3 text-xs text-slate-400 font-medium">Click to hear Bengali sound</span>
          </div>
        )}

        {/* Form Interactive Input depending on Type */}
        {activeQuestion.type === 'mcq' || activeQuestion.type === 'fill_in_the_blank' ? (
          <div className="space-y-3">
            {activeQuestion.options?.map((option, oIdx) => {
              const alphabetLetter = String.fromCharCode(65 + oIdx);
              const isSelected = selectedOption === option;
              
              let optionStyle = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-750 hover:bg-slate-950/80';
              if (isSelected) optionStyle = 'bg-emerald-500/10 border-emerald-500 text-emerald-300';
              if (isAnswered) {
                if (option === activeQuestion.correctAnswer) {
                  optionStyle = 'bg-green-500/20 border-green-500 text-green-300 pointer-events-none';
                } else if (isSelected) {
                  optionStyle = 'bg-red-500/20 border-red-500 text-red-300 pointer-events-none';
                } else {
                  optionStyle = 'bg-slate-950 border-slate-800/40 text-slate-500 pointer-events-none';
                }
              }

              return (
                <button
                  key={oIdx}
                  disabled={isAnswered}
                  onClick={() => setSelectedOption(option)}
                  className={`w-full text-left px-5 py-4 rounded-xl border flex items-center gap-4 transition-all duration-200 cursor-pointer ${optionStyle}`}
                >
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono border ${
                    isSelected ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-900 border-slate-850 text-slate-400'
                  }`}>
                    {alphabetLetter}
                  </span>
                  <span className="text-sm font-semibold">{option}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            <input
              type="text"
              disabled={isAnswered}
              placeholder="Type matching English translation or exact Bengali text..."
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              className="w-full bg-slate-100/5 focus:bg-slate-950/20 border-2 border-slate-800 focus:border-emerald-500 rounded-xl px-5 py-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/10 transition-all font-mono"
            />
            
            <div className="bg-slate-950/50 border border-slate-800 p-3.5 rounded-xl text-center space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Acceptable Phonetics Reference:</span>
              <p className="font-mono text-emerald-400 text-xs font-bold">{activeQuestion.word.translit}</p>
            </div>
          </div>
        )}

        {/* Validation Check Dialog Status Bar */}
        {isAnswered && (
          <div className={`p-4 rounded-xl flex items-start gap-3 border ${
            isCorrect 
              ? 'bg-green-500/10 border-green-500/30 text-green-400' 
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}>
            {isCorrect ? (
              <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <h4 className="font-bold text-sm">
                {isCorrect ? 'Stellar work! Correct Answer' : 'Incorrect Attempt'}
              </h4>
              <p className="text-xs text-slate-300">
                The exact answer is: <strong className="font-mono text-white text-xs">{activeQuestion.correctAnswer}</strong>
              </p>
              {!isCorrect && (
                <p className="text-[11px] text-slate-400 leading-snug">
                  Pronounced as: <strong className="italic font-mono text-emerald-400">{activeQuestion.word.translit}</strong>. This card will show up sooner to ensure spaced reinforcement!
                </p>
              )}
            </div>
          </div>
        )}

        {/* Form CTA Buttons */}
        <div className="pt-4 flex justify-between">
          {!isAnswered ? (
            <button
              id="quiz-check-answer-btn"
              onClick={handleCheckAnswer}
              disabled={activeQuestion.type === 'mcq' ? !selectedOption : !typedAnswer}
              className="ml-auto flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 hover:shadow shadow-emerald-500/20 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              <span>Check Answer</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          ) : (
            <button
              id="quiz-next-question-btn"
              onClick={handleNext}
              className="ml-auto flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-bold rounded-xl transition-all hover:shadow cursor-pointer"
            >
              <span>{currentIdx + 1 === questions.length ? 'Show Results' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
