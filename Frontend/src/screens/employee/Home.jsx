import { Button, Stack } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { DashHeader } from '../../components/ui';
import PersonalAttendance from '../../components/PersonalAttendance';
import { BreakBanner, TimetableCard, HolidaysCard } from '../../components/TimetableCard';
import { greeting, fmtDateLong } from '../../utils';
export default function Home(){const {user,setTab,navigate,unreadCount}=useApp();return <div className="scroll dashboard"><DashHeader title={`${greeting()}, ${user.name}`} sub={fmtDateLong(new Date())} name={user.name} unread={unreadCount} onBell={()=>setTab('notifications')} onAvatar={()=>setTab('profile')}/><div className="employee-workspace"><div><BreakBanner/><PersonalAttendance/><Stack direction="row" spacing={1} sx={{mb:2}}><Button variant="outlined" onClick={()=>navigate('schedule')}>Schedule</Button><Button variant="outlined" onClick={()=>setTab('leave')}>Apply leave</Button></Stack></div><div><TimetableCard/><HolidaysCard/></div></div></div>}
