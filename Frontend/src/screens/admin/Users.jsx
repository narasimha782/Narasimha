import { useMemo, useState } from 'react';
import Icon from '../../components/Icon';
import { Avatar, Badge, Button, Chips, Confirm, EmptyState, IconBox, PageTitle, SearchBar, Sheet, StatusBadge, TopBar } from '../../components/ui';
import { AccountForm, ResetPasswordSheet } from '../../components/AccountForm';
import { useApp } from '../../context/AppContext';

const ROLE_TONE = { Employee: 'blue', HR: 'purple', Admin: 'grey' };

export function UserManagement({ fixedRole, title = 'User Management', pushed }) {
  const { people, setPersonStatus, toast, user } = useApp();
  const [q, setQ] = useState('');
  const [role, setRole] = useState(fixedRole || 'All');
  const [status, setStatus] = useState('all');
  const [form, setForm] = useState(null);   // null | {} (create) | person (edit)
  const [actions, setActions] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [reset, setReset] = useState(null);

  const list = useMemo(() => people.filter((p) => role === 'All' || p.role === role)
    .filter((p) => status === 'all' || p.status === status)
    .filter((p) => !q || `${p.name} ${p.email} ${p.empId}`.toLowerCase().includes(q.toLowerCase())), [people, role, status, q]);

  const right = <Button size="sm" icon="plus" onClick={() => setForm({})}>Create</Button>;
  return (
    <>
      {pushed && <TopBar title={title} right={right} />}
      <div className="scroll">
        {!pushed && <PageTitle title={title} sub={`${list.length} accounts`} right={right} />}
        <SearchBar value={q} onChange={setQ} placeholder="Search name, email or ID…" />
        <div style={{ marginTop: 12 }}>
          {!fixedRole && <Chips value={role} onChange={setRole} options={['All', 'Employee', 'HR', 'Admin']} />}
          <Chips value={status} onChange={setStatus} options={[{ value: 'all', label: 'Any status' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]} />
        </div>
        <div className="list mt-s">
          {list.length === 0 && <EmptyState icon="users" title="No accounts found" text="No users match your search or filters." action="Create account" onAction={() => setForm({})} />}
          {list.map((p) => (
            <button key={p.id} className="li" style={{ opacity: p.status === 'inactive' ? 0.7 : 1 }} onClick={() => setActions(p)}>
              <Avatar name={p.name} size={44} />
              <div className="grow"><div className="t truncate">{p.name}</div><div className="d truncate">{p.designation} · {p.dept}</div>
                <div className="row" style={{ gap: 6, marginTop: 6 }}><Badge tone={ROLE_TONE[p.role]}>{p.role}</Badge><StatusBadge status={p.status} /></div></div>
              <Icon name="more" style={{ color: 'var(--muted)' }} />
            </button>
          ))}
        </div>
      </div>

      <Sheet open={!!actions} onClose={() => setActions(null)} title={actions?.name || ''}>
        {actions && (
          <div className="menu" style={{ boxShadow: 'none', border: '1px solid var(--line)' }}>
            <button onClick={() => { setForm(actions); setActions(null); }}><IconBox name="edit" tone="blue" /><span className="t">Edit account</span></button>
            <button onClick={() => { setReset(actions); setActions(null); }}><IconBox name="key" tone="orange" /><span className="t">Reset password</span></button>
            <button onClick={() => {
              if (actions.name === user.name) toast('You cannot deactivate your own account', 'error');
              else setConfirm(actions);
              setActions(null);
            }}><IconBox name={actions.status === 'active' ? 'lock' : 'unlock'} tone={actions.status === 'active' ? 'red' : 'green'} /><span className="t">{actions.status === 'active' ? 'Deactivate account' : 'Activate account'}</span></button>
          </div>
        )}
      </Sheet>

      {form && <AccountForm person={form.id ? form : null} fixedRole={fixedRole} onClose={() => setForm(null)} />}
      {reset && <ResetPasswordSheet person={reset} onClose={() => setReset(null)} />}
      <Confirm open={!!confirm} tone={confirm?.status === 'active' ? 'danger' : 'primary'} icon="user"
        title={`${confirm?.status === 'active' ? 'Deactivate' : 'Activate'} ${confirm?.name}?`} message="This change is recorded in the audit log." confirmLabel="Confirm"
        onConfirm={() => setPersonStatus(confirm.id, confirm.status === 'active' ? 'inactive' : 'active')} onClose={() => setConfirm(null)} />
    </>
  );
}

export default UserManagement;
