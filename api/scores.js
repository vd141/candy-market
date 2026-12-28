import { addScore, topScores } from '../lib/db.js';
import { checkScore } from '../lib/score.js';

const reply = (body, status = 200, cache = 'no-store') =>
  Response.json(body, { status, headers: { 'Cache-Control': cache } });

const failed = e => { console.error(e); return reply({ error: 'unavailable' }, 503); };

/* GET /api/scores: the top 10 */
export async function GET() {
  try {
    return reply({ scores: await topScores() }, 200, 'public, max-age=0, s-maxage=5, stale-while-revalidate=30');
  } catch (e) { return failed(e); }
}

/* POST /api/scores: add one finished year, then return the new top 10 */
export async function POST(request) {
  let body;
  try {
    const text = await request.text();
    if (text.length > 1000) return reply({ error: 'invalid' }, 413);
    body = JSON.parse(text);
  } catch { return reply({ error: 'invalid' }, 400); }

  const { score, error } = checkScore(body);
  if (error) return reply({ error }, 400);
  try {
    if (!await addScore(score)) return reply({ error: 'busy' }, 429);
    return reply({ scores: await topScores() }, 201);
  } catch (e) { return failed(e); }
}
