-- 004: booking retention (90 days after the meeting time).
-- booking_app cannot DELETE from bookings, and still can't: instead it may
-- run this one function, which runs as its owner and deletes only bookings
-- whose slot is more than 90 days in the past. The daily Vercel Cron job
-- (/api/retention) calls it. The privacy policy states the same period.

CREATE OR REPLACE FUNCTION purge_expired_bookings()
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  WITH gone AS (
    DELETE FROM bookings WHERE slot_start < now() - interval '90 days' RETURNING 1
  )
  SELECT count(*)::integer FROM gone;
$$;

REVOKE ALL ON FUNCTION purge_expired_bookings() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION purge_expired_bookings() TO booking_app;
