/* Navigation config shared by the mobile bottom bar and desktop sidebar. */
export const NAV = {
  employee: [
    { key: 'home', label: 'Home', icon: 'home' },
    { key: 'attendance', label: 'Attendance', icon: 'clock' },
    { key: 'leave', label: 'Leave', icon: 'leave' },
    { key: 'notifications', label: 'Alerts', icon: 'bell' },
    { key: 'profile', label: 'Profile', icon: 'user' },
  ],
  hr: [
    { key: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { key: 'employees', label: 'Employees', icon: 'users' },
    { key: 'attendance', label: 'Attendance', icon: 'clock' },
    { key: 'leaves', label: 'Leaves', icon: 'leave' },
    { key: 'more', label: 'More', icon: 'more' },
  ],
  admin: [
    { key: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { key: 'users', label: 'Users', icon: 'users' },
    { key: 'reports', label: 'Reports', icon: 'chart' },
    { key: 'settings', label: 'Settings', icon: 'settings' },
    { key: 'more', label: 'More', icon: 'more' },
  ],
};

/* Extra destinations surfaced directly in the desktop sidebar (they live under "More" on mobile). */
export const TOOLS = {
  employee: [
    { name: 'schedule', label: 'My Schedule', icon: 'calendar' },
  ],
  hr: [
    { name: 'schedule', label: 'Company Timetable', icon: 'calendar' },
    { name: 'shifts', label: 'Shift Management', icon: 'clock' },
    { name: 'lateArrivals', label: 'Late Arrivals', icon: 'alert' },
    { name: 'lock', label: 'Attendance Lock', icon: 'lock' },
    { name: 'announcements', label: 'Announcements', icon: 'megaphone' },
    { name: 'reports', label: 'Reports', icon: 'chart' },
    { name: 'notifications', label: 'Notifications', icon: 'bell' },
  ],
  admin: [
    { name: 'timetable', label: 'Timetable & Holidays', icon: 'calendar' },
    { name: 'adminEmployees', label: 'Employees', icon: 'users' },
    { name: 'adminHR', label: 'HR Management', icon: 'briefcase' },
    { name: 'departments', label: 'Departments', icon: 'building' },
    { name: 'roles', label: 'Roles & Permissions', icon: 'key' },
    { name: 'adminAttendance', label: 'Attendance', icon: 'clock' },
    { name: 'adminLeaves', label: 'Leave Management', icon: 'calcheck' },
    { name: 'notifications', label: 'Notifications', icon: 'bell' },
    { name: 'audit', label: 'Audit Logs', icon: 'list' },
  ],
};
