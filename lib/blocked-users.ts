export interface BlockCheckUser {
  id?: string | null;
  name?: string | null;
  nickname?: string | null;
  email?: string | null;
}

/**
 * Permanently blocks/purges removed accounts (e.g. Dilshod Ganiboyev)
 * across server files, /tmp caches, and UI lists regardless of ID or email variant.
 */
export function isBlockedRemovedUser(u: BlockCheckUser | null | undefined): boolean {
  if (!u) return false;
  const id = String(u.id || '').toLowerCase().trim();
  const email = String(u.email || '').toLowerCase().trim();
  const name = String(u.name || u.nickname || '')
    .toLowerCase()
    .replace(/['‘’`ʻʼ"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (id === 'user-dilshod-01') return true;
  if (email === 'dilgan0819@gmail.com') return true;
  if (name.includes('dilshod') && name.includes('ganiboyev')) return true;
  return false;
}
