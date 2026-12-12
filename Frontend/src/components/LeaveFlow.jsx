import Icon from './Icon';
import { Badge } from './ui';
import { timeAgo } from '../utils';

/* Employee -> HR -> Admin approval chain, shared by all three roles. */
const BADGE = {
  pending: ['orange', 'With HR'], forwarded: ['blue', 'With Admin'], approved: ['green', 'Approved'], rejected: ['red', 'Rejected'],
};
export function LeaveBadge({ status }) {
  const [tone, label] = BADGE[status] || ['grey', status];
  return <Badge tone={tone} dot>{label}</Badge>;
}

function steps(l) {
  const rej = l.status === 'rejected';
  const hrRejected = rej && l.rejectedBy === 'HR';
  const adminRejected = rej && l.rejectedBy === 'Admin';
  return [
    { label: 'Submitted', sub: 'Employee', state: 'done' },
    { label: 'HR review', sub: hrRejected ? 'Rejected' : l.status === 'pending' ? 'Waiting' : 'Forwarded', state: hrRejected ? 'fail' : l.status === 'pending' ? 'current' : 'done' },
    { label: 'Admin verify', sub: adminRejected ? 'Rejected' : l.status === 'approved' ? 'Verified' : l.status === 'forwarded' ? 'Waiting' : '—', state: adminRejected ? 'fail' : l.status === 'approved' ? 'done' : l.status === 'forwarded' ? 'current' : 'todo' },
  ];
}
const COLOR = { done: ['#1F2A44', '#fff'], current: ['#f59e0b', '#fff'], fail: ['#b91c1c', '#fff'], todo: ['#e2e8f0', '#64748b'] };

export function LeaveStepper({ leave }) {
  const s = steps(leave);
  return (
    <ol aria-label="Approval progress" style={{ display: 'flex', listStyle: 'none', margin: '4px 0 6px', padding: 0 }}>
      {s.map((x, i) => {
        const [bg, fg] = COLOR[x.state];
        return (
          <li key={x.label} style={{ flex: 1, textAlign: 'center', position: 'relative' }}>
            {i > 0 && <span aria-hidden style={{ position: 'absolute', top: 13, right: '50%', width: '100%', height: 3, background: s[i - 1].state === 'done' && x.state !== 'todo' ? '#1F2A44' : '#e2e8f0' }} />}
            <span style={{ position: 'relative', width: 28, height: 28, borderRadius: '50%', background: bg, color: fg, display: 'inline-grid', placeItems: 'center' }}>
              <Icon name={x.state === 'done' ? 'check' : x.state === 'fail' ? 'x' : x.state === 'current' ? 'clock' : 'more'} size={15} />
            </span>
            <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4 }}>{x.label}</div>
            <div className="tiny muted">{x.sub}</div>
          </li>
        );
      })}
    </ol>
  );
}

export function LeaveTrail({ leave }) {
  const verb = { submitted: 'Submitted', forwarded: 'Approved & forwarded', approved: 'Verified & approved', rejected: 'Rejected' };
  return (
    <div style={{ marginTop: 8 }}>
      {leave.trail.map((t, i) => (
        <div key={i} className="kv" style={{ alignItems: 'flex-start' }}>
          <span>{t.role}</span>
          <span style={{ textAlign: 'right' }}>
            {verb[t.action]} · {t.by}
            {t.comment && <div className="small muted" style={{ fontWeight: 500 }}>“{t.comment}”</div>}
            <div className="tiny muted" style={{ fontWeight: 500 }}>{timeAgo(t.time)}</div>
          </span>
        </div>
      ))}
    </div>
  );
}
