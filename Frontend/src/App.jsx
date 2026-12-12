import {useEffect} from 'react';
import {Capacitor,registerPlugin} from '@capacitor/core';
const NativeBack=registerPlugin('NativeBack');
import useMediaQuery from '@mui/material/useMediaQuery';
import { useApp } from './context/AppContext';
import { Toast, Confirm } from './components/ui';
import BottomNav from './components/BottomNav';
import Sidebar from './components/Sidebar';

import Welcome from './screens/auth/Welcome';
import Login from './screens/auth/Login';

import EmployeeHome from './screens/employee/Home';
import EmployeeAttendance from './screens/employee/Attendance';
import EmployeeLeave from './screens/employee/Leave';
import EmployeeProfile from './screens/employee/Profile';
import Schedule from './screens/employee/Schedule';
import Notifications from './screens/shared/Notifications';

import HRDashboard from './screens/hr/Dashboard';
import HREmployees, { EmployeeDetail } from './screens/hr/Employees';
import HRAttendance from './screens/hr/Attendance';
import HRLeaves from './screens/hr/Leaves';
import HRMore from './screens/hr/More';
import Shifts from './screens/hr/Shifts';
import LateArrivals from './screens/hr/LateArrivals';
import AttendanceLock from './screens/hr/AttendanceLock';
import Announcements from './screens/hr/Announcements';

import AdminDashboard from './screens/admin/Dashboard';
import { UserManagement } from './screens/admin/Users';
import AdminMore from './screens/admin/More';
import Departments from './screens/admin/Departments';
import Roles from './screens/admin/Roles';
import AdminAttendance from './screens/admin/AttendanceMgmt';
import AdminLeaves from './screens/admin/LeaveMgmt';
import AuditLogs from './screens/admin/AuditLogs';
import SystemSettings from './screens/admin/SystemSettings';
import TimetableAdmin from './screens/admin/Timetable';
import Reports from './screens/shared/Reports';

const AdminEmployees = () => <UserManagement fixedRole="Employee" title="Employee Management" pushed />;
const AdminHR = () => <UserManagement fixedRole="HR" title="HR Management" pushed />;
const AdminUsers = () => <UserManagement />;
const HRReportsPushed = () => <Reports pushed />;
const AdminReports = () => <Reports admin />;
const PushedNotifications = () => <Notifications pushed />;

const TABS = {
  employee: { home: EmployeeHome, attendance: EmployeeAttendance, leave: EmployeeLeave, notifications: Notifications, profile: EmployeeProfile },
  hr: { dashboard: HRDashboard, employees: HREmployees, attendance: HRAttendance, leaves: HRLeaves, more: HRMore },
  admin: { dashboard: AdminDashboard, users: AdminUsers, reports: AdminReports, settings: SystemSettings, more: AdminMore },
};

const PUSHED = {
  login: Login, schedule: Schedule, notifications: PushedNotifications,
  employeeDetail: EmployeeDetail, shifts: Shifts, lateArrivals: LateArrivals, lock: AttendanceLock, announcements: Announcements, reports: HRReportsPushed,
  adminEmployees: AdminEmployees, adminHR: AdminHR, departments: Departments, roles: Roles, adminAttendance: AdminAttendance, adminLeaves: AdminLeaves, audit: AuditLogs, timetable: TimetableAdmin,
};

export default function App() {
  const { restoring, restoreError, retryRestore, session, tabs, stack, toastState, signOutAsk, cancelSignOut, signOut, back, setTab, cancelSignOut: closeSignOut } = useApp();
  const isDesktop = useMediaQuery((t) => t.breakpoints.up('md'));
  const role = session?.role;
  useEffect(()=>{if(!Capacitor.isNativePlatform())return;let handle,disposed=false;NativeBack.addListener('back',()=>{if(signOutAsk){closeSignOut();return;}if(stack.length){back();return;}const home=role==='employee'?'home':'dashboard';if(role&&tabs[role]!==home){setTab(home);return;}NativeBack.exit().catch(()=>{});}).then(h=>{if(disposed)h.remove();else handle=h;}).catch(()=>{});return()=>{disposed=true;handle?.remove();};},[role,stack,tabs,signOutAsk,back,setTab,closeSignOut]);
  const top = stack[stack.length - 1];
  const PushedScreen = top ? PUSHED[top.name] : null;
  const TabScreen = role ? TABS[role][tabs[role]] : Welcome;
  const Screen = PushedScreen || TabScreen;
  const key = top ? `${stack.length}-${top.name}` : `${role}-${tabs[role]}`;

  if(restoring)return <div role="status" style={{minHeight:'100dvh',display:'grid',placeContent:'center',padding:24,textAlign:'center',gap:12}}>{restoreError?<><strong>Unable to reconnect to your session</strong><span>{restoreError}</span><button onClick={retryRestore}>Retry</button><button onClick={signOut}>Return to sign in</button></>:<span>Restoring your session…</span>}</div>;
  return (
    <div className="shell">
      {role && isDesktop && <Sidebar />}
      <main className="main">
        <div className="view" key={key}>
          <Screen {...(PushedScreen ? top.params : {})} />
        </div>
        {role && !isDesktop && !PushedScreen && <BottomNav />}
      </main>
      {role && <Confirm open={signOutAsk} tone="danger" icon="logout" title="Ready to sign out?" message="Your session will end and you'll return to the welcome screen." confirmLabel="Sign out" onConfirm={signOut} onClose={cancelSignOut} />}
      {toastState && <Toast key={toastState.id} {...toastState} />}
    </div>
  );
}