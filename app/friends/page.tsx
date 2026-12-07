'use client';

import React, { useCallback, useEffect, useState } from 'react';
import UzbekAvatar from '@/components/UzbekAvatar';
import PlayerNameBadges from '@/components/PlayerNameBadges';
import {
  getCupsProgress,
  getQuestPlayerState,
  recordQuestEvent,
  AvatarLoadout,
} from '@/lib/gamification';
import { isBlockedRemovedUser } from '@/lib/blocked-users';
import { awardLearnXp, readLocalProgressSafe, readStoredUserSafe } from '@/lib/learn-xp';
import {
  Users,
  Search,
  MessageSquare,
  Swords,
  UserPlus,
  Send,
  Trophy,
  Clock,
  Check,
  CheckCircle2,
  X,
  Zap,
  ArrowRight,
} from 'lucide-react';

interface SocialUser {
  id: string;
  name: string;
  email: string;
  xp: number;
  overallLevel: string;
  plan?: string;
  avatarLoadout?: AvatarLoadout | null;
  equippedBadgeId?: string | null;
}

interface ChatMessage {
  id: string;
  from: string;
  to: string;
  text: string;
  createdAt: string;
  readAt?: string | null;
}

interface BattleQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
}

interface BattleSession {
  id: string;
  challengerId: string;
  challengerName: string;
  opponentId: string;
  opponentName: string;
  joinedIds?: string[];
  startedAt?: string | null;
  questions: BattleQuestion[];
  submissions: Record<
    string,
    { userId: string; name: string; score: number; total: number; durationMs: number; finishedAt: string }
  >;
  winnerId: string | null;
  createdAt: string;
}

export default function FriendsPage() {
  const [me, setMe] = useState<SocialUser | null>(null);
  const [activeTab, setActiveTab] = useState<'friends' | 'chat' | 'battle'>('friends');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SocialUser[]>([]);
  const [friends, setFriends] = useState<SocialUser[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<SocialUser[]>([]);
  const [outgoingRequestIds, setOutgoingRequestIds] = useState<string[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<SocialUser | null>(null);
  const [profileModalUser, setProfileModalUser] = useState<SocialUser | null>(null);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [unreadByFriend, setUnreadByFriend] = useState<Record<string, number>>({});
  const [totalUnreadMessages, setTotalUnreadMessages] = useState(0);

  // Battle state (20 test questions, first to finish gets +100 XP!)
  const [battles, setBattles] = useState<BattleSession[]>([]);
  const [activeBattle, setActiveBattle] = useState<BattleSession | null>(null);
  const [battleIdx, setBattleIdx] = useState(0);
  const [battleAnswers, setBattleAnswers] = useState<Record<number, string>>({});
  const [battleStartMs, setBattleStartMs] = useState(0);
  const [battleElapsedSec, setBattleElapsedSec] = useState(0);
  const [waitElapsedSec, setWaitElapsedSec] = useState(0);
  const [battleResult, setBattleResult] = useState<{
    score: number;
    total: number;
    isWinner: boolean;
    awardedXp: number;
  } | null>(null);

  useEffect(() => {
    const syncMe = () => {
      const stored = readStoredUserSafe();
      const prog = readLocalProgressSafe();
      if (stored) {
        const current: SocialUser = {
          id: stored.id || prog.userId,
          name: stored.name || stored.nickname || 'O‘quvchi',
          email: stored.email || '',
          xp: Math.max(Number(stored.xp || 0), prog.xp || 0),
          overallLevel: stored.overallLevel || 'beginner',
          plan: stored.plan || 'free',
          avatarLoadout: stored.avatarLoadout || null,
          equippedBadgeId: getQuestPlayerState().equippedBadgeId,
        };
        setMe(current);
        fetch('/api/social', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'sync_profile', user: current }),
        }).catch(() => {});
      } else {
        setMe(null);
      }
    };
    syncMe();
    window.addEventListener('ielts_auth_changed', syncMe);
    return () => window.removeEventListener('ielts_auth_changed', syncMe);
  }, []);

  // Handle URL query params (?tab=chat&peerId=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const t = sp.get('tab');
    const peerId = sp.get('peerId');
    if (t === 'chat' || t === 'battle' || t === 'friends') {
      setActiveTab(t);
    }
    if (peerId && friends.length > 0) {
      const target = friends.find((f) => f.id === peerId);
      if (target) setSelectedFriend(target);
    }
  }, [friends]);

  const loadSocial = useCallback(async () => {
    if (!me) return;
    try {
      const params = new URLSearchParams({
        userId: me.id,
        q: searchQuery,
        ...(selectedFriend ? { peerId: selectedFriend.id } : {}),
      });
      const res = await fetch(`/api/social?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setSearchResults((data.searchResults || []).filter((u: SocialUser) => !isBlockedRemovedUser(u)));
        setFriends((data.friends || []).filter((u: SocialUser) => !isBlockedRemovedUser(u)));
        setIncomingRequests((data.incomingRequests || []).filter((u: SocialUser) => !isBlockedRemovedUser(u)));
        setOutgoingRequestIds(data.outgoingRequestIds || []);
        setMessages(data.messages || []);
        const nextBattles: BattleSession[] = data.battles || [];
        setBattles(nextBattles);
        setUnreadByFriend(data.unreadByFriend || {});
        setTotalUnreadMessages(Number(data.totalUnreadMessages || 0));

        // Sync activeBattle live (so Waiting Lobby transitions immediately when 2nd player joins)
        setActiveBattle((prev) => {
          if (!prev) return null;
          const updated = nextBattles.find((b) => b.id === prev.id);
          if (!updated) return prev;
          if (!prev.startedAt && updated.startedAt) {
            setBattleStartMs(Date.now());
            setBattleElapsedSec(0);
          }
          return updated;
        });
      }
    } catch {}
  }, [me, searchQuery, selectedFriend]);

  // Mark incoming messages as read when chat with selectedFriend is open
  useEffect(() => {
    if (!me || activeTab !== 'chat' || !selectedFriend) return;
    if ((unreadByFriend[selectedFriend.id] || 0) > 0) {
      fetch('/api/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_messages_read', userId: me.id, peerId: selectedFriend.id }),
      })
        .then(() => {
          setUnreadByFriend((prev) => ({ ...prev, [selectedFriend.id]: 0 }));
        })
        .catch(() => {});
    }
  }, [me, activeTab, selectedFriend, unreadByFriend]);

  useEffect(() => {
    loadSocial();
    const intervalMs = activeBattle && !activeBattle.startedAt ? 2500 : 4000;
    const id = setInterval(loadSocial, intervalMs);
    return () => clearInterval(id);
  }, [loadSocial, activeBattle]);

  // Live timer during active 20-question Battle OR Waiting Lobby seconds counter
  useEffect(() => {
    if (!activeBattle || battleResult) return;
    const id = setInterval(() => {
      if (activeBattle.startedAt) {
        setBattleElapsedSec(Math.floor((Date.now() - battleStartMs) / 1000));
      } else {
        const createdMs = new Date(activeBattle.createdAt).getTime() || Date.now();
        setWaitElapsedSec(Math.max(0, Math.floor((Date.now() - createdMs) / 1000)));
      }
    }, 500);
    return () => clearInterval(id);
  }, [activeBattle, battleStartMs, battleResult]);

  const handleAddFriend = async (target: SocialUser) => {
    if (!me) return;
    await fetch('/api/social', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add_friend', userId: me.id, friendId: target.id }),
    });
    await loadSocial();
  };

  const handleRespondRequest = async (fromUser: SocialUser, accept: boolean) => {
    if (!me) return;
    const res = await fetch('/api/social', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'respond_friend_request',
        userId: me.id,
        fromId: fromUser.id,
        accept,
      }),
    });
    if (res.ok && accept) {
      recordQuestEvent('friendsAdded', 1);
    }
    await loadSocial();
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!me || !selectedFriend || !chatInput.trim()) return;
    const text = chatInput.trim();
    setChatInput('');
    await fetch('/api/social', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'send_message', from: me.id, to: selectedFriend.id, text }),
    });
    await loadSocial();
  };

  const startBattleWith = async (opponent: SocialUser) => {
    if (!me) return;
    const res = await fetch('/api/social', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_battle',
        challengerId: me.id,
        challengerName: me.name,
        opponentId: opponent.id,
        opponentName: opponent.name,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      openBattleSession(data.battle);
      await loadSocial();
    }
  };

  const openBattleSession = async (battle: BattleSession) => {
    setActiveBattle(battle);
    setBattleIdx(0);
    setBattleAnswers({});
    setBattleResult(null);
    setBattleStartMs(Date.now());
    setBattleElapsedSec(0);
    setWaitElapsedSec(0);
    setActiveTab('battle');

    if (me) {
      try {
        const res = await fetch('/api/social', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'join_battle', battleId: battle.id, userId: me.id }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.battle) {
            setActiveBattle(data.battle);
            if (data.battle.startedAt) {
              setBattleStartMs(Date.now());
            }
          }
        }
      } catch {}
    }
  };

  const handleBattleAnswer = async (option: string) => {
    if (!activeBattle || !me || battleResult) return;
    const nextAnswers = { ...battleAnswers, [battleIdx]: option };
    setBattleAnswers(nextAnswers);

    if (battleIdx < activeBattle.questions.length - 1) {
      setBattleIdx(battleIdx + 1);
    } else {
      // Finished all 20 test questions!
      let correctCount = 0;
      activeBattle.questions.forEach((q, idx) => {
        if (nextAnswers[idx] === q.correctAnswer) correctCount++;
      });
      const durationMs = Date.now() - battleStartMs;

      const res = await fetch('/api/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_battle',
          battleId: activeBattle.id,
          userId: me.id,
          name: me.name,
          score: correctCount,
          total: activeBattle.questions.length,
          durationMs,
        }),
      });

      const data = await res.json();
      recordQuestEvent('battlesPlayed', 1);
      const awardedXp = data.awardedWinnerXp || 0;
      if (awardedXp > 0) {
        const updatedProg = awardLearnXp(awardedXp, undefined, me.id);
        setMe((prev) => (prev ? { ...prev, xp: updatedProg.xp } : prev));
      }

      setBattleResult({
        score: correctCount,
        total: activeBattle.questions.length,
        isWinner: Boolean(data.isWinner),
        awardedXp,
      });
      await loadSocial();
    }
  };

  const friendIds = new Set(friends.map((f) => f.id));

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <Users className="w-7 h-7 text-brand-500" />
            Do&apos;stlar, Chat &amp; Battle
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Do&apos;st izlang, chatda gaplashing, profilini ko&apos;ring va 20 ta testli Battle&apos;da +100 XP yuting!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'friends' as const, label: "Do'stlar", icon: Users },
            { id: 'chat' as const, label: 'Chat', icon: MessageSquare },
            { id: 'battle' as const, label: 'Battle (20 test)', icon: Swords },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl text-xs font-extrabold transition ${
                  activeTab === t.id
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-500/25'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
                {t.id === 'friends' && incomingRequests.length > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black leading-none">
                    {incomingRequests.length}
                  </span>
                )}
                {t.id === 'chat' && totalUnreadMessages > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-black leading-none animate-pulse">
                    {totalUnreadMessages}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: FRIENDS SEARCH & LIST */}
      {activeTab === 'friends' && (
        <div className="space-y-6">
          {/* Rozilik jadvali (Incoming friend requests with ✓ and X) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-amber-500" />
                Do&apos;stlik so&apos;rovlari (Rozilik jadvali)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500 text-xs font-extrabold">
                {incomingRequests.length} ta kutilmoqda
              </span>
            </div>

            {incomingRequests.length === 0 ? (
              <p className="text-xs text-slate-400 py-3">
                Hozircha sizga kelgan yangi do&apos;stlik so&apos;rovlari yo&apos;q.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-extrabold uppercase text-slate-400">
                      <th className="py-2 pr-3">O&apos;yinchi</th>
                      <th className="py-2 px-3">XP / Kubok</th>
                      <th className="py-2 pl-3 text-right">Rozilik</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {incomingRequests.map((req) => (
                      <tr key={req.id}>
                        <td className="py-2.5 pr-3">
                          <button
                            type="button"
                            onClick={() => setProfileModalUser(req)}
                            className="flex items-center gap-2.5 text-left hover:opacity-85"
                          >
                            <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 shrink-0">
                              <UzbekAvatar loadout={req.avatarLoadout} variant="portrait" size={40} />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-sm font-black text-slate-900 dark:text-white">
                                {req.name}
                              </span>
                              <PlayerNameBadges xp={req.xp} badgeId={req.equippedBadgeId} compact />
                            </div>
                          </button>
                        </td>
                        <td className="py-2.5 px-3 text-xs font-bold text-slate-500">
                          {req.xp} XP · 🏆 {getCupsProgress(req.xp).wonCount} kubok
                        </td>
                        <td className="py-2.5 pl-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleRespondRequest(req, true)}
                              title="Roziman — Do'st sifatida qo'shish"
                              className="w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-sm cursor-pointer transition"
                            >
                              <Check className="w-4 h-4 stroke-[3]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRespondRequest(req, false)}
                              title="Rad etish — Do'st bo'lmasin"
                              className="w-9 h-9 rounded-xl bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-sm cursor-pointer transition"
                            >
                              <X className="w-4 h-4 stroke-[3]" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Search users */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4">
            <h2 className="font-black text-base text-slate-900 dark:text-white">Do&apos;stlarni izlash</h2>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ism yoki email bo'yicha qidiring..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {searchResults.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">Foydalanuvchi topilmadi</p>
              ) : (
                searchResults.map((u) => {
                  const isFriend = friendIds.has(u.id);
                  const isOutgoing = outgoingRequestIds.includes(u.id);
                  const incomingFromUser = incomingRequests.find((r) => r.id === u.id);
                  return (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
                    >
                      <button
                        type="button"
                        onClick={() => setProfileModalUser(u)}
                        className="flex items-center gap-3 min-w-0 text-left hover:opacity-85"
                      >
                        <div className="w-11 h-11 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 shrink-0">
                          <UzbekAvatar loadout={u.avatarLoadout} variant="portrait" size={44} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-sm font-black text-slate-900 dark:text-white truncate">{u.name}</p>
                            <PlayerNameBadges xp={u.xp} badgeId={u.equippedBadgeId} compact />
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {u.xp} XP • 🏆 {getCupsProgress(u.xp).wonCount} kubok
                          </p>
                        </div>
                      </button>

                      {isFriend ? (
                        <span className="text-[11px] font-bold text-emerald-500 px-2.5 py-1 rounded-lg bg-emerald-500/10 shrink-0">
                          Do&apos;stingiz ✓
                        </span>
                      ) : incomingFromUser ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleRespondRequest(u, true)}
                            title="Roziman"
                            className="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center cursor-pointer"
                          >
                            <Check className="w-4 h-4 stroke-[3]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRespondRequest(u, false)}
                            title="Rad etish"
                            className="w-8 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-4 h-4 stroke-[3]" />
                          </button>
                        </div>
                      ) : isOutgoing ? (
                        <span className="text-[11px] font-bold text-amber-500 px-2.5 py-1 rounded-lg bg-amber-500/10 shrink-0">
                          So&apos;rov yuborildi
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddFriend(u)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0 cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" /> Qo&apos;shish
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* My Friends list */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4">
            <h2 className="font-black text-base text-slate-900 dark:text-white">
              Mening do&apos;stlarim ({friends.length})
            </h2>
            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {friends.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">
                  Hali do&apos;stlaringiz yo&apos;q. Chap tomondan do&apos;st qo&apos;shing!
                </p>
              ) : (
                friends.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
                  >
                    <button
                      type="button"
                      onClick={() => setProfileModalUser(f)}
                      className="flex items-center gap-3 min-w-0 text-left"
                    >
                      <div className="w-11 h-11 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 shrink-0">
                        <UzbekAvatar loadout={f.avatarLoadout} variant="portrait" size={44} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-black text-slate-900 dark:text-white truncate">{f.name}</p>
                          <PlayerNameBadges xp={f.xp} badgeId={f.equippedBadgeId} compact />
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {f.xp} XP • 🏆 {getCupsProgress(f.xp).wonCount}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFriend(f);
                          setActiveTab('chat');
                        }}
                        className="p-2 rounded-xl bg-blue-500/10 text-blue-500 hover:bg-blue-500/20"
                        title="Chat yozish"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startBattleWith(f)}
                        className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-1"
                        title="20 ta testlik Battle boshlash"
                      >
                        <Swords className="w-3.5 h-3.5" /> Battle
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          </div>
        </div>
      )}

      {/* TAB 2: FRIEND CHAT */}
      {activeTab === 'chat' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[460px]">
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <h3 className="text-xs font-extrabold uppercase text-slate-400 px-2">Suhbatdosh tanlang</h3>
            {friends.length === 0 ? (
              <p className="text-xs text-slate-400 p-3">Avval do&apos;st qo&apos;shing.</p>
            ) : (
              friends.map((f) => {
                const unread = unreadByFriend[f.id] || 0;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFriend(f)}
                    className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-2xl text-left transition ${
                      selectedFriend?.id === f.id
                        ? 'bg-brand-600 text-white'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0">
                        <UzbekAvatar loadout={f.avatarLoadout} variant="portrait" size={36} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-black truncate">{f.name}</p>
                        <p className="text-[10px] opacity-75">{f.xp} XP</p>
                      </div>
                    </div>
                    {unread > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-black shrink-0">
                        {unread}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <div className="md:col-span-8 flex flex-col justify-between p-4">
            {!selectedFriend ? (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
                Chap tomondan do&apos;stingizni tanlab chat boshlang
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-3">
                  <button
                    type="button"
                    onClick={() => setProfileModalUser(selectedFriend)}
                    className="flex items-center gap-2.5 text-left"
                  >
                    <div className="w-9 h-9 rounded-xl overflow-hidden">
                      <UzbekAvatar loadout={selectedFriend.avatarLoadout} variant="portrait" size={36} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-black">{selectedFriend.name}</p>
                        <PlayerNameBadges xp={selectedFriend.xp} badgeId={selectedFriend.equippedBadgeId} compact />
                      </div>
                      <p className="text-[10px] text-slate-400">Profilni ko&apos;rish uchun bosing</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => startBattleWith(selectedFriend)}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold flex items-center gap-1"
                  >
                    <Swords className="w-3.5 h-3.5" /> Battle (20 test)
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2.5 max-h-80 pr-1">
                  {messages.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-8">Hali xabarlar yo&apos;q. Salom yozing!</p>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-xs ${
                          m.from === me?.id
                            ? 'ml-auto bg-brand-600 text-white rounded-br-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-xs'
                        }`}
                      >
                        <p>{m.text}</p>
                        <div className="flex items-center justify-end gap-1 text-[9px] opacity-75 mt-1">
                          <span>
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {m.from === me?.id && (
                            <span className="font-black">
                              {m.readAt ? '✓✓' : '✓'}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleSendChat} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Xabar yozing..."
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold flex items-center gap-1"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: DO'STLAR BATTLE (20 TEST, FIRST FINISHER = +100 XP) */}
      {activeTab === 'battle' && (
        <div className="space-y-6">
          {activeBattle ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-black uppercase text-rose-500">⚔️ Do&apos;stlar Battle</span>
                  <h3 className="text-lg font-black">
                    {activeBattle.challengerName} vs {activeBattle.opponentName}
                  </h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-500" /> {battleElapsedSec}s
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-blue-500/15 text-blue-500 text-xs font-black">
                    {battleIdx + 1} / {activeBattle.questions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveBattle(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {battleResult ? (
                <div className="text-center py-6 space-y-4">
                  <div className="w-20 h-20 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                    <Trophy className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-black">
                    {battleResult.isWinner
                      ? 'TABRIKLAYMIZ! Siz birinchi tugatdingiz! 🏆'
                      : 'Battle yakunlandi!'}
                  </h2>
                  <p className="text-sm text-slate-500">
                    Natija: <strong>{battleResult.score} / {battleResult.total}</strong> to&apos;g&apos;ri • Vaqt: {battleElapsedSec} soniya
                  </p>
                  {battleResult.awardedXp > 0 && (
                    <div className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-black text-base">
                      <Zap className="w-5 h-5" /> +{battleResult.awardedXp} XP yutdingiz!
                    </div>
                  )}
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveBattle(null)}
                      className="px-6 py-3 rounded-2xl bg-brand-600 text-white font-bold text-sm"
                    >
                      Barcha Battle&apos;larga qaytish
                    </button>
                  </div>
                </div>
              ) : !activeBattle.startedAt ? (
                <div className="text-center py-8 space-y-5">
                  <div className="w-16 h-16 rounded-full bg-amber-500/15 border-2 border-amber-500/40 text-amber-500 flex items-center justify-center mx-auto animate-pulse">
                    <Clock className="w-8 h-8" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-black text-slate-900 dark:text-white">
                      ⏳ Ikkinchi o&apos;yinchi kutilmoqda...
                    </h2>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Battle boshlanishi uchun har ikkala o&apos;yinchi ham xonaga kirishi shart. Birdaniga boshlanmaydi!
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 font-black text-sm text-amber-500">
                    <Clock className="w-4 h-4" />
                    Kutish vaqti: {waitElapsedSec} soniya
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto text-left">
                    {[
                      { id: activeBattle.challengerId, name: activeBattle.challengerName },
                      { id: activeBattle.opponentId, name: activeBattle.opponentName },
                    ].map((p) => {
                      const joined = (activeBattle.joinedIds || [activeBattle.challengerId]).includes(p.id);
                      return (
                        <div
                          key={p.id}
                          className={`p-3 rounded-2xl border flex items-center justify-between ${
                            joined
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-500'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-400'
                          }`}
                        >
                          <span className="text-xs font-black truncate">{p.name}</span>
                          <span className="text-[11px] font-extrabold shrink-0">
                            {joined ? '✓ Kirdi' : '⏳ Kutilmoqda'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {battleIdx + 1}. {activeBattle.questions[battleIdx]?.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(activeBattle.questions[battleIdx]?.options || []).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleBattleAnswer(opt)}
                        className="p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-500/10 text-left text-sm font-bold transition flex items-center justify-between"
                      >
                        <span>{opt}</span>
                        <ArrowRight className="w-4 h-4 opacity-50" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-3">
                <h3 className="font-black text-base flex items-center gap-2">
                  <Swords className="w-5 h-5 text-rose-500" /> Yangi Battle boshlash (20 ta test)
                </h3>
                <p className="text-xs text-slate-500">
                  Ikkalangizga ham bir xil 20 ta test beriladi. Kim birinchi yechib bo&apos;lsa <strong>+100 XP</strong> oladi!
                </p>
                <div className="space-y-2 pt-2">
                  {(friends.length > 0 ? friends : searchResults).slice(0, 6).map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl overflow-hidden">
                          <UzbekAvatar loadout={u.avatarLoadout} variant="portrait" size={36} />
                        </div>
                        <span className="text-sm font-bold">{u.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => startBattleWith(u)}
                        className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black"
                      >
                        Chaqirish (20 test)
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-3">
                <h3 className="font-black text-base">Faol va yakunlangan Battle&apos;lar</h3>
                <div className="space-y-2.5 max-h-80 overflow-y-auto">
                  {battles.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-8">Hali battle&apos;lar yo&apos;q.</p>
                  ) : (
                    battles.map((b) => {
                      const mySub = me ? b.submissions?.[me.id] : undefined;
                      return (
                        <div
                          key={b.id}
                          className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-xs font-black">
                              {b.challengerName} ⚔️ {b.opponentName}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {b.winnerId
                                ? `G'olib: ${b.submissions[b.winnerId]?.name || 'Aniqlangan'} (+100 XP)`
                                : 'Hali g‘olib aniqlanmagan — tez yeching!'}
                            </p>
                          </div>
                          {!mySub ? (
                            <button
                              type="button"
                              onClick={() => openBattleSession(b)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shrink-0"
                            >
                              {!b.startedAt ? "⚔️ Battle'ga kirish" : "O'ynash"}
                            </button>
                          ) : (
                            <span className="text-[11px] font-bold text-emerald-500 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> {mySub.score}/20
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FRIEND PROFILE INSPECTOR MODAL (Dressed Full Avatar + XP + Cups) */}
      {profileModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 text-white border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl overflow-hidden border border-slate-700">
                  <UzbekAvatar loadout={profileModalUser.avatarLoadout} variant="portrait" size={56} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-black">{profileModalUser.name}</h3>
                    <PlayerNameBadges xp={profileModalUser.xp} badgeId={profileModalUser.equippedBadgeId} />
                  </div>
                  <p className="text-xs text-slate-400 uppercase">{profileModalUser.overallLevel || 'beginner'}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileModalUser(null)}
                className="p-2 rounded-xl hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 flex justify-center">
              <UzbekAvatar loadout={profileModalUser.avatarLoadout} variant="full" size={130} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30">
                <div className="text-xl font-black text-amber-400">{profileModalUser.xp} XP</div>
                <div className="text-[11px] text-slate-400">Jami to&apos;plagan XP</div>
              </div>
              <div className="p-3 rounded-2xl bg-purple-500/15 border border-purple-500/30">
                <div className="text-xl font-black text-purple-300">
                  🏆 {getCupsProgress(profileModalUser.xp).wonCount} / 30
                </div>
                <div className="text-[11px] text-slate-400">Yutgan kuboklari</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
