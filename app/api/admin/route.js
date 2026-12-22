import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { adminConfigured, adminOrigin, isAuthenticated, signIn, signOut } from "../../../lib/admin-auth";
import { query } from "../../../lib/content-db";
import { isTrustedAdminOrigin, isJsonRequest } from "../../../lib/admin-origin.mjs";
import { playlistLink } from "../../../lib/playlist";

export const dynamic = "force-dynamic";
const reply = (data, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
const string = (value, max, required = false) => {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) throw new Error("Invalid fields");
  return value.trim();
};
const validId = id => typeof id === "string" && /^[a-f0-9-]{36}$/.test(id);
const statusValue = value => {
  if (!["draft", "published"].includes(value)) throw new Error("Invalid status");
  return value;
};
async function readInput(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  let size = 0;
  const chunks = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 150000) { await reader.cancel(); throw new Error("Request too large"); }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export async function GET() {
  try {
    if (!(await isAuthenticated())) return reply({ error: "Sign in required." }, 401);
    const [posts, playlists] = await Promise.all([
      query("SELECT * FROM posts ORDER BY updated_at DESC"),
      query("SELECT * FROM playlists ORDER BY updated_at DESC"),
    ]);
    return reply({ posts, playlists });
  } catch { return reply({ error: "Content database unavailable." }, 503); }
}

export async function POST(request) {
  if (!isTrustedAdminOrigin(request.headers.get("origin"), adminOrigin()) || !isJsonRequest(request.headers.get("content-type"))) return reply({ error: "Invalid request origin or content type." }, 403);
  if (!adminConfigured()) return reply({ error: "Admin is not configured." }, 503);
  let input;
  try { input = await readInput(request); } catch { return reply({ error: "Invalid or oversized request." }, 400); }
  if (!input || typeof input !== "object" || Array.isArray(input)) return reply({ error: "Invalid request." }, 400);
  try {
    if (input.action === "login") {
      if (typeof input.password !== "string" || input.password.length > 256) return reply({ error: "Invalid password." }, 400);
      const result = await signIn(input.password);
      if (result === "rate") return reply({ error: "Too many login attempts. Try again later." }, 429);
      return result === "ok" ? reply({ ok: true }) : reply({ error: "Incorrect password." }, 401);
    }
    if (!(await isAuthenticated())) return reply({ error: "Sign in required." }, 401);
    if (input.action === "logout") { await signOut(); return reply({ ok: true }); }
    const now = new Date().toISOString();
    if (input.action === "savePost") {
      let fields;
      try {
        fields = [string(input.title, 160, true), string(input.summary, 400, true), string(input.body, 50000, true), string(input.category, 60), string(input.tags, 250), statusValue(input.status)];
      } catch { return reply({ error: "Enter a title, summary and body within the field limits." }, 400); }
      const [title, summary, body, category, tags, status] = fields;
      if (input.id) {
        if (!validId(input.id)) return reply({ error: "Invalid post ID." }, 400);
        const exists = await query("SELECT id FROM posts WHERE id = ?", [input.id]);
        if (!exists.length) return reply({ error: "Post not found." }, 404);
        await query("UPDATE posts SET title=?, summary=?, body=?, category=?, tags=?, status=?, updated_at=?, published_at=CASE WHEN ?='published' THEN COALESCE(published_at, ?) ELSE NULL END WHERE id=?", [title, summary, body, category, tags, status, now, status, now, input.id]);
      } else {
        const id = randomUUID();
        const slug = (title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 75).replace(/-$/, "") || "post") + "-" + id.slice(0, 12);
        await query("INSERT INTO posts(id,slug,title,summary,body,category,tags,status,created_at,updated_at,published_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)", [id,slug,title,summary,body,category,tags,status,now,now,status==="published"?now:null]);
      }
      return reply({ ok: true });
    }
    if (input.action === "savePlaylist") {
      let fields, link;
      try {
        fields = [string(input.title, 160, true), string(input.description, 800), string(input.mood, 60), statusValue(input.status)];
        link = playlistLink(string(input.url, 2000, true));
        if (!link) throw new Error("Invalid URL");
      } catch { return reply({ error: "Enter a title and a valid Spotify, YouTube or Apple Music link." }, 400); }
      const [title, description, mood, status] = fields;
      if (input.id) {
        if (!validId(input.id)) return reply({ error: "Invalid playlist ID." }, 400);
        const exists = await query("SELECT id FROM playlists WHERE id=?", [input.id]);
        if (!exists.length) return reply({ error: "Playlist not found." }, 404);
        await query("UPDATE playlists SET title=?, description=?, url=?, mood=?, status=?, updated_at=? WHERE id=?", [title,description,link.url,mood,status,now,input.id]);
      } else {
        await query("INSERT INTO playlists(id,title,description,url,mood,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)", [randomUUID(),title,description,link.url,mood,status,now,now]);
      }
      return reply({ ok: true });
    }
    if (input.action === "deletePost" || input.action === "deletePlaylist") {
      if (!validId(input.id)) return reply({ error: "Invalid content ID." }, 400);
      await query(input.action === "deletePost" ? "DELETE FROM posts WHERE id=?" : "DELETE FROM playlists WHERE id=?", [input.id]);
      return reply({ ok: true });
    }
    return reply({ error: "Unknown action." }, 400);
  } catch { return reply({ error: "Content database unavailable. Try again later." }, 503); }
}
