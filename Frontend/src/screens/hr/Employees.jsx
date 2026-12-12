import { useMemo, useState } from 'react';
import { Avatar, Button, Card, Chips, EmptyState, PageTitle, SearchBar, Sheet, StatusBadge, TopBar, Section, StatTile } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { DESIGNATIONS, buildMonth, monthStats } from '../../data/mock';
import { MarkSheet } from './Attendance';

export default function HREmployees() {
  const { people, depts, navigate } = useApp();
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('All');
  const [des, setDes] = useState('All');
  const [filters, setFilters] = useState(false);
  const [loading, setLoading] = useState(false);

  const list = useMemo(() => people.filter((p) => p.role === 'Employee')
    .filter((p) => dept === 'All' || p.dept === dept)
    .filter((p) => des === 'All' || p.designation.toLowerCase().includes(des.toLowerCase()))
    .filter((p) => !q || `${p.name} ${p.empId} ${p.designation}`.toLowerCase().includes(q.toLowerCase())), [people, q, dept, des]);

  return (
    <div className="scroll">
      <PageTitle title="Employees" sub={`${list.length} people`} />
      <SearchBar value={q} onChange={setQ} placeholder="Search name, ID or role…" onFilter={() => setFilters(true)} />
      <div style={{ marginTop: 12 }}>
        <Chips value={dept} onChange={setDept} options={['All', ...depts.map((d) => d.name)]} />
      </div>
      {des !== 'All' && <div className="small bold muted" style={{ margin: '6px 0' }}>Designation: {des} · <button className="link" onClick={() => setDes('All')}>Clear</button></div>}
      <div className="list mt-s">
        {list.length === 0 && <EmptyState icon="users" title="No employees found" text="Try a different search term or clear the filters." action="Reset filters" onAction={() => { setQ(''); setDept('All'); setDes('All'); }} />}
        {list.map((p) => (
          <button key={p.id} className="li" onClick={() => navigate('employeeDetail', { id: p.id })}>
            <Avatar name={p.name} size={44} />
            <div className="grow"><div className="t truncate">{p.name}</div><div className="d truncate">{p.designation} · {p.dept}</div></div>
            <StatusBadge status={p.today.state} />
          </button>
        ))}
      </div>
      <Sheet open={filters} onClose={() => setFilters(false)} title="Filter employees"
        footer={<><Button variant="outline" block onClick={() => { setDes('All'); setDept('All'); setFilters(false); }}>Reset</Button><Button block onClick={() => setFilters(false)}>Apply</Button></>}>
        <div className="label" style={{ marginBottom: 8 }}>Designation</div>
        <Chips value={des} onChange={setDes} options={DESIGNATIONS} />
        <div className="label" style={{ margin: '16px 0 8px' }}>Department</div>
        <Chips value={dept} onChange={setDept} options={['All', ...depts.map((d) => d.name)]} />
      </Sheet>
    </div>
  );
}

export function EmployeeDetail({ id }) {
  const { people, holidays, records } = useApp();
  const [mark, setMark] = useState(false);
  const p = people.find((x) => x.id === id);
  const stats = monthStats(Object.values(records).filter(r=>r.userId===id&&r.date.startsWith(new Date().toISOString().slice(0,7))).map(r=>({status:r.state||(r.late?'late':r.checkedIn?'present':'absent'),hours:r.outAt?Math.max(0,(new Date(r.outAt)-new Date(r.inAt)-r.breakMs)/3600000):0})));
  if (!p) return null;
  const rows = [['Employee ID', p.empId], ['Email', p.email], ['Phone', p.phone], ['Department', p.dept], ['Designation', p.designation], ['Reporting manager', p.manager], ['Joined', p.joined]];
  return (
    <>
      <TopBar title="Employee profile" />
      <div className="scroll">
        <div className="card navy center" style={{ padding: 20 }}>
          <div style={{ display: 'grid', placeItems: 'center' }}><Avatar name={p.name} size={70} /></div>
          <h2 style={{ marginTop: 10 }}>{p.name}</h2>
          <div style={{ color: '#F59E0B', marginBottom: 10 }}>{p.designation}</div>
          <StatusBadge status={p.today.state} />
        </div>
        <Section title="This month (sample data)" />
        <div className="grid3">
          <StatTile label="Attendance" value={`${stats.percent}%`} tone="green" />
          <StatTile label="Late" value={stats.late} tone="orange" />
          <StatTile label="Absent" value={stats.absent} tone="red" />
        </div>
        <Section title="Details" />
        <Card style={{ padding: '4px 16px' }}>{rows.map(([k, v]) => <div key={k} className="kv"><span>{k}</span><span>{v}</span></div>)}</Card>
        <Button block size="lg" icon="edit" style={{ marginTop: 16 }} onClick={() => setMark(true)}>Edit attendance</Button>
      </div>
      {mark && <MarkSheet open onClose={() => setMark(false)} presetId={p.id} />}
    </>
  );
}
