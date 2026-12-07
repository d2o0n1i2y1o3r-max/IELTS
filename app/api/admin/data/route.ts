import { NextResponse } from 'next/server';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { isBlockedRemovedUser } from '@/lib/blocked-users';

const DATA_FILE = path.join(process.cwd(), 'data', 'admin-data.json');
const USERS_FILE = path.join(process.cwd(), 'data', 'users.json');
const SOCIAL_FILE = path.join(process.cwd(), 'data', 'social-data.json');
const TMP_DATA_FILE = path.join(os.tmpdir(), 'ieltsprep-admin-data.json');
const TMP_USERS_FILE = path.join(os.tmpdir(), 'ieltsprep-users.json');
const TMP_SOCIAL_FILE = path.join(os.tmpdir(), 'ieltsprep-social-data.json');

interface AdminStore {
  users: any[];
  deletedEmails?: string[];
  deletedIds?: string[];
}

function readJsonSafe(filePath: string, fallback: any) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content || JSON.stringify(fallback));
  } catch {
    return null;
  }
}

function getAdminData(): AdminStore {
  // Prefer /tmp copy if created on read-only serverless environments
  const tmp = readJsonSafe(TMP_DATA_FILE, { users: [] });
  const local = readJsonSafe(DATA_FILE, { users: [] });
  if (tmp && fs.existsSync(TMP_DATA_FILE)) {
    const tmpStat = fs.statSync(TMP_DATA_FILE).mtimeMs;
    const localStat = fs.existsSync(DATA_FILE) ? fs.statSync(DATA_FILE).mtimeMs : 0;
    if (tmpStat >= localStat) {
      return { users: tmp.users || [], deletedEmails: tmp.deletedEmails || [], deletedIds: tmp.deletedIds || [] };
    }
  }
  return {
    users: local?.users || [],
    deletedEmails: local?.deletedEmails || [],
    deletedIds: local?.deletedIds || [],
  };
}

function getRegisteredUsers(): any[] {
  const tmp = readJsonSafe(TMP_USERS_FILE, { users: [] });
  if (tmp && fs.existsSync(TMP_USERS_FILE)) {
    return tmp.users || [];
  }
  const local = readJsonSafe(USERS_FILE, { users: [] });
  return local?.users || [];
}

function saveAdminData(data: AdminStore): boolean {
  const payload = JSON.stringify(data, null, 2);
  let saved = false;
  try {
    fs.writeFileSync(DATA_FILE, payload, 'utf-8');
    saved = true;
  } catch {
    // Read-only filesystem (e.g. Vercel serverless) — write to tmp
  }
  try {
    fs.writeFileSync(TMP_DATA_FILE, payload, 'utf-8');
    saved = true;
  } catch (err) {
    console.error('Error saving admin data:', err);
  }
  return saved;
}

function saveRegisteredUsers(users: any[]): void {
  const payload = JSON.stringify({ users }, null, 2);
  try {
    fs.writeFileSync(USERS_FILE, payload, 'utf-8');
  } catch {}
  try {
    fs.writeFileSync(TMP_USERS_FILE, payload, 'utf-8');
  } catch {}
}

export async function GET() {
  try {
    const adminData = getAdminData();
    let users = adminData.users || [];
    const deletedEmails = new Set((adminData.deletedEmails || []).map((e) => e.toLowerCase()));
    const deletedIds = new Set(adminData.deletedIds || []);
    const registeredUsers = getRegisteredUsers();

    // 1. Filter out demo/guest accounts, deleted users & permanently removed accounts
    users = users.filter((u: any) => {
      if (u.isDemo || u.plan === 'demo') return false;
      const email = (u.email || '').toLowerCase();
      const name = (u.name || '').toLowerCase();
      if (email.includes('@demo.') || email.includes('guest_')) return false;
      if (name.includes('(demo') || name.startsWith('mehmon')) return false;
      if (isBlockedRemovedUser(u)) return false;
      if (deletedIds.has(u.id) || (email && deletedEmails.has(email))) return false;
      return true;
    });

    const cleanedRegistered = registeredUsers.filter((ru: any) => !isBlockedRemovedUser(ru));
    if (cleanedRegistered.length !== registeredUsers.length) {
      saveRegisteredUsers(cleanedRegistered);
    }

    // 2. Synchronize registered users from users.json (skipping deleted accounts)
    for (const regUser of cleanedRegistered) {
      const regEmail = (regUser.email || '').toLowerCase();
      if (!regEmail || regEmail.includes('@demo.') || isBlockedRemovedUser(regUser)) continue;
      if (deletedIds.has(regUser.id) || deletedEmails.has(regEmail)) continue;

      const exists = users.some(
        (u: any) => u.id === regUser.id || (u.email && u.email.toLowerCase() === regEmail)
      );
      if (!exists) {
        users.push({
          id: regUser.id,
          name: regUser.name,
          email: regUser.email,
          isDemo: false,
          plan: regUser.plan || 'free',
          activeModel: regUser.activeModel || 'gemini',
          createdAt: regUser.createdAt || new Date().toISOString(),
          overallLevel: regUser.overallLevel,
          targetBand: regUser.targetBand,
          goal: regUser.goal,
          weeklyGoalMinutes: regUser.weeklyGoalMinutes,
          xp: regUser.xp || 0,
          writingEssays: [],
          speakingResponses: [],
          chats: [],
        });
      }
    }

    adminData.users = users;
    saveAdminData(adminData);

    const totalUsers = users.length;
    const demoUsers = 0;
    const googleUsers = users.length;
    const proMonthlyUsers = users.filter((u: any) => u.plan === 'pro').length;
    const proYearlyUsers = users.filter((u: any) => u.plan === 'pro_yearly').length;
    const proUsers = proMonthlyUsers + proYearlyUsers;
    const plusUsers = users.filter((u: any) => u.plan === 'plus').length;
    const freeUsers = users.filter((u: any) => u.plan === 'free' || !u.plan).length;

    const proRevenue = proMonthlyUsers * 10000 + proYearlyUsers * 90000;
    const plusRevenue = plusUsers * 20000;
    const totalRevenue = proRevenue + plusRevenue;

    return NextResponse.json({
      stats: {
        totalUsers,
        demoUsers,
        googleUsers,
        freeUsers,
        proUsers,
        plusUsers,
        proRevenue,
        plusRevenue,
        totalRevenue,
      },
      users,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch admin stats' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, userId, email, newPlan } = body;

    const data = getAdminData();
    let users = data.users || [];

    if (action === 'update_plan') {
      const isPaidTier = newPlan === 'pro' || newPlan === 'pro_yearly' || newPlan === 'plus';
      users = users.map((u: any) => {
        if (u.id === userId) {
          return { ...u, plan: newPlan, planPaid: isPaidTier, requestedPlan: null, isDemo: newPlan === 'demo' };
        }
        return u;
      });
      data.users = users;
      saveAdminData(data);
      return NextResponse.json({ success: true, users });
    }

    if (action === 'request_plan_payment') {
      const { requestedPlan } = body;
      users = users.map((u: any) => {
        if (u.id === userId || (email && (u.email || '').toLowerCase() === String(email).toLowerCase())) {
          return { ...u, requestedPlan, paymentRequestedAt: new Date().toISOString() };
        }
        return u;
      });
      data.users = users;
      saveAdminData(data);
      return NextResponse.json({ success: true, pending: true });
    }

    if (action === 'delete') {
      const targetUser = users.find((u: any) => u.id === userId);
      const targetEmail = (email || targetUser?.email || '').toLowerCase().trim();

      // Remove from admin-data list
      users = users.filter((u: any) => {
        if (u.id === userId) return false;
        if (targetEmail && (u.email || '').toLowerCase() === targetEmail) return false;
        return true;
      });

      // Record in tombstone sets so users.json sync never resurrects it
      const deletedIds = new Set(data.deletedIds || []);
      if (userId) deletedIds.add(userId);
      const deletedEmails = new Set((data.deletedEmails || []).map((e) => e.toLowerCase()));
      if (targetEmail) deletedEmails.add(targetEmail);

      data.users = users;
      data.deletedIds = Array.from(deletedIds);
      data.deletedEmails = Array.from(deletedEmails);
      const ok = saveAdminData(data);

      // Also remove from users.json
      const regUsers = getRegisteredUsers();
      const filteredReg = regUsers.filter((ru: any) => {
        if (ru.id === userId) return false;
        if (targetEmail && (ru.email || '').toLowerCase() === targetEmail) return false;
        return true;
      });
      if (filteredReg.length !== regUsers.length) {
        saveRegisteredUsers(filteredReg);
      }

      // Also purge deleted user from social-data.json & /tmp social store so Friends never shows deleted accounts
      for (const sPath of [SOCIAL_FILE, TMP_SOCIAL_FILE]) {
        try {
          if (fs.existsSync(sPath)) {
            const sJson = JSON.parse(fs.readFileSync(sPath, 'utf-8') || '{}');
            if (sJson.profiles && userId) delete sJson.profiles[userId];
            if (sJson.friendships && userId) delete sJson.friendships[userId];
            for (const uid of Object.keys(sJson.friendships || {})) {
              sJson.friendships[uid] = (sJson.friendships[uid] || []).filter((fid: string) => fid !== userId);
            }
            sJson.friendRequests = (sJson.friendRequests || []).filter(
              (r: any) => r.from !== userId && r.to !== userId
            );
            fs.writeFileSync(sPath, JSON.stringify(sJson, null, 2), 'utf-8');
          }
        } catch {}
      }

      if (!ok) {
        return NextResponse.json({ error: 'O\'chirishni saqlab bo\'lmadi' }, { status: 500 });
      }
      return NextResponse.json({ success: true, users });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}
