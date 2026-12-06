-- Content for polleywealth.com, edited from admin.polleywealth.com.

-- Site settings (phone, hours, banner, documents...) and admin-only values (passcode hash, webhook). value is JSON.
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Inside Wealth articles.
CREATE TABLE posts (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  categories TEXT NOT NULL DEFAULT '[]',
  excerpt TEXT NOT NULL DEFAULT '',
  image TEXT,
  cover_in_body INTEGER NOT NULL DEFAULT 0,
  minutes INTEGER NOT NULL DEFAULT 1,
  html TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  seo_title TEXT,
  seo_description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX posts_status_date ON posts (status, date DESC);

-- Earlier versions of each article, kept when it is saved.
CREATE TABLE post_revisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  html TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  saved_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX post_revisions_slug ON post_revisions (slug, id DESC);

-- Search titles and descriptions set for built-in pages.
CREATE TABLE page_meta (
  slug TEXT PRIMARY KEY,
  title TEXT,
  description TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Text edited on a page in the visual editor. page is the path ("/our-firm"), or "*" for the header and footer.
CREATE TABLE overrides (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  page TEXT NOT NULL,
  original TEXT NOT NULL,
  replacement TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX overrides_page ON overrides (page);

CREATE TABLE redirects (
  source TEXT PRIMARY KEY,
  target TEXT NOT NULL,
  code INTEGER NOT NULL DEFAULT 301,
  hits INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Messages sent through the website's forms.
CREATE TABLE submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  form TEXT NOT NULL,
  page TEXT,
  name TEXT,
  email TEXT,
  data TEXT NOT NULL,
  ip TEXT,
  read INTEGER NOT NULL DEFAULT 0,
  starred INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX submissions_created ON submissions (created_at DESC);

-- What was changed in the admin panel, and when.
CREATE TABLE activity (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL DEFAULT (datetime('now')),
  action TEXT NOT NULL,
  detail TEXT
);

-- Sign-in attempts and form posts, for rate limiting.
CREATE TABLE attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  ip TEXT NOT NULL,
  at INTEGER NOT NULL,
  ok INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX attempts_lookup ON attempts (kind, ip, at);
