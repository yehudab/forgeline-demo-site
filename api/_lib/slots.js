// Availability rules, shared by /api/slots and /api/book.
// Sunday–Thursday, 10:00–16:00 Asia/Jerusalem, 30-minute slots,
// the next 14 days (Jerusalem calendar days, today included),
// and nothing that starts less than 2 hours from now.

export const BUSINESS_TZ = 'Asia/Jerusalem';
export const SLOT_MINUTES = 30;
const OPEN_HOUR = 10;
const CLOSE_HOUR = 16;
const WORK_DAYS = new Set([0, 1, 2, 3, 4]); // Sun..Thu
const DAYS_AHEAD = 14;
const MIN_LEAD_MS = 2 * 60 * 60 * 1000;

const partsFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: BUSINESS_TZ,
  hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
});

// Wall-clock fields of an instant in the business time zone.
function zonedParts(ms) {
  const p = Object.fromEntries(partsFmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour, mi: +p.minute, s: +p.second };
}

// Offset (ms) of the business zone from UTC at a given instant.
function offsetAt(ms) {
  const p = zonedParts(ms);
  return Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000;
}

// UTC instant for a wall-clock time in the business zone (DST-safe).
function zonedToUtc(y, mo, d, h, mi) {
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  let utc = guess - offsetAt(guess);
  const off2 = offsetAt(utc);
  if (guess - off2 !== utc) utc = guess - off2;
  return utc;
}

// Every bookable slot start (ms since epoch, UTC) as of `now`.
export function allSlots(now = Date.now()) {
  const today = zonedParts(now);
  const earliest = now + MIN_LEAD_MS;
  const out = [];
  for (let i = 0; i < DAYS_AHEAD; i++) {
    // Calendar arithmetic in UTC on a date-only value avoids DST edge cases.
    const day = new Date(Date.UTC(today.y, today.mo - 1, today.d + i));
    if (!WORK_DAYS.has(day.getUTCDay())) continue;
    for (let m = OPEN_HOUR * 60; m + SLOT_MINUTES <= CLOSE_HOUR * 60; m += SLOT_MINUTES) {
      const start = zonedToUtc(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), Math.floor(m / 60), m % 60);
      if (start >= earliest) out.push(start);
    }
  }
  return out;
}

// Normalizes a client-supplied slot start to ms, or null if it is not a
// real, future, in-hours slot right now.
export function validSlot(value, now = Date.now()) {
  if (typeof value !== 'string' || value.length > 40) return null;
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) return null;
  return allSlots(now).includes(ms) ? ms : null;
}
