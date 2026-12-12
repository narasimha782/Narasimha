import { useState } from 'react';
import { Badge, Button, Card, Confirm, EmptyState, ErrorText, IconBox, IconBtn, Section, SegTabs, Select, TextInput, Toggle, TopBar } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { fmtMins, hasErrors, isBreak, sortSlots, summarize, validateTimetable } from '../../timetable';
import { fmtDate, hhmmToClock, toISO } from '../../utils';

const KINDS = [{ value: 'work', label: 'Work session' }, { value: 'tea', label: 'Tea break' }, { value: 'lunch', label: 'Lunch break' }, { value: 'other', label: 'Other break' }];
const DEFAULT_LABEL = { work: 'Work Session', tea: 'Tea Break', lunch: 'Lunch Break', other: 'Break' };
const Row = ({ label, sub, children }) => (
  <div className="row between" style={{ padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
    <div className="grow"><div className="bold" style={{ fontSize: 14 }}>{label}</div>{sub && <div className="small muted">{sub}</div>}</div>{children}
  </div>
);

export default function TimetableAdmin() {
  const [tab, setTab] = useState('timetable');
  return (
    <>
      <TopBar title="Timetable & Holidays" />
      <div className="scroll" style={{ paddingBottom: 28 }}>
        <p className="small muted" style={{ margin: '0 0 12px' }}>Set once here. Employee and HR dashboards show it, and break alerts are sent to both.</p>
        <SegTabs value={tab} onChange={setTab} options={[{ value: 'timetable', label: 'Timetable & alerts' }, { value: 'holidays', label: 'Holidays' }]} />
        <div className="mt">{tab === 'timetable' ? <TimetableEditor /> : <HolidayEditor />}</div>
      </div>
    </>
  );
}

function TimetableEditor() {
  const { timetable, saveTimetable, broadcastBreak } = useApp();
  const [d, setD] = useState(timetable);
  const [v, setV] = useState({ general: [], slots: {} });
  const [confirm, setConfirm] = useState(false);
  const dirty = JSON.stringify(d) !== JSON.stringify(timetable);
  const sum = summarize(d);
  const set = (k, val) => { setD((x) => ({ ...x, [k]: val })); setV({ general: [], slots: {} }); };
  const setSlot = (id, patch) => { setD((x) => ({ ...x, slots: x.slots.map((s) => (s.id === id ? { ...s, ...patch } : s)) })); setV({ general: [], slots: {} }); };
  const addSlot = (kind) => {
    const last = sortSlots(d.slots).pop();
    const start = last ? last.end : d.officeStart;
    const [h, m] = start.split(':').map(Number);
    const endMin = Math.min(h * 60 + m + (kind === 'work' ? 60 : 10), 23 * 60 + 59);
    const end = `${String(Math.floor(endMin / 60)).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;
    setD((x) => ({ ...x, slots: [...x.slots, { id: `t${Date.now()}`, label: DEFAULT_LABEL[kind], kind, start, end, notify: kind !== 'work' }] }));
  };
  const review = () => { const res = validateTimetable(d); setV(res); if (!hasErrors(res)) setConfirm(true); };
  const slots = sortSlots(d.slots);

  return (
    <>
      <Section title="Office hours" />
      <Card>
        <div className="grid2" style={{ gap: 10 }}>
          <TextInput label="Office start" type="time" value={d.officeStart} onChange={(ev) => set('officeStart', ev.target.value)} />
          <TextInput label="Office end" type="time" value={d.officeEnd} onChange={(ev) => set('officeEnd', ev.target.value)} />
        </div>
        <div className="grid3" style={{ marginTop: 8 }}>
          <div className="stat"><div className="k">Office</div><div className="v" style={{ fontSize: 16 }}>{fmtMins(sum.office)}</div></div>
          <div className="stat"><div className="k">Working</div><div className="v" style={{ fontSize: 16, color: 'var(--green)' }}>{fmtMins(sum.work)}</div></div>
          <div className="stat"><div className="k">Breaks</div><div className="v" style={{ fontSize: 16, color: 'var(--orange)' }}>{fmtMins(sum.brk)}</div></div>
        </div>
        {v.general.map((m) => <ErrorText key={m}>{m}</ErrorText>)}
      </Card>

      <Section title="Work sessions & breaks" />
      <div className="col">
        {slots.length === 0 && <EmptyState icon="clock" title="No slots yet" text="Add a work session or a break below." />}
        {slots.map((s) => (
          <Card key={s.id} style={{ borderLeft: `4px solid ${isBreak(s) ? 'var(--green)' : 'var(--navy)'}` }}>
            <div className="row">
              <div className="grow"><TextInput label="Name" value={s.label} onChange={(ev) => setSlot(s.id, { label: ev.target.value })} /></div>
              <IconBtn icon="trash" label={`Remove ${s.label}`} color="var(--red)" onClick={() => setD((x) => ({ ...x, slots: x.slots.filter((y) => y.id !== s.id) }))} />
            </div>
            <div className="grid3" style={{ gap: 8 }}>
              <Select label="Type" value={s.kind} onChange={(ev) => { const kind = ev.target.value; setSlot(s.id, { kind, notify: kind !== 'work' ? s.notify || true : false }); }} options={KINDS} />
              <TextInput label="Start" type="time" value={s.start} onChange={(ev) => setSlot(s.id, { start: ev.target.value })} />
              <TextInput label="End" type="time" value={s.end} onChange={(ev) => setSlot(s.id, { end: ev.target.value })} />
            </div>
            {isBreak(s) && (
              <div className="row between" style={{ marginTop: 4 }}>
                <label className="row small bold" style={{ gap: 4 }}><Toggle checked={s.notify} onChange={(on) => setSlot(s.id, { notify: on })} label={`Notify for ${s.label}`} />Notify Employees &amp; HR</label>
                {!dirty && <Button size="sm" variant="secondary" icon="bell" onClick={() => broadcastBreak(s)}>Send now</Button>}
              </div>
            )}
            {v.slots[s.id] && <ErrorText>{v.slots[s.id]}</ErrorText>}
          </Card>
        ))}
      </div>
      <div className="row mt" style={{ flexWrap: 'wrap' }}>
        <Button variant="outline" icon="plus" onClick={() => addSlot('work')}>Work session</Button>
        <Button variant="outline" icon="coffee" onClick={() => addSlot('tea')}>Tea break</Button>
        <Button variant="outline" icon="plus" onClick={() => addSlot('lunch')}>Lunch break</Button>
      </div>

      <Section title="Break alerts" />
      <Card>
        <Row label="Send break notifications" sub="Employee and HR dashboards get an alert before, at the start and at the end of each break."><Toggle checked={d.breakAlerts} onChange={(on) => set('breakAlerts', on)} label="Send break notifications" /></Row>
        <div style={{ paddingTop: 12 }}>
          <TextInput label="Remind before break starts (minutes)" type="number" min={0} max={60} value={d.leadMinutes} disabled={!d.breakAlerts}
            onChange={(ev) => set('leadMinutes', ev.target.value === '' ? '' : Number(ev.target.value))} />
        </div>
        <p className="small muted" style={{ margin: 0 }}>Alerts are only sent on working days, not on weekly offs or holidays. “Send now” pushes a reminder immediately (save changes first).</p>
      </Card>

      <Section title="Company policy" />
      <Card>
        {d.policy.map((p, i) => (
          <TextInput key={i} label={`Policy ${i + 1}`} value={p} onChange={(ev) => set('policy', d.policy.map((x, j) => (j === i ? ev.target.value : x)))} />
        ))}
      </Card>

      {dirty && (
        <div className="row" style={{ position: 'sticky', bottom: 0, margin: '16px calc(var(--pad) * -1) -28px', padding: '12px var(--pad)', background: '#fff', borderTop: '1px solid var(--line)' }}>
          <Button variant="outline" block onClick={() => { setD(timetable); setV({ general: [], slots: {} }); }}>Discard</Button>
          <Button block onClick={review}>Save &amp; publish</Button>
        </div>
      )}
      <Confirm open={confirm} icon="calendar" title="Publish timetable?"
        message={`${hhmmToClock(d.officeStart)} – ${hhmmToClock(d.officeEnd)} · ${fmtMins(sum.work)} working, ${fmtMins(sum.brk)} breaks. Employees and HR will be notified.`}
        confirmLabel="Publish" onConfirm={() => saveTimetable(d)} onClose={() => setConfirm(false)} />
    </>
  );
}

function HolidayEditor() {
  const { holidays, addHoliday, removeHoliday, updateHoliday } = useApp();
  const [f, setF] = useState({ date: '', name: '', category: 'Company Holiday', reason: '', recurring: false });
  const [editing,setEditing]=useState(null);
  const [e, setE] = useState({});
  const [del, setDel] = useState(null);
  const today = toISO(new Date());
  const add = () => {
    const err = {};
    if (!f.date) err.date = 'Pick a date.';
    else if (holidays.some((h) => h.date === f.date && h.date !== editing)) err.date = 'A holiday already exists on this date.';
    if (f.name.trim().length < 2) err.name = 'Enter the holiday name.';
    setE(err);
    if (Object.keys(err).length) return;
    if(editing) updateHoliday(editing,{...f,name:f.name.trim()}); else addHoliday({...f,name:f.name.trim()});
    setEditing(null);
    setF({ date: '', name: '', category: 'Company Holiday', reason: '', recurring: false });
  };
  return (
    <>
      <Card>
        <div className="bold" style={{ marginBottom: 4 }}>Add a holiday</div>
        <div className="grid2" style={{ gap: 10 }}>
          <TextInput label="Date" type="date" value={f.date} onChange={(ev) => { setF({ ...f, date: ev.target.value }); setE({ ...e, date: undefined }); }} error={e.date} />
          <TextInput label="Holiday name" value={f.name} onChange={(ev) => { setF({ ...f, name: ev.target.value }); setE({ ...e, name: undefined }); }} error={e.name} />
        </div>
        <label>Category<select value={f.category} onChange={e=>setF({...f,category:e.target.value})}>{['National Holiday','Festival Holiday','Regional Holiday','Company Holiday','Optional Holiday'].map(x=><option key={x}>{x}</option>)}</select></label>
        <TextInput label="Reason / description" value={f.reason} onChange={e=>setF({...f,reason:e.target.value})}/><label><input type="checkbox" checked={f.recurring} onChange={e=>setF({...f,recurring:e.target.checked})}/> Repeat annually</label>
        <Button block icon="plus" onClick={add}>{editing?'Save changes':'Add holiday'}</Button>{editing&&<Button onClick={()=>{setEditing(null);setF({date:'',name:'',category:'Company Holiday',reason:'',recurring:false})}}>Cancel</Button>}
      </Card>
      <Section title={`Holiday schedule · ${holidays.length}`} />
      <div className="list">
        {holidays.length === 0 && <EmptyState icon="star" title="No holidays" text="Added holidays appear on every Employee and HR dashboard." />}
        {holidays.map((h) => (
          <div key={h.date} className="li">
            <IconBox name="star" tone="purple" />
            <div className="grow"><div className="t">{h.name}</div><div className="d">{fmtDate(h.date)}, {h.date.slice(0, 4)}</div></div>
            {h.date < today && <Badge>Past</Badge>}
            <Button size="sm" onClick={()=>{setEditing(h.date);setF({category:"Company Holiday",reason:"",recurring:false,...h})}}>Edit</Button><IconBtn icon="trash" label={`Remove ${h.name}`} color="var(--red)" onClick={() => setDel(h)} />
          </div>
        ))}
      </div>
      <Confirm open={!!del} tone="danger" icon="trash" title="Remove holiday?" message={`${del?.name} will no longer show on Employee and HR dashboards.`} confirmLabel="Remove"
        onConfirm={() => removeHoliday(del.date)} onClose={() => setDel(null)} />
    </>
  );
}
