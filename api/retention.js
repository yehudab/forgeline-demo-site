// GET /api/retention: daily Vercel Cron job (see "crons" in vercel.json).
// Deletes bookings 90 days after their meeting time and rate-limit rows
// older than a day. Vercel sends "Authorization: Bearer <CRON_SECRET>";
// any request without that exact secret gets 401, and if CRON_SECRET isn't
// set the endpoint refuses everything.
import { timingSafeEqual } from 'node:crypto';
import { db, send } from './_lib/db.js';

const authorized = (req) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(String(req.headers.authorization || ''));
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
};

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { error: 'method_not_allowed' });
  }
  if (!authorized(req)) return send(res, 401, { error: 'unauthorized' });
  try {
    const { rows: [{ purge_expired_bookings: bookings }] } = await db().query('SELECT purge_expired_bookings()');
    const { rowCount: attempts } = await db().query("DELETE FROM booking_attempts WHERE at < now() - interval '1 day'");
    console.log(`retention: deleted ${bookings} bookings, ${attempts} rate-limit rows`);
    return send(res, 200, { ok: true, bookings, attempts });
  } catch (err) {
    console.error('retention failed', err?.code, err?.message);
    return send(res, 500, { error: 'server_error' });
  }
}
