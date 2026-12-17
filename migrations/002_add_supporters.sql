-- Migration 002 — Add supporters table for the technical support thank-you board
-- Run on PRODUCTION (preserves existing data):
--   wrangler d1 execute disanbudang-db --remote --file=migrations/002_add_supporters.sql

CREATE TABLE IF NOT EXISTS supporters (
  id           TEXT PRIMARY KEY,
  display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 80),
  message      TEXT NOT NULL DEFAULT '' CHECK(length(message) <= 240),
  amount_vnd   INTEGER CHECK(amount_vnd IS NULL OR amount_vnd >= 0),
  show_amount  INTEGER NOT NULL DEFAULT 0 CHECK(show_amount IN (0, 1)),
  tier         TEXT NOT NULL DEFAULT 'coffee' CHECK(tier IN ('coffee','server','companion')),
  status       TEXT NOT NULL DEFAULT 'approved' CHECK(status IN ('pending','approved','hidden')),
  ip           TEXT,
  supported_at TEXT NOT NULL,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_supporters_status ON supporters(status, supported_at DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_supporters_ip     ON supporters(ip, created_at DESC);
