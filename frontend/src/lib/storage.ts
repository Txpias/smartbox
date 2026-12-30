// Some browsers deny localStorage in private or embedded contexts. Keep a session-only
// copy in that case, so demo actions work and live data fetching stays independent.
const session = new Map<string, string>();

export function readSetting(key: string) {
  if (session.has(key)) return session.get(key) ?? null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function saveSetting(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    session.delete(key);
  } catch {
    session.set(key, value);
  }
}
