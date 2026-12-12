import { useState } from 'react';
import Icon from '../../components/Icon';
import { Badge, Button, Card, Select, Sheet, TextInput, TopBar, Section, MultiChips, ErrorText } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { hhmmToClock } from '../../utils';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hours = (s, e, brk) => { const [sh, sm] = s.split(':').map(Number); const [eh, em] = e.split(':').map(Number); let m = eh * 60 + em - (sh * 60 + sm); if (m <= 0) m += 1440; return (m - brk) / 60; };

export default function Shifts() {
  const { shifts, assign, depts } = useApp();
  const [create, setCreate] = useState(false);
  const [asg, setAsg] = useState(false);
  const countFor = (id) => depts.filter((d) => assign[d.name] === id).reduce((a, d) => a + d.total, 0);
  return (
    <>
      <TopBar title="Shift Management" right={<Button size="sm" icon="plus" onClick={() => setCreate(true)}>New</Button>} />
      <div className="scroll">
        <div className="list">
          {shifts.map((s) => (
            <Card key={s.id}>
              <div className="row between"><div className="bold" style={{ fontSize: 16 }}>{s.name}</div><Badge tone="blue">{countFor(s.id)} assigned</Badge></div>
              <div className="row small muted" style={{ marginTop: 6, gap: 14 }}><span><Icon name="clock" size={13} /> {hhmmToClock(s.start)} – {hhmmToClock(s.end)}</span><span>{hours(s.start, s.end, s.breakMin).toFixed(1)}h net</span><span>{s.breakMin}m break</span></div>
              <div className="row" style={{ gap: 5, marginTop: 10, flexWrap: 'wrap' }}>{DAYS.map((d) => <span key={d} className={`badge ${s.days.includes(d) ? 'tone-blue' : 'tone-grey'}`} style={{ opacity: s.days.includes(d) ? 1 : 0.55 }}>{d}</span>)}</div>
            </Card>
          ))}
        </div>
        <Button block variant="secondary" size="lg" icon="users" style={{ marginTop: 16 }} onClick={() => setAsg(true)}>Assign shift to department</Button>
        <Section title="Current assignments" />
        <Card style={{ padding: '4px 16px' }}>
          {depts.map((d) => <div key={d.id} className="kv"><span>{d.name}</span><span>{shifts.find((s) => s.id === assign[d.name])?.name || 'Unassigned'}</span></div>)}
        </Card>
      </div>
      <CreateSheet open={create} onClose={() => setCreate(false)} />
      <AssignSheet open={asg} onClose={() => setAsg(false)} />
    </>
  );
}

function CreateSheet({ open, onClose }) {
  const { addShift } = useApp();
  const init = { name: '', start: '09:00', end: '17:30', breakMin: '60', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] };
  const [f, setF] = useState(init); const [e, setE] = useState({});
  const toggle = (d) => setF((x) => ({ ...x, days: x.days.includes(d) ? x.days.filter((i) => i !== d) : [...x.days, d] }));
  const save = () => {
    const err = {};
    if (!f.name.trim()) err.name = 'Give the shift a name.';
    if (f.start === f.end) err.end = 'End time must differ from start time.';
    const b = Number(f.breakMin);
    if (Number.isNaN(b) || b < 0 || b > 180) err.breakMin = 'Break must be between 0 and 180 minutes.';
    else if (!err.end && hours(f.start, f.end, b) <= 0) err.breakMin = 'Break is longer than the shift.';
    if (!f.days.length) err.days = 'Select at least one working day.';
    setE(err);
    if (Object.keys(err).length) return;
    addShift({ ...f, name: f.name.trim(), breakMin: b });
    setF(init);
    onClose();
  };
  const set = (k) => (ev) => { setF({ ...f, [k]: ev.target.value }); setE({ ...e, [k]: undefined }); };
  return (
    <Sheet open={open} onClose={onClose} title="New shift"
      footer={<><Button variant="outline" block onClick={onClose}>Cancel</Button><Button block onClick={save}>Create shift</Button></>}>
      <TextInput label="Shift name" value={f.name} onChange={set('name')} error={e.name} placeholder="e.g. Night Shift" />
      <div className="grid2" style={{ gap: 10 }}>
        <TextInput label="Start" type="time" value={f.start} onChange={set('start')} />
        <TextInput label="End" type="time" value={f.end} onChange={set('end')} error={e.end} />
      </div>
      <TextInput label="Break (minutes)" type="number" min="0" max="180" value={f.breakMin} onChange={set('breakMin')} error={e.breakMin} />
      <div className="label" style={{ marginBottom: 8 }}>Working days</div>
      <MultiChips values={f.days} options={DAYS} onToggle={toggle} />
      {e.days && <ErrorText>{e.days}</ErrorText>}
    </Sheet>
  );
}

function AssignSheet({ open, onClose }) {
  const { depts, shifts, assignShift } = useApp();
  const [dept, setDept] = useState('');
  const [shift, setShift] = useState('');
  const d = dept || depts[0]?.name || '';
  const s = shift || shifts[0]?.id || '';
  return (
    <Sheet open={open} onClose={onClose} title="Assign shift"
      footer={<><Button variant="outline" block onClick={onClose}>Cancel</Button><Button block disabled={!d || !s} onClick={() => { assignShift(d, s); onClose(); }}>Assign</Button></>}>
      <Select label="Department" value={d} onChange={(ev) => setDept(ev.target.value)} options={depts.map((x) => x.name)} />
      <Select label="Shift" value={s} onChange={(ev) => setShift(ev.target.value)} options={shifts.map((x) => ({ value: x.id, label: x.name }))} />
    </Sheet>
  );
}
