import { describe, expect, it } from 'vitest';
import { relTime } from '@/lib/relTime';

describe('relTime', () => {
  const now = Date.parse('2026-12-15T09:00:00Z');

  it('gives the same wording for an ISO date and for milliseconds', () => {
    const iso = '2026-12-13T08:00:00Z';
    expect(relTime(iso, now)).toBe('2d ago');
    expect(relTime(Date.parse(iso), now)).toBe('2d ago');
  });

  it('says today for anything within the last day', () => {
    expect(relTime('2026-12-15T01:00:00Z', now)).toBe('today');
    expect(relTime('2026-12-14T10:00:00Z', now)).toBe('today');
  });
});
