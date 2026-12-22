CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
  summary TEXT NOT NULL, body TEXT NOT NULL, category TEXT NOT NULL,
  tags TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('draft','published')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, published_at TEXT
);
CREATE INDEX IF NOT EXISTS posts_public ON posts(status, published_at DESC);
CREATE TABLE IF NOT EXISTS playlists (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL,
  url TEXT NOT NULL, mood TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('draft','published')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS playlists_public ON playlists(status, created_at DESC);
CREATE TABLE IF NOT EXISTS admin_sessions (token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS login_rate (id INTEGER PRIMARY KEY CHECK(id = 1), window INTEGER NOT NULL, attempts INTEGER NOT NULL);
