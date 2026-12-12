import { useState } from 'react';
import { Avatar, Badge, Button, Chips, EmptyState, SearchBar, StatTile, TopBar } from '../../components/ui';
import { useApp } from '../../context/AppContext';


export default function LateArrivals() {
  const { toast, records, people, day } = useApp();
  const [range, setRange] = useState('month');
  const [q, setQ] = useState('');
  const base=Object.values(records).filter(r=>r.late>0&&(range==='today'?r.date===day:range==='week'?Date.parse(day)-Date.parse(r.date)<7*86400000:r.date.startsWith(day.slice(0,7)))).map(r=>({...r,name:people.find(p=>p.id===r.userId)?.name||'Unknown',dept:people.find(p=>p.id===r.userId)?.dept,lateBy:r.late,in:new Date(r.inAt).toLocaleTimeString(),reason:r.correctionReason||'Not provided'}));
  const rows = base.filter((r) => !q || r.name.toLowerCase().includes(q.toLowerCase()));
  const avg = rows.length ? Math.round(rows.reduce((a, r) => a + r.lateBy, 0) / rows.length) : 0;
  return (
    <>
      <TopBar title="Late Arrivals" />
      <div className="scroll">
        <Chips value={range} onChange={setRange} options={[{ value: 'today', label: 'Today' }, { value: 'week', label: 'This week' }, { value: 'month', label: 'This month' }]} />
        <div className="grid2 mt-s">
          <StatTile label="Late check-ins" value={rows.length} tone="orange" icon="clock" />
          <StatTile label="Avg delay" value={`${avg}m`} sub="Beyond 15m grace" tone="red" />
        </div>
        <div style={{ margin: '14px 0 12px' }}><SearchBar value={q} onChange={setQ} placeholder="Search employee…" /></div>
        <div className="list">
          {rows.length === 0 && <EmptyState icon="checkcircle" title="No late arrivals" text="Everyone made it on time for this period. Great!" />}
          {rows.map((r) => (
            <div key={r.id} className="li"><Avatar name={r.name} size={42} />
              <div className="grow"><div className="t truncate">{r.name}</div><div className="d">{r.dept} · {r.date} · in {r.in}</div><div className="d">Reason: {r.reason}</div></div>
              <div style={{ textAlign: 'right' }}><Badge tone="orange">{r.lateBy}m late</Badge>
                <button className="link" style={{ display: 'block', marginTop: 4, marginLeft: 'auto', fontSize: 12 }} onClick={() => toast('Reminder delivery not configured', 'info')}>Remind</button></div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}