import { useState } from 'react';
import { Avatar, Badge, Button, Card, Chips, EmptyState, PageTitle, SegTabs, Sheet, StatusBadge, TextArea } from '../../components/ui';
import { LeaveBadge, LeaveStepper, LeaveTrail } from '../../components/LeaveFlow';
import { useApp } from '../../context/AppContext';
import { fmtDate } from '../../utils';

export default function HRLeaves() {
  const [tab, setTab] = useState('leave');
  const { wfhRequests } = useApp();
  return (
    <div className="scroll">
      <PageTitle title="Leave Management" sub="Approve to forward requests to Admin for verification." />
      <SegTabs value={tab} onChange={setTab} options={[{ value: 'leave', label: 'Leave requests' }, { value: 'wfh', label: `WFH · Face ID (${wfhRequests.filter((w) => w.status === 'pending').length})` }]} />
      <div className="mt">{tab === 'leave' ? <LeaveList role="hr" /> : <WfhList />}</div>
    </div>
  );
}

/* Leave inbox shared by HR (stage: pending) and Admin (stage: forwarded). */
export function LeaveList({ role = 'hr' }) {
  const { leaves } = useApp();
  const mine = role === 'admin' ? 'forwarded' : 'pending'; // the stage this role acts on
  const other = role === 'admin' ? 'pending' : 'forwarded';
  const [f, setF] = useState(mine);
  const [sel, setSel] = useState(null);
  const c = (s) => leaves.filter((l) => l.status === s).length;
  const rows = leaves.filter((l) => f === 'all' || l.status === f);
  const live = sel && leaves.find((l) => l.id === sel);
  return (
    <>
      <Chips value={f} onChange={setF} options={[
        { value: mine, label: role === 'admin' ? 'To verify' : 'To review', count: c(mine) },
        { value: other, label: role === 'admin' ? 'With HR' : 'With Admin', count: c(other) },
        { value: 'approved', label: 'Approved', count: c('approved') }, { value: 'rejected', label: 'Rejected', count: c('rejected') }, { value: 'all', label: 'All' }]} />
      <div className="list mt-s">
        {rows.length === 0 && <EmptyState icon="calcheck" title="No requests" text="There are no leave applications in this category." />}
        {rows.map((l) => (
          <button key={l.id} className="li" style={{ alignItems: 'flex-start' }} onClick={() => setSel(l.id)}>
            <Avatar name={l.employee} size={42} />
            <div className="grow">
              <div className="t">{l.employee}</div>
              <div className="d">{l.type} · {fmtDate(l.from)}{l.to !== l.from && ` – ${fmtDate(l.to)}`} ({l.days}d)</div>
              <div className="d truncate" style={{ marginTop: 4 }}>“{l.reason}”</div>
            </div>
            <LeaveBadge status={l.status} />
          </button>
        ))}
      </div>
      <ReviewSheet leave={live} role={role} onClose={() => setSel(null)} />
    </>
  );
}

function ReviewSheet({ leave, role, onClose }) {
  const { decideLeave } = useApp();
  const [comment, setComment] = useState('');
  const [err, setErr] = useState('');
  if (!leave) return null;
  const canAct = role === 'hr' ? leave.status === 'pending' : leave.status === 'forwarded';
  const decide = (status) => {
    if (status === 'rejected' && comment.trim().length < 3) return setErr('Add a comment explaining the rejection.');
    decideLeave(leave.id, status, comment.trim()); setComment(''); setErr(''); onClose();
  };
  const approveLabel = role === 'hr' ? 'Approve & forward' : 'Verify & approve';
  return (
    <Sheet open onClose={() => { setErr(''); onClose(); }} title="Leave request"
      footer={canAct ? <><Button variant="danger-soft" block onClick={() => decide('rejected')}>Reject</Button><Button variant="success" block onClick={() => decide('approved')}>{approveLabel}</Button></> : null}>
      <div className="row" style={{ marginBottom: 12 }}><Avatar name={leave.employee} size={46} /><div className="grow"><div className="bold">{leave.employee}</div><div className="small muted">{leave.dept}</div></div><LeaveBadge status={leave.status} /></div>
      <LeaveStepper leave={leave} />
      <div className="kv"><span>Type</span><span>{leave.type}</span></div>
      <div className="kv"><span>Dates</span><span>{fmtDate(leave.from)} – {fmtDate(leave.to)}</span></div>
      <div className="kv"><span>Working days</span><span>{leave.days}</span></div>
      <div className="kv"><span>Reason</span><span>{leave.reason}</span></div>
      <div className="bold small" style={{ marginTop: 14 }}>Approval history</div>
      <LeaveTrail leave={leave} />
      {!canAct && <p className="small muted mt-s">{leave.status === 'pending' ? 'Waiting for HR review.' : leave.status === 'forwarded' ? 'Forwarded — waiting for Admin verification.' : 'This request has been decided.'}</p>}
      {canAct && <div className="mt"><TextArea label={role === 'hr' ? 'Comment for Admin' : 'Comment'} value={comment} onChange={(ev) => { setComment(ev.target.value); setErr(''); }} error={err} placeholder="Optional · required when rejecting" /></div>}
    </Sheet>
  );
}

function WfhList() {
  const { wfhRequests, decideWfh } = useApp();
  return (
    <div className="list">
      {wfhRequests.length === 0 && <EmptyState icon="home2" title="No WFH requests" text="New requests will appear here." />}
      {wfhRequests.map((w) => (
        <Card key={w.id}>
          <div className="row"><Avatar name={w.employee} size={40} /><div className="grow"><div className="bold">{w.employee}</div><div className="small muted">{w.dept} · {w.dates}</div></div><StatusBadge status={w.status} /></div>
          <p className="small muted mt-s">“{w.reason}”</p>
          {w.status === 'pending' ? (
            <div className="row mt-s">
              <Button size="sm" variant="success" block onClick={() => decideWfh(w.id, 'approved')}>Approve</Button>
              <Button size="sm" variant="danger-soft" block onClick={() => decideWfh(w.id, 'rejected')}>Reject</Button>
            </div>
          ) : <div className="mt-s"><Badge>Reviewed</Badge></div>}
        </Card>
      ))}
    </div>
  );
}
