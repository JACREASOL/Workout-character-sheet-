import type AnthropicClient from '@anthropic-ai/sdk';
import type { Settings } from '../types';
import { ASK_SYSTEM_PROMPT } from './askContext';

export const ASK_MODEL = 'claude-opus-5-5';

/**
 * Sends a question to Claude, either through your own small backend (recommended — the API
 * key stays on the server) or directly with a key from Settings / EXPO_PUBLIC_ANTHROPIC_API_KEY.
 */
export async function askClaude(settings: Settings['askClaude'], question: string, context: string): Promise<string> {
  if (settings.mode === 'backend') {
    if (!settings.backendUrl) throw new Error('Set a backend URL in Settings.');
    const res = await fetch(settings.backendUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, context }),
    });
    const body = (await res.json().catch(() => ({}))) as { answer?: string; error?: string };
    if (!res.ok || !body.answer) throw new Error(body.error ?? `Backend error ${res.status}`);
    return body.answer;
  }

  const apiKey = settings.apiKey || process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('Add an API key in Settings or set EXPO_PUBLIC_ANTHROPIC_API_KEY.');
  // The key lives only on this device; that is why the browser-style client flag is needed.
  // Loaded lazily (CommonJS build): the SDK is only needed when this optional feature is used,
  // and its ESM build has a circular import that Metro cannot evaluate at startup.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Anthropic = (require('@anthropic-ai/sdk') as { default: typeof AnthropicClient }).default;
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const msg = await client.beta.messages.create({
    model: ASK_MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: ASK_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: `${context}\n\nQuestion:\n${question}` }],
  });
  if (msg.stop_reason === 'refusal') throw new Error('Claude declined to answer that one. Try rephrasing.');
  const text = msg.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n').trim();
  return text || '(no answer)';
}
