import {exportReport} from '../../services/reportExport';
import AttendanceTrend from '../../components/AttendanceTrend';
import { useEffect, useState } from 'react';
import { Button, Card, PageTitle, SegTabs, Section, StatTile, Skeleton, TopBar } from '../../components/ui';
import { BarChart, DeptBars, Donut, Legend } from '../../components/Charts';
import { useApp } from '../../context/AppContext';


export default function Reports({ pushed, admin }) {
  const { depts, toast, addAudit, companyStats: COMPANY_STATS, records, people } = useApp();
  const [period, setPeriod] = useState('weekly');
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 550); return () => clearTimeout(t); }, []);
  const recent=Object.values(records).filter(r=>Date.now()-Date.parse(r.date)<({daily:5,weekly:28,monthly:180}[period])*86400000);const completed=recent.filter(r=>r.outAt&&r.inAt);const s={avg:'—',late:recent.filter(r=>r.late).length,hrs:completed.length?(completed.reduce((n,r)=>n+(new Date(r.outAt)-new Date(r.inAt)-r.breakMs)/3600000,0)/completed.length).toFixed(1)+'h':'—'};
  const exportAs = async (fmt) => { try {const rows=[['Narasimha Solutions - Attendance report',period],['Department','Employees','Present','Attendance %'],...depts.map(d=>[d.name,d.total,d.present,d.total?Math.round(d.present/d.total*100)+'%':'0%']),[],['Employee','Date','Check in','Check out'],...recent.map(r=>[people.find(p=>p.id===r.employeeId)?.name||r.employeeId||'',r.date,r.inAt||'',r.outAt||''])];const message=await exportReport(fmt,`attendance-${period}-${new Date().toISOString().slice(0,10)}`,rows);await addAudit('Exported report',`${period} attendance report (${fmt})`,'attendance');toast(message,'info');}catch(e){toast(e.message||'Export failed','error');} };

  const body = loading ? (
    <div className="col" style={{ gap: 14 }}><Skeleton h={90} r={16} /><Skeleton h={210} r={18} /><Skeleton h={180} r={18} /></div>
  ) : (
    <>
      <div className="grid3">
        <StatTile label="Avg att." value={s.avg} tone="green" />
        <StatTile label="Late" value={s.late} tone="orange" />
        <StatTile label="Avg hrs" value={s.hrs} />
      </div>
      <Section title={admin ? 'Company-wide attendance' : 'Attendance trend'} />
      <Card>
        <div className="small muted" style={{ marginBottom: 6 }}>Recorded punch history</div>
        <AttendanceTrend />
      </Card>
      <Section title="Department-wise analytics" />
      <Card><DeptBars items={depts.filter((d) => d.total > 0)} /></Card>
      {admin && (
        <>
          <Section title="Today's workforce split" />
          <Card>
            <div className="row" style={{ gap: 18 }}>
              <Donut size={120} thickness={14} segments={[
                { value: COMPANY_STATS.present, color: '#1F2A44', label: 'Present' }, { value: COMPANY_STATS.leave, color: '#A6BCE0', label: 'Leave' }, { value: COMPANY_STATS.absent, color: '#F59E0B', label: 'Absent' }]}
                center={<div><b style={{ fontSize: 22 }}>{Math.round((COMPANY_STATS.present / COMPANY_STATS.total) * 100)}%</b><div className="tiny muted">present</div></div>} />
              <div className="grow"><Legend items={[{ label: 'Present', color: '#1F2A44', value: COMPANY_STATS.present }, { label: 'On leave', color: '#A6BCE0', value: COMPANY_STATS.leave }, { label: 'Absent', color: '#F59E0B', value: COMPANY_STATS.absent }]} /></div>
            </div>
          </Card>
        </>
      )}
      <Section title="Export" />
      <div className="grid2">
        <Button variant="danger-soft" icon="file" onClick={() => exportAs('PDF')}>Export PDF</Button>
        <Button variant="success-soft" icon="download" onClick={() => exportAs('Excel')}>Export Excel</Button>
      </div>
    </>
  );

  const content = (
    <>
      <SegTabs value={period} onChange={setPeriod} options={[{ value: 'daily', label: 'Daily' }, { value: 'weekly', label: 'Weekly' }, { value: 'monthly', label: 'Monthly' }]} />
      <div className="mt">{body}</div>
    </>
  );
  if (pushed === 'embedded') return content;

  return (
    <>
      {pushed && <TopBar title="Attendance Reports" />}
      <div className="scroll">
        {!pushed && <PageTitle title="Reports" sub="Attendance analytics · existing summary data is sample data." />}
        {content}
      </div>
    </>
  );
}

export function ReportsEmbedded() {
  return <Reports pushed="embedded" />;
}
