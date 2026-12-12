import { useState } from 'react';
import Icon from '../../components/Icon';
import { Avatar, Button, Card, Chips, Confirm, EmptyState, PageTitle, SearchBar, SegTabs, Select, Sheet, StatusBadge, TextArea, TextInput, Section } from '../../components/ui';
import { DeptBars } from '../../components/Charts';
import { ReportsEmbedded } from '../shared/Reports';
import { useApp } from '../../context/AppContext';
import { toISO } from '../../utils';

export default function HRAttendance() {
  const [tab, setTab] = useState('track');
  return (
    <div className="scroll">
      <PageTitle title="Attendance" sub="Track, correct and report." />
      <SegTabs value={tab} onChange={setTab} options={[{ value: 'track', label: 'Track' }, { value: 'mark', label: 'Mark' }, { value: 'reports', label: 'Reports' }]} />
      <div className="mt">
        {tab === 'track' && <Track />}
        {tab === 'mark' && <><Card><MarkForm /></Card></>}
        {tab === 'reports' && <ReportsEmbedded />}
      </div>
    </div>
  );
}

function Track() {
  const { people, depts } = useApp();
  const [q, setQ] = useState('');
  const [f, setF] = useState('all');
  const emp = people.filter((p) => p.role === 'Employee');
  const rows = emp.filter((p) => f === 'all' || (f === 'in' ? p.today.in && !p.today.out : f === 'out' ? p.today.out : p.today.state === f))
    .filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()));
  const c = (fn) => emp.filter(fn).length;
  return (
    <>
      <SearchBar value={q} onChange={setQ} placeholder="Search employee…" />
      <div style={{ marginTop: 12 }}>
        <Chips value={f} onChange={setF} options={[
          { value: 'all', label: 'All', count: emp.length }, { value: 'in', label: 'Checked in', count: c((p) => p.today.in && !p.today.out) },
          { value: 'out', label: 'Checked out', count: c((p) => p.today.out) }, { value: 'late', label: 'Late', count: c((p) => p.today.state === 'late') },
          { value: 'leave', label: 'On leave', count: c((p) => p.today.state === 'leave') }, { value: 'absent', label: 'Absent', count: c((p) => p.today.state === 'absent') }]} />
      </div>
      <div className="list mt-s">
        {rows.length === 0 && <EmptyState icon="clock" title="No matching activity" text="No employees match this status right now." />}
        {rows.map((p) => (
          <div key={p.id} className="li"><Avatar name={p.name} size={40} />
            <div className="grow"><div className="t truncate">{p.name}</div>
              <div className="d">{p.today.in ? `In ${p.today.in}` : 'No punch'}{p.today.out ? ` · Out ${p.today.out}` : ''}{p.today.lateBy ? ` · ${p.today.lateBy}m late` : ''}</div></div>
            <StatusBadge status={p.today.state} /></div>
        ))}
      </div>
      <Section title="Attendance by department" />
      <Card><DeptBars items={depts.filter((d) => d.total > 0)} /></Card>
    </>
  );
}

export function MarkForm({ presetId, onDone }) {
  const { people, markAttendance, isLocked } = useApp();
  const emps = people.filter((p) => p.role !== 'Admin');
  const initial = { emp: String(presetId ?? emps[0]?.id ?? ""), date: toISO(new Date()), status: 'Present', reason: '' };
  const [f, setF] = useState(initial);
  const [e, setE] = useState({});
  const [confirm, setConfirm] = useState(false);
  const locked = f.date && isLocked(f.date);
  const person = emps.find((p) => String(p.id) === f.emp);
  const set = (k) => (ev) => { setF({ ...f, [k]: ev.target.value }); setE({}); };

  const review = () => {
    const err = {};
    if (!f.date) err.date = 'Choose a date.';
    else if (f.date > toISO(new Date())) err.date = 'Date cannot be in the future.';
    else if (locked) err.date = 'This period is locked.';
    if (f.reason.trim().length < 5) err.reason = 'Add a reason (5+ characters).';
    setE(err);
    if (!Object.keys(err).length) setConfirm(true);
  };

  return (
    <>
      <Select label="Employee" value={f.emp} onChange={set('emp')} options={emps.map((p) => ({ value: String(p.id), label: p.name }))} />
      <TextInput label="Date" type="date" max={toISO(new Date())} value={f.date} onChange={set('date')} error={e.date} />
      {locked && <div className="secure" style={{ marginBottom: 14 }}><Icon name="lock" size={18} />This period is locked. Edits are blocked.</div>}
      <Select label="Status" value={f.status} onChange={set('status')} options={['Present', 'Late', 'Absent', 'On Leave', 'Half Day']} />
      <TextArea label="Reason" value={f.reason} onChange={set('reason')} error={e.reason} placeholder="Why is this being changed?" />
      <Button block size="lg" icon="check" disabled={locked} onClick={review}>Save attendance</Button>
      <Confirm open={confirm} icon="edit" title="Save this change?" message={`Mark ${person?.name} as ${f.status} on ${f.date}.`} confirmLabel="Save"
        onConfirm={() => { markAttendance({ ...f, reason: f.reason.trim() }); setF({ ...f, reason: '' }); onDone?.(); }} onClose={() => setConfirm(false)} />
    </>
  );
}

export function MarkSheet({ open, onClose, presetId }) {
  return (
    <Sheet open={open} onClose={onClose} title="Edit attendance">
      <MarkForm presetId={presetId} onDone={onClose} />
    </Sheet>
  );
}
