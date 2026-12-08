import { describe, expect, it } from 'vitest';
import { formatTimecode, parseTimecode } from '../src/lib/timecode';

describe('parseTimecode', () => {
  it('accepts mm:ss and hh:mm:ss', () => {
    expect(parseTimecode('03:20')).toEqual({ ok: true, ms: 200000, normalized: '03:20' });
    expect(parseTimecode('01:03:20')).toEqual({ ok: true, ms: 3800000, normalized: '01:03:20' });
    expect(parseTimecode('00:00')).toEqual({ ok: true, ms: 0, normalized: '00:00' });
  });

  it('rejects malformed input with an actionable message', () => {
    const cases = ['3:2', '03:2', '03:60', '60:00', 'aa:bb', '03:20:00:00', ''];
    for (const raw of cases) {
      const parsed = parseTimecode(raw);
      expect(parsed.ok, raw).toBe(false);
      if (!parsed.ok) expect(parsed.error.length).toBeGreaterThan(0);
    }
  });

  it('explains the mm:ss versus hh:mm:ss rule when minutes exceed 59', () => {
    const parsed = parseTimecode('75:00');
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('hh:mm:ss');
  });
});

describe('formatTimecode', () => {
  it('switches to hh:mm:ss from one hour on', () => {
    expect(formatTimecode(0)).toBe('00:00');
    expect(formatTimecode(200000)).toBe('03:20');
    expect(formatTimecode(3800000)).toBe('01:03:20');
  });
});
