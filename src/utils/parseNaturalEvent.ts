import { CalendarEvent } from '../types/planner';
import { getLast7DaysISO, getOffsetISO, getTodayISO } from '../data/initialData';

const MONTHS: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

const WEEKDAYS: Record<string, number> = {
  mon: 0, monday: 0,
  tue: 1, tues: 1, tuesday: 1,
  wed: 2, wednesday: 2,
  thu: 3, thur: 3, thurs: 3, thursday: 3,
  fri: 4, friday: 4,
  sat: 5, saturday: 5,
  sun: 6, sunday: 6,
};

function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseNaturalEvent(raw: string): Omit<CalendarEvent, 'id'> {
  let text = raw.trim();
  const today = getTodayISO();
  const weekDays = getLast7DaysISO();
  const now = new Date();
  let targetDate = today;

  // 1. Extract Time (e.g. "at 2pm", "2:30 pm", "14:00", "8am")
  let startTime = '10:00';
  let endTime = '11:00';
  const timeRegex = /\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b|\b(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)\b/i;
  const timeMatch = text.match(timeRegex);
  if (timeMatch) {
    let hr = 10;
    let min = '00';
    if (timeMatch[1]) {
      hr = parseInt(timeMatch[1], 10);
      min = timeMatch[2] || '00';
      const mer = timeMatch[3].toLowerCase();
      if (mer === 'pm' && hr < 12) hr += 12;
      if (mer === 'am' && hr === 12) hr = 0;
    } else if (timeMatch[4]) {
      hr = parseInt(timeMatch[4], 10);
      min = timeMatch[5] || '00';
    }
    startTime = `${String(hr).padStart(2, '0')}:${min}`;
    endTime = `${String(Math.min(23, hr + 1)).padStart(2, '0')}:${min}`;
    text = text.replace(timeMatch[0], ' ');
  }

  // 2. Extract Date
  // 2a. Month + Day or Day + Month (e.g. "dec 20", "20th dec", "on 18 december")
  const monthNames = Object.keys(MONTHS).join('|');
  const monthDayRegex = new RegExp(
    `\\b(?:on\\s+)?(${monthNames})\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b|\\b(?:on\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${monthNames})\\b`,
    'i'
  );
  const mdMatch = text.match(monthDayRegex);
  if (mdMatch) {
    const mName = (mdMatch[1] || mdMatch[4]).toLowerCase();
    const dayNum = parseInt(mdMatch[2] || mdMatch[3], 10);
    const d = new Date(now.getFullYear(), MONTHS[mName], dayNum);
    targetDate = toISO(d);
    text = text.replace(mdMatch[0], ' ');
  } else {
    // 2b. Relative words ("today", "tomorrow")
    const relMatch = text.match(/\b(today|tomorrow)\b/i);
    if (relMatch) {
      targetDate = relMatch[1].toLowerCase() === 'tomorrow' ? getOffsetISO(1) : today;
      text = text.replace(relMatch[0], ' ');
    } else {
      // 2c. Weekday names ("tue", "friday")
      const wdNames = Object.keys(WEEKDAYS).join('|');
      const wdRegex = new RegExp(`\\b(?:on\\s+|every\\s+)?(${wdNames})\\b`, 'i');
      const wdMatch = text.match(wdRegex);
      if (wdMatch) {
        const idx = WEEKDAYS[wdMatch[1].toLowerCase()];
        targetDate = weekDays[idx];
        text = text.replace(wdMatch[0], ' ');
      } else {
        // 2d. Day number ("on 18th", "18th", "on 18")
        const dayOnlyMatch = text.match(/\b(?:on\s+)?(\d{1,2})(?:st|nd|rd|th)\b|\bon\s+(\d{1,2})\b/i);
        if (dayOnlyMatch) {
          const dayNum = parseInt(dayOnlyMatch[1] || dayOnlyMatch[2], 10);
          if (dayNum >= 1 && dayNum <= 31) {
            const d = new Date(now.getFullYear(), now.getMonth(), dayNum);
            targetDate = toISO(d);
            text = text.replace(dayOnlyMatch[0], ' ');
          }
        }
      }
    }
  }

  // 3. Clean & format title (strip conversational prefixes like "i have a", "i need to", etc.)
  let cleanTitle = text
    .replace(
      /^\s*(?:i\s+have\s+(?:a|an|to)?\s+|i've\s+got\s+(?:a|an)?\s+|i\s+got\s+(?:a|an)?\s+|i'm\s+having\s+(?:a|an)?\s+|there(?:'s|\s+is)\s+(?:a|an)?\s+|(?:i\s+)?need\s+to\s+|remember\s+to\s+|schedule\s+(?:a|an)?\s+|got\s+(?:a|an)\s+|have\s+(?:a|an)\s+)/i,
      ''
    )
    .replace(/\b(on|at|for)\s*$/i, '')
    .replace(/^\s*(on|at|for)\b/i, '')
    .replace(/\bdermotology\b/gi, 'dermatology')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanTitle) cleanTitle = raw.trim();

  // Smart capitalization (keep existing uppercase words like FOML, capitalize others)
  cleanTitle = cleanTitle
    .split(' ')
    .map((w) => {
      if (w.length > 1 && w === w.toUpperCase()) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(' ');

  // 4. Smart category detection
  const lower = raw.toLowerCase();
  let category: CalendarEvent['category'] = 'Personal';
  if (/\b(gym|pilates|workout|dentist|doctor|dermatology|dermotology|appointment|clinic|yoga|run|physio)\b/.test(lower)) {
    category = 'Health';
  } else if (/\b(exam|test|class|lecture|study|foml|meeting|call|interview|work|project)\b/.test(lower)) {
    category = 'Work';
  } else if (/\b(birthday|dinner|lunch|party|coffee|date|mom|family|friends)\b/.test(lower)) {
    category = 'Social';
  }

  return {
    title: cleanTitle,
    date: targetDate,
    startTime,
    endTime,
    category,
  };
}
