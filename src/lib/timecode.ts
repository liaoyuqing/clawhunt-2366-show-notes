export interface TimeParseOk {
  ok: true;
  ms: number;
  normalized: string;
}

export interface TimeParseFail {
  ok: false;
  error: string;
}

export type TimeParseResult = TimeParseOk | TimeParseFail;

const TWO_DIGITS = /^\d{2}$/;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Formats a millisecond offset as mm:ss, or hh:mm:ss once it reaches one hour.
 * Seconds are floored: 3 200 ms is shown as 00:03.
 */
export function formatTimecode(ms: number, options: { forceHours?: boolean } = {}): string {
  const safe = Number.isFinite(ms) && ms > 0 ? Math.floor(ms) : 0;
  const totalSeconds = Math.floor(safe / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0 || options.forceHours) {
    return pad2(hours) + ':' + pad2(minutes) + ':' + pad2(seconds);
  }
  return pad2(minutes) + ':' + pad2(seconds);
}

/**
 * Parses a chapter start time. Accepted forms: mm:ss and hh:mm:ss.
 * Minutes and seconds must be 00-59 and two digits; hours are 00-99.
 */
export function parseTimecode(raw: string): TimeParseResult {
  const value = raw.trim();
  if (value === '') {
    return { ok: false, error: '请填写起始时间（mm:ss 或 hh:mm:ss）' };
  }

  const threeParts = /^(\d{1,2}):(\d{1,2}):(\d{1,2})$/.exec(value);
  if (threeParts) {
    const [, hoursRaw, minutesRaw, secondsRaw] = threeParts;
    if (!TWO_DIGITS.test(minutesRaw) || !TWO_DIGITS.test(secondsRaw)) {
      return { ok: false, error: '分和秒需补足两位（00-59），如 01:03:20' };
    }
    const hours = Number(hoursRaw);
    const minutes = Number(minutesRaw);
    const seconds = Number(secondsRaw);
    if (minutes > 59 || seconds > 59) {
      return { ok: false, error: '分和秒需在 00-59 之间' };
    }
    if (hours > 99) {
      return { ok: false, error: '小时需在 00-99 之间' };
    }
    return {
      ok: true,
      ms: (hours * 3600 + minutes * 60 + seconds) * 1000,
      normalized: pad2(hours) + ':' + pad2(minutes) + ':' + pad2(seconds),
    };
  }

  const twoParts = /^(\d{1,2}):(\d{1,2})$/.exec(value);
  if (twoParts) {
    const [, minutesRaw, secondsRaw] = twoParts;
    if (!TWO_DIGITS.test(secondsRaw)) {
      return { ok: false, error: '秒需补足两位（00-59），如 03:20' };
    }
    const minutes = Number(minutesRaw);
    const seconds = Number(secondsRaw);
    if (minutes > 59) {
      return { ok: false, error: '分钟需小于 60；超过 1 小时请改用 hh:mm:ss' };
    }
    if (seconds > 59) {
      return { ok: false, error: '秒需在 00-59 之间' };
    }
    return {
      ok: true,
      ms: (minutes * 60 + seconds) * 1000,
      normalized: pad2(minutes) + ':' + pad2(seconds),
    };
  }

  if (/^\d+$/.test(value)) {
    return { ok: false, error: '缺少分隔符，格式应为 mm:ss 或 hh:mm:ss' };
  }
  if (/^\d{1,2}:\d{1,2}:\d{1,2}:\d{1,2}$/.test(value)) {
    return { ok: false, error: '层级过多，格式应为 mm:ss 或 hh:mm:ss' };
  }
  return { ok: false, error: '格式应为 mm:ss 或 hh:mm:ss' };
}
