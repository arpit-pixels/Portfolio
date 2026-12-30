-- one row per page opened. `who` is a fingerprint that only holds for one day and cannot be turned back into a person
CREATE TABLE IF NOT EXISTS visits (day TEXT, hour INTEGER, page TEXT, source TEXT, country TEXT, device TEXT, who TEXT);
CREATE INDEX IF NOT EXISTS visits_day ON visits (day);
CREATE TABLE IF NOT EXISTS salt (day TEXT PRIMARY KEY, s TEXT);
