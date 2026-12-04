-- 003: a least-privilege role for the API.
-- The site's functions connect as booking_app (APP_DATABASE_URL), which can
-- only read and add bookings and manage rate-limit rows. It cannot change or
-- delete bookings, alter tables or create roles. The owner role stays for
-- migrations and admin work in the Neon console.
-- The role is created without a password, so none appears in the repo. Neon's
-- "Reset password" only works once a password exists, so: first set a
-- temporary one in the SQL editor (ALTER ROLE booking_app WITH PASSWORD
-- '<random>'), then use Roles -> booking_app -> Reset password, which replaces
-- it with a Neon-generated password that the Connect dialog can show.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'booking_app') THEN
    CREATE ROLE booking_app LOGIN CONNECTION LIMIT 20;
  END IF;
END $$;

GRANT USAGE ON SCHEMA public TO booking_app;
GRANT SELECT, INSERT ON bookings TO booking_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON booking_attempts TO booking_app;
