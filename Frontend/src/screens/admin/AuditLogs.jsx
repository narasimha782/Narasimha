import { useState } from 'react';
import { Badge, Button, EmptyState, SearchBar, TopBar } from '../../components/ui';
import Icon from '../../components/Icon';
import { useApp } from '../../context/AppContext';
import { downloadCsv } from '../../utils';
const META = { login: 'key', attendance: 'clock', user: 'users', settings: 'settings' };
const label = v => String(v ?? '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').replace(/^./, c => c.toUpperCase());
const date = v => { const d = new Date(v); return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString(); };
export default function AuditLogs() {
  const { audit, toast } = useApp();
  const [q, setQ] = useState('');
  const [t, setT] = useState('all');
  const rows = audit.filter(a => t === 'all' || a.type === t).filter(a => `${a.action} ${a.detail} ${a.actor} ${a.role}`.toLowerCase().includes(q.toLowerCase())).sort((a,b) => new Date(b.time)-new Date(a.time));
  const exportRows = () => { try { downloadCsv('worktrack-audit-logs.csv', ['Action','Category','Actor','Role','Details','Timestamp'], rows.map(a => [label(a.action),a.type,a.actor,a.role,a.detail,a.time])); toast('CSV download requested. Check your browser downloads.', 'info'); } catch { toast('Unable to start CSV download.', 'error'); } };
  return <><TopBar title="Audit Logs" right={<Button size="sm" variant="secondary" icon="download" disabled={!rows.length} onClick={exportRows}>Export CSV</Button>}/><div className="scroll audit-page">
    <div className="audit-toolbar"><SearchBar value={q} onChange={setQ} placeholder="Search activity…"/><label className="audit-filter">Category<select value={t} onChange={e=>setT(e.target.value)}>{[['all','All activity'],['attendance','Attendance'],['user','Users'],['settings','Settings'],['login','Logins']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>
    <p className="small muted">{rows.length} records · Newest first · Export includes filtered records</p>
    {!rows.length ? <EmptyState icon="list" title="No activity found" text="Nothing matches your search yet."/> : <div className="audit-table-wrap" tabIndex={0} aria-label="Audit activity records"><table className="audit-table"><thead><tr><th>Activity</th><th>Performed by</th><th>Role</th><th>Details</th><th>Date & time</th></tr></thead><tbody>{rows.map((a,i)=><tr key={a.id ?? i}><td><div className="audit-action"><span className="audit-icon"><Icon name={META[a.type] || 'list'} size={18}/></span><span>{label(a.action)}</span></div></td><td>{a.actor}</td><td><Badge tone="grey">{a.role}</Badge></td><td>{a.detail || '—'}</td><td className="audit-time">{date(a.time)}</td></tr>)}</tbody></table></div>}
  </div></>;
}
