export interface RSVPEventOption {
  title: string;
  date?: string;
  time?: string;
  timeText?: string;
  venue?: string;
}

export function formatTime12Hour(timeStr?: string): string {
  if (!timeStr) return '';
  if (timeStr.includes('AM') || timeStr.includes('PM') || timeStr.includes('am') || timeStr.includes('pm')) {
    return timeStr;
  }
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  const hourNum = parseInt(parts[0], 10);
  if (Number.isNaN(hourNum)) return timeStr;
  const period = hourNum >= 12 ? 'PM' : 'AM';
  const normalizedHour = hourNum % 12 || 12;
  return `${normalizedHour.toString().padStart(2, '0')}:${parts[1]} ${period}`;
}

export function formatTimelineTime(time?: string, timeText?: string): string {
  if (timeText && timeText.trim()) return timeText.trim();
  return formatTime12Hour(time);
}

export function parseSafeCalendarDate(dateStr?: string): Date | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  let cleaned = dateStr.trim();
  if (!cleaned) return null;
  cleaned = cleaned
    .replace(/^(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun)[\s,]+/i, '')
    .trim();
  if (!cleaned) return null;

  const ymd = cleaned.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (ymd) {
    const dt = new Date(parseInt(ymd[1], 10), parseInt(ymd[2], 10) - 1, parseInt(ymd[3], 10), 12, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  const dmy = cleaned.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (dmy) {
    const dt = new Date(parseInt(dmy[3], 10), parseInt(dmy[2], 10) - 1, parseInt(dmy[1], 10), 12, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  const dMonY = cleaned.match(/^(\d{1,2})(?:st|nd|rd|th)?[\s\-_]+([A-Za-z]+)[\s\-_,]+(\d{4})/);
  if (dMonY) {
    const mIdx = months.findIndex((m) => dMonY[2].toLowerCase().startsWith(m));
    if (mIdx >= 0) {
      const dt = new Date(parseInt(dMonY[3], 10), mIdx, parseInt(dMonY[1], 10), 12, 0, 0);
      return Number.isNaN(dt.getTime()) ? null : dt;
    }
  }

  const monDY = cleaned.match(/^([A-Za-z]+)[\s\-_]+(\d{1,2})(?:st|nd|rd|th)?[\s\-_,]+(\d{4})/);
  if (monDY) {
    const mIdx = months.findIndex((m) => monDY[1].toLowerCase().startsWith(m));
    if (mIdx >= 0) {
      const dt = new Date(parseInt(monDY[3], 10), mIdx, parseInt(monDY[2], 10), 12, 0, 0);
      return Number.isNaN(dt.getTime()) ? null : dt;
    }
  }

  const fallback = new Date(cleaned.replace(/(\d+)(st|nd|rd|th)/i, '$1'));
  if (!Number.isNaN(fallback.getTime())) {
    return new Date(fallback.getFullYear(), fallback.getMonth(), fallback.getDate(), 12, 0, 0);
  }

  return null;
}

export function formatDateRSVP(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const parsed = parseSafeCalendarDate(dateStr);
    return parsed
      ? parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
      : dateStr;
  } catch {
    return dateStr || '';
  }
}

export function formatDateTimeVerbose(dateStr?: string, timeStr?: string): string {
  const formattedDate = (() => {
    if (!dateStr) return '';
    const parsed = parseSafeCalendarDate(dateStr);
    if (!parsed || Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  })();
  const formattedTime = formatTime12Hour(timeStr);
  return formattedDate && formattedTime ? `${formattedDate}, ${formattedTime}` : formattedDate || formattedTime || '';
}

export function getCalendarDateParts(dateStr?: string) {
  const parsed = parseSafeCalendarDate(dateStr);
  if (!parsed) {
    return {
      weekday: 'Monday',
      day: '4',
      monthLong: 'January',
      monthShort: 'Jan',
      year: '2027',
      monthYear: 'January 2027',
      formattedGB: dateStr || '',
    };
  }
  return {
    weekday: parsed.toLocaleDateString('en-US', { weekday: 'long' }),
    day: parsed.getDate().toString(),
    monthLong: parsed.toLocaleDateString('en-US', { month: 'long' }),
    monthShort: parsed.toLocaleDateString('en-US', { month: 'short' }),
    year: parsed.getFullYear().toString(),
    monthYear: parsed.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    formattedGB: parsed.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }),
  };
}

export function toNameCase(name?: string): string {
  if (!name) return '';
  return name.toLowerCase().replace(/(?:^|\s|[-/'.])\S/g, (ch) => ch.toUpperCase());
}

export function filterRSVPEvents(events: RSVPEventOption[]): RSVPEventOption[] {
  if (!Array.isArray(events)) return [];
  const valid = events.filter((ev) => ev && ev.title && typeof ev.title === 'string' && ev.title.trim() !== '');
  const seen = new Map<string, RSVPEventOption>();
  for (const ev of valid) {
    const key = ev.title.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, { ...ev });
    }
  }
  return Array.from(seen.values());
}

export function getRSVPEventQuestion(events: RSVPEventOption[], eventType?: string): string {
  if (!Array.isArray(events) || events.length === 0) {
    const label = (eventType || 'wedding').trim();
    const formatted =
      label.toLowerCase() === 'wedding'
        ? 'the wedding'
        : label.toLowerCase().startsWith('the ')
          ? label
          : `the ${label}`;
    return `Will you be able to attend ${formatted}?`;
  }
  if (events.length === 1) {
    let title = (events[0]?.title || '').trim();
    if (!title || title.toLowerCase() === 'main event') {
      title = (eventType || 'wedding').trim();
    }
    const lower = title.toLowerCase();
    if (lower === 'wedding' || lower === 'wedding ceremony') {
      return 'Will you be able to attend the wedding?';
    }
    return lower.startsWith('the ') ? `Will you be able to attend ${title}?` : `Will you be able to attend the ${title}?`;
  }
  return 'Which events will you attend?';
}
