import { useState } from 'react';
import { Badge, Button, Card, Chips, EmptyState, Select, TextArea, TextInput, TopBar, Section } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { timeAgo } from '../../utils';

export default function Announcements() {
  const { depts, announcements, sendAnnouncement } = useApp();
  const init = { title: '', message: '', audience: 'All Employees', priority: 'Normal' };
  const [f, setF] = useState(init); const [e, setE] = useState({});
  const send = () => {
    const err = {};
    if (f.title.trim().length < 4) err.title = 'Add a short title (4+ characters).';
    if (f.message.trim().length < 10) err.message = 'Message needs at least 10 characters.';
    setE(err);
    if (Object.keys(err).length) return;
    sendAnnouncement({ ...f, title: f.title.trim(), message: f.message.trim() }); setF(init);
  };
  return (
    <>
      <TopBar title="Announcements" />
      <div className="scroll">
        <Card>
          <TextInput label="Title" value={f.title} onChange={(ev) => { setF({ ...f, title: ev.target.value }); setE({ ...e, title: undefined }); }} error={e.title} placeholder="e.g. Office closed on Friday" />
          <TextArea label="Message" value={f.message} onChange={(ev) => { setF({ ...f, message: ev.target.value }); setE({ ...e, message: undefined }); }} error={e.message} placeholder="Write your announcement…" />
          <Select label="Audience" value={f.audience} onChange={(ev) => setF({ ...f, audience: ev.target.value })} options={['All Employees', ...depts.map((d) => d.name)]} />
          <div className="field"><span className="label">Priority</span><Chips value={f.priority} onChange={(v) => setF({ ...f, priority: v })} options={['Normal', 'High', 'Urgent']} /></div>
          <Button block size="lg" icon="megaphone" onClick={send}>Send announcement</Button>
        </Card>
        <Section title="Sent" />
        <div className="list">
          {announcements.length === 0 && <EmptyState icon="megaphone" title="No announcements yet" text="Broadcasts you send will be listed here." />}
          {announcements.map((a) => (
            <div key={a.id} className="li" style={{ alignItems: 'flex-start' }}>
              <div className="grow"><div className="row between"><div className="t">{a.title}</div><Badge tone={a.priority === 'Urgent' ? 'red' : a.priority === 'High' ? 'orange' : 'grey'}>{a.priority}</Badge></div>
                <div className="d" style={{ marginTop: 3 }}>{a.message}</div><div className="tiny muted" style={{ marginTop: 6 }}>{a.audience} · {timeAgo(a.time)}</div></div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}