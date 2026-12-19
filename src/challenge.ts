// Friend challenges without a server: each participant shares a link that carries
// the challenge rules and their own daily counts. Opening a friend's link merges
// their latest counts into the local copy of the challenge.
//
// Link: https://hako54.github.io/Pomodoro/c/#<payload>
// The payload sits after "#", so it is never sent to any web server.

import { dayKey, History } from './storage';

export const LINK_BASE = 'https://hako54.github.io/Pomodoro/c/';
export const APP_LINK_BASE = 'pomodoro://challenge';

export const MAX_NAME = 20;
const MAX_DAYS = 31;
const MAX_COUNT = 99;
const MAX_FRIENDS = 9;

export type Participant = {
  id: string;
  name: string;
  /** Completed pomodoros per challenge day (index 0 = start day). */
  counts: number[];
  /** When this data was last received (ms); for the local user, when it was computed. */
  updatedAt: number;
};

export type Challenge = {
  id: string;
  /** Local start day, 'YYYY-MM-DD'. */
  start: string;
  days: number;
  goal: number;
  friends: Participant[];
};

/** What one shared link carries. */
export type Payload = {
  id: string;
  start: string;
  days: number;
  goal: number;
  from: { id: string; name: string; counts: number[] };
};

export function randomId(): string {
  const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function parseDay(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function dayIndex(c: Pick<Challenge, 'start'>, now = new Date()): number {
  const start = parseDay(c.start);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((today.getTime() - start.getTime()) / 86400000);
}

export function isFinished(c: Challenge, now = new Date()): boolean {
  return dayIndex(c, now) >= c.days;
}

/** The local user's counts for each challenge day so far. */
export function myCounts(c: Challenge, history: History, now = new Date()): number[] {
  const upTo = Math.min(dayIndex(c, now), c.days - 1);
  const start = parseDay(c.start);
  const out: number[] = [];
  for (let i = 0; i <= upTo; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    out.push(history[dayKey(d)] ?? 0);
  }
  return out;
}

export function total(counts: number[]): number {
  return counts.reduce((a, b) => a + b, 0);
}

/**
 * Current run of days on which everyone met the goal. Counting stops at the first day
 * someone hasn't reported yet, and today doesn't break the run until it's over.
 */
export function teamStreak(c: Challenge, me: number[], now = new Date()): number {
  const all = [me, ...c.friends.map((f) => f.counts)];
  const today = dayIndex(c, now);
  let streak = 0;
  for (let i = 0; i < c.days; i++) {
    if (all.some((counts) => counts[i] === undefined)) break; // not reported yet
    const met = all.every((counts) => counts[i] >= c.goal);
    if (met) streak++;
    else if (i >= today)
      break; // today isn't over yet
    else streak = 0;
  }
  return streak;
}

// --- Link encoding: compact JSON → UTF-8 → base64url. Self-contained so the web page can mirror it.

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function utf8Encode(s: string): number[] {
  const out: number[] = [];
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else {
      out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
  }
  return out;
}

function utf8Decode(bytes: number[]): string {
  let s = '';
  for (let i = 0; i < bytes.length; ) {
    const b = bytes[i++];
    let c: number;
    if (b < 0x80) c = b;
    else if (b < 0xe0) c = ((b & 31) << 6) | (bytes[i++] & 63);
    else if (b < 0xf0) c = ((b & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
    else c = ((b & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
    s += String.fromCodePoint(c);
  }
  return s;
}

function b64urlEncode(bytes: number[]): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    s += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
    if (i + 1 < bytes.length) s += B64[(n >> 6) & 63];
    if (i + 2 < bytes.length) s += B64[n & 63];
  }
  return s;
}

function b64urlDecode(s: string): number[] {
  const out: number[] = [];
  let buf = 0;
  let bits = 0;
  for (const ch of s) {
    const v = B64.indexOf(ch);
    if (v < 0) throw new Error('bad base64');
    buf = (buf << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((buf >> bits) & 255);
    }
  }
  return out;
}

export function encodePayload(p: Payload): string {
  const compact = { v: 1, c: p.id, s: p.start, d: p.days, g: p.goal, u: p.from.id, n: p.from.name, k: p.from.counts };
  return b64urlEncode(utf8Encode(JSON.stringify(compact)));
}

const isInt = (x: unknown, min: number, max: number): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max;

/** Parses and validates a payload; returns null for anything malformed. */
export function decodePayload(code: string): Payload | null {
  try {
    const o = JSON.parse(utf8Decode(b64urlDecode(code)));
    if (o.v !== 1) return null;
    if (typeof o.c !== 'string' || !/^[a-z0-9]{4,16}$/.test(o.c)) return null;
    if (typeof o.s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.s)) return null;
    if (!isInt(o.d, 1, MAX_DAYS) || !isInt(o.g, 1, 24)) return null;
    if (typeof o.u !== 'string' || !/^[a-z0-9]{4,16}$/.test(o.u)) return null;
    if (typeof o.n !== 'string' || !o.n.trim()) return null;
    if (!Array.isArray(o.k) || o.k.length > o.d || !o.k.every((x: unknown) => isInt(x, 0, MAX_COUNT))) return null;
    return {
      id: o.c,
      start: o.s,
      days: o.d,
      goal: o.g,
      from: { id: o.u, name: o.n.trim().slice(0, MAX_NAME), counts: o.k },
    };
  } catch {
    return null;
  }
}

/** Finds a challenge code in a link or in any pasted text (e.g. a WhatsApp message). */
export function extractCode(text: string): string | null {
  const m = text.match(/(?:\/c\/?|challenge\/?)#([A-Za-z0-9_-]{20,})/);
  return m ? m[1] : null;
}

export function makeLink(c: Challenge, me: { id: string; name: string }, counts: number[]): string {
  const code = encodePayload({ id: c.id, start: c.start, days: c.days, goal: c.goal, from: { ...me, counts } });
  return `${LINK_BASE}#${code}`;
}

export function newChallenge(days: number, goal: number, now = new Date()): Challenge {
  return { id: randomId(), start: dayKey(now), days, goal, friends: [] };
}

/** Challenge as seen by someone joining through a payload. */
export function challengeFromPayload(p: Payload): Challenge {
  return { id: p.id, start: p.start, days: p.days, goal: p.goal, friends: [] };
}

/**
 * Merges a received payload into the challenge. Returns the updated challenge, or
 * null when the payload belongs to another challenge. A payload sent by the local
 * user (their own link reopened) changes nothing.
 */
export function mergePayload(c: Challenge, p: Payload, myId: string, now = Date.now()): Challenge | null {
  if (p.id !== c.id) return null;
  if (p.from.id === myId) return c;
  const existing = c.friends.find((f) => f.id === p.from.id);
  // Older links may arrive late: keep the longer (newer) history per day.
  const counts = existing
    ? Array.from({ length: Math.max(existing.counts.length, p.from.counts.length) }, (_, i) =>
        Math.max(existing.counts[i] ?? 0, p.from.counts[i] ?? 0),
      )
    : p.from.counts;
  const updated: Participant = { id: p.from.id, name: p.from.name, counts, updatedAt: now };
  const friends = existing
    ? c.friends.map((f) => (f.id === p.from.id ? updated : f))
    : [...c.friends, updated].slice(0, MAX_FRIENDS);
  return { ...c, friends };
}

/** Wordle-style row: 🟩 goal met, 🟨 some, ⬜ none, ▫️ not yet. */
export function emojiRow(c: Challenge, counts: number[], now = new Date()): string {
  const today = dayIndex(c, now);
  return Array.from({ length: c.days }, (_, i) => {
    const n = counts[i];
    if (n === undefined || i > today) return '▫️';
    return n >= c.goal ? '🟩' : n > 0 ? '🟨' : '⬜';
  }).join('');
}
