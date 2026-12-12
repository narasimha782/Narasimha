// import { useState } from 'react';
// import Icon from '../../components/Icon';
// import { Badge, Button, Card, Sheet, TextArea, TextInput, TopBar, IconBox } from '../../components/ui';
// import { useApp } from '../../context/AppContext';
// import { fmtDate, toISO } from '../../utils';

// export default function WorkFromHome() {
//   const { wfh, requestWfh, verifyFace, att, checkIn, toast, setTab } = useApp();
//   const [open, setOpen] = useState(false);
//   const [scanning, setScanning] = useState(false);

//   const scan = () => {
//     setScanning(true);
//     setTimeout(() => { setScanning(false); verifyFace(); }, 2200);
//   };
//   const tone = { none: 'grey', pending: 'orange', approved: 'green', rejected: 'red' }[wfh.status];
//   const label = { none: 'No active request', pending: 'Awaiting HR approval', approved: 'Approved by HR', rejected: 'Declined by HR' }[wfh.status];

//   return (
//     <>
//       <TopBar title="Work From Home" />
//       <div className="scroll">
//         <Card>
//           <div className="row"><IconBox name="home2" tone="blue" size="lg" />
//             <div className="grow"><div className="bold">Remote access permission</div><div className="small muted">HR approval is required before face check-in.</div></div></div>
//           <div className="row between mt"><Badge tone={tone} dot>{label}</Badge>{wfh.dates && <span className="small bold">{wfh.dates}</span>}</div>
//           {wfh.reason && <p className="small muted mt-s">“{wfh.reason}”</p>}
//           {(wfh.status === 'none' || wfh.status === 'rejected') && <Button block icon="plus" style={{ marginTop: 14 }} onClick={() => setOpen(true)}>Request WFH access</Button>}
//           {wfh.status === 'pending' && <p className="small muted mt-s">HR will review this soon. You’ll get a notification once it’s decided.</p>}
//         </Card>

//         <div className="card mt" style={{ opacity: wfh.status === 'approved' ? 1 : 0.55 }}>
//           <div className="row between"><div className="bold">Face recognition</div>
//             {wfh.status !== 'approved' ? <Badge><Icon name="lock" size={12} />Locked</Badge> : wfh.verified ? <Badge tone="green" dot>Verified</Badge> : <Badge tone="orange" dot>Not verified</Badge>}</div>
//           <div className={`face ${wfh.verified ? 'ok' : ''}`} style={{ marginTop: 14 }}>
//             {scanning && <div className="scan" />}
//             <Icon name={wfh.verified ? 'checkcircle' : 'face'} size={wfh.verified ? 70 : 90} stroke={1.3} style={wfh.verified ? { color: '#4ade80' } : undefined} />
//           </div>
//           <p className="center small muted mt-s">{wfh.verified ? 'Identity confirmed. You can now check in remotely.' : scanning ? 'Scanning… hold still and look at the camera.' : 'Center your face in the frame in good lighting.'}</p>
//           {wfh.status === 'approved' && !wfh.verified && <Button block icon="camera" loading={scanning} style={{ marginTop: 12 }} onClick={scan}>{scanning ? 'Verifying…' : 'Start face verification'}</Button>}
//           {wfh.verified && !att.checkedIn && <Button variant="success" block icon="checkcircle" style={{ marginTop: 12 }} onClick={() => { checkIn('Face ID (WFH)'); setTab('home'); }}>Check in remotely</Button>}
//           {wfh.verified && att.checkedIn && <p className="center small bold mt-s" style={{ color: 'var(--green)' }}>Already checked in today via {att.method}.</p>}
//         </div>
//         <p className="tiny muted center mt">Demo: HR approves requests under Leaves → WFH.</p>
//       </div>
//       <RequestSheet open={open} onClose={() => setOpen(false)} onSubmit={requestWfh} />
//     </>
//   );
// }

// function RequestSheet({ open, onClose, onSubmit }) {
//   const today = toISO(new Date());
//   const [f, setF] = useState({ date: '', reason: '' });
//   const [e, setE] = useState({});
//   const submit = () => {
//     const err = {};
//     if (!f.date) err.date = 'Choose a date.';
//     else if (f.date < today) err.date = 'Date cannot be in the past.';
//     if (f.reason.trim().length < 5) err.reason = 'Give a short reason (5+ characters).';
//     setE(err);
//     if (Object.keys(err).length) return;
//     onSubmit({ dates: fmtDate(f.date), reason: f.reason.trim() });
//     setF({ date: '', reason: '' });
//     onClose();
//   };
//   return (
//     <Sheet open={open} onClose={onClose} title="Request work from home"
//       footer={<><Button variant="outline" block onClick={onClose}>Cancel</Button><Button block onClick={submit}>Send request</Button></>}>
//       <TextInput label="Date" type="date" min={today} value={f.date} onChange={(ev) => setF({ ...f, date: ev.target.value })} error={e.date} />
//       <TextArea label="Reason" value={f.reason} onChange={(ev) => setF({ ...f, reason: ev.target.value })} error={e.reason} />
//     </Sheet>
//   );
// }
