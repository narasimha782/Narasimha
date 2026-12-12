import Icon from '../../components/Icon';
import { Avatar, Button, IconBox, PageTitle } from '../../components/ui';
import { useApp } from '../../context/AppContext';

export default function AdminMore() {
  const { navigate, user, confirmSignOut } = useApp();
  const items = [
    ['bell','blue','Notification sounds','Choose sounds for each role','notifications'],
    ['clock','blue','Shift Management','Create and assign shifts','shifts'],
    ['calendar', 'green', 'Timetable & Holidays', 'Office hours, breaks, holidays, alerts', 'timetable'],
    ['users', 'blue', 'Employee Management', 'Details, department & designation', 'adminEmployees'],
    ['briefcase', 'purple', 'HR Management', 'Create and manage HR accounts', 'adminHR'],
    ['building', 'orange', 'Department Management', 'Add, edit and delete departments', 'departments'],
    ['key', 'green', 'Roles & Permissions', 'Employee, HR and Admin access', 'roles'],
    ['clock', 'blue', 'Attendance Management', 'View and manage all records', 'adminAttendance'],
    ['calcheck', 'purple', 'Leave Management', 'Verify and approve leave from HR', 'adminLeaves'],
    ['list', 'grey', 'Audit Logs', 'User and attendance activity', 'audit'],
  ];
  return (
    <div className="scroll">
      <PageTitle title="More" />
      <div className="li" style={{ marginBottom: 16 }}><Avatar name={user.name} size={52} /><div className="grow"><div className="t">{user.name}</div><div className="d">{user.title} · {user.id}</div></div></div>
      <div className="menu">
        {items.map(([i, t, a, b, go]) => (
          <button key={a} onClick={() => navigate(go)}><IconBox name={i} tone={t} /><span className="grow"><div className="t">{a}</div><div className="small muted">{b}</div></span><Icon name="chevR" style={{ color: 'var(--muted)' }} /></button>
        ))}
      </div>
      <Button variant="danger-soft" block size="lg" icon="logout" style={{ marginTop: 20 }} onClick={confirmSignOut}>Sign out</Button>
    </div>
  );
}