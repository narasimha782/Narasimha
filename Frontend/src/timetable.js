/* Company timetable logic: pure functions, no React. Admin edits the timetable;
   Employee and HR dashboards read it; the break-notification scheduler uses breakEvents(). */
import { DAYS_SHORT, toISO } from './utils.js';

export const BREAK_KINDS = ['tea', 'lunch', 'other'];
export const isBreak = (slot) => slot.kind !== 'work';

export const DEFAULT_TIMETABLE = {
  officeStart: '10:00',
  officeEnd: '18:00',
  breakAlerts: true, // master switch for break notifications
  leadMinutes: 5, // "starts in N min" reminder
  slots: [
    { id: 't1', label: 'Work Session 1', kind: 'work', start: '10:00', end: '11:30', notify: false },
    { id: 't2', label: 'Tea Break', kind: 'tea', start: '11:30', end: '11:40', notify: true },
    { id: 't3', label: 'Work Session 2', kind: 'work', start: '11:40', end: '13:30', notify: false },
    { id: 't4', label: 'Lunch Break', kind: 'lunch', start: '13:30', end: '14:10', notify: true },
    { id: 't5', label: 'Work Session 3', kind: 'work', start: '14:10', end: '16:00', notify: false },
    { id: 't6', label: 'Tea Break', kind: 'tea', start: '16:00', end: '16:10', notify: true },
    { id: 't7', label: 'Work Session 4', kind: 'work', start: '16:10', end: '18:00', notify: false },
  ],
  policy: [
    'All employees should be available and ready to start work by office start time.',
    'Break timing should be followed as per the timetable.',
    'Complete assigned tasks and wrap up by office end time.',
  ],
};

export const toMin = (hhmm) => { const [h, m] = String(hhmm || '0:0').split(':').map(Number); return h * 60 + m; };
export const minutesOf = (date) => date.getHours() * 60 + date.getMinutes();
export const slotMinutes = (s) => toMin(s.end) - toMin(s.start);
export const sortSlots = (slots) => [...slots].sort((a, b) => toMin(a.start) - toMin(b.start));

export function fmtMins(m) {
  const h = Math.floor(m / 60); const r = m % 60;
  if (!h) return `${r} min`;
  return r ? `${h} hr ${r} min` : `${h} hr`;
}

export function summarize(tt) {
  const work = tt.slots.filter((s) => !isBreak(s)).reduce((a, s) => a + Math.max(0, slotMinutes(s)), 0);
  const brk = tt.slots.filter(isBreak).reduce((a, s) => a + Math.max(0, slotMinutes(s)), 0);
  return { work, brk, office: Math.max(0, toMin(tt.officeEnd) - toMin(tt.officeStart)) };
}

/* Returns { general: [], slots: { [id]: message } }. Empty = valid. */
export function validateTimetable(tt) {
  const out = { general: [], slots: {} };
  if (!tt.officeStart || !tt.officeEnd) out.general.push('Set office start and end time.');
  else if (toMin(tt.officeEnd) <= toMin(tt.officeStart)) out.general.push('Office end must be after office start.');
  if (!tt.slots.length) out.general.push('Add at least one work session.');
  if (!(tt.leadMinutes >= 0 && tt.leadMinutes <= 60)) out.general.push('Reminder lead time must be 0–60 minutes.');
  const sorted = sortSlots(tt.slots);
  sorted.forEach((s, i) => {
    let msg = '';
    if (!s.label.trim()) msg = 'Give this slot a name.';
    else if (!s.start || !s.end) msg = 'Set start and end time.';
    else if (toMin(s.end) <= toMin(s.start)) msg = 'End must be after start.';
    else if (toMin(s.start) < toMin(tt.officeStart) || toMin(s.end) > toMin(tt.officeEnd)) msg = 'Must be within office hours.';
    else if (i > 0 && toMin(s.start) < toMin(sorted[i - 1].end)) msg = `Overlaps "${sorted[i - 1].label}".`;
    if (msg) out.slots[s.id] = msg;
  });
  return out;
}
export const hasErrors = (v) => v.general.length > 0 || Object.keys(v.slots).length > 0;

export function isWeeklyOff(date, workDays) { return !workDays.includes(DAYS_SHORT[new Date(date).getDay()]); }
export function holidayOn(date, holidays) { const iso = toISO(date); return holidays.find((h) => h.date === iso || (h.recurring && h.date.slice(5) === iso.slice(5))) || null; }
export function isWorkingDay(date, workDays, holidays) { return !isWeeklyOff(date, workDays) && !holidayOn(date, holidays); }

/* Working days between two ISO dates (inclusive), skipping weekly offs and holidays. */
export function countWorkingDays(from, to, workDays, holidays) {
  if (!from || !to || to < from) return 0;
  const [fy, fm, fd] = from.split('-').map(Number); const [ty, tm, td] = to.split('-').map(Number);
  const end = new Date(ty, tm - 1, td); let n = 0;
  for (let d = new Date(fy, fm - 1, fd); d <= end; d.setDate(d.getDate() + 1)) if (isWorkingDay(d, workDays, holidays)) n++;
  return n;
}

/* What is happening at `now`? */
export function currentState(tt, now = new Date()) {
  const m = minutesOf(now);
  const slots = sortSlots(tt.slots);
  const current = slots.find((s) => m >= toMin(s.start) && m < toMin(s.end)) || null;
  const next = slots.find((s) => toMin(s.start) > m) || null;
  const nextBreak = slots.find((s) => isBreak(s) && toMin(s.start) > m) || null;
  return {
    current, next, nextBreak,
    minsLeft: current ? toMin(current.end) - m : 0,
    minsToNext: next ? toMin(next.start) - m : 0,
    minsToBreak: nextBreak ? toMin(nextBreak.start) - m : 0,
    beforeOffice: m < toMin(tt.officeStart),
    afterOffice: m >= toMin(tt.officeEnd),
  };
}

/* Notifications that should exist right now. Each has a unique key per day/slot/phase so the
   scheduler can fire each exactly once. Phases: soon (N min before), start, end. */
export function breakEvents(tt, now = new Date()) {
  if (!tt.breakAlerts) return [];
  const m = minutesOf(now); const date = toISO(now); const out = [];
  tt.slots.filter((s) => isBreak(s) && s.notify).forEach((s) => {
    const a = toMin(s.start); const b = toMin(s.end); const dur = b - a;
    const key = (phase) => `${date}:${s.id}:${s.start}-${s.end}:${phase}`;
    if (tt.leadMinutes > 0 && m >= a - tt.leadMinutes && m < a) {
      out.push({ key: key('soon'), slot: s, phase: 'soon', title: `${s.label} in ${a - m} min`, body: `${s.label} starts at ${s.start} and lasts ${dur} min. Wrap up what you’re doing.` });
    }
    if (m >= a && m < b) {
      out.push({ key: key('start'), slot: s, phase: 'start', title: `${s.label} time`, body: `Take your ${dur}-minute break. Work resumes at ${s.end}.` });
    }
    if (m >= b && m < b + 3) {
      out.push({ key: key('end'), slot: s, phase: 'end', title: `${s.label} is over`, body: `Time to get back to work (break ended ${s.end}).` });
    }
  });
  return out;
}
