-- 002: rate limiting for POST /api/book.
-- One row per booking attempt. ip_hash is a SHA-256 of the client IP, so raw
-- addresses are never stored; rows older than a day are deleted by the API.

CREATE TABLE IF NOT EXISTS booking_attempts (
  id       bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ip_hash  text        NOT NULL,
  at       timestamptz NOT NULL DEFAULT now(),
  ok       boolean     NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS booking_attempts_ip_at ON booking_attempts (ip_hash, at);
CREATE INDEX IF NOT EXISTS bookings_email_slot ON bookings (email, slot_start);
