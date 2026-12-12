import EditProfile from '../../components/EditProfile';
import Icon from '../../components/Icon';
import { Avatar, Button, IconBox, PageTitle } from '../../components/ui';
import { useApp } from '../../context/AppContext';

export default function HRMore() {
  const { navigate, user, confirmSignOut, unreadCount } = useApp();
  const items = [
    ['calendar', 'green', 'Company Timetable', 'Office hours, breaks and holidays', 'schedule'],
    ['clock', 'blue', 'Shift Management', 'Create and assign shifts', 'shifts'],
    ['alert', 'orange', 'Late Arrivals', 'View late check-in records', 'lateArrivals'],
    ['lock', 'red', 'Attendance Lock', 'Lock finalized periods', 'lock'],
    ['megaphone', 'purple', 'Announcements', 'Send company bulletins', 'announcements'],
    ['bar', 'green', 'Attendance Reports', 'Daily, weekly, monthly', 'reports'],
    ['bell', 'blue', 'Notifications', `${unreadCount} unread`, 'notifications'],
  ];
  return (
    <div className="scroll">
      <PageTitle title="More" />
      <div className="li" style={{ marginBottom: 16 }}><Avatar name={user.name} size={52} /><div className="grow"><div className="t">{user.name}</div><div className="d">{user.title} · {user.id}</div></div></div>
      <EditProfile /><div className="menu">
        {items.map(([i, t, a, b, go]) => (
          <button key={a} onClick={() => navigate(go)}><IconBox name={i} tone={t} /><span className="grow"><div className="t">{a}</div><div className="small muted">{b}</div></span><Icon name="chevR" style={{ color: 'var(--muted)' }} /></button>
        ))}
      </div>
      <Button variant="danger-soft" block size="lg" icon="logout" style={{ marginTop: 20 }} onClick={confirmSignOut}>Sign out</Button>
    </div>
  );
}