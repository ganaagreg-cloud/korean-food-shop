-- "Continue with Google". A buyer who only uses Google has an empty password, which never matches.
ALTER TABLE users ADD COLUMN google TEXT;   -- Google's own id for the person; it never changes
CREATE UNIQUE INDEX users_google ON users (google);

-- People who came back from Google but have not given their phone number yet.
CREATE TABLE newcomers (
  token_hash TEXT PRIMARY KEY,
  google TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
