import { useState } from 'react';
import Icon from '../../components/Icon';
import { Button, Card, Confirm, IconBox, StatusBadge, TopBar } from '../../components/ui';
import { useApp } from '../../context/AppContext';

export default function AttendanceLock() {
  const { locks, toggleLock } = useApp();
  const [target, setTarget] = useState(null);
  return (
    <>
      <TopBar title="Attendance Lock" />
      <div className="scroll">
        <div className="secure" style={{ marginBottom: 16 }}><Icon name="info" size={18} />Locking a finalized period blocks all edits and corrections to its attendance records.</div>
        <div className="list">
          {locks.map((l) => (
            <Card key={l.id}>
              <div className="row"><IconBox name={l.locked ? 'lock' : 'unlock'} tone={l.locked ? 'red' : 'green'} size="lg" />
                <div className="grow"><div className="bold" style={{ fontSize: 16 }}>{l.label}</div><div className="small muted">{l.locked ? `Locked by ${l.by} · ${l.at}` : 'Open for corrections'}</div></div>
                <StatusBadge status={l.locked ? 'locked' : 'open'} /></div>
              <Button block size="sm" variant={l.locked ? 'outline' : 'danger-soft'} icon={l.locked ? 'unlock' : 'lock'} style={{ marginTop: 12 }} onClick={() => setTarget(l)}>{l.locked ? 'Unlock period' : 'Lock period'}</Button>
            </Card>
          ))}
        </div>
      </div>
      <Confirm open={!!target} tone={target?.locked ? 'primary' : 'danger'} icon={target?.locked ? 'unlock' : 'lock'}
        title={target?.locked ? `Unlock ${target?.label}?` : `Lock ${target?.label}?`} confirmLabel={target?.locked ? 'Unlock' : 'Lock period'}
        message={target?.locked ? 'Records become editable again and the change is logged.' : 'No further corrections will be possible for this period. This is logged in the audit trail.'}
        onConfirm={() => toggleLock(target.id)} onClose={() => setTarget(null)} />
    </>
  );
}