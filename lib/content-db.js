import "server-only";

export function databaseConfigured() {
  return Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_D1_DATABASE_ID && process.env.CLOUDFLARE_D1_API_TOKEN);
}

export async function query(sql, params = []) {
  if (!databaseConfigured()) throw new Error("Content database is not configured");
  const account = encodeURIComponent(process.env.CLOUDFLARE_ACCOUNT_ID);
  const database = encodeURIComponent(process.env.CLOUDFLARE_D1_DATABASE_ID);
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/d1/database/${database}/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_D1_API_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ sql, params }), cache: "no-store", signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("Content database request failed");
  const data = await response.json();
  if (!data.success || !data.result?.[0]?.success) throw new Error("Content database query failed");
  return data.result[0].results || [];
}

// Only published summaries are sent to public listing pages; draft bodies never leave the server.
export async function publicPosts() {
  if (!databaseConfigured()) return null;
  return query("SELECT id, slug, title, summary, category, tags, published_at, updated_at FROM posts WHERE status = 'published' ORDER BY published_at DESC");
}
export async function publicPost(slug) {
  if (!databaseConfigured()) return null;
  return (await query("SELECT * FROM posts WHERE slug = ? AND status = 'published' LIMIT 1", [slug]))[0] || null;
}
export async function publicPlaylists() {
  if (!databaseConfigured()) return null;
  return query("SELECT id, title, description, url, mood FROM playlists WHERE status = 'published' ORDER BY created_at DESC");
}
