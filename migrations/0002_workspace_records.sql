CREATE TABLE IF NOT EXISTS control_room_records (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 message TEXT NOT NULL,
 actor_email TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_control_room_records_created
ON control_room_records(created_at DESC);