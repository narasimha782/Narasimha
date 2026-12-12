import { useState } from 'react';
import { Button, Card, Confirm, PageTitle, Select, TextInput, Toggle, Section, MultiChips, ErrorText } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { hhmmToClock } from '../../utils';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const Row = ({ label, sub, children }) => (
  <div className="row between" style={{ padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
    <div className="grow"><div className="bold" style={{ fontSize: 14 }}>{label}</div>{sub && <div className="small muted">{sub}</div>}</div>{children}
  </div>
);

export default function SystemSettings() {
  const { settings, saveSettings, navigate } = useApp();
  const [s, setS] = useState(settings);
  const [e, setE] = useState({});
  const [confirm, setConfirm] = useState(false);
  const dirty = JSON.stringify(s) !== JSON.stringify(settings);
  const set = (k, v) => { setS((x) => ({ ...x, [k]: v })); setE((x) => ({ ...x, [k]: undefined })); };
  const num = (k) => (ev) => set(k, ev.target.value === '' ? '' : Number(ev.target.value));

  const review = () => {
    const err = {};
    if (!s.company.trim()) err.company = 'Company name is required.';
    if (s.graceMinutes === '' || s.graceMinutes < 0 || s.graceMinutes > 60) err.graceMinutes = 'Grace period must be 0–60 minutes.';
    if (s.lateMarksPerMonth === '' || s.lateMarksPerMonth < 1 || s.lateMarksPerMonth > 10) err.lateMarksPerMonth = 'Enter between 1 and 10 late marks.';
    if (!(s.fullDayHours > s.halfDayHours)) err.fullDayHours = 'Full-day hours must exceed half-day hours.';
    if (!s.workDays.length) err.workDays = 'Select at least one working day.';
    setE(err);
    if (Object.keys(err).length) return;
    setConfirm(true);
  };

  return (
    <>
      <div className="scroll" style={{ paddingBottom: dirty ? 100 : 28 }}>
        <PageTitle title="System Settings" sub="Policies that apply company-wide." />

        <Section title="Company details" />
        <Card>
          <TextInput label="Company name" value={s.company} onChange={(ev) => set('company', ev.target.value)} error={e.company} />
          <Select label="Time zone" value={s.tz} onChange={(ev) => set('tz', ev.target.value)} options={['Asia/Kolkata (IST)', 'UTC', 'America/New_York (EST)', 'Europe/London (GMT)']} />
          <TextInput label="Office address" value={s.address} onChange={(ev) => set('address', ev.target.value)} />
        </Card>

        <Section title="Working days" />
        <Card>
          <MultiChips values={s.workDays} options={DAYS} onToggle={(d) => set('workDays', s.workDays.includes(d) ? s.workDays.filter((x) => x !== d) : [...s.workDays, d])} />
          {e.workDays && <ErrorText>{e.workDays}</ErrorText>}
        </Card>

        <Section title="Attendance policies" />
        <Card>
          <Row label="Office hours" sub="Managed in Timetable & Holidays">
            <Button size="sm" variant="secondary" onClick={() => navigate('timetable')}>{hhmmToClock(settings.shiftStart)} – {hhmmToClock(settings.shiftEnd)}</Button>
          </Row>
          <TextInput label="Grace period (minutes)" type="number" value={s.graceMinutes} onChange={num('graceMinutes')} error={e.graceMinutes} />
          <TextInput label="Late marks allowed per month" type="number" value={s.lateMarksPerMonth} onChange={num('lateMarksPerMonth')} error={e.lateMarksPerMonth} />
          <div className="grid2" style={{ gap: 10 }}>
            <TextInput label="Full-day hours" type="number" value={s.fullDayHours} onChange={num('fullDayHours')} error={e.fullDayHours} />
            <TextInput label="Half-day hours" type="number" value={s.halfDayHours} onChange={num('halfDayHours')} />
          </div>
          <Row label="Location check" sub="Demo setting"><Toggle checked={s.geofence} onChange={(v) => set('geofence', v)} label="Location check" /></Row>
          <Row label="Face ID for remote work" sub="Demo setting"><Toggle checked={s.faceId} onChange={(v) => set('faceId', v)} label="Face ID for remote work" /></Row>
        </Card>
      </div>
      {dirty && (
        <div style={{ display: 'flex', gap: 10, padding: '12px 18px', background: '#fff', borderTop: '1px solid var(--line)', flex: 'none' }}>
          <Button variant="outline" block onClick={() => { setS(settings); setE({}); }}>Discard</Button>
          <Button block onClick={review}>Save changes</Button>
        </div>
      )}
      <Confirm open={confirm} icon="sliders" title="Save system settings?" message="These policies apply company-wide." confirmLabel="Save" onConfirm={() => saveSettings(s)} onClose={() => setConfirm(false)} />
    </>
  );
}
