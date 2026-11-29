import { describe, expect, it } from 'vitest';
import {
  httpUrl,
  localPath,
  isoDate,
  numberInRange,
  oneOf,
  parseEventLines,
  splitComma,
  text,
  textList,
  uuid,
} from './validation';

describe('text', () => {
  it('trims and limits length, and rejects non-strings', () => {
    expect(text('  hello  ')).toBe('hello');
    expect(text('abcdef', 3)).toBe('abc');
    expect(text(42)).toBe('');
  });
});

describe('isoDate', () => {
  it('accepts only YYYY-MM-DD', () => {
    expect(isoDate('2026-11-29')).toBe('2026-11-29');
    expect(isoDate('29/11/2026')).toBeNull();
    expect(isoDate(undefined)).toBeNull();
  });
});

describe('numberInRange', () => {
  it('returns numbers inside the range only', () => {
    expect(numberInRange('5', 0, 10)).toBe(5);
    expect(numberInRange(11, 0, 10)).toBeNull();
    expect(numberInRange('', 0, 10)).toBeNull();
    expect(numberInRange('abc', 0, 10)).toBeNull();
  });
});

describe('httpUrl', () => {
  it('allows http(s) and blocks other schemes', () => {
    expect(httpUrl('https://ssc.gov.in')).toBe('https://ssc.gov.in/');
    expect(httpUrl('javascript:alert(1)')).toBeNull();
    expect(httpUrl('not a url')).toBeNull();
  });
});

describe('lists and choices', () => {
  it('cleans lists and comma-separated text', () => {
    expect(textList([' SQL ', '', 3, 'Excel'])).toEqual(['SQL', 'Excel']);
    expect(splitComma('Delhi, , Remote ')).toEqual(['Delhi', 'Remote']);
  });

  it('only accepts allowed values', () => {
    expect(oneOf('OBC', ['General', 'OBC'] as const)).toBe('OBC');
    expect(oneOf('Other', ['General', 'OBC'] as const)).toBeNull();
  });
});

describe('parseEventLines', () => {
  it('reads "date label" lines and skips bad ones', () => {
    expect(parseEventLines('2026-12-20 Admit card\nnonsense\n2027-01-05')).toEqual([
      { date: '2026-12-20', label: 'Admit card' },
      { date: '2027-01-05', label: 'Event' },
    ]);
  });
});

describe('uuid', () => {
  it('accepts database ids and rejects anything else', () => {
    expect(uuid('3F2504E0-4F89-11D3-9A0C-0305E82C3301')).toBe(
      '3f2504e0-4f89-11d3-9a0c-0305e82c3301',
    );
    expect(uuid('not-an-id')).toBeNull();
    expect(uuid("1' or '1'='1")).toBeNull();
  });
});

describe('localPath', () => {
  it('keeps paths on this site, including their query string', () => {
    expect(localPath('/prepare?track=ssc-cgl')).toBe('/prepare?track=ssc-cgl');
    expect(localPath('/oauth/consent?authorization_id=abc')).toBe(
      '/oauth/consent?authorization_id=abc',
    );
  });

  it('refuses anything that could lead to another website', () => {
    expect(localPath('https://evil.com')).toBe('/dashboard');
    expect(localPath('//evil.com')).toBe('/dashboard');
    expect(localPath('/\\evil.com')).toBe('/dashboard');
    expect(localPath(undefined, '/login')).toBe('/login');
  });
});
