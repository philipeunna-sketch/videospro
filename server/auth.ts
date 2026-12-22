import crypto from 'crypto';
import { pool } from './db.ts';

export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return hash === storedHash;
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export async function createSession(userId: string): Promise<string> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await pool.query(
    `INSERT INTO vortex_admin_sessions (token, user_id, expires_at)
     VALUES ($1, $2, $3)`,
    [token, userId, expiresAt]
  );
  return token;
}

export async function validateSession(token: string) {
  if (!token) return null;
  const { rows } = await pool.query(
    `SELECT s.token, s.expires_at, u.id, u.name, u.username, u.email, u.avatar, u.role, u.status, u.must_change_password
     FROM vortex_admin_sessions s
     JOIN vortex_users u ON s.user_id = u.id
     WHERE s.token = $1 AND s.expires_at > NOW()`,
    [token]
  );
  if (rows.length === 0) return null;
  if (rows[0].status === 'Bloqueado') return null;
  return rows[0];
}

export async function deleteSession(token: string) {
  await pool.query(`DELETE FROM vortex_admin_sessions WHERE token = $1`, [token]);
}
