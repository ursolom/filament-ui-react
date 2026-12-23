/**
 * Storage-format + timezone conversion for DateTimePicker.
 *
 * Filament's `format()` is a PHP date format for the stored state
 * (DateTimePicker.php getFormat(): default 'Y-m-d', 'Y-m-d H:i[:s]' or
 * 'H:i[:s]'), and `timezone()` is the zone the picker displays/edits in
 * while the stored wall time lives in the app timezone
 * (DateTimeStateCast). The React contract mirrors that split:
 *
 * - Without `timezone`, the value is a wall-clock string in `format`
 *   (or the default format) and is displayed as-is.
 * - With `timezone` and a format carrying no offset token, the stored
 *   wall time is UTC: it is converted into `timezone` for display and
 *   converted back to UTC wall time on emit. (UTC stands in for the
 *   Laravel app timezone, which a browser component cannot know.)
 * - A format with an offset token (`P`, `O`, `e`) or `U` (epoch
 *   seconds) is instant-based: parsing honours the offset/epoch and
 *   emitting writes the display wall time with its offset.
 * - Values with an explicit `Z`/offset suffix parse as instants and
 *   display in `timezone` (or the browser zone when unset).
 */

export interface DateTimeParts {
  year: number;
  month: number; // 0-11
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  second: number; // 0-59
}

const pad2 = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

/** Wall-clock parts of an instant in an IANA timezone. */
export function instantToWallParts(ms: number, timeZone: string): DateTimeParts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(ms));
  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  return {
    year: get('year'),
    month: get('month') - 1,
    day: get('day'),
    hour: get('hour') % 24,
    minute: get('minute'),
    second: get('second'),
  };
}

/** Instant (epoch ms) for wall-clock parts in an IANA timezone. */
export function wallPartsToInstant(parts: DateTimeParts, timeZone: string): number {
  const asUtc = Date.UTC(
    parts.year,
    parts.month,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second
  );
  // Offset of the zone at that instant; iterate once so DST transitions
  // near the wall time resolve with the post-transition offset.
  const offsetAt = (ms: number) => {
    const wall = instantToWallParts(ms, timeZone);
    return (
      Date.UTC(wall.year, wall.month, wall.day, wall.hour, wall.minute, wall.second) -
      ms
    );
  };
  let instant = asUtc - offsetAt(asUtc);
  instant = asUtc - offsetAt(instant);
  return instant;
}

function offsetMinutesAt(parts: DateTimeParts, timeZone: string): number {
  const instant = wallPartsToInstant(parts, timeZone);
  return Math.round((Date.UTC(parts.year, parts.month, parts.day, parts.hour, parts.minute, parts.second) - instant) / 60000);
}

function formatOffset(minutes: number, colon: boolean): string {
  const sign = minutes < 0 ? '-' : '+';
  const abs = Math.abs(minutes);
  return `${sign}${pad2(Math.floor(abs / 60))}${colon ? ':' : ''}${pad2(abs % 60)}`;
}

const FORMAT_TOKENS = 'YymndjHGhgisaAUMFDlPeO';

/** True when the PHP format carries its own offset/epoch information. */
export function formatHasOffset(format: string): boolean {
  return /(?<!\\)[UPeO]/.test(format);
}

/** Format display wall parts with a PHP date format. */
export function formatWithPhpFormat(
  parts: DateTimeParts,
  format: string,
  options: { timezone?: string; locale?: string } = {}
): string {
  const { timezone, locale } = options;
  let out = '';
  for (let i = 0; i < format.length; i += 1) {
    const token = format[i];
    if (token === '\\' && i + 1 < format.length) {
      out += format[i + 1];
      i += 1;
      continue;
    }
    if (!FORMAT_TOKENS.includes(token)) {
      out += token;
      continue;
    }
    switch (token) {
      case 'Y': out += String(parts.year).padStart(4, '0'); break;
      case 'y': out += pad2(parts.year % 100); break;
      case 'm': out += pad2(parts.month + 1); break;
      case 'n': out += String(parts.month + 1); break;
      case 'd': out += pad2(parts.day); break;
      case 'j': out += String(parts.day); break;
      case 'H': out += pad2(parts.hour); break;
      case 'G': out += String(parts.hour); break;
      case 'h': out += pad2(parts.hour % 12 === 0 ? 12 : parts.hour % 12); break;
      case 'g': out += String(parts.hour % 12 === 0 ? 12 : parts.hour % 12); break;
      case 'i': out += pad2(parts.minute); break;
      case 's': out += pad2(parts.second); break;
      case 'a': out += parts.hour < 12 ? 'am' : 'pm'; break;
      case 'A': out += parts.hour < 12 ? 'AM' : 'PM'; break;
      case 'M':
        out += new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
          .format(new Date(Date.UTC(parts.year, parts.month, 1)));
        break;
      case 'F':
        out += new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' })
          .format(new Date(Date.UTC(parts.year, parts.month, 1)));
        break;
      case 'D':
        out += new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' })
          .format(new Date(Date.UTC(parts.year, parts.month, parts.day)));
        break;
      case 'l':
        out += new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' })
          .format(new Date(Date.UTC(parts.year, parts.month, parts.day)));
        break;
      case 'U': {
        const ms = timezone
          ? wallPartsToInstant(parts, timezone)
          : new Date(parts.year, parts.month, parts.day, parts.hour, parts.minute, parts.second).getTime();
        out += String(Math.floor(ms / 1000));
        break;
      }
      case 'e': out += timezone ?? 'UTC'; break;
      case 'P': out += formatOffset(timezone ? offsetMinutesAt(parts, timezone) : 0, true); break;
      case 'O': out += formatOffset(timezone ? offsetMinutesAt(parts, timezone) : 0, false); break;
      default: out += token;
    }
  }
  return out;
}

interface ParsedStorage {
  parts: DateTimeParts;
  /** Epoch ms when the value carried offset/epoch information. */
  instant?: number;
}

/** Parse a value written in a PHP date format. Returns null on mismatch. */
export function parseWithPhpFormat(
  raw: string,
  format: string,
  locale?: string
): ParsedStorage | null {
  const value = raw.trim();
  if (format.trim() === 'U') {
    if (!/^-?\d+$/.test(value)) return null;
    const instant = Number(value) * 1000;
    return { parts: instantToWallParts(instant, 'UTC'), instant };
  }

  const now = new Date();
  const parts: DateTimeParts = {
    year: now.getFullYear(),
    month: now.getMonth(),
    day: now.getDate(),
    hour: 0,
    minute: 0,
    second: 0,
  };
  let meridiem: 'am' | 'pm' | null = null;
  let offset: number | null = null;
  let zoneName: string | null = null;
  let cursor = 0;

  const takeNumber = (maxDigits: number): number | null => {
    const match = value.slice(cursor).match(new RegExp(`^\\d{1,${maxDigits}}`));
    if (!match) return null;
    cursor += match[0].length;
    return Number(match[0]);
  };
  const takeName = (
    kind: 'month' | 'weekday',
    style: 'short' | 'long'
  ): number | null => {
    const names = Array.from({ length: kind === 'month' ? 12 : 7 }, (_, idx) =>
      new Intl.DateTimeFormat(locale, { [kind]: style, timeZone: 'UTC' } as Intl.DateTimeFormatOptions)
        .format(kind === 'month' ? new Date(Date.UTC(2024, idx, 1)) : new Date(Date.UTC(2024, 0, 7 + idx)))
    );
    const rest = value.slice(cursor).toLowerCase();
    const idx = names.findIndex((name) => rest.startsWith(name.toLowerCase()));
    if (idx === -1) return null;
    cursor += names[idx].length;
    return idx;
  };

  for (let i = 0; i < format.length; i += 1) {
    const token = format[i];
    if (token === '\\' && i + 1 < format.length) {
      if (value[cursor] !== format[i + 1]) return null;
      cursor += 1;
      i += 1;
      continue;
    }
    if (!FORMAT_TOKENS.includes(token)) {
      // Literal: whitespace in the format matches any run of whitespace.
      if (/\s/.test(token)) {
        const match = value.slice(cursor).match(/^\s+/);
        if (!match) return null;
        cursor += match[0].length;
      } else {
        if (value[cursor] !== token) return null;
        cursor += 1;
      }
      continue;
    }
    let num: number | null;
    switch (token) {
      case 'Y': num = takeNumber(4); if (num === null) return null; parts.year = num; break;
      case 'y': num = takeNumber(2); if (num === null) return null; parts.year = num < 70 ? 2000 + num : 1900 + num; break;
      case 'm': case 'n': num = takeNumber(2); if (num === null || num < 1 || num > 12) return null; parts.month = num - 1; break;
      case 'd': case 'j': num = takeNumber(2); if (num === null || num < 1 || num > 31) return null; parts.day = num; break;
      case 'H': case 'G': num = takeNumber(2); if (num === null || num > 23) return null; parts.hour = num; break;
      case 'h': case 'g': num = takeNumber(2); if (num === null || num < 1 || num > 12) return null; parts.hour = num % 12; break;
      case 'i': num = takeNumber(2); if (num === null || num > 59) return null; parts.minute = num; break;
      case 's': num = takeNumber(2); if (num === null || num > 59) return null; parts.second = num; break;
      case 'a': case 'A': {
        const match = value.slice(cursor).match(/^(am|pm)/i);
        if (!match) return null;
        meridiem = match[1].toLowerCase() as 'am' | 'pm';
        cursor += 2;
        break;
      }
      case 'M': num = takeName('month', 'short'); if (num === null) return null; parts.month = num; break;
      case 'F': num = takeName('month', 'long'); if (num === null) return null; parts.month = num; break;
      case 'D': if (takeName('weekday', 'short') === null) return null; break;
      case 'l': if (takeName('weekday', 'long') === null) return null; break;
      case 'U': {
        const match = value.slice(cursor).match(/^-?\d+/);
        if (!match) return null;
        cursor += match[0].length;
        const instant = Number(match[0]) * 1000;
        return { parts: instantToWallParts(instant, 'UTC'), instant };
      }
      case 'e': {
        const match = value.slice(cursor).match(/^[A-Za-z_]+\/[A-Za-z_+-]+(?:\/[A-Za-z_+-]+)?|^UTC|^GMT/);
        if (!match) return null;
        zoneName = match[0];
        cursor += match[0].length;
        break;
      }
      case 'P': case 'O': {
        const match = value.slice(cursor).match(/^([+-])(\d{2}):?(\d{2})|^Z/);
        if (!match) return null;
        if (match[0] !== 'Z' && (Number(match[2]) > 23 || Number(match[3]) > 59)) return null;
        offset = match[0] === 'Z' ? 0 : (match[1] === '-' ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3]));
        cursor += match[0].length;
        break;
      }
      default: return null;
    }
  }
  if (value.slice(cursor).trim() !== '') return null;
  // Overflow is invalid, not clamped: 2026-02-30 must not silently
  // become Feb 28 (PHP createFromFormat reports it as an error),
  // and a meridiem on a 24h token (13:00 PM) is a mismatch.
  if (meridiem !== null && parts.hour > 12) return null;
  if (meridiem === 'pm' && parts.hour < 12) parts.hour += 12;
  if (meridiem === 'am' && parts.hour === 12) parts.hour = 0;
  if (parts.day > daysInMonth(parts.year, parts.month)) return null;

  if (offset !== null) {
    const instant =
      Date.UTC(parts.year, parts.month, parts.day, parts.hour, parts.minute, parts.second) -
      offset * 60000;
    return { parts, instant };
  }
  if (zoneName) {
    try {
      return { parts, instant: wallPartsToInstant(parts, zoneName) };
    } catch {
      return { parts };
    }
  }
  return { parts };
}

/**
 * Stored value -> display wall parts, applying format + timezone.
 * `fallbackParse` handles the legacy ISO-like shapes when no format set.
 */
export function storedToDisplayParts(
  raw: string | null | undefined,
  options: {
    format?: string;
    timezone?: string;
    locale?: string;
    fallbackParse: (raw: string) => DateTimeParts | null;
  }
): DateTimeParts | null {
  if (!raw || !raw.trim()) return null;
  const { format, timezone, locale, fallbackParse } = options;

  if (format) {
    const parsed = parseWithPhpFormat(raw, format, locale);
    if (!parsed) return fallbackParse(raw);
    if (parsed.instant !== undefined) {
      return instantToWallParts(parsed.instant, timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
    if (timezone) {
      // Stored wall time is UTC; shift into the display zone.
      const utcMs = Date.UTC(
        parsed.parts.year, parsed.parts.month, parsed.parts.day,
        parsed.parts.hour, parsed.parts.minute, parsed.parts.second
      );
      return instantToWallParts(utcMs, timezone);
    }
    return parsed.parts;
  }

  // Explicit offset/Z suffix: an instant, displayed in the zone.
  if (/(?:Z|[+-]\d{2}:?\d{2})$/.test(raw.trim())) {
    const ms = Date.parse(raw.trim());
    if (!Number.isNaN(ms)) {
      return instantToWallParts(
        ms,
        timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
      );
    }
  }
  const wall = fallbackParse(raw);
  if (!wall) return null;
  if (timezone) {
    const utcMs = Date.UTC(wall.year, wall.month, wall.day, wall.hour, wall.minute, wall.second);
    return instantToWallParts(utcMs, timezone);
  }
  return wall;
}

/** Display wall parts -> stored value, applying format + timezone. */
export function displayPartsToStored(
  parts: DateTimeParts,
  options: {
    format?: string;
    timezone?: string;
    locale?: string;
    /** Default-format serializer for the wall parts it is given. */
    fallbackSerialize: (parts: DateTimeParts) => string;
  }
): string {
  const { format, timezone, locale, fallbackSerialize } = options;
  if (format) {
    if (formatHasOffset(format)) {
      return formatWithPhpFormat(parts, format, { timezone, locale });
    }
    if (timezone) {
      const utcParts = instantToWallParts(wallPartsToInstant(parts, timezone), 'UTC');
      return formatWithPhpFormat(utcParts, format, { locale });
    }
    return formatWithPhpFormat(parts, format, { locale });
  }
  if (timezone) {
    const utcParts = instantToWallParts(wallPartsToInstant(parts, timezone), 'UTC');
    return fallbackSerialize(utcParts);
  }
  return fallbackSerialize(parts);
}
