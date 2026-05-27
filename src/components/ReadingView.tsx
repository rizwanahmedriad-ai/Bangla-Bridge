/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { 
  FileText, Volume2, HelpCircle, CheckCircle2, 
  Sparkles, ToggleLeft, ToggleRight, MessageCircle 
} from 'lucide-react';
import { READING_UNITS } from '../data/languages';
import { speakBengali } from '../utils/srs';

interface ReadingViewProps {
  onGainXP: (xp: number, details: string) => void;
  completedStories: string[];
  onCompleteStory: (storyId: string) => void;
}

export default function ReadingView({ 
  onGainXP, 
  completedStories, 
  onCompleteStory 
}: ReadingViewProps) {
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const activeStory = READING_UNITS[activeStoryIdx];

  // Independent local viewing toggles for this reading deck
  const [showBn, setShowBn] = useState(true);
  const [showTrans, setShowTrans] = useState(true);
  const [showEn, setShowEn] = useState(true);

  // Hover glossary word
  const [tooltipWord, setTooltipWord] = useState<{ bn: string; translit: string; en: string } | null>(null);

  // Simulated word database for interactive word-by-word tooltip mapping
  const glossaryWords: Record<string, { translit: string; en: string }> = {
    'পুরান': { translit: 'Puran', en: 'Old' },
    'ঢাকা': { translit: 'Dhaka', en: 'Dhaka Capital' },
    'শহর': { translit: 'shohor', en: 'city' },
    'খুব': { translit: 'khub', en: 'very' },
    'ইতিহাস': { translit: 'ittihash', en: 'history / historical' },
    'এবং': { translit: 'ebong', en: 'and' },
    'রিকশায়': { translit: 'rikshay', en: 'on a rickshaw' },
    'চড়ে': { translit: 'choṛe', en: 'by riding / riding' },
    'ঘোরা': { translit: 'ghora', en: 'roaming / wandering' },
    'আনন্দদায়ক': { translit: 'anondodayok', en: 'satisfying / delightful' },
    'লালবাগ': { translit: 'Lalbagh', en: 'Red Garden / Lalbagh' },
    'কেল্লা': { translit: 'Kella', en: 'Fort' },
    'যাবেন?': { translit: 'jaben?', en: 'will you go? (formal)' },
    'ভাড়া': { translit: 'vhara', en: 'rent / fare' },
    'কত?': { translit: 'koto?', en: 'how much?' },
    'ইলিশ': { translit: 'Ilish', en: 'Hilsa' },
    'মাছ': { translit: 'Mach', en: 'Fish' },
    'ভাত': { translit: 'Bhat', en: 'Rice' },
    'বাঙালিরা': { translit: 'Bangalirra', en: 'Bengalis' },
    'সংস্কৃতিতে': { translit: 'shongskritite', en: 'in culture' },
    'খাবার': { translit: 'khabar', en: 'food' },
    'উদ্যোগ': { translit: 'udjapon', en: 'celebration' }
  };

  const handleSpeakParagraph = (text: string) => {
    speakBengali(text);
  };

  const handleFinishReading = () => {
    if (completedStories.includes(activeStory.id)) return;
    
    onGainXP(40, `Finished reading story "${activeStory.title}"`);
    onCompleteStory(activeStory.id);
  };

  // Convert a paragraph text into searchable clickable words for interactive glossary tooltips
  const renderInteractiveWords = (bengaliParagraph: string) => {
    // Remove punctuation
    const wordsList = bengaliParagraph.split(/(\s+|,|\.|\?|:|!|;|।)/);
    
    return wordsList.map((chunk, index) => {
      const cleanWord = chunk.replace(/[,\.\?!:;।]/g, '').trim();
      const glossary = glossaryWords[cleanWord];

      if (glossary) {
        return (
          <span 
            key={index}
            onClick={() => setTooltipWord({ bn: cleanWord, translit: glossary.translit, en: glossary.en })}
            className="cursor-help text-emerald-300 hover:text-emerald-400 font-bold border-b border-dashed border-emerald-500/40 relative inline-block mx-0.5"
            title="Click for translation"
          >
            {chunk}
          </span>
        );
      }
      return <span key={index}>{chunk}</span>;
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Controller: Story chooser & Toggles */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Toggle selectors */}
        <div className="flex flex-wrap gap-2.5">
          {READING_UNITS.map((unit, idx) => (
            <button
              key={unit.id}
              onClick={() => {
                setActiveStoryIdx(idx);
                setTooltipWord(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                idx === activeStoryIdx 
                  ? 'bg-gradient-to-tr from-emerald-500/20 to-teal-500/10 border border-emerald-500 text-emerald-400' 
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Passage {idx + 1}: {unit.title}
            </button>
          ))}
        </div>

        {/* Display option toggles */}
        <div className="flex items-center gap-3 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800/60 text-xs">
          <span className="text-slate-400 font-mono font-bold uppercase text-[9px]">TOGGLES:</span>
          
          <button 
            onClick={() => setShowBn(!showBn)}
            className={`flex items-center gap-1 font-semibold ${showBn ? 'text-emerald-400' : 'text-slate-500'}`}
          >
            {showBn ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
            <span>Bengali</span>
          </button>

          <button 
            onClick={() => setShowTrans(!showTrans)}
            className={`flex items-center gap-1 font-semibold ${showTrans ? 'text-emerald-400' : 'text-slate-500'}`}
          >
            {showTrans ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
            <span>Translit</span>
          </button>

          <button 
            onClick={() => setShowEn(!showEn)}
            className={`flex items-center gap-1 font-semibold ${showEn ? 'text-emerald-400' : 'text-slate-500'}`}
          >
            {showEn ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
            <span>English</span>
          </button>
        </div>
      </div>

      {/* Main Panel Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Core Narrative / Dialogue Deck */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl relative overflow-hidden">
            <span className="text-[10px] font-mono font-bold text-slate-400 border border-slate-800 bg-slate-950 px-2 py-1 rounded">
              {activeStory.category.toUpperCase()} • LEVEL: {activeStory.level}
            </span>

            <h2 className="text-xl font-bold text-white tracking-tight">{activeStory.title}</h2>
            <div className="h-px bg-slate-850 w-full"></div>

            {/* Interactive paragraphs */}
            <div className="space-y-6 pt-2">
              {activeStory.paragraphs?.map((p, pIdx) => (
                <div key={pIdx} className="p-4 rounded-xl bg-slate-950/40 border border-slate-850/60 hover:bg-slate-950/60 transition-colors space-y-2.5">
                  
                  {showBn && (
                    <div className="text-base text-slate-100 font-sans tracking-wide leading-relaxed">
                      {renderInteractiveWords(p.bn)}
                    </div>
                  )}

                  {showTrans && (
                    <p className="text-xs text-slate-400 font-mono italic leading-relaxed">
                      {p.translit}
                    </p>
                  )}

                  {showEn && (
                    <p className="text-xs text-slate-300">
                      {p.en}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      onClick={() => handleSpeakParagraph(p.bn)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-slate-900 transition-all cursor-pointer"
                      title="Read item"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Complete status */}
            <div className="pt-4 border-t border-slate-850 flex justify-between items-center">
              <span className="text-[10px] text-slate-500 font-mono">SCROLL WORDS FOR TOOLTIPS</span>
              <button
                onClick={handleFinishReading}
                disabled={completedStories.includes(activeStory.id)}
                className={`flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold rounded-xl transition-all border cursor-pointer ${
                  completedStories.includes(activeStory.id)
                    ? 'bg-slate-850 border-slate-800 text-slate-500' 
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-400 active:scale-95'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{completedStories.includes(activeStory.id) ? 'Completed Passage' : 'Mark Completed (+40 XP)'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar glossary tooltip display & cultural notes */}
        <div className="space-y-4">
          {/* Glossary word info display tool */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-md space-y-3.5 relative">
            <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>Word-by-Word Dictionary</span>
            </h3>

            {tooltipWord ? (
              <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/20 space-y-1.5 animate-fadeIn">
                <span className="text-[9px] font-mono font-bold text-emerald-400">ACTIVE SELECTION:</span>
                <p className="text-xl font-bold text-white font-sans">{tooltipWord.bn}</p>
                <p className="font-mono text-xs text-slate-400 italic font-medium">{tooltipWord.translit}</p>
                <div className="h-px bg-slate-800 w-full my-1.5"></div>
                <p className="text-xs text-slate-200">Means: <strong className="text-emerald-400">{tooltipWord.en}</strong></p>
                <button
                  onClick={() => speakBengali(tooltipWord.bn)}
                  className="mt-2 text-[10px] uppercase font-bold text-slate-400 hover:text-white flex items-center gap-1 border border-slate-800 bg-slate-900/55 px-2 py-1 rounded cursor-pointer"
                >
                  <Volume2 className="w-3 h-3" /> Speak
                </button>
              </div>
            ) : (
              <div className="p-5 text-center bg-slate-950/40 rounded-2xl border border-slate-850 border-dashed text-slate-500 text-xs">
                <HelpCircle className="w-6 h-6 text-slate-700 mx-auto mb-2" />
                <p>Click any green underlined word in the story to view its literal translation and phonetic pronunciation guides instantly!</p>
              </div>
            )}
          </div>

          {/* Social cultural guide block */}
          {activeStory.culturalNote && (
            <div className="bg-slate-900/50 border border-slate-850 p-5 rounded-3xl shadow-sm space-y-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-bold font-mono tracking-widest text-amber-400 uppercase">CULTURAL HERITAGE NOTE</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">{activeStory.culturalNote}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
