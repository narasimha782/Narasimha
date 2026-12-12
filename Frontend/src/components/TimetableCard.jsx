import { useEffect, useState } from 'react';
import Icon from './Icon';
import { Badge, Card, IconBox } from './ui';
import { useApp } from '../context/AppContext';
import { currentState, fmtMins, holidayOn, isBreak, isWeeklyOff, slotMinutes, sortSlots, summarize } from '../timetable';
import { fmtDate, hhmmToClock, toISO } from '../utils';

export function useNow(ms = 20000) {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}

const slotIcon = (s) => (s.kind === 'lunch' ? 'home2' : isBreak(s) ? 'coffee' : 'clock');

/* Strong banner shown on Employee and HR dashboards when a break is on or about to start. */
export function BreakBanner() {
  const { timetable: tt, holidays, settings } = useApp();
  const now = useNow(15000);
  if (!tt.breakAlerts || isWeeklyOff(now, settings.workDays) || holidayOn(now, holidays)) return null;
  const st = currentState(tt, now);
  let tone = null; let title = ''; let sub = '';
  if (st.current && isBreak(st.current)) {
    tone = 'green'; title = `${st.current.label} · ${st.minsLeft} min left`;
    sub = `Until ${hhmmToClock(st.current.end)}. Work resumes after.`;
  } else if (st.nextBreak && st.nextBreak.notify && st.minsToBreak <= tt.leadMinutes && st.minsToBreak > 0) {
    tone = 'orange'; title = `${st.nextBreak.label} in ${st.minsToBreak} min`;
    sub = `${hhmmToClock(st.nextBreak.start)} – ${hhmmToClock(st.nextBreak.end)}`;
  }
  if (!tone) return null;
  return (
    <div role="status" className="row" style={{ background: tone === 'green' ? '#dcfce7' : '#ffedd5', color: tone === 'green' ? '#14532d' : '#7c2d12', borderRadius: 16, padding: '12px 14px', marginBottom: 12, gap: 12 }}>
      <IconBox name="coffee" tone={tone} />
      <div className="grow"><div className="bold">{title}</div><div className="small">{sub}</div></div>
    </div>
  );
}

/* Today's company timetable (read-only), highlighting the current activity. */
export function TimetableCard({ compact = false }) {
  const { timetable: tt, holidays, settings } = useApp();
  const now = useNow();
  const st = currentState(tt, now);
  const sum = summarize(tt);
  const off = isWeeklyOff(now, settings.workDays);
  const hol = holidayOn(now, holidays);
  const slots = sortSlots(tt.slots);
  return (
    <Card>
      <div className="row between" style={{ alignItems: 'flex-start' }}>
        <div>
          <div className="small muted bold">OFFICE HOURS</div>
          <div style={{ fontSize: 20, fontWeight: 600 }}>{hhmmToClock(tt.officeStart)} – {hhmmToClock(tt.officeEnd)}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="small"><b>{fmtMins(sum.work)}</b> working</div>
          <div className="small muted">{fmtMins(sum.brk)} breaks</div>
        </div>
      </div>
      {(hol || off) ? (
        <div className="row mt-s small bold" style={{ background: 'var(--purple-bg)', borderRadius: 12, padding: '10px 12px' }}><Icon name="star" size={16} />{hol ? `Holiday today: ${hol.name}` : 'Weekly off today'}</div>
      ) : (
        <div className="mt-s">
          {slots.map((s) => {
            const active = st.current?.id === s.id;
            if (compact && !active && st.current && s.id !== st.next?.id) return null;
            return (
              <div key={s.id} className="row" style={{ padding: '8px 10px', borderRadius: 12, background: active ? (isBreak(s) ? '#dcfce7' : 'var(--blue-50)') : isBreak(s) ? '#f4fbf7' : 'transparent', marginTop: 4, outline: active ? '1.5px solid var(--blue)' : 'none' }}>
                <Icon name={slotIcon(s)} size={17} style={{ color: isBreak(s) ? 'var(--green)' : 'var(--navy)', flex: 'none' }} />
                <div className="grow"><div className="t bold" style={{ fontSize: 13 }}>{s.label}</div><div className="tiny muted">{hhmmToClock(s.start)} – {hhmmToClock(s.end)} · {fmtMins(slotMinutes(s))}</div></div>
                {active ? <Badge tone="green" dot>Now</Badge> : s.id === st.next?.id ? <Badge tone="blue">Next</Badge> : null}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

/* Upcoming holidays set by Admin. */
export function HolidaysCard({ limit = 3 }) {
  const { holidays } = useApp();
  const today = toISO(new Date());
  const up = holidays.filter((h) => h.date >= today).slice(0, limit);
  return (
    <Card className="flat">
      {up.length === 0 && <div className="small muted">No upcoming holidays scheduled.</div>}
      {up.map((h, i) => (
        <div key={h.date} className="row" style={{ padding: '9px 0', borderTop: i ? '1px solid var(--line)' : 0 }}>
          <IconBox name="star" tone="purple" /><div className="grow bold">{h.name}</div><span className="small muted">{fmtDate(h.date)}</span>
        </div>
      ))}
    </Card>
  );
}
