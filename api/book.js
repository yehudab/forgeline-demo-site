// POST /api/book  { start, name, email, company?, note?, website? }
// `website` is a honeypot: real visitors never see or fill it.
// Double booking is prevented by the UNIQUE constraint on slot_start;
// a violation (23505) means someone else got the slot first.
//
// Rate limits (per client IP, stored only as a hash in booking_attempts):
// at most 10 attempts per 10 minutes and 3 bookings per 24 hours; and at
// most 2 upcoming bookings per email address. Together they stop one visitor
// from flooding the form or booking every free slot.
import { createHash } from 'node:crypto';
import { validSlot } from './_lib/slots.js';
import { db, send } from './_lib/db.js';

const LIMITS = { name: 100, email: 254, company: 100, note: 1000 };
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const MAX_BODY = 8 * 1024;
const RATE = { attempts: 10, attemptWindow: '10 minutes', bookings: 3, bookingWindow: '24 hours', perEmail: 2 };

// Vercel puts the real client IP first in x-forwarded-for.
const clientIp = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  || String(req.headers['x-real-ip'] || '') || req.socket?.remoteAddress || 'unknown';
const ipHash = (ip) => createHash('sha256').update(`forgeline-booking:${ip}`).digest('hex');

const tooMany = (res) => {
  res.setHeader('Retry-After', '600');
  return send(res, 429, { error: 'rate_limited', message: 'Too many booking attempts. Please try again later, or use the contact form below.' });
};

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

  // Record the attempt and check the per-IP limits before doing any work.
  const ip = ipHash(clientIp(req));
  let attemptId;
  try {
    const { rows: [counts] } = await db().query(
      `SELECT count(*) FILTER (WHERE at > now() - $2::interval)       AS attempts,
              count(*) FILTER (WHERE ok AND at > now() - $3::interval) AS bookings
         FROM booking_attempts WHERE ip_hash = $1 AND at > now() - interval '1 day'`,
      [ip, RATE.attemptWindow, RATE.bookingWindow],
    );
    if (Number(counts.attempts) >= RATE.attempts || Number(counts.bookings) >= RATE.bookings) return tooMany(res);
    ({ rows: [{ id: attemptId }] } = await db().query(
      'INSERT INTO booking_attempts (ip_hash) VALUES ($1) RETURNING id', [ip],
    ));
    if (Math.random() < 0.05) {
      await db().query("DELETE FROM booking_attempts WHERE at < now() - interval '1 day'");
    }
  } catch (err) {
    console.error('rate limit check failed', err?.code, err?.message); // never the whole error: its detail can contain row values
    return send(res, 500, { error: 'server_error', message: 'Could not save your booking. Please try again.' });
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
    const { rows: [{ upcoming }] } = await db().query(
      'SELECT count(*) AS upcoming FROM bookings WHERE email = $1 AND slot_start > now()',
      [fields.email.toLowerCase()],
    );
    if (Number(upcoming) >= RATE.perEmail) {
      return send(res, 400, {
        error: 'validation',
        errors: { email: `This email already has ${RATE.perEmail} upcoming demos booked. Please use the contact form to change them.` },
      });
    }

    const { rows } = await db().query(
      `INSERT INTO bookings (slot_start, name, email, company, note)
       VALUES ($1, $2, $3, NULLIF($4, ''), NULLIF($5, ''))
       RETURNING id, slot_start`,
      [new Date(slotMs), fields.name, fields.email.toLowerCase(), fields.company, fields.note],
    );
    await db().query('UPDATE booking_attempts SET ok = true WHERE id = $1', [attemptId]);
    return send(res, 201, { ok: true, start: new Date(rows[0].slot_start).toISOString() });
  } catch (err) {
    if (err && err.code === '23505') {
      return send(res, 409, { error: 'slot_taken', message: 'Sorry, someone just booked that time. Please pick another slot.' });
    }
    console.error('booking insert failed', err?.code, err?.message);
    return send(res, 500, { error: 'server_error', message: 'Could not save your booking. Please try again.' });
  }
}
