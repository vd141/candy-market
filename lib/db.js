import { neon } from '@neondatabase/serverless';

let sql, ready;

async function createTable() {
  await sql`CREATE TABLE IF NOT EXISTS scores (
    id         text PRIMARY KEY,
    name       text NOT NULL,
    cash       numeric(12,2) NOT NULL,
    sold       integer NOT NULL,
    ripped     integer NOT NULL,
    custom     boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS scores_rank ON scores (cash DESC, sold DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS scores_recent ON scores (created_at)`;
}

/* Connects, and creates the table the first time each server instance starts. */
async function connect() {
  if (!sql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error('DATABASE_URL is not set. Connect a Neon database to this project, then redeploy.');
    sql = neon(url);
  }
  // Two first requests can race to create the table; the loser just tries again.
  ready ??= createTable().catch(createTable).catch(e => { ready = null; throw e; });
  await ready;
  return sql;
}

export async function topScores(limit = 10) {
  const q = await connect();
  return q`SELECT id, name, cash::float8 AS cash, sold, ripped, custom
           FROM scores ORDER BY scores.cash DESC, sold DESC, created_at LIMIT ${limit}`;
}

/* Returns false when the whole site is over its limit of new scores per minute. */
export async function addScore(s, perMinute = 60) {
  const q = await connect();
  const added = await q`
    INSERT INTO scores (id, name, cash, sold, ripped, custom)
    SELECT ${s.id}::text, ${s.name}::text, ${s.cash}::numeric, ${s.sold}::int, ${s.ripped}::int, ${s.custom}::boolean
    WHERE (SELECT count(*) FROM scores WHERE created_at > now() - interval '1 minute') < ${perMinute}::int
    ON CONFLICT (id) DO NOTHING RETURNING id`;
  if (added.length) return true;
  return (await q`SELECT 1 AS x FROM scores WHERE id = ${s.id}`).length > 0; // a resend of a saved score is fine
}
