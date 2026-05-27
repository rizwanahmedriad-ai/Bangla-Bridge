/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  GraduationCap, BookOpen, Volume2, CheckCircle2, 
  HelpCircle, Sparkles, ChevronRight, AlertCircle, Play 
} from 'lucide-react';
import { GRAMMAR_LESSONS } from '../data/languages';
import { speakBengali } from '../utils/srs';

interface GrammarViewProps {
  onGainXP: (xp: number, details: string) => void;
  completedLessons: string[];
  onCompleteLesson: (lessonId: string) => void;
}

export default function GrammarView({ 
  onGainXP, 
  completedLessons, 
  onCompleteLesson 
}: GrammarViewProps) {
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const activeLesson = GRAMMAR_LESSONS[activeLessonIdx];

  // Exercises states
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [checkedExercises, setCheckedExercises] = useState<Record<number, boolean>>({});
  const [successXpAwarded, setSuccessXpAwarded] = useState<Record<string, boolean>>({});

  const handleSpeak = (text: string) => {
    speakBengali(text);
  };

  const handleSelectOption = (qIdx: number, option: string) => {
    if (checkedExercises[qIdx]) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [qIdx]: option
    }));
  };

  const handleCheckQuestion = (qIdx: number) => {
    if (!selectedAnswers[qIdx]) return;
    setCheckedExercises(prev => ({
      ...prev,
      [qIdx]: true
    }));

    // Check if correct
    const isCorrect = selectedAnswers[qIdx] === activeLesson.quiz[qIdx].answer;
    
    // Check if the whole lesson is completed successfully
    const allQuizQuestionsCount = activeLesson.quiz.length;
    const currentCheckedKeys = Object.keys(checkedExercises).length + 1;

    if (currentCheckedKeys === allQuizQuestionsCount && !successXpAwarded[activeLesson.id]) {
      // Award XP for finishing the grammar lesson
      onGainXP(50, `Finished ${activeLesson.title} checkpoint`);
      onCompleteLesson(activeLesson.id);
      setSuccessXpAwarded(prev => ({
        ...prev,
        [activeLesson.id]: true
      }));
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl flex items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400">
          <GraduationCap className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-100">Academia & Syntax Corner</h2>
          <p className="text-xs text-slate-400">Master conjugation mechanics, social tiers, and sentence structures.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {/* Left Side: Lesson Selector list */}
        <div className="space-y-2">
          {GRAMMAR_LESSONS.map((lesson, idx) => {
            const isCompleted = completedLessons.includes(lesson.id);
            const isActive = idx === activeLessonIdx;
            return (
              <button
                key={lesson.id}
                onClick={() => {
                  setActiveLessonIdx(idx);
                  setSelectedAnswers({});
                  setCheckedExercises({});
                }}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group cursor-pointer ${
                  isActive 
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 shadow-md' 
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="space-y-1 pr-2">
                  <span className="text-[10px] font-bold font-mono text-slate-500 block">CHAPTER {idx + 1}</span>
                  <h4 className="text-xs font-bold leading-tight line-clamp-2">{lesson.title.split(':')[1]?.trim() || lesson.title}</h4>
                </div>
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 Transition-all" />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Side: Active Lesson details (explanation, examples, and testing module) */}
        <div className="md:col-span-3 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 relative">
            <div className="absolute top-0 right-0 p-4">
              <span className="text-[9px] font-bold font-mono py-1 px-2.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 uppercase">
                {activeLesson.category}
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-100 tracking-tight leading-snug">
                {activeLesson.title}
              </h3>
              <div className="h-0.5 bg-gradient-to-r from-emerald-500/40 via-teal-500/10 to-transparent w-full"></div>
            </div>

            {/* Explanation section formatted beautifully with lists/tables */}
            <div className="text-xs text-slate-300 space-y-4 leading-relaxed whitespace-pre-line font-sans prose prose-invert">
              {activeLesson.explanation}
            </div>

            {/* Structured Interactive Sentence Examples */}
            <div className="space-y-3 pt-4 border-t border-slate-800/60">
              <h4 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase">CONJUGATION & PATTERN INSTANCES:</h4>
              <div className="grid grid-cols-1 gap-2.5">
                {activeLesson.examples.map((ex, exIdx) => (
                  <div key={exIdx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between group">
                    <div className="space-y-1 pr-3">
                      <p className="text-base font-bold text-emerald-300 font-sans tracking-wide">{ex.bn}</p>
                      <p className="text-xs font-mono text-slate-400 italic font-medium">{ex.translit}</p>
                      <p className="text-xs text-slate-200">{ex.en}</p>
                    </div>
                    <button
                      onClick={() => handleSpeak(ex.bn)}
                      className="p-2.5 bg-slate-900 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Grammar unit Checkpoint Quizzes */}
            <div className="space-y-4 pt-6 border-t border-slate-800/80">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h4 className="text-sm font-bold text-slate-100">Checkpoint Challenge</h4>
              </div>

              <div className="space-y-6">
                {activeLesson.quiz.map((q, qIdx) => {
                  const selected = selectedAnswers[qIdx];
                  const checked = checkedExercises[qIdx];
                  const isCorrectAnswer = selected === q.answer;

                  return (
                    <div key={qIdx} className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800/50 space-y-4">
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">{q.direction || 'MULTIPLE CHOICE'}</span>
                        <h5 className="text-xs font-bold text-slate-200 leading-snug">{q.question}</h5>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const isOptSelected = selected === opt;
                          let optStyle = 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-750';
                          if (isOptSelected) optStyle = 'bg-emerald-500/10 border-emerald-500 text-emerald-400';
                          if (checked) {
                            if (opt === q.answer) {
                              optStyle = 'bg-green-500/20 border-green-500 text-green-300 pointer-events-none';
                            } else if (isOptSelected) {
                              optStyle = 'bg-red-500/20 border-red-500 text-red-300 pointer-events-none';
                            } else {
                              optStyle = 'bg-slate-900 border-slate-850 text-slate-500 pointer-events-none';
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              disabled={checked}
                              onClick={() => handleSelectOption(qIdx, opt)}
                              className={`text-left p-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${optStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {!checked ? (
                        <button
                          disabled={!selected}
                          onClick={() => handleCheckQuestion(qIdx)}
                          className="px-4 py-2 bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:bg-slate-850 disabled:text-slate-600 font-bold text-xs rounded-lg cursor-pointer transition-all"
                        >
                          Verify Answer
                        </button>
                      ) : (
                        <div className={`p-3 rounded-lg flex items-center gap-2 text-xs font-medium border ${
                          isCorrectAnswer 
                            ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                            : 'bg-red-500/10 border-red-500/20 text-red-400'
                        }`}>
                          {isCorrectAnswer ? <CheckCircle2 className="w-4.5 h-4.5" /> : <AlertCircle className="w-4.5 h-4.5" />}
                          <span>{isCorrectAnswer ? 'Excellent verification! +25 XP' : `Correction: Standby answer is "${q.answer}"`}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
