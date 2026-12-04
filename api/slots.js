// GET /api/slots?from=<ISO>&to=<ISO>
// Free 30-minute slots within the booking window. `from`/`to` are optional
// and only narrow the window; they never widen it.
import { allSlots, BUSINESS_TZ, SLOT_MINUTES } from './_lib/slots.js';
import { db, send } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { error: 'method_not_allowed' });
  }

  const url = new URL(req.url, 'http://x');
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');
  const fromMs = from ? Date.parse(from) : -Infinity;
  const toMs = to ? Date.parse(to) : Infinity;
  if (Number.isNaN(fromMs) || Number.isNaN(toMs)) {
    return send(res, 400, { error: 'invalid_range', message: 'from/to must be ISO 8601 date-times.' });
  }

  const candidates = allSlots().filter((ms) => ms >= fromMs && ms <= toMs);
  if (!candidates.length) {
    return send(res, 200, { timezone: BUSINESS_TZ, slotMinutes: SLOT_MINUTES, slots: [] });
  }

  try {
    const { rows } = await db().query(
      'SELECT slot_start FROM bookings WHERE slot_start BETWEEN $1 AND $2',
      [new Date(candidates[0]), new Date(candidates[candidates.length - 1])],
    );
    const taken = new Set(rows.map((r) => new Date(r.slot_start).getTime()));
    const slots = candidates.filter((ms) => !taken.has(ms)).map((ms) => new Date(ms).toISOString());
    return send(res, 200, { timezone: BUSINESS_TZ, slotMinutes: SLOT_MINUTES, slots });
  } catch (err) {
    console.error('slots query failed', err);
    return send(res, 500, { error: 'server_error', message: 'Could not load availability. Please try again.' });
  }
}
