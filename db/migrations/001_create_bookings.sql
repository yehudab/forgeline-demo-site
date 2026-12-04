-- 001: demo bookings.
-- slot_start is stored in UTC (timestamptz). The UNIQUE constraint is what
-- prevents double booking: the API treats a violation (SQLSTATE 23505) as
-- "slot taken" instead of checking first and inserting second.

CREATE TABLE IF NOT EXISTS bookings (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slot_start  timestamptz NOT NULL,
  name        text        NOT NULL,
  email       text        NOT NULL,
  company     text,
  note        text,
  created_at  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT bookings_slot_start_key UNIQUE (slot_start),
  -- Slots start on the hour or half hour, with no seconds.
  CONSTRAINT bookings_slot_start_grid CHECK (
    date_trunc('minute', slot_start) = slot_start
    AND extract(minute FROM slot_start) IN (0, 30)
  ),
  CONSTRAINT bookings_name_len    CHECK (char_length(name) BETWEEN 1 AND 100),
  CONSTRAINT bookings_email_len   CHECK (char_length(email) BETWEEN 3 AND 254),
  CONSTRAINT bookings_company_len CHECK (company IS NULL OR char_length(company) <= 100),
  CONSTRAINT bookings_note_len    CHECK (note IS NULL OR char_length(note) <= 1000)
);
