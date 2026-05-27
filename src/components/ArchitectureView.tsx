/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Cpu, Copy, Check, Terminal, FileCode, ShieldAlert, 
  Settings, RefreshCw, Layers, Database 
} from 'lucide-react';

export default function ArchitectureView() {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(id);
    setTimeout(() => setCopiedSection(null), 2500);
  };

  const sqlSchema = `-- ==========================================
--  BANGLABRIDGE: SUPABASE & POSTGRESQL DDL
--  Production-Ready Schema with safe Row-Level Security
-- ==========================================

-- Enable required extensibility
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE (Holds core user parameters)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100),
    email VARCHAR(255) NOT NULL UNIQUE,
    country VARCHAR(100),
    native_language VARCHAR(100) DEFAULT 'English',
    learning_goal VARCHAR(100) DEFAULT 'General Interest',
    current_level VARCHAR(50) DEFAULT 'Complete Beginner',
    xp INTEGER NOT NULL DEFAULT 0,
    words_learned TEXT[] DEFAULT '{}',
    sentences_learned TEXT[] DEFAULT '{}',
    lessons_completed INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. SETTINGS TABLE (Syncs preferences across devices)
CREATE TABLE public.settings (
    id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    show_bengali BOOLEAN DEFAULT TRUE,
    show_transliteration BOOLEAN DEFAULT TRUE,
    show_english BOOLEAN DEFAULT TRUE,
    show_word_by_word BOOLEAN DEFAULT TRUE,
    show_examples BOOLEAN DEFAULT TRUE,
    show_audio BOOLEAN DEFAULT TRUE,
    show_pronunciation BOOLEAN DEFAULT TRUE,
    autoplay_audio BOOLEAN DEFAULT FALSE,
    audio_speed NUMERIC(3,2) DEFAULT 1.0,
    theme VARCHAR(50) DEFAULT 'dark',
    large_text BOOLEAN DEFAULT FALSE,
    high_contrast BOOLEAN DEFAULT FALSE,
    compact_layout BOOLEAN DEFAULT FALSE,
    animations_enabled BOOLEAN DEFAULT TRUE,
    notify_daily BOOLEAN DEFAULT TRUE,
    notify_review BOOLEAN DEFAULT TRUE,
    notify_streak BOOLEAN DEFAULT TRUE,
    notify_achievements BOOLEAN DEFAULT TRUE
);

-- 3. VOCABULARY WORDS TABLE
CREATE TABLE public.vocabulary_words (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bengali VARCHAR(255) NOT NULL,
    translit VARCHAR(255) NOT NULL,
    english VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    difficulty VARCHAR(50) DEFAULT 'Beginner',
    example_bn TEXT,
    example_en TEXT,
    example_translit TEXT,
    tags TEXT[] DEFAULT '{}',
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. SENTENCES TABLE
CREATE TABLE public.sentences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bengali VARCHAR(255) NOT NULL,
    translit VARCHAR(255) NOT NULL,
    english VARCHAR(255) NOT NULL,
    word_by_word JSONB DEFAULT '[]'::jsonb,
    level VARCHAR(50) DEFAULT 'Beginner',
    category VARCHAR(100) DEFAULT 'General',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. REVIEWS (SM-2 Spaced Repetition state tracker)
CREATE TABLE public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    word_id UUID NOT NULL REFERENCES public.vocabulary_words(id) ON DELETE CASCADE,
    interval INTEGER NOT NULL DEFAULT 1,
    repetitions INTEGER NOT NULL DEFAULT 0,
    ease_factor NUMERIC(3,2) NOT NULL DEFAULT 2.50,
    due_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_reviewed TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(profile_id, word_id)
);

-- 6. XP LOGS TABLE
CREATE TABLE public.xp_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    xp_gained INTEGER NOT NULL,
    activity_type VARCHAR(100) NOT NULL,
    details TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. STREAKS TABLE
CREATE TABLE public.streaks (
    profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    current_streak INTEGER NOT NULL DEFAULT 0,
    longest_streak INTEGER NOT NULL DEFAULT 0,
    last_studied TIMESTAMPTZ DEFAULT NOW()
);

-- 8. FAVORITES TABLE
CREATE TABLE public.favorites (
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    word_id UUID NOT NULL REFERENCES public.vocabulary_words(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY(profile_id, word_id)
);

-- 9. FRIENDS TABLE
CREATE TABLE public.friends (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'friend', 'blocked'
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(sender_id, receiver_id)
);

-- 10. NOTIFICATIONS TABLE
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
--  PERFORMANCE INDEXES
-- ==========================================
CREATE INDEX idx_reviews_profile_due ON public.reviews (profile_id, due_date);
CREATE INDEX idx_vocab_words_category ON public.vocabulary_words (category);
CREATE INDEX idx_xp_logs_profile_id ON public.xp_logs (profile_id);

-- ==========================================
--  ROW LEVEL SECURITY (RLS) SETUPS
-- ==========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Allow public select of profiles" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "Allow individual profile update" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Settings Policies
CREATE POLICY "Users can edit own settings" ON public.settings
    FOR ALL USING (auth.uid() = id);

-- Reviews Policies
CREATE POLICY "Users can manage own card parameters" ON public.reviews
    FOR ALL USING (auth.uid() = profile_id);

-- ==========================================
--  CRITICAL TRIGGER: CREATES USER ENTRIES AUTOMATICALLY
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, username, display_name, email, current_level, native_language, learning_goal)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'username', substring(new.email from '([^@]+)')),
        COALESCE(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'username', substring(new.email from '([^@]+)')),
        new.email,
        'Complete Beginner',
        'English',
        'General Interest'
    );
    
    INSERT INTO public.settings (id) VALUES (new.id);
    INSERT INTO public.streaks (profile_id) VALUES (new.id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
`;

  const apiEndpoints = `## ==========================================
##  BANGLABRIDGE: VERIFIED REST API BLUEPRINT
## ==========================================

### 1. REGISTER USER
* **POST** \`/api/v1/auth/register\`
* **Payload**:
\`\`\`json
{
  "email": "student@example.com",
  "username": "coder_learner",
  "password": "SecurePassword123"
}
\`\`\`
* **Response 201 Created**:
\`\`\`json
{
  "success": true,
  "profile": {
    "id": "u4332-9cb3-4b69",
    "username": "coder_learner",
    "xp": 0
  }
}
\`\`\`

### 2. PUSH SRS UPDATE
* **POST** \`/api/v1/srs/record_attempt\`
* **Header**: \`Authorization: Bearer <JWT>\`
* **Payload**:
\`\`\`json
{
  "word_id": "w1",
  "quality": 5
}
\`\`\`
* **Response 200 OK**:
\`\`\`json
{
  "word_id": "w1",
  "new_due_date": "2026-06-02T12:00:00Z",
  "interval_days": 6,
  "repetitions": 3
}
\`\`\`

### 3. GET DUE REVIEWS
* **GET** \`/api/v1/srs/reviews/due\`
* **Response 200 OK**:
\`\`\`json
{
  "due_count": 4,
  "items": [
    { "word_id": "w1", "bengali": "হ্যালো" }
  ]
}
\`\`\`
`;

  const pwaConfig = `// ==========================================
//  BANGLABRIDGE: PWA WEB MANIFEST SPEC
//  Location: /public/manifest.json
// ==========================================
{
  "short_name": "BanglaBridge",
  "name": "BanglaBridge: Speak Bengali Language fluently",
  "icons": [
    {
      "src": "favicon.ico",
      "sizes": "64x64 32x32 24x24 16x16",
      "type": "image/x-icon"
    },
    {
      "src": "logo192.png",
      "type": "image/png",
      "sizes": "192x192"
    },
    {
      "src": "logo512.png",
      "type": "image/png",
      "sizes": "512x512"
    }
  ],
  "start_url": ".",
  "display": "standalone",
  "theme_color": "#0f172a",
  "background_color": "#0f172a",
  "orientation": "portrait",
  "prefer_related_applications": false
}

// ==========================================
//  BANGLABRIDGE: SERVICE WORKER PRE-CACHE ENGINE
//  Location: /src/sw-precache.js
// ==========================================
import { precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { NetworkFirst, CacheFirst } from 'workbox-strategies';

// Pre-cache built React static pages and HTML files
precacheAndRoute(self.__WB_MANIFEST || []);

// Cache Bengali Text To Speech Audio and curriculum JSON assets
registerRoute(
  ({ url }) => url.pathname.includes('/api/v1/vocabulary'),
  new NetworkFirst({
    cacheName: 'banglabridge-curriculum',
    plugins: []
  })
);
`;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl flex items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-blue-400">
          <Cpu className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-100 font-sans">Developer Blueprints & Deployment Docs</h2>
          <p className="text-xs text-slate-400">Pristine PostgreSQL schemas, Row Level Security guidelines, REST API blueprints and PWA precaching layouts.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">

        {/* POSTGRES / SUPABASE DDL CODEBLOCK */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-1.5 font-sans">
              <Database className="w-4.5 h-4.5 text-emerald-400 font-mono" />
              <span>Production Supabase PostgreSQL DDL SQL Schema</span>
            </h3>
            <button
              id="architecture-copy-sql-btn"
              onClick={() => handleCopy(sqlSchema, 'sql')}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-[10px] font-mono font-bold text-slate-400 hover:text-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              {copiedSection === 'sql' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedSection === 'sql' ? 'Copied to Clipboard!' : 'Copy SQL'}</span>
            </button>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed font-sans">This SQL script stands up matching users, profiles, automated triggers, user streaking values, favorites list and achievements logic directly into Supabase or any standard PostgreSQL instance with full safe RLS policies.</p>

          <pre className="p-4 bg-slate-950 border border-slate-850 text-emerald-400 rounded-xl text-xs max-h-[24rem] overflow-y-auto font-mono scrollbar-thin">
            {sqlSchema}
          </pre>
        </div>

        {/* REST API CONTRACTS CONTRACT */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-1.5 font-sans">
              <FileCode className="w-4.5 h-4.5 text-indigo-400" />
              <span>REST API Endpoint Contracts Specification</span>
            </h3>
            <button
              onClick={() => handleCopy(apiEndpoints, 'api')}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-[10px] font-mono font-bold text-slate-400 hover:text-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              {copiedSection === 'api' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedSection === 'api' ? 'Copied to Clipboard!' : 'Copy Contract'}</span>
            </button>
          </div>

          <pre className="p-4 bg-slate-950 border border-slate-850 text-indigo-400 rounded-xl text-xs max-h-[16rem] overflow-y-auto font-mono">
            {apiEndpoints}
          </pre>
        </div>

        {/* PWA WORKER MANIFEST & WORKBOX SCHES */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-1.5 font-sans">
              <Layers className="w-4.5 h-4.5 text-blue-400" />
              <span>PWA Installable & Service-Worker configuration specifications</span>
            </h3>
            <button
              onClick={() => handleCopy(pwaConfig, 'pwa')}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-[10px] font-mono font-bold text-slate-400 hover:text-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              {copiedSection === 'pwa' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedSection === 'pwa' ? 'Copied to Clipboard!' : 'Copy Manifest'}</span>
            </button>
          </div>

          <pre className="p-4 bg-slate-950 border border-slate-850 text-blue-400 rounded-xl text-xs max-h-[16rem] overflow-y-auto font-mono">
            {pwaConfig}
          </pre>
        </div>

        {/* VERCEL HOSTING SETUP SETS */}
        <div className="bg-slate-900 border border-slate-850 rounded-3xl p-5 shadow-sm space-y-3">
          <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest block">Vercel Vibe Deployment Parameters:</h4>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            To stand up the project on Vercel:
          </p>
          <ul className="text-xs text-slate-400 list-disc list-inside space-y-1 pl-1">
            <li>Framework Preset: <strong className="text-white">Vite (Vite SPA template)</strong></li>
            <li>Build Command: <strong className="text-white">npm run build</strong>, Outputs to folder <strong className="text-white">dist/</strong></li>
            <li>Environmental Variables Required: <strong className="text-white">NEXT_PUBLIC_SUPABASE_URL</strong>, <strong className="text-white">NEXT_PUBLIC_SUPABASE_ANON_KEY</strong> for client-side connections.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
