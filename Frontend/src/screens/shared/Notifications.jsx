import NotificationSounds from '../../components/NotificationSounds';
import { useState } from 'react';
import Icon from '../../components/Icon';
import { Chips, EmptyState, IconBox, PageTitle, TopBar, Button } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { timeAgo } from '../../utils';

const META = { attendance: ['clock', 'orange'], leave: ['calcheck', 'blue'], announcement: ['megaphone', 'purple'], break: ['coffee', 'green'] };

export default function Notifications({ pushed }) {
  const { notifications, markRead, markAllRead } = useApp();
  const [f, setF] = useState('all');
  const rows = notifications.filter((n) => f === 'all' || n.type === f);
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <>
      {pushed && <TopBar title="Notifications" />}
      <div className="scroll">
        {!pushed && <PageTitle title="Notifications" sub={unread ? `${unread} unread` : 'You’re all caught up'}
          right={<Button size="sm" variant="secondary" onClick={markAllRead} disabled={!unread}>Mark all read</Button>} />}
        {pushed && <Button size="sm" variant="secondary" onClick={markAllRead} disabled={!unread}>Mark all read</Button>}
        <NotificationSounds /><Chips value={f} onChange={setF} options={[{ value: 'all', label: 'All' }, { value: 'attendance', label: 'Attendance alerts' }, { value: 'break', label: 'Break reminders' }, { value: 'leave', label: 'Leave updates' }, { value: 'announcement', label: 'HR announcements' }]} />
        <div className="list mt-s">
          {rows.length === 0 && <EmptyState icon="bell" title="Nothing here yet" text="New alerts and announcements will show up in this list." />}
          {rows.map((n) => {
            const [icon, tone] = META[n.type] || ['bell', 'purple'];
            return (
              <button key={n.id} className="li" style={{ alignItems: 'flex-start', background: n.read ? '#fff' : '#f5f8ff' }} onClick={() => markRead(n.id)}>
                <IconBox name={icon} tone={tone} />
                <div className="grow">
                  <div className="row between"><div className="t">{n.title}</div>{!n.read && <i style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--blue)', flex: 'none' }} aria-label="Unread" />}</div>
                  <div className="d" style={{ marginTop: 3 }}>{n.body}</div>
                  <div className="tiny muted" style={{ marginTop: 6 }}>{timeAgo(n.time)}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}