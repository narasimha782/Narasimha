import { toISO } from '../utils';
export { DEFAULT_TIMETABLE } from '../timetable';

export const COMPANY = { name: 'Nexora Technologies', tz: 'Asia/Kolkata (IST)', address: 'Level 4, Tech Park, Salem, Tamil Nadu' };

export const ME = {
  employee: { id: 'WT-EMP-1042', name: 'Alex Martinez', email: 'alex.martinez@nexora.io', phone: '+91 98765 43210', dept: 'Engineering', designation: 'Sr. Software Engineer', joined: '12 Mar 2021', manager: 'Sarah Jenkins', location: 'HQ · Floor 4' },
  hr: { id: 'WT-HR-0207', name: 'Priya Raman', title: 'HR Manager', email: 'priya.raman@nexora.io' },
  admin: { id: 'WT-884291', name: 'Daniel Brooks', title: 'System Administrator', email: 'daniel.brooks@nexora.io' },
};

export const DEPARTMENTS = [
  { id: 'd1', name: 'Engineering', head: 'Sarah Jenkins', total: 87, present: 82 },
  { id: 'd2', name: 'Product & Design', head: 'Aisha Khan', total: 26, present: 24 },
  { id: 'd3', name: 'Sales & Marketing', head: 'Olivia Brown', total: 52, present: 42 },
  { id: 'd4', name: 'Customer Ops', head: 'Noah Williams', total: 78, present: 70 },
  { id: 'd5', name: 'Human Resources', head: 'Priya Raman', total: 5, present: 4 },
];
export const COMPANY_STATS = { total: 248, present: 222, absent: 12, leave: 14, late: 4, hr: 6 };
export const DESIGNATIONS = ['All', 'Engineer', 'Designer', 'Manager', 'Lead', 'Executive'];

const P = (id, name, role, dept, designation, state, inT, outT, extra = {}) => ({
  id, empId: `WT-${role === 'Employee' ? 'EMP' : role === 'HR' ? 'HR' : 'ADM'}-${1000 + id}`, name, role, dept, designation, status: 'active',
  email: `${name.toLowerCase().replace(/[^a-z ]/g, '').replace(' ', '.')}@nexora.io`, phone: `+91 9${String(800000000 + id * 7311).slice(0, 9)}`,
  manager: 'Sarah Jenkins', joined: '14 Jun 2022', today: { state, in: inT, out: outT, lateBy: 0 }, ...extra,
});
export const PEOPLE = [
  P(1, 'Alex Martinez', 'Employee', 'Engineering', 'Sr. Software Engineer', 'absent', null, null, { joined: '12 Mar 2021' }),
  P(2, 'Sarah Jenkins', 'Employee', 'Engineering', 'Engineering Manager', 'present', '08:55 AM', null, { manager: 'Daniel Brooks', joined: '03 Feb 2019' }),
  P(3, 'Marcus Chen', 'Employee', 'Engineering', 'DevOps Engineer', 'late', '09:16 AM', null, { today: { state: 'late', in: '09:16 AM', out: null, lateBy: 16 } }),
  P(4, 'Sophia Patel', 'Employee', 'Engineering', 'QA Lead', 'present', '09:02 AM', null),
  P(5, 'Liam Wright', 'Employee', 'Engineering', 'Backend Engineer', 'half', '09:05 AM', '01:15 PM'),
  P(6, 'Elena Rostova', 'Employee', 'Product & Design', 'Product Designer', 'leave', null, null),
  P(7, 'David Kim', 'Employee', 'Engineering', 'Frontend Engineer', 'present', '09:00 AM', null),
  P(8, 'Aisha Khan', 'Employee', 'Product & Design', 'Product Manager', 'present', '08:48 AM', null, { manager: 'Daniel Brooks' }),
  P(9, 'Rohan Mehta', 'Employee', 'Sales & Marketing', 'Sales Executive', 'late', '09:22 AM', null, { manager: 'Olivia Brown', today: { state: 'late', in: '09:22 AM', out: null, lateBy: 22 } }),
  P(10, 'Olivia Brown', 'Employee', 'Sales & Marketing', 'Marketing Lead', 'present', '09:04 AM', null, { manager: 'Daniel Brooks' }),
  P(11, 'Karthik Subramanian', 'Employee', 'Customer Ops', 'Support Executive', 'present', '08:58 AM', null, { manager: 'Noah Williams' }),
  P(12, 'Noah Williams', 'Employee', 'Customer Ops', 'Customer Success Manager', 'absent', null, null, { manager: 'Daniel Brooks' }),
  P(13, 'Priya Raman', 'HR', 'Human Resources', 'HR Manager', 'present', '08:50 AM', null, { manager: 'Daniel Brooks' }),
  P(14, 'Daniel Brooks', 'Admin', 'Human Resources', 'System Administrator', 'present', '08:45 AM', null, { manager: '—' }),
];

const day = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return toISO(d); };
const ago = (mins) => new Date(Date.now() - mins * 60000);

export const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Earned Leave', 'Unpaid Leave'];
export const LEAVE_BALANCE = [
  { type: 'Casual', left: 8, total: 12, tone: 'blue' },
  { type: 'Sick', left: 6, total: 10, tone: 'green' },
  { type: 'Earned', left: 11, total: 18, tone: 'orange' },
];
// Leave flow: Employee submits -> HR reviews & forwards -> Admin verifies (final).
// status: pending (with HR) | forwarded (with Admin) | approved | rejected
const T = (role, by, action, comment, minsAgo) => ({ role, by, action, comment, time: ago(minsAgo) });
const L = (id, employee, dept, type, from, to, days, reason, status, steps, rejectedBy = null) => {
  const trail = [T('Employee', employee, 'submitted', reason, 4000), ...steps];
  return { id, employee, dept, type, from: day(from), to: day(to), days, reason, status, comment: steps.length ? steps[steps.length - 1].comment : '', rejectedBy, trail };
};
export const LEAVES = [
  L('l1', 'Alex Martinez', 'Engineering', 'Casual Leave', 8, 9, 2, 'Family function', 'pending', []),
  L('l2', 'Alex Martinez', 'Engineering', 'Sick Leave', -20, -20, 1, 'Fever', 'approved', [T('HR', 'Priya Raman', 'forwarded', 'Get well soon.', 28000), T('Admin', 'Daniel Brooks', 'approved', '', 27000)]),
  L('l3', 'Sophia Patel', 'Engineering', 'Earned Leave', 14, 18, 5, 'Vacation', 'forwarded', [T('HR', 'Priya Raman', 'forwarded', 'Team coverage confirmed.', 600)]),
  L('l4', 'Rohan Mehta', 'Sales & Marketing', 'Casual Leave', 3, 3, 1, 'Personal errand', 'pending', []),
  L('l5', 'Elena Rostova', 'Product & Design', 'Sick Leave', 0, 1, 2, 'Medical rest', 'approved', [T('HR', 'Priya Raman', 'forwarded', '', 3000), T('Admin', 'Daniel Brooks', 'approved', '', 2900)]),
];

// `to` = which dashboards receive it; `readBy` = roles that have already read it.
export const NOTIFICATIONS = [
  { id: 'n0', type: 'leave', title: 'Leave awaiting verification', body: 'Sophia Patel · Earned Leave · 5 days, forwarded by HR.', to: ['admin'], readBy: [], time: ago(600) },
  { id: 'n1', type: 'attendance', title: 'Check-in reminder', body: 'Remember to check in when your shift starts.', to: ['employee'], readBy: [], time: ago(30) },
  { id: 'n1b', type: 'leave', title: 'New leave request', body: 'Rohan Mehta · Casual Leave · 1 day — needs HR review.', to: ['hr'], readBy: [], time: ago(90) },
  { id: 'n2', type: 'leave', title: 'Leave approved', body: 'Your sick leave request was approved.', to: ['employee'], readBy: [], time: ago(1500) },
  { id: 'n3', type: 'announcement', title: 'Town hall on Friday', body: 'Join the monthly town hall at 4:00 PM.', to: ['employee', 'hr'], readBy: ['employee', 'hr'], time: ago(2900) },
];
export const ANNOUNCEMENTS = [
  { id: 'a1', title: 'Town hall on Friday', message: 'Join the monthly town hall at 4:00 PM.', audience: 'All Employees', priority: 'Normal', time: ago(2900) },
];
export const WFH_REQUESTS_SEED = [
  { id: 'w1', employee: 'Aisha Khan', dept: 'Product & Design', dates: 'Dec 3 – Dec 4', reason: 'Internet installation at home', status: 'pending' },
];
export const LOCKS = [
  { id: '2026-11', label: 'November 2026', locked: false, by: null, at: null },
  { id: '2026-10', label: 'October 2026', locked: true, by: 'Priya Raman', at: 'Nov 3' },
  { id: '2026-09', label: 'September 2026', locked: true, by: 'Priya Raman', at: 'Oct 2' },
];
export const DEFAULT_SETTINGS = {
  company: COMPANY.name, tz: COMPANY.tz, address: COMPANY.address,
  workDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], shiftStart: '10:00', shiftEnd: '18:00',
  graceMinutes: 15, lateMarksPerMonth: 3, fullDayHours: 8, halfDayHours: 4,
  geofence: true, faceId: true,
};
export const AUDIT = [
  { id: 'au1', actor: 'Priya Raman', role: 'HR', action: 'Locked period', detail: 'October 2026 attendance', type: 'attendance', time: ago(2000) },
  { id: 'au2', actor: 'Daniel Brooks', role: 'Admin', action: 'Updated settings', detail: 'Grace period set to 15 minutes', type: 'settings', time: ago(4000) },
  { id: 'au3', actor: 'Daniel Brooks', role: 'Admin', action: 'Created account', detail: 'Karthik Subramanian (Employee)', type: 'user', time: ago(6000) },
];
export const SHIFTS = [
  { id: 's1', name: 'General Shift', start: '09:00', end: '17:30', breakMin: 60, days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
  { id: 's2', name: 'Evening Shift', start: '13:00', end: '21:30', breakMin: 45, days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
];
export const SHIFT_ASSIGN = { Engineering: 's1', 'Product & Design': 's1', 'Sales & Marketing': 's1', 'Customer Ops': 's2', 'Human Resources': 's1' };

export const PERMISSIONS = [
  { group: 'Attendance', items: [['viewOwn', 'View own attendance'], ['viewAll', 'View all attendance'], ['editAttendance', 'Correct attendance']] },
  { group: 'Leave', items: [['applyLeave', 'Apply for leave'], ['approveLeave', 'Approve leave']] },
  { group: 'Administration', items: [['manageUsers', 'Manage users'], ['manageSettings', 'Manage settings']] },
];
const perm = (...on) => Object.fromEntries(PERMISSIONS.flatMap((g) => g.items).map(([k]) => [k, on.includes(k)]));
export const ROLE_PERMS = {
  Employee: perm('viewOwn', 'applyLeave'),
  HR: perm('viewOwn', 'viewAll', 'editAttendance', 'applyLeave', 'approveLeave'),
  Admin: perm(...PERMISSIONS.flatMap((g) => g.items).map(([k]) => k)),
};

export const HOLIDAYS = [
  { date: '2026-12-25', name: 'Christmas Day' },
  { date: '2027-01-01', name: 'New Year’s Day' },
  { date: '2027-01-26', name: 'Republic Day' },
];
export const LATE_RECORDS = [
  { id: 'lr1', name: 'Rohan Mehta', dept: 'Sales & Marketing', date: 'Today', in: '09:22 AM', lateBy: 22, reason: 'Traffic' },
  { id: 'lr2', name: 'Marcus Chen', dept: 'Engineering', date: 'Today', in: '09:16 AM', lateBy: 16, reason: 'Transit delay' },
  { id: 'lr3', name: 'David Kim', dept: 'Engineering', date: 'Nov 27', in: '09:31 AM', lateBy: 31, reason: 'Not given' },
  { id: 'lr4', name: 'Liam Wright', dept: 'Engineering', date: 'Nov 18', in: '09:19 AM', lateBy: 19, reason: 'Appointment' },
];

// Sample records for one month (month is 0-based).
export function buildMonth(year, month, holidays = HOLIDAYS) {
  const today = toISO(new Date());
  const count = new Date(year, month + 1, 0).getDate();
  return [...Array(count)].map((_, i) => {
    const d = new Date(year, month, i + 1);
    const date = toISO(d);
    let status = 'present';
    if (d.getDay() === 0 || d.getDay() === 6) status = 'weekend';
    else if (holidays.some((h) => h.date === date)) status = 'holiday';
    else if (date > today) status = 'future';
    else if (date === today) status = 'today';
    else if ((i + 1) % 13 === 0) status = 'absent';
    else if ((i + 1) % 9 === 0) status = 'late';
    else if ((i + 1) % 17 === 0) status = 'leave';
    const worked = status === 'present' || status === 'late';
    return { date, day: i + 1, status, in: worked ? (status === 'late' ? '09:21 AM' : '08:57 AM') : null, out: worked ? '05:36 PM' : null, hours: worked ? (status === 'late' ? 7.8 : 8.4) : 0 };
  });
}

export function monthStats(records) {
  const n = (s) => records.filter((r) => r.status === s).length;
  const attended = n('present') + n('late');
  const absent = n('absent');
  const hours = records.reduce((a, r) => a + r.hours, 0);
  return {
    attended, absent, late: n('late'), leave: n('leave'), hours,
    avg: attended ? hours / attended : 0,
    percent: attended + absent ? Math.round((attended / (attended + absent)) * 100) : 100,
  };
}
