-- Money is whole MNT. Times are UTC, written as ISO text.
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,            -- always lower case
  password TEXT NOT NULL,
  org INTEGER NOT NULL,                  -- 1 company, 0 individual
  company TEXT NOT NULL DEFAULT '',
  reg TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE staff (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('user', 'staff')),
  owner_id TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX sessions_owner ON sessions (kind, owner_id);

-- Last order number given out on each day.
CREATE TABLE counters (day TEXT PRIMARY KEY, n INTEGER NOT NULL);

-- The buyer's details are copied into the order, so an old invoice never changes.
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  no TEXT NOT NULL UNIQUE,               -- order number, invoice number and transfer note
  user_id TEXT NOT NULL REFERENCES users (id),
  request_key TEXT NOT NULL,             -- stops a double click from making two orders
  status TEXT NOT NULL CHECK (status IN ('awaiting', 'paid', 'sent', 'delivered', 'cancelled')),
  pay TEXT NOT NULL CHECK (pay IN ('invoice', 'transfer', 'qpay')),
  org INTEGER NOT NULL,
  company TEXT NOT NULL,
  reg TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  district TEXT NOT NULL,
  address TEXT NOT NULL,
  note TEXT NOT NULL,
  deliver_on TEXT NOT NULL,              -- '' means as soon as possible
  subtotal INTEGER NOT NULL,
  delivery_fee INTEGER,                  -- empty until the delivery price is known
  total INTEGER NOT NULL,
  paid_amount INTEGER,
  created_at TEXT NOT NULL,
  UNIQUE (user_id, request_key)
);
CREATE INDEX orders_status ON orders (status, created_at);

CREATE TABLE order_items (
  order_id TEXT NOT NULL REFERENCES orders (id),
  line INTEGER NOT NULL,
  product_id TEXT NOT NULL,
  name TEXT NOT NULL,
  grams INTEGER NOT NULL,
  price INTEGER NOT NULL,
  qty INTEGER NOT NULL,
  PRIMARY KEY (order_id, line)
);

-- Who did what to an order, and when. Rows are only ever added.
CREATE TABLE order_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL REFERENCES orders (id),
  at TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  amount INTEGER,
  note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX order_events_order ON order_events (order_id);

CREATE TABLE attempts (bucket TEXT NOT NULL, at TEXT NOT NULL);
CREATE INDEX attempts_bucket ON attempts (bucket, at);
