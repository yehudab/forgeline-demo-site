import pg from 'pg';

// APP_DATABASE_URL connects as the least-privilege booking_app role
// (db/migrations/003_app_role.sql). DATABASE_URL / POSTGRES_URL, set by the
// Neon integration, are the owner role: a fallback for local development only.
const connectionString = process.env.APP_DATABASE_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL;

let pool;
export function db() {
  if (!connectionString) throw new Error('DATABASE_URL is not set');
  // One small pool per function instance; Neon's pooler handles fan-in.
  pool ??= new pg.Pool({ connectionString, max: 3, idleTimeoutMillis: 10_000 });
  return pool;
}

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}
