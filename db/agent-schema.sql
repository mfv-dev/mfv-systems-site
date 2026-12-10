-- Base de l'agent MFV (Neon, compte MFV Systems, région Francfurt).
-- Rejouable sans risque : tout est en IF NOT EXISTS.

CREATE TABLE IF NOT EXISTS kb_entries (
  id          SERIAL PRIMARY KEY,
  slug        TEXT UNIQUE NOT NULL,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  category    TEXT NOT NULL DEFAULT 'general',      -- core | service | product | sector | policy | faq | offer
  status      TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','to_study','disabled')),
  always_on   BOOLEAN NOT NULL DEFAULT FALSE,        -- true : toujours dans la consigne (socle court)
  tags        TEXT[] NOT NULL DEFAULT '{}',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by  TEXT
);

CREATE TABLE IF NOT EXISTS settings (
  key         TEXT PRIMARY KEY,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by  TEXT
);

CREATE TABLE IF NOT EXISTS conversations (
  id             UUID PRIMARY KEY,                    -- = identifiant de session du visiteur (secret)
  lang           TEXT,
  consent        BOOLEAN NOT NULL DEFAULT FALSE,      -- conservation entre visites autorisée
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  messages_count INT NOT NULL DEFAULT 0,
  tokens_in      BIGINT NOT NULL DEFAULT 0,
  tokens_out     BIGINT NOT NULL DEFAULT 0,
  cost_usd       NUMERIC(12,6) NOT NULL DEFAULT 0,
  summary        TEXT,
  deleted_at     TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS conv_last_idx ON conversations (last_at);

CREATE TABLE IF NOT EXISTS messages (
  id          BIGSERIAL PRIMARY KEY,
  conv_id     UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role        TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content     TEXT NOT NULL,
  model       TEXT,
  route       TEXT,                                    -- economy | premium
  tokens_in   INT,
  tokens_out  INT,
  cost_usd    NUMERIC(12,6),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS msg_conv_idx ON messages (conv_id, id);
CREATE INDEX IF NOT EXISTS msg_day_idx ON messages (created_at);

CREATE TABLE IF NOT EXISTS unanswered (
  id          BIGSERIAL PRIMARY KEY,
  conv_id     UUID REFERENCES conversations(id) ON DELETE SET NULL,
  question    TEXT NOT NULL,
  resolved    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS leads (
  id             BIGSERIAL PRIMARY KEY,
  conv_id        UUID REFERENCES conversations(id) ON DELETE SET NULL,
  name           TEXT, email TEXT, phone TEXT, company TEXT, sector TEXT,
  need           TEXT, problem TEXT, objective TEXT, services TEXT,
  budget         TEXT, deadline TEXT, open_questions TEXT, maturity TEXT,
  summary        TEXT, next_action TEXT,
  status         TEXT NOT NULL DEFAULT 'new',
  sent_ok        BOOLEAN,
  sent_at        TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS action_log (
  id          BIGSERIAL PRIMARY KEY,
  conv_id     UUID,
  actor       TEXT NOT NULL,                           -- agent | admin
  action      TEXT NOT NULL,
  ok          BOOLEAN NOT NULL,
  detail      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key         TEXT NOT NULL,
  bucket      BIGINT NOT NULL,
  hits        INT NOT NULL DEFAULT 1,
  PRIMARY KEY (key, bucket)
);

CREATE TABLE IF NOT EXISTS attachments (
  id          UUID PRIMARY KEY,
  conv_id     UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  mime        TEXT NOT NULL,
  size        INT NOT NULL,
  blob_path   TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS att_conv_idx ON attachments (conv_id);
