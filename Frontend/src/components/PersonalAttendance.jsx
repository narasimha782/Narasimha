import Icon from './Icon';
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Card, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Stack, Typography } from '@mui/material';
import { useApp, workedMs } from '../context/AppContext';
import { fmtClock, fmtDuration } from '../utils';

export default function PersonalAttendance() {
  const { att, checkIn, checkOut, startBreak, endBreak, enrollFace, faceEnrolled, settings } = useApp();
  const [now,setNow]=useState(new Date());
  useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(timer)},[]);
  const active=att.checkedIn&&!att.outAt;
  const actions=[['Check In','login','#16834b',!att.checkedIn,checkIn],['Pause Work','pause','#b76a00',active&&!att.onBreak,startBreak],['Resume Work','play','#245bd0',active&&att.onBreak,endBreak],['Check Out','logout','#c33b40',active,checkOut]];
  const status=att.outAt?'Completed':att.onBreak?'On break':active?'Working':'Not checked in';
  const breakMs=att.breakMs+(att.onBreak&&att.breakStart?Math.max(0,now-new Date(att.breakStart)):0);
  return <Card variant="outlined" sx={{p:2,borderRadius:1,mb:2}}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Box><Typography fontWeight={700}>Today's Attendance</Typography><Typography variant="body2" color="text.secondary">Personal workspace</Typography></Box><Chip size="small" label={status} color={active&&!att.onBreak?'success':'default'}/></Stack>
    <Box sx={{bgcolor:'#1F2A44',color:'white',p:2,borderRadius:2.5,my:1.5}}><Typography variant="body2">Total working time</Typography><Typography variant="h4" fontWeight={700} sx={{my:1,fontVariantNumeric:'tabular-nums'}}>{fmtDuration(workedMs(att,now))}</Typography><Box sx={{borderTop:'1px solid #ffffff40',pt:1.5,display:'grid',gridTemplateColumns:'1fr 1fr'}}><Box>Check-in time<br/><b>{att.inAt?fmtClock(att.inAt):'—'}</b></Box><Box>Total break<br/><b>{fmtDuration(breakMs)}</b></Box></Box></Box>
    <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,140px),1fr))',gap:1}}>{actions.filter(a=>a[3]).map(([label,symbol,color,enabled])=><Button key={label} disabled={!enabled} variant={label==='Check In'?'contained':'outlined'} onClick={actions.find(a=>a[0]===label)[4]} sx={{display:'flex',flexDirection:'row',gap:1,py:1,borderColor:'#e2e8f0',color:'text.primary',minHeight:44,textTransform:'none'}}><Box sx={{color:enabled?color:'text.disabled',display:'grid',placeItems:'center',width:40,height:40,borderRadius:'12px',bgcolor:enabled?color+'14':'action.hover',mb:.75}}><Icon name={symbol} size={20}/></Box><b>{label}</b></Button>)}</Box>
    {!faceEnrolled&&settings.faceId&&<Button onClick={enrollFace} sx={{mt:1}}>Register Face</Button>}
  </Card>;
}
