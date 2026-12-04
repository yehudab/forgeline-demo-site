// POST /api/book  { start, name, email, company?, note?, website? }
// `website` is a honeypot: real visitors never see or fill it.
// Double booking is prevented by the UNIQUE constraint on slot_start;
// a violation (23505) means someone else got the slot first.
import { validSlot } from './_lib/slots.js';
import { db, send } from './_lib/db.js';

const LIMITS = { name: 100, email: 254, company: 100, note: 1000 };
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const MAX_BODY = 8 * 1024;

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY) throw new Error('too_large');
  }
  return JSON.parse(raw || '{}');
}

const clean = (v) => (typeof v === 'string' ? v.trim() : v == null ? '' : null);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'method_not_allowed' });
  }
  if (!String(req.headers['content-type'] || '').includes('application/json')) {
    return send(res, 415, { error: 'unsupported_media_type' });
  }

  let body;
  try {
    body = await readJson(req);
  } catch {
    return send(res, 400, { error: 'invalid_json' });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return send(res, 400, { error: 'invalid_json' });
  }

  // Honeypot: reject without saying why.
  if (clean(body.website)) return send(res, 400, { error: 'rejected' });

  const fields = {
    name: clean(body.name),
    email: clean(body.email),
    company: clean(body.company),
    note: clean(body.note),
  };
  const errors = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value === null) errors[key] = 'Must be text.';
    else if (value.length > LIMITS[key]) errors[key] = `Must be at most ${LIMITS[key]} characters.`;
  }
  if (!errors.name && !fields.name) errors.name = 'Please enter your name.';
  if (!errors.email && !EMAIL_RE.test(fields.email)) errors.email = 'Please enter a valid email address.';

  const slotMs = validSlot(body.start);
  if (slotMs === null) errors.start = 'That time is not available. Please pick another slot.';

  if (Object.keys(errors).length) {
    return send(res, 400, { error: errors.start && Object.keys(errors).length === 1 ? 'invalid_slot' : 'validation', errors });
  }

  try {
    const { rows } = await db().query(
      `INSERT INTO bookings (slot_start, name, email, company, note)
       VALUES ($1, $2, $3, NULLIF($4, ''), NULLIF($5, ''))
       RETURNING id, slot_start`,
      [new Date(slotMs), fields.name, fields.email.toLowerCase(), fields.company, fields.note],
    );
    return send(res, 201, { ok: true, start: new Date(rows[0].slot_start).toISOString() });
  } catch (err) {
    if (err && err.code === '23505') {
      return send(res, 409, { error: 'slot_taken', message: 'Sorry, someone just booked that time. Please pick another slot.' });
    }
    console.error('booking insert failed', err);
    return send(res, 500, { error: 'server_error', message: 'Could not save your booking. Please try again.' });
  }
}
