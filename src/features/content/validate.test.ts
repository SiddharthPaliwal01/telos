import { describe, expect, it } from 'vitest';
import { LIMITS, checkNote, checkQuestion, checkSources } from './validate';

const source = {
  url: 'https://ssc.gov.in/notice',
  title: 'SSC notice',
  quote: 'Tier 1 has 100 questions.',
};

describe('checkSources', () => {
  it('needs at least one source', () => {
    expect(checkSources([])).toMatchObject({ ok: false });
    expect(checkSources(undefined)).toMatchObject({ ok: false });
  });

  it('rejects non-web links, such as javascript:', () => {
    expect(checkSources([{ url: 'javascript:alert(1)' }])).toMatchObject({
      ok: false,
      error: expect.stringContaining('Source 1'),
    });
  });

  it('rejects long quotes instead of quietly cutting them', () => {
    const quote = 'x'.repeat(LIMITS.quote + 1);
    expect(checkSources([{ ...source, quote }])).toMatchObject({ ok: false });
  });

  it('uses the site name when a title is missing', () => {
    expect(checkSources([{ url: 'https://pib.gov.in/x' }])).toEqual({
      ok: true,
      value: [{ url: 'https://pib.gov.in/x', title: 'pib.gov.in' }],
    });
  });
});

describe('checkNote', () => {
  it('accepts a complete note', () => {
    const result = checkNote({ title: ' Profit & loss ', markdown: '# Basics', sources: [source] });
    expect(result).toEqual({
      ok: true,
      value: { title: 'Profit & loss', body: { markdown: '# Basics' }, sources: [source] },
    });
  });

  it('needs a title, text and sources', () => {
    expect(checkNote({ markdown: 'x', sources: [source] })).toMatchObject({ ok: false });
    expect(checkNote({ title: 't', markdown: '  ', sources: [source] })).toMatchObject({
      ok: false,
    });
    expect(checkNote({ title: 't', markdown: 'x', sources: [] })).toMatchObject({ ok: false });
  });
});

describe('checkQuestion', () => {
  const good = {
    question: 'A shopkeeper buys at ₹80 and sells at ₹100. What is the profit percent?',
    options: ['20%', '25%', '15%', '30%'],
    answer: 1,
    explanation: 'Profit = 20 on cost 80, so 20/80 = 25%.',
    source_url: 'https://ncert.nic.in/textbook.php',
  };

  it('accepts a complete question with a single source_url', () => {
    const result = checkQuestion(good);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.body.answer).toBe(1);
      expect(result.value.sources).toEqual([
        { url: 'https://ncert.nic.in/textbook.php', title: 'ncert.nic.in' },
      ]);
    }
  });

  it('needs exactly 4 different options', () => {
    expect(checkQuestion({ ...good, options: ['a', 'b', 'c'] })).toMatchObject({ ok: false });
    expect(checkQuestion({ ...good, options: ['a', 'b', 'c', 'A'] })).toMatchObject({ ok: false });
  });

  it('needs the answer to point at one of the options', () => {
    expect(checkQuestion({ ...good, answer: 4 })).toMatchObject({ ok: false });
    expect(checkQuestion({ ...good, answer: 1.5 })).toMatchObject({ ok: false });
  });

  it('needs an explanation and a source', () => {
    expect(checkQuestion({ ...good, explanation: '' })).toMatchObject({ ok: false });
    expect(checkQuestion({ ...good, source_url: undefined })).toMatchObject({ ok: false });
  });
});
