import { NextResponse } from 'next/server';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { getUsersData } from '@/lib/db';
import { isBlockedRemovedUser } from '@/lib/blocked-users';

const ADMIN_FILE = path.join(process.cwd(), 'data', 'admin-data.json');
const TMP_ADMIN_FILE = path.join(os.tmpdir(), 'ieltsprep-admin-data.json');
const SOCIAL_FILE = path.join(process.cwd(), 'data', 'social-data.json');
const TMP_SOCIAL_FILE = path.join(os.tmpdir(), 'ieltsprep-social-data.json');

function readJson(file: string) {
  try {
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, 'utf-8') || '{}');
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const query = String(body?.query || '').trim().toLowerCase();
    if (!query || query.length < 2) {
      return NextResponse.json({ error: 'Ism yoki email kiriting' }, { status: 400 });
    }

    const candidates: any[] = [];
    for (const ru of getUsersData()) candidates.push(ru);

    const adminJson = readJson(TMP_ADMIN_FILE) || readJson(ADMIN_FILE) || { users: [] };
    for (const au of adminJson.users || []) candidates.push(au);

    const socialJson = readJson(TMP_SOCIAL_FILE) || readJson(SOCIAL_FILE) || { profiles: {} };
    for (const [id, prof] of Object.entries(socialJson.profiles || {})) {
      candidates.push({ id, ...(prof as any) });
    }

    const match = candidates.find((u) => {
      if (!u || u.isDemo || u.plan === 'demo') return false;
      if (isBlockedRemovedUser(u)) return false;
      const email = String(u.email || '').toLowerCase().trim();
      const name = String(u.name || u.nickname || '').toLowerCase().trim();
      if (email.includes('@demo.')) return false;
      return email === query || name === query;
    });

    if (!match) {
      return NextResponse.json({ error: 'Bu ism yoki email bilan oldingi akkaunt topilmadi' }, { status: 404 });
    }

    // Never allow passwordless recovery into the Admin account
    const isAdminAccount =
      match.id === 'user-doniyor-admin' ||
      String(match.email || '').toLowerCase().trim() === 'd2o0n1i2y1o3r@gmail.com' ||
      Boolean(match.isAdmin);
    if (isAdminAccount) {
      return NextResponse.json(
        { requiresAdminPassword: true, email: match.email, error: 'Admin akkaunti uchun pastdagi Admin parolini kiriting' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: match.id,
        name: match.name || match.nickname,
        nickname: match.nickname || match.name,
        email: match.email || '',
        overallLevel: match.overallLevel || 'beginner',
        targetBand: match.targetBand || '7.0',
        goal: match.goal || 'general',
        weeklyGoalMinutes: match.weeklyGoalMinutes || 30,
        xp: Number(match.xp || 0),
        plan: match.plan || 'free',
        activeModel: match.activeModel || 'gemini',
        streak: Number(match.streak || 1),
        createdAt: match.createdAt || new Date().toISOString(),
        isDemo: false,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Tiklashda xato yuz berdi' }, { status: 500 });
  }
}
