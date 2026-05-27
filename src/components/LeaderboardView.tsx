/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Trophy, Users, UserPlus, Flame, Sparkles, 
  Search, CheckCircle2, UserCheck, MessageSquare, BarChart3 
} from 'lucide-react';
import { UserProfile, LeaderboardUser, FriendRelation } from '../types';

interface LeaderboardViewProps {
  user: UserProfile;
}

const INITIAL_LEADERBOARD: LeaderboardUser[] = [
  { id: 'lb1', username: 'niloy_bose', displayName: 'Niloy Bose', xp: 2450, streak: 12, avatar: 'NB', rank: 1 },
  { id: 'lb2', username: 'mehnaz_islam', displayName: 'Mehnaz Islam', xp: 1980, streak: 9, avatar: 'MI', rank: 2 },
  { id: 'lb3', username: 'shakib_h', displayName: 'Shakib Hasan', xp: 1650, streak: 7, avatar: 'SH', rank: 3 },
  { id: 'lb4', username: 'priya_das', displayName: 'Priya Das', xp: 1320, streak: 5, avatar: 'PD', rank: 4 },
  { id: 'lb5', username: 'tanvir_r', displayName: 'Tanvir Rahman', xp: 950, streak: 3, avatar: 'TR', rank: 5 },
  { id: 'lb6', username: 'anjali_roy', displayName: 'Anjali Roy', xp: 750, streak: 4, avatar: 'AR', rank: 6 }
];

const INITIAL_FRIENDS: FriendRelation[] = [
  { id: 'fr1', username: 'shakib_h', displayName: 'Shakib Hasan', avatar: 'SH', xp: 1650, streak: 7, status: 'friend' },
  { id: 'fr2', username: 'niloy_bose', displayName: 'Niloy Bose', avatar: 'NB', xp: 2450, streak: 12, status: 'pending_received' },
  { id: 'fr3', username: 'priya_das', displayName: 'Priya Das', avatar: 'PD', xp: 1320, streak: 5, status: 'pending_sent' }
];

export default function LeaderboardView({ user }: LeaderboardViewProps) {
  const [activeTab, setActiveTab] = useState<'weekly' | 'monthly' | 'allTime'>('weekly');
  const [friendsList, setFriendsList] = useState<FriendRelation[]>(INITIAL_FRIENDS);
  const [friendInput, setFriendInput] = useState('');
  const [inviteFeedback, setInviteFeedback] = useState<string | null>(null);

  // Compare active stats modal/row helper
  const [comparingFriend, setComparingFriend] = useState<FriendRelation | null>(null);

  // Integrate current user into global list dynamically
  const getCombinedLeaderboard = (): LeaderboardUser[] => {
    const list = [...INITIAL_LEADERBOARD];
    
    // Scale existing users XP slightly for monthly/all-time multiplier
    const scaling = activeTab === 'weekly' ? 1 : activeTab === 'monthly' ? 2.5 : 6;
    const scaledList = list.map(u => ({
      ...u,
      xp: Math.round(u.xp * scaling)
    }));

    const currentUserEntry: LeaderboardUser = {
      id: 'current_user_id',
      username: user.username,
      displayName: user.displayName || user.username,
      xp: user.xp,
      streak: user.streak,
      avatar: (user.displayName || user.username).slice(0, 2).toUpperCase(),
      rank: 0,
      isCurrentUser: true
    };

    const combined = [...scaledList, currentUserEntry];
    combined.sort((a, b) => b.xp - a.xp);

    // Re-apply correct sequential 1-index rank
    return combined.map((u, index) => ({
      ...u,
      rank: index + 1
    }));
  };

  const currentLeaderboard = getCombinedLeaderboard();

  const handleSendInvite = () => {
    if (!friendInput.trim()) return;
    
    const token = friendInput.trim().toLowerCase();
    
    // Simple mock behavior: see if it fits other global users to simulate realism
    const existsInLeads = INITIAL_LEADERBOARD.find(u => u.username.toLowerCase() === token);
    
    const newInvite: FriendRelation = {
      id: `mfr_${Date.now()}`,
      username: token,
      displayName: existsInLeads ? existsInLeads.displayName : token.charAt(0).toUpperCase() + token.slice(1),
      avatar: token.slice(0, 2).toUpperCase(),
      xp: existsInLeads ? existsInLeads.xp : 350,
      streak: existsInLeads ? existsInLeads.streak : 1,
      status: 'pending_sent'
    };

    setFriendsList(prev => [...prev, newInvite]);
    setInviteFeedback(`Friend request sent to @${token}!`);
    setFriendInput('');
    setTimeout(() => {
      setInviteFeedback(null);
    }, 3000);
  };

  const handleAcceptInvite = (friendId: string) => {
    setFriendsList(prev => prev.map(f => {
      if (f.id === friendId) {
        return { ...f, status: 'friend' };
      }
      return f;
    }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl flex items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-500">
          <Trophy className="w-6 h-6 fill-amber-500/10" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-100 font-sans">Global Arena & Friends System</h2>
          <p className="text-xs text-slate-400">Compete with Bengali learners worldwide, check your stats, and invite peers.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Leaderboard Table Row on left (md:col-span-2) */}
        <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-5 shadow-xl">
          {/* Tabs header */}
          <div className="flex justify-between items-center border-b border-slate-850 pb-3">
            <h3 className="font-bold text-sm text-slate-100 uppercase tracking-tight font-sans">Scholars leaderboard</h3>
            <div className="bg-slate-950 p-1.5 rounded-xl border border-slate-850 flex gap-1 font-mono text-[10px]">
              {([
                { id: 'weekly', label: 'WEEKLY' },
                { id: 'monthly', label: 'MONTHLY' },
                { id: 'allTime', label: 'ALL TIME' }
              ] as const).map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    activeTab === tab.id 
                      ? 'bg-amber-500/15 border border-amber-500/25 text-amber-400' 
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Leaders Render */}
          <div className="space-y-2.5">
            {currentLeaderboard.map((student) => {
              // Rank representation
              const isTop3 = student.rank <= 3;
              const rankColor = student.rank === 1 ? 'bg-amber-500 text-slate-950' : 
                                student.rank === 2 ? 'bg-slate-300 text-slate-950' :
                                student.rank === 3 ? 'bg-amber-700 text-white' : 'bg-slate-850 text-slate-400';

              const isMe = student.isCurrentUser;

              return (
                <div 
                  key={student.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 transition-all duration-300 ${
                    isMe 
                      ? 'bg-emerald-500/10 border-emerald-550 shadow-md scale-[1.01]' 
                      : 'bg-slate-950 border-slate-850/60 hover:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank indicator */}
                    <span className={`w-6 h-6 rounded-full font-mono text-xs font-bold flex items-center justify-center shrink-0 border border-slate-800/20 ${rankColor}`}>
                      {student.rank}
                    </span>

                    {/* Avatar sphere */}
                    <div className="w-9 h-9 bg-slate-800 border border-slate-750 rounded-xl flex items-center justify-center font-bold text-xs font-mono text-slate-300 shrink-0">
                      {student.avatar}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-200">
                        {student.displayName}
                        {isMe && <span className="ml-1.5 text-[8px] font-mono bg-emerald-400/15 text-emerald-400 border border-emerald-400/20 px-1 rounded uppercase">YOU</span>}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-mono">@{student.username}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Streak details */}
                    <div className="flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
                      <span className="text-xs font-bold font-mono text-slate-400">{student.streak}</span>
                    </div>

                    {/* XP details */}
                    <div className="py-1 px-2.5 bg-slate-900 border border-slate-800 rounded-lg text-right min-w-[4.5rem]">
                      <span className="text-[9px] text-slate-500 uppercase font-mono tracking-tighter block leading-none">XP POINT</span>
                      <span className="text-xs font-bold font-mono text-slate-300">{student.xp}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Friends System Panel */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-850 pb-2.5">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Peers Circle</span>
            </h3>

            {/* Friend search/add interface */}
            <div className="space-y-1.5">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Insert username..."
                  value={friendInput}
                  onChange={(e) => setFriendInput(e.target.value)}
                  className="bg-slate-950 border border-slate-850 w-full focus:border-indigo-500 text-xs rounded-lg p-2 text-slate-100 placeholder-slate-600 focus:outline-none"
                />
                <button
                  onClick={handleSendInvite}
                  disabled={!friendInput}
                  className="p-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 text-xs font-bold rounded-lg cursor-pointer transition-all"
                  title="Send Invite"
                >
                  <UserPlus className="w-4 h-4" />
                </button>
              </div>

              {inviteFeedback && (
                <div className="text-[10px] text-emerald-400 font-bold bg-emerald-500/5 px-2.5 py-1 rounded border border-emerald-500/10">
                  {inviteFeedback}
                </div>
              )}
            </div>

            {/* Friend relationships container loop */}
            <div className="space-y-2.5 max-h-[16rem] overflow-y-auto pr-1">
              {friendsList.map(friend => (
                <div key={friend.id} className="p-3 bg-slate-950 border border-slate-850/80 rounded-xl flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center font-mono font-bold text-slate-400">
                      {friend.avatar}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">{friend.displayName}</h4>
                      <p className="text-[9px] text-slate-500 font-mono">@{friend.username}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {friend.status === 'friend' && (
                      <button
                        onClick={() => setComparingFriend(friend)}
                        className="p-1 px-2.5 bg-slate-900 hover:bg-slate-855 border border-slate-800 hover:text-white rounded-lg text-[10px] text-slate-400 transition-all font-mono font-bold cursor-pointer"
                      >
                        Compare
                      </button>
                    )}

                    {friend.status === 'pending_received' && (
                      <button
                        onClick={() => handleAcceptInvite(friend.id)}
                        className="p-1 px-2 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 border border-emerald-500/20 rounded-lg text-[9px] font-bold uppercase cursor-pointer"
                      >
                        Accept
                      </button>
                    )}

                    {friend.status === 'pending_sent' && (
                      <span className="text-[9px] font-bold font-mono text-slate-500 px-2 py-0.5 rounded bg-slate-900 border border-slate-850 uppercase">
                        Pending
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active stats comparator overlay block */}
          {comparingFriend && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-md space-y-4">
              <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
                <span className="text-xs font-bold font-mono text-indigo-400 flex items-center gap-1 uppercase">
                  <BarChart3 className="w-4.5 h-4.5" /> Compare Stats
                </span>
                <button 
                  onClick={() => setComparingFriend(null)} 
                  className="text-[10px] text-slate-500 hover:text-slate-350 font-mono"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-1 text-center">
                  <span className="text-[9px] text-slate-500 font-mono uppercase font-bold tracking-wider block">Your Cumulative XP</span>
                  <p className="text-lg font-bold text-emerald-400 font-mono">{user.xp}</p>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-1 text-center">
                  <span className="text-[9px] text-slate-500 font-mono uppercase font-bold tracking-wider block">Their Cumulative XP</span>
                  <p className="text-lg font-bold text-indigo-400 font-mono">{comparingFriend.xp}</p>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-1 text-center">
                  <span className="text-[9px] text-slate-500 font-mono uppercase font-bold tracking-wider block">Your Streak</span>
                  <p className="text-lg font-bold text-emerald-400 font-mono">{user.streak} days</p>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-1 text-center">
                  <span className="text-[9px] text-slate-500 font-mono uppercase font-bold tracking-wider block">Their Streak</span>
                  <p className="text-lg font-bold text-indigo-400 font-mono">{comparingFriend.streak} days</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
