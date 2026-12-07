import { NextResponse } from 'next/server';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { findUserByEmail, saveUser, updateUser } from '@/lib/db';
import { isBlockedRemovedUser } from '@/lib/blocked-users';
import { User } from '@/lib/types';

// RFC 5322 asosida sodda email regex
const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

const ADMIN_DATA_FILE = path.join(process.cwd(), 'data', 'admin-data.json');
const TMP_ADMIN_DATA_FILE = path.join(os.tmpdir(), 'ieltsprep-admin-data.json');
const SOCIAL_DATA_FILE = path.join(process.cwd(), 'data', 'social-data.json');
const TMP_SOCIAL_DATA_FILE = path.join(os.tmpdir(), 'ieltsprep-social-data.json');

function syncToAdminStore(userObj: User) {
  try {
    let store: any = { users: [], deletedEmails: [], deletedIds: [] };
    const useTmp = fs.existsSync(TMP_ADMIN_DATA_FILE);
    const srcFile = useTmp ? TMP_ADMIN_DATA_FILE : ADMIN_DATA_FILE;
    if (fs.existsSync(srcFile)) {
      store = JSON.parse(fs.readFileSync(srcFile, 'utf-8') || '{"users":[]}');
    }
    const emailLower = userObj.email.toLowerCase();
    store.deletedEmails = (store.deletedEmails || []).filter((e: string) => e.toLowerCase() !== emailLower);
    store.deletedIds = (store.deletedIds || []).filter((id: string) => id !== userObj.id);

    const users = Array.isArray(store.users) ? store.users : [];
    const idx = users.findIndex(
      (u: any) => u.id === userObj.id || (u.email && u.email.toLowerCase() === emailLower)
    );

    if (idx >= 0) {
      users[idx] = {
        ...users[idx],
        name: userObj.name,
        email: userObj.email,
        overallLevel: userObj.overallLevel || users[idx].overallLevel,
        targetBand: userObj.targetBand || users[idx].targetBand,
        goal: userObj.goal || users[idx].goal,
        weeklyGoalMinutes: userObj.weeklyGoalMinutes || users[idx].weeklyGoalMinutes,
        xp: Math.max(Number(users[idx].xp || 0), Number(userObj.xp || 0)),
      };
    } else {
      users.push({
        id: userObj.id,
        name: userObj.name,
        email: userObj.email,
        isDemo: false,
        plan: userObj.plan || 'free',
        activeModel: userObj.activeModel || 'gemini',
        createdAt: userObj.createdAt,
        overallLevel: userObj.overallLevel,
        targetBand: userObj.targetBand,
        goal: userObj.goal,
        weeklyGoalMinutes: userObj.weeklyGoalMinutes,
        xp: userObj.xp || 0,
        writingEssays: [],
        speakingResponses: [],
        chats: [],
      });
    }

    store.users = users;
    const payload = JSON.stringify(store, null, 2);
    try {
      fs.writeFileSync(ADMIN_DATA_FILE, payload, 'utf-8');
    } catch {}
    try {
      fs.writeFileSync(TMP_ADMIN_DATA_FILE, payload, 'utf-8');
    } catch {}

    // Also sync registered user immediately into social directory so Friends & Battle finds them right away
    try {
      const sSrc = fs.existsSync(TMP_SOCIAL_DATA_FILE) ? TMP_SOCIAL_DATA_FILE : SOCIAL_DATA_FILE;
      const sStore = fs.existsSync(sSrc)
        ? JSON.parse(fs.readFileSync(sSrc, 'utf-8') || '{}')
        : { profiles: {}, friendships: {}, friendRequests: [], messages: [], battles: [] };
      if (!sStore.profiles) sStore.profiles = {};
      sStore.profiles[userObj.id] = {
        ...(sStore.profiles[userObj.id] || {}),
        id: userObj.id,
        name: userObj.name,
        email: userObj.email,
        xp: Math.max(Number(sStore.profiles[userObj.id]?.xp || 0), Number(userObj.xp || 0)),
        overallLevel: userObj.overallLevel || sStore.profiles[userObj.id]?.overallLevel || 'beginner',
        plan: userObj.plan || 'free',
      };
      const sPayload = JSON.stringify(sStore, null, 2);
      try { fs.writeFileSync(SOCIAL_DATA_FILE, sPayload, 'utf-8'); } catch {}
      try { fs.writeFileSync(TMP_SOCIAL_DATA_FILE, sPayload, 'utf-8'); } catch {}
    } catch {}
  } catch (err) {
    console.warn('Admin store sync error:', err);
  }
}

export async function POST(request: Request) {
  let body: {
    id?: string;
    name?: string;
    email?: string;
    overallLevel?: string;
    targetBand?: string;
    goal?: string;
    weeklyGoalMinutes?: number;
    xp?: number;
    plan?: string;
    activeModel?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const name = (body.name ?? '').trim();
  const email = (body.email ?? '').trim();

  if (isBlockedRemovedUser({ id: body.id, name, email })) {
    return NextResponse.json({ error: "Bu hisob o'chirilgan." }, { status: 403 });
  }

  if (!name || name.length < 2) {
    return NextResponse.json(
      { error: "Ism kamida 2 ta belgidan iborat bo'lishi kerak." },
      { status: 400 }
    );
  }

  if (!email) {
    return NextResponse.json({ error: 'Email kiritilishi shart.' }, { status: 400 });
  }

  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: "Email formati noto'g'ri. Masalan: user@example.com" },
      { status: 400 }
    );
  }

  const extraFields: Partial<User> = {
    name,
    email,
    ...(body.overallLevel ? { overallLevel: body.overallLevel } : {}),
    ...(body.targetBand ? { targetBand: body.targetBand } : {}),
    ...(body.goal ? { goal: body.goal } : {}),
    ...(body.weeklyGoalMinutes ? { weeklyGoalMinutes: body.weeklyGoalMinutes } : {}),
    ...(typeof body.xp === 'number' ? { xp: body.xp } : {}),
    ...(body.plan ? { plan: body.plan } : {}),
    ...(body.activeModel ? { activeModel: body.activeModel } : {}),
  };

  const existing = findUserByEmail(email);

  if (existing) {
    try {
      const updatedUser = updateUser(existing.id, {
        ...extraFields,
        xp: Math.max(Number(existing.xp || 0), Number(body.xp || 0)),
      });
      syncToAdminStore(updatedUser);
      return NextResponse.json(
        { success: true, user: updatedUser },
        { status: 200 }
      );
    } catch (err) {
      console.error('Update error:', err);
      return NextResponse.json({ error: "Yangilashda xato yuz berdi. Qayta urinib ko'ring." }, { status: 500 });
    }
  }

  const newUser: User = {
    id: body.id || `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    email,
    createdAt: new Date().toISOString(),
    overallLevel: body.overallLevel,
    targetBand: body.targetBand,
    goal: body.goal,
    weeklyGoalMinutes: body.weeklyGoalMinutes,
    xp: body.xp || 0,
    plan: body.plan || 'free',
    activeModel: body.activeModel || 'gemini',
  };

  try {
    saveUser(newUser);
    syncToAdminStore(newUser);
    return NextResponse.json(
      { success: true, user: newUser },
      { status: 201 }
    );
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: "Saqlashda xato yuz berdi. Qayta urinib ko'ring." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || '';
    const email = (searchParams.get('email') || '').toLowerCase().trim();
    const useTmp = fs.existsSync(TMP_ADMIN_DATA_FILE);
    const srcFile = useTmp ? TMP_ADMIN_DATA_FILE : ADMIN_DATA_FILE;
    if (!fs.existsSync(srcFile)) {
      return NextResponse.json({ plan: 'free', planPaid: false });
    }
    const store = JSON.parse(fs.readFileSync(srcFile, 'utf-8') || '{"users":[]}');
    const found = (store.users || []).find(
      (u: any) => (userId && u.id === userId) || (email && String(u.email || '').toLowerCase() === email)
    );
    if (!found) {
      return NextResponse.json({ plan: 'free', planPaid: false });
    }
    return NextResponse.json({
      plan: found.plan || 'free',
      planPaid: Boolean(found.planPaid),
      requestedPlan: found.requestedPlan || null,
    });
  } catch {
    return NextResponse.json({ plan: 'free', planPaid: false });
  }
}
