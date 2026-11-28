// Tiny optional backend for the "Ask Claude" box. Keeps your API key off the phone.
//   ANTHROPIC_API_KEY=... node server/index.mjs     (listens on PORT, default 8787)
// Then in Lift Log: Settings → Ask Claude → Backend → http://<your-computer-ip>:8787/ask
import Anthropic from '@anthropic-ai/sdk';
import { createServer } from 'node:http';

const PORT = Number(process.env.PORT ?? 8787);
const SYSTEM = [
  'You are a strength coach helping one lifter inside Lift Log, a workout tracker styled like a D&D character sheet.',
  'Units are pounds. Respect the lifter’s injuries and limits in every suggestion, and say when something should be checked',
  'with their physical therapist or doctor. You are not giving medical advice.',
  'Answer in a few short paragraphs or a short list that can be read between sets.',
].join(' ');

const client = new Anthropic();

const send = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' });
  res.end(JSON.stringify(body));
};

createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.method !== 'POST' || !req.url?.startsWith('/ask')) return send(res, 404, { error: 'POST /ask' });
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 200_000) return send(res, 413, { error: 'Too large' });
  }
  try {
    const { question, context } = JSON.parse(raw);
    if (typeof question !== 'string' || !question.trim()) return send(res, 400, { error: 'Missing question' });
    const msg = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      messages: [{ role: 'user', content: `${String(context ?? '')}\n\nQuestion:\n${question}` }],
    });
    if (msg.stop_reason === 'refusal') return send(res, 422, { error: 'Claude declined to answer that one.' });
    const answer = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    send(res, 200, { answer });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return send(res, 429, { error: 'Rate limited, try again shortly.' });
    if (err instanceof Anthropic.AuthenticationError) return send(res, 500, { error: 'Server API key is invalid.' });
    if (err instanceof Anthropic.APIError) return send(res, 502, { error: err.message });
    send(res, 400, { error: String(err?.message ?? err) });
  }
}).listen(PORT, () => console.log(`Lift Log Ask Claude backend on :${PORT}/ask`));
