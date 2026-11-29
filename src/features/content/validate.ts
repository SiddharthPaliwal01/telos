import { httpUrl, text } from '@/lib/validation';
import type { McqBody, NoteBody, Source } from '@/types';

/**
 * The rules every saved note and question must follow, wherever it comes from
 * (Claude over MCP, a pasted answer, a form). Plain functions, so they're easy to test.
 *
 * Each one returns either `{ ok: true, value }` or `{ ok: false, error }`. The error is written
 * for whoever sent the data (often Claude), so it says exactly what to fix.
 */
export type Checked<T> = { ok: true; value: T } | { ok: false; error: string };

export const LIMITS = {
  title: 200,
  markdown: 20_000,
  quote: 300, // short quotes only: enough to check a fact, never a copy of the source
  sourcesPerItem: 20,
  question: 1_000,
  option: 300,
  explanation: 2_000,
} as const;

const fail = (error: string) => ({ ok: false, error }) as const;

/** A list of sources: at least one, each with an http(s) URL. */
export function checkSources(value: unknown): Checked<Source[]> {
  if (!Array.isArray(value) || value.length === 0) {
    return fail('Add at least one source (url, title, and a short quote).');
  }
  if (value.length > LIMITS.sourcesPerItem) {
    return fail(`Use at most ${LIMITS.sourcesPerItem} sources.`);
  }

  const sources: Source[] = [];
  for (const [i, raw] of value.entries()) {
    const item = (raw ?? {}) as Record<string, unknown>;
    const url = httpUrl(item.url);
    if (!url) return fail(`Source ${i + 1} needs a full http(s) URL.`);

    const quote = text(item.quote, Infinity);
    if (quote.length > LIMITS.quote) {
      return fail(`Source ${i + 1}: keep the quote under ${LIMITS.quote} characters.`);
    }
    sources.push({
      url,
      title: text(item.title, LIMITS.title) || new URL(url).hostname,
      ...(quote && { quote }),
    });
  }
  return { ok: true, value: sources };
}

/** A note: a title, markdown text and its sources. */
export function checkNote(
  input: unknown,
): Checked<{ title: string; body: NoteBody; sources: Source[] }> {
  const raw = (input ?? {}) as Record<string, unknown>;
  const title = text(raw.title, LIMITS.title);
  if (!title) return fail('The note needs a title.');

  const markdown = typeof raw.markdown === 'string' ? raw.markdown.trim() : '';
  if (!markdown) return fail('The note is empty.');
  if (markdown.length > LIMITS.markdown) {
    return fail(`Keep a note under ${LIMITS.markdown} characters; split it into two.`);
  }

  const sources = checkSources(raw.sources);
  if (!sources.ok) return sources;
  return { ok: true, value: { title, body: { markdown }, sources: sources.value } };
}

/** A multiple-choice question with exactly 4 different options and one right answer. */
export function checkQuestion(
  input: unknown,
): Checked<{ title: string; body: McqBody; sources: Source[] }> {
  const raw = (input ?? {}) as Record<string, unknown>;
  const question = text(raw.question, LIMITS.question);
  if (!question) return fail('The question text is empty.');

  const options = Array.isArray(raw.options)
    ? raw.options.map((option) => text(option, LIMITS.option))
    : [];
  if (options.length !== 4 || options.some((option) => !option)) {
    return fail('Give exactly 4 non-empty options.');
  }
  if (new Set(options.map((option) => option.toLowerCase())).size !== 4) {
    return fail('The 4 options must all be different.');
  }

  const answer = Number(raw.answer);
  if (!Number.isInteger(answer) || answer < 0 || answer > 3) {
    return fail('`answer` must be the index of the correct option: 0, 1, 2 or 3.');
  }

  const explanation = text(raw.explanation, LIMITS.explanation);
  if (!explanation) return fail('Explain why the answer is right.');

  // A question can bring a full sources list, or just one `source_url`.
  const sources = checkSources(raw.sources ?? (raw.source_url ? [{ url: raw.source_url }] : []));
  if (!sources.ok) return sources;

  return {
    ok: true,
    value: {
      title: question.length > 80 ? `${question.slice(0, 79)}…` : question,
      body: { question, options, answer, explanation },
      sources: sources.value,
    },
  };
}
