import CompanyCalendar from '../../components/CompanyCalendar';
import { useApp, workedMs } from '../../context/AppContext';
import { PageTitle, Card } from '../../components/ui';
import PersonalAttendance from '../../components/PersonalAttendance';
import { fmtClock, fmtDuration } from '../../utils';
export default function Attendance(){const {records,user,day}=useApp();const rows=Object.entries(records).filter(([k])=>k.startsWith(`${user.id}:`)).sort(([a],[b])=>b.localeCompare(a));return <div className="scroll dashboard"><PageTitle title="Attendance" sub="Your working hours and punch history"/><PersonalAttendance/><Card><h3>Attendance history</h3>{rows.length?rows.map(([key,a])=><div className="kv" key={key}><span>{key.split(':').at(-1)}</span><span>{a.inAt?fmtClock(a.inAt):'—'} · {(!a.outAt && key.split(':').at(-1)!==day ? 'Incomplete punch' : fmtDuration(workedMs(a)))}</span></div>):<p>No attendance recorded yet.</p>}</Card><CompanyCalendar/></div>}
