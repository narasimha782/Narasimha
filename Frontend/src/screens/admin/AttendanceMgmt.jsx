import { useState } from 'react';
import { Avatar, Badge, Button, Chips, EmptyState, SearchBar, StatTile, StatusBadge, TopBar } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { MarkSheet } from '../hr/Attendance';

export default function AdminAttendance() {
  const { people, toast } = useApp();
  const [q, setQ] = useState('');
  const [f, setF] = useState('all');
  const [edit, setEdit] = useState(null);
  const staff = people.filter((p) => p.role !== 'Admin');
  const c = (s) => staff.filter((p) => p.today.state === s).length;
  const rows = staff.filter((p) => f === 'all' || p.today.state === f).filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <TopBar title="Attendance Management" right={<Button size="sm" variant="secondary" icon="download" onClick={() => toast('Attendance exported as Excel', 'info')}>Export</Button>} />
      <div className="scroll">
        <div className="grid3">
          <StatTile label="Present" value={c('present') + c('late')} tone="green" /><StatTile label="Absent" value={c('absent')} tone="red" /><StatTile label="Leave" value={c('leave')} tone="blue" />
        </div>
        <div style={{ margin: '14px 0 12px' }}><SearchBar value={q} onChange={setQ} placeholder="Search employee or HR…" /></div>
        <Chips value={f} onChange={setF} options={[{ value: 'all', label: 'All' }, { value: 'present', label: 'Present' }, { value: 'late', label: 'Late' }, { value: 'absent', label: 'Absent' }, { value: 'leave', label: 'Leave' }, { value: 'half', label: 'Half day' }]} />
        <div className="list mt-s">
          {rows.length === 0 && <EmptyState icon="clock" title="No records" text="No attendance records match this filter." />}
          {rows.map((p) => (
            <div key={p.id} className="li"><Avatar name={p.name} size={42} />
              <div className="grow"><div className="t truncate">{p.name}</div><div className="d">{p.role} · {p.today.in ? `In ${p.today.in}` : 'No punch'}</div></div>
              <div style={{ textAlign: 'right' }}><StatusBadge status={p.today.state} /><button className="link" style={{ display: 'block', marginLeft: 'auto', fontSize: 12, marginTop: 4 }} onClick={() => setEdit(p.id)}>Edit</button></div></div>
          ))}
        </div>
      </div>
      {edit && <MarkSheet open onClose={() => setEdit(null)} presetId={edit} />}
    </>
  );
}