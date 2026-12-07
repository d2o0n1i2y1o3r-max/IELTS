import { NextResponse } from 'next/server';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { getUsersData, getLearnLessonsData } from '@/lib/db';
import { isBlockedRemovedUser } from '@/lib/blocked-users';

const SOCIAL_FILE = path.join(process.cwd(), 'data', 'social-data.json');
const TMP_SOCIAL_FILE = path.join(os.tmpdir(), 'ieltsprep-social-data.json');
const ADMIN_FILE = path.join(process.cwd(), 'data', 'admin-data.json');
const TMP_ADMIN_FILE = path.join(os.tmpdir(), 'ieltsprep-admin-data.json');

interface SocialStore {
  profiles: Record<string, any>;
  friendships: Record<string, string[]>;
  friendRequests: Array<{ from: string; to: string; createdAt: string }>;
  messages: Array<{ id: string; from: string; to: string; text: string; createdAt: string; readAt?: string | null }>;
  battles: Array<{
    id: string;
    challengerId: string;
    challengerName: string;
    opponentId: string;
    opponentName: string;
    joinedIds?: string[];
    startedAt?: string | null;
    questions: any[];
    submissions: Record<
      string,
      { userId: string; name: string; score: number; total: number; durationMs: number; finishedAt: string }
    >;
    winnerId: string | null;
    rewardClaimedBy: string[];
    createdAt: string;
  }>;
}

function readJson(file: string) {
  try {
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, 'utf-8') || '{}');
  } catch {
    return null;
  }
}

function getSocialStore(): SocialStore {
  const empty: SocialStore = {
    profiles: {},
    friendships: {},
    friendRequests: [],
    messages: [],
    battles: [],
  };
  const tmp = readJson(TMP_SOCIAL_FILE);
  const local = readJson(SOCIAL_FILE);
  let store: SocialStore = { ...empty, ...(local || {}) };
  if (tmp && fs.existsSync(TMP_SOCIAL_FILE)) {
    const tTime = fs.statSync(TMP_SOCIAL_FILE).mtimeMs;
    const lTime = fs.existsSync(SOCIAL_FILE) ? fs.statSync(SOCIAL_FILE).mtimeMs : 0;
    if (tTime >= lTime) store = { ...empty, ...tmp };
  }

  // Purge any permanently removed user entries from social store & friendships
  const blockedIds = new Set<string>(['user-dilshod-01']);
  for (const [id, prof] of Object.entries(store.profiles || {})) {
    if (isBlockedRemovedUser({ id, ...(prof || {}) })) {
      blockedIds.add(id);
      delete store.profiles[id];
    }
  }
  for (const bId of blockedIds) {
    delete store.friendships[bId];
  }
  for (const [uid, list] of Object.entries(store.friendships || {})) {
    store.friendships[uid] = (list || []).filter((fid) => !blockedIds.has(fid));
  }
  store.friendRequests = (store.friendRequests || []).filter(
    (r) => !blockedIds.has(r.from) && !blockedIds.has(r.to)
  );
  return store;
}

function saveSocialStore(store: SocialStore) {
  const payload = JSON.stringify(store, null, 2);
  try {
    fs.writeFileSync(SOCIAL_FILE, payload, 'utf-8');
  } catch {}
  try {
    fs.writeFileSync(TMP_SOCIAL_FILE, payload, 'utf-8');
  } catch {}
}

function getDirectoryUsers(store: SocialStore) {
  const map = new Map<string, any>();

  let adminJson = readJson(ADMIN_FILE) || { users: [] };
  const tmpAdmin = readJson(TMP_ADMIN_FILE);
  if (tmpAdmin && fs.existsSync(TMP_ADMIN_FILE)) {
    const tTime = fs.statSync(TMP_ADMIN_FILE).mtimeMs;
    const lTime = fs.existsSync(ADMIN_FILE) ? fs.statSync(ADMIN_FILE).mtimeMs : 0;
    if (tTime >= lTime) adminJson = tmpAdmin;
  }
  for (const u of adminJson.users || []) {
    if (!u.id || u.isDemo || u.plan === 'demo') continue;
    map.set(u.id, {
      id: u.id,
      name: u.name,
      email: u.email,
      xp: u.xp || 0,
      overallLevel: u.overallLevel || 'beginner',
      plan: u.plan || 'free',
      avatarLoadout: u.avatarLoadout || null,
      equippedBadgeId: u.equippedBadgeId || null,
    });
  }

  for (const ru of getUsersData()) {
    if (!ru.id || (ru.email || '').includes('@demo.')) continue;
    const prev = map.get(ru.id) || {};
    map.set(ru.id, {
      ...prev,
      id: ru.id,
      name: ru.name || prev.name,
      email: ru.email || prev.email,
      xp: Math.max(Number(prev.xp || 0), Number(ru.xp || 0)),
      overallLevel: ru.overallLevel || prev.overallLevel || 'beginner',
      plan: ru.plan || prev.plan || 'free',
    });
  }

  for (const [id, prof] of Object.entries(store.profiles || {})) {
    const prev = map.get(id) || {};
    map.set(id, {
      ...prev,
      ...prof,
      id,
      xp: Math.max(Number(prev.xp || 0), Number(prof.xp || 0)),
    });
  }

  return Array.from(map.values()).filter(
    (u) =>
      u.name &&
      !String(u.email || '').includes('@demo.') &&
      !isBlockedRemovedUser(u)
  );
}

function pick20TestQuestions() {
  const lessons = getLearnLessonsData();
  const pool: any[] = [];
  const seen = new Set<string>();
  for (const lesson of lessons) {
    for (const ex of lesson.exercises || []) {
      if (ex.type === 'multiple-choice' && Array.isArray(ex.options) && ex.options.length >= 2) {
        const key = (ex.question || '').trim().toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          pool.push(ex);
        }
      }
    }
  }
  // Shuffle Fisher-Yates & take 20, also shuffling each question's options
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 20).map((ex) => {
    const opts = [...(ex.options || [])];
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return { ...ex, options: opts };
  });
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || '';
    const query = (searchParams.get('q') || '').toLowerCase().trim();
    const peerId = searchParams.get('peerId') || '';

    const store = getSocialStore();
    const allUsers = getDirectoryUsers(store);

    const searchResults = query
      ? allUsers.filter(
          (u) =>
            u.id !== userId &&
            (u.name.toLowerCase().includes(query) || (u.email || '').toLowerCase().includes(query))
        )
      : allUsers.filter((u) => u.id !== userId).slice(0, 25);

    const friendIds = new Set(store.friendships[userId] || []);
    const friends = allUsers.filter((u) => friendIds.has(u.id));

    const requests = store.friendRequests || [];
    const userMap = new Map(allUsers.map((u) => [u.id, u]));
    const incomingRequests = requests
      .filter((r) => r.to === userId && !friendIds.has(r.from))
      .map((r) => {
        const sender = userMap.get(r.from);
        return sender ? { ...sender, requestCreatedAt: r.createdAt } : null;
      })
      .filter(Boolean);
    const outgoingRequestIds = requests
      .filter((r) => r.from === userId && !friendIds.has(r.to))
      .map((r) => r.to);

    const messages = peerId
      ? store.messages.filter(
          (m) => (m.from === userId && m.to === peerId) || (m.from === peerId && m.to === userId)
        )
      : [];

    const battles = store.battles
      .filter((b) => b.challengerId === userId || b.opponentId === userId)
      .slice(0, 20);

    const unreadByFriend: Record<string, number> = {};
    let totalUnreadMessages = 0;
    let latestUnreadMessage: { id: string; from: string; fromName: string; text: string; createdAt: string } | null = null;
    if (userId) {
      for (const m of store.messages || []) {
        if (m.to === userId && !m.readAt) {
          unreadByFriend[m.from] = (unreadByFriend[m.from] || 0) + 1;
          totalUnreadMessages += 1;
          const sender = userMap.get(m.from);
          latestUnreadMessage = {
            id: m.id,
            from: m.from,
            fromName: sender?.name || 'Do‘st',
            text: m.text,
            createdAt: m.createdAt,
          };
        }
      }
    }

    return NextResponse.json({
      searchResults,
      friends,
      incomingRequests,
      outgoingRequestIds,
      messages,
      battles,
      unreadByFriend,
      totalUnreadMessages,
      latestUnreadMessage,
    });
  } catch (err) {
    console.error('[social/GET]', err);
    return NextResponse.json({ error: 'Social fetch failed' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;
    const store = getSocialStore();

    if (action === 'sync_profile') {
      const user = body.user || body.profile;
      if (!user?.id || !user?.name) {
        return NextResponse.json({ error: 'Invalid user' }, { status: 400 });
      }
      if (isBlockedRemovedUser(user)) {
        return NextResponse.json({ success: false, blocked: true }, { status: 403 });
      }
      store.profiles[user.id] = {
        id: user.id,
        name: user.name,
        email: user.email || store.profiles[user.id]?.email || '',
        xp: Math.max(Number(user.xp || 0), Number(store.profiles[user.id]?.xp || 0)),
        overallLevel: user.overallLevel || store.profiles[user.id]?.overallLevel || 'beginner',
        plan: user.plan || store.profiles[user.id]?.plan || 'free',
        avatarLoadout: user.avatarLoadout ?? store.profiles[user.id]?.avatarLoadout ?? null,
        equippedBadgeId:
          user.equippedBadgeId !== undefined
            ? user.equippedBadgeId
            : store.profiles[user.id]?.equippedBadgeId ?? null,
      };
      saveSocialStore(store);
      return NextResponse.json({ success: true });
    }

    if (action === 'add_friend') {
      const { userId, friendId } = body;
      if (!userId || !friendId || userId === friendId) {
        return NextResponse.json({ error: 'Invalid friend ids' }, { status: 400 });
      }
      const alreadyFriends = (store.friendships[userId] || []).includes(friendId);
      if (alreadyFriends) {
        return NextResponse.json({ success: true, status: 'friends' });
      }
      if (!Array.isArray(store.friendRequests)) {
        store.friendRequests = [];
      }
      const alreadyPending = store.friendRequests.some(
        (r) => r.from === userId && r.to === friendId
      );
      if (!alreadyPending) {
        store.friendRequests.push({
          from: userId,
          to: friendId,
          createdAt: new Date().toISOString(),
        });
      }
      saveSocialStore(store);
      return NextResponse.json({ success: true, status: 'pending' });
    }

    if (action === 'respond_friend_request') {
      const { userId, fromId, accept } = body;
      if (!userId || !fromId || userId === fromId) {
        return NextResponse.json({ error: 'Invalid request ids' }, { status: 400 });
      }
      store.friendRequests = (store.friendRequests || []).filter(
        (r) => !(r.from === fromId && r.to === userId)
      );
      if (accept) {
        const listA = new Set(store.friendships[userId] || []);
        listA.add(fromId);
        store.friendships[userId] = Array.from(listA);

        const listB = new Set(store.friendships[fromId] || []);
        listB.add(userId);
        store.friendships[fromId] = Array.from(listB);

        // Clean any reverse request too
        store.friendRequests = store.friendRequests.filter(
          (r) => !(r.from === userId && r.to === fromId)
        );
      }
      saveSocialStore(store);
      return NextResponse.json({ success: true, accepted: Boolean(accept) });
    }

    if (action === 'send_message') {
      const { from, to, text } = body;
      if (!from || !to || !String(text || '').trim()) {
        return NextResponse.json({ error: 'Message text required' }, { status: 400 });
      }
      const msg = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        from,
        to,
        text: String(text).trim().slice(0, 800),
        createdAt: new Date().toISOString(),
        readAt: null,
      };
      store.messages.push(msg);
      if (store.messages.length > 500) {
        store.messages = store.messages.slice(-500);
      }
      saveSocialStore(store);
      return NextResponse.json({ success: true, message: msg });
    }

    if (action === 'mark_messages_read') {
      const { userId, peerId } = body;
      if (!userId || !peerId) {
        return NextResponse.json({ error: 'userId and peerId required' }, { status: 400 });
      }
      const now = new Date().toISOString();
      let changed = false;
      for (const m of store.messages || []) {
        if (m.to === userId && m.from === peerId && !m.readAt) {
          m.readAt = now;
          changed = true;
        }
      }
      if (changed) saveSocialStore(store);
      return NextResponse.json({ success: true, changed });
    }

    if (action === 'create_battle') {
      const { challengerId, challengerName, opponentId, opponentName } = body;
      if (!challengerId || !opponentId) {
        return NextResponse.json({ error: 'Challenger and opponent required' }, { status: 400 });
      }
      const questions = pick20TestQuestions();
      const battle = {
        id: `battle-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        challengerId,
        challengerName: challengerName || 'O‘yinchi 1',
        opponentId,
        opponentName: opponentName || 'Do‘st',
        joinedIds: [challengerId],
        startedAt: null,
        questions,
        submissions: {},
        winnerId: null,
        rewardClaimedBy: [],
        createdAt: new Date().toISOString(),
      };
      store.battles.unshift(battle);
      if (store.battles.length > 50) {
        store.battles = store.battles.slice(0, 50);
      }
      saveSocialStore(store);
      return NextResponse.json({ success: true, battle });
    }

    if (action === 'join_battle') {
      const { battleId, userId } = body;
      const battle = store.battles.find((b) => b.id === battleId);
      if (!battle) {
        return NextResponse.json({ error: 'Battle not found' }, { status: 404 });
      }
      if (!Array.isArray(battle.joinedIds)) {
        battle.joinedIds = [battle.challengerId];
      }
      if (userId && !battle.joinedIds.includes(userId)) {
        battle.joinedIds.push(userId);
      }
      const bothJoined =
        battle.joinedIds.includes(battle.challengerId) &&
        battle.joinedIds.includes(battle.opponentId);
      if (bothJoined && !battle.startedAt) {
        battle.startedAt = new Date().toISOString();
      }
      saveSocialStore(store);
      return NextResponse.json({ success: true, battle });
    }

    if (action === 'submit_battle') {
      const { battleId, userId, name, score, total, durationMs } = body;
      const battle = store.battles.find((b) => b.id === battleId);
      if (!battle) {
        return NextResponse.json({ error: 'Battle not found' }, { status: 404 });
      }
      const finishedAt = new Date().toISOString();
      battle.submissions[userId] = {
        userId,
        name: name || 'O‘yinchi',
        score: Number(score || 0),
        total: Number(total || 20),
        durationMs: Number(durationMs || 0),
        finishedAt,
      };

      // First player to finish all 20 tests wins +100 XP!
      let awardedWinnerXp = 0;
      if (!battle.winnerId) {
        battle.winnerId = userId;
        battle.rewardClaimedBy.push(userId);
        awardedWinnerXp = 100;
      }

      saveSocialStore(store);
      return NextResponse.json({
        success: true,
        battle,
        isWinner: battle.winnerId === userId,
        awardedWinnerXp,
      });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    console.error('[social/POST]', err);
    return NextResponse.json({ error: 'Social action failed' }, { status: 500 });
  }
}
