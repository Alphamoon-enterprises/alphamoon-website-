CREATE TABLE IF NOT EXISTS control_room_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  actor_email TEXT,
  request_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_control_room_events_created
ON control_room_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_control_room_events_type
ON control_room_events(event_type, created_at DESC);
