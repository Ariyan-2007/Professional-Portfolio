import "server-only";
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { databaseConfigured, query } from "./content-db";
const scrypt = promisify(scryptCallback);
const SESSION_SECONDS = 8 * 60 * 60;
const hash = value => createHash("sha256").update(value).digest("hex");
export const adminOrigin = () => process.env.ADMIN_ORIGIN || "https://www.ariyan.app";
const secure = () => adminOrigin().startsWith("https://");
const cookieName = () => secure() ? "__Host-portfolio-admin" : "portfolio-admin-local";
export function adminConfigured() {
  return databaseConfigured() && /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(process.env.ADMIN_PASSWORD_HASH || "") && (secure() || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(adminOrigin()));
}
export async function isAuthenticated() {
  if (!adminConfigured()) return false;
  const token = (await cookies()).get(cookieName())?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return false;
  return Boolean((await query("SELECT token_hash FROM admin_sessions WHERE token_hash = ? AND expires_at > ?", [hash(token), Math.floor(Date.now()/1000)]))[0]);
}
export async function signIn(password) {
  const window = Math.floor(Date.now() / 900000);
  const [rate] = await query("INSERT INTO login_rate(id, window, attempts) VALUES(1, ?, 1) ON CONFLICT(id) DO UPDATE SET attempts = CASE WHEN window = excluded.window THEN attempts + 1 ELSE 1 END, window = excluded.window RETURNING attempts", [window]);
  if (rate.attempts > 15) return "rate";
  const [, salt, expected] = process.env.ADMIN_PASSWORD_HASH.split("$");
  const actual = await scrypt(password, salt, 64);
  if (!timingSafeEqual(actual, Buffer.from(expected, "hex"))) return "invalid";
  const token = randomBytes(32).toString("hex");
  const now = Math.floor(Date.now()/1000);
  await query("DELETE FROM admin_sessions WHERE expires_at <= ?", [now]);
  await query("INSERT INTO admin_sessions(token_hash, expires_at) VALUES(?, ?)", [hash(token), now + SESSION_SECONDS]);
  (await cookies()).set(cookieName(), token, { httpOnly: true, secure: secure(), sameSite: "strict", path: "/", maxAge: SESSION_SECONDS });
  return "ok";
}
export async function signOut() {
  const jar = await cookies();
  const token = jar.get(cookieName())?.value;
  if (token && /^[a-f0-9]{64}$/.test(token)) await query("DELETE FROM admin_sessions WHERE token_hash = ?", [hash(token)]);
  jar.set(cookieName(), "", { httpOnly: true, secure: secure(), sameSite: "strict", path: "/", maxAge: 0 });
}
