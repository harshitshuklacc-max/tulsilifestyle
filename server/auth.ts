import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const AUTH_FILE = path.resolve(DATA_DIR, 'tulsi-auth.json');

interface AuthRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

// Keep signing secret in memory fallback if SESSION_SECRET is not provided in env
const SESSION_SECRET = process.env['SESSION_SECRET']?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

let memoryAuthRecord: AuthRecord | null = null;

function ensureDataDir(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch {
    // Allow read-only containers to run in memory
  }
}

function readAuthRecord(): AuthRecord | null {
  if (memoryAuthRecord) {
    return memoryAuthRecord;
  }
  try {
    if (!fs.existsSync(AUTH_FILE)) {
      return null;
    }
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AuthRecord>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      memoryAuthRecord = {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
      };
      return memoryAuthRecord;
    }
    return null;
  } catch {
    return memoryAuthRecord;
  }
}

function writeAuthRecordAtomic(record: AuthRecord): void {
  memoryAuthRecord = record;
  try {
    ensureDataDir();
    const tmpFile = `${AUTH_FILE}.${crypto.randomUUID()}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(record, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpFile, AUTH_FILE);
  } catch {
    // Keep claimed record in memory when disk is read-only
  }
}

function getEnvPasscode(): string {
  return (process.env['ADMIN_PASSCODE'] || '').trim();
}

export function getAuthStatus(): { configured: boolean; envOverride: boolean } {
  const envPasscode = getEnvPasscode();
  if (envPasscode.length > 0) {
    return { configured: true, envOverride: true };
  }
  const existing = readAuthRecord();
  return { configured: existing !== null, envOverride: false };
}

export function claimAdminPassword(password: string): { ok: boolean; error?: string } {
  if (getEnvPasscode().length > 0) {
    return { ok: false, error: 'Admin passcode is managed by environment configuration.' };
  }
  if (readAuthRecord() !== null) {
    return { ok: false, error: 'Admin account is already claimed. Please sign in.' };
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return { ok: false, error: 'Password must be between 8 and 128 characters.' };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  writeAuthRecordAtomic({
    salt,
    hash: derived,
    claimedAt: new Date().toISOString(),
  });
  return { ok: true };
}

export function verifyAdminPassword(password: string): boolean {
  if (typeof password !== 'string' || password.length === 0 || password.length > 128) {
    return false;
  }

  // Environment passcode overrides claimed fallback hash
  const envPasscode = getEnvPasscode();
  if (envPasscode.length > 0) {
    const providedDigest = crypto.createHash('sha256').update(password).digest();
    const expectedDigest = crypto.createHash('sha256').update(envPasscode).digest();
    return crypto.timingSafeEqual(providedDigest, expectedDigest);
  }

  const record = readAuthRecord();
  if (!record) {
    return false;
  }

  const derived = crypto.scryptSync(password, record.salt, 64);
  const expected = Buffer.from(record.hash, 'hex');
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

export function issueSessionToken(): { token: string; expiresAt: number } {
  const now = Date.now();
  const expiresAt = now + TOKEN_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', iat: now, exp: expiresAt })).toString('base64url');
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${signature}`, expiresAt };
}

export function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [payload, sig] = parts;
  if (!payload || !sig) {
    return false;
  }
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Admin sign-in required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || !verifySessionToken(token)) {
    res.status(401).json({ error: 'Unauthorized: Session expired or invalid.' });
    return;
  }
  next();
}
