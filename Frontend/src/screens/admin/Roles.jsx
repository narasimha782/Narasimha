import { useState } from 'react';
import Icon from '../../components/Icon';
import { Button, Card, Confirm, SegTabs, Section, Toggle, TopBar } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { PERMISSIONS } from '../../data/mock';

export default function Roles() {
  const { perms, savePerms } = useApp();
  const [role, setRole] = useState('HR');
  const [draft, setDraft] = useState(perms);
  const [confirm, setConfirm] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(perms);
  const locked = role === 'Admin';
  const flip = (k, v) => setDraft((d) => ({ ...d, [role]: { ...d[role], [k]: v } }));
  const on = Object.values(draft[role]).filter(Boolean).length;
  const total = Object.keys(draft[role]).length;
  return (
    <>
      <TopBar title="Roles & Permissions" />
      <div className="scroll" style={{ paddingBottom: dirty ? 100 : 28 }}>
        <SegTabs value={role} onChange={setRole} options={['Employee', 'HR', 'Admin']} />
        <div className="secure mt"><Icon name={locked ? 'lock' : 'shield'} size={18} />{locked ? 'Admin has full access. Its permissions are locked.' : `${on} of ${total} permissions enabled for ${role}.`}</div>
        {PERMISSIONS.map((g) => (
          <div key={g.group}>
            <Section title={g.group} />
            <Card style={{ padding: '2px 16px' }}>
              {g.items.map(([k, label]) => (
                <div key={k} className="row between" style={{ padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
                  <span className="bold" style={{ fontSize: 14 }}>{label}</span>
                  <Toggle checked={draft[role][k]} onChange={(v) => flip(k, v)} disabled={locked} label={label} />
                </div>
              ))}
            </Card>
          </div>
        ))}
      </div>
      {dirty && (
        <div className="action-bar">
          <Button variant="outline" block onClick={() => setDraft(perms)}>Discard</Button>
          <Button block onClick={() => setConfirm(true)}>Save changes</Button>
        </div>
      )}
      <Confirm open={confirm} icon="key" title="Save permission changes?" message="Updated access applies to all users with these roles on their next action." confirmLabel="Save" onConfirm={() => savePerms(draft)} onClose={() => setConfirm(false)} />
    </>
  );
}