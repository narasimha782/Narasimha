import { useState } from 'react';
import Icon from '../../components/Icon';
import { Button, Card, Confirm, EmptyState, IconBox, Select, Sheet, TextInput, TopBar, Progress, IconBtn } from '../../components/ui';
import { useApp } from '../../context/AppContext';

export default function Departments() {
  const { depts, removeDept, toast } = useApp();
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const tryDelete = (d) => (d.total > 0 ? toast(`Reassign ${d.total} employees before deleting ${d.name}`, 'error') : setDel(d));
  return (
    <>
      <TopBar title="Departments" right={<Button size="sm" icon="plus" onClick={() => setForm({})}>Add</Button>} />
      <div className="scroll">
        <div className="list">
          {depts.length === 0 && <EmptyState icon="building" title="No departments" text="Create your first department to organise employees." action="Add department" onAction={() => setForm({})} />}
          {depts.map((d) => (
            <Card key={d.id}>
              <div className="row"><IconBox name="building" tone="blue" size="lg" />
                <div className="grow"><div className="bold" style={{ fontSize: 16 }}>{d.name}</div><div className="small muted">Head: {d.head}</div></div>
                <IconBtn icon="edit" label={`Edit ${d.name}`} onClick={() => setForm(d)} />
                <IconBtn icon="trash" label={`Delete ${d.name}`} color="error.main" onClick={() => tryDelete(d)} /></div>
              <div className="row between small muted" style={{ margin: '12px 0 6px' }}><span>{d.total} employees</span><span>{d.present} present today</span></div>
              <Progress value={d.total ? (d.present / d.total) * 100 : 0} tone="green" />
            </Card>
          ))}
        </div>
      </div>
      <DeptForm key={form?.id ?? 'new'} open={!!form} dept={form?.id ? form : null} onClose={() => setForm(null)} />
      <Confirm open={!!del} tone="danger" icon="trash" title={`Delete ${del?.name}?`} message="This permanently removes the department. This action cannot be undone." confirmLabel="Delete" onConfirm={() => removeDept(del.id)} onClose={() => setDel(null)} />
    </>
  );
}

function DeptForm({ open, dept, onClose }) {
  const { depts, people, addDept, updateDept } = useApp();
  const [name, setName] = useState(dept?.name || '');
  const [head, setHead] = useState(dept?.head || people.find((p) => p.role !== 'Admin').name);
  const [err, setErr] = useState('');
  const save = () => {
    const n = name.trim();
    if (n.length < 2) return setErr('Department name is required.');
    if (depts.some((d) => d.name.toLowerCase() === n.toLowerCase() && d.id !== dept?.id)) return setErr('A department with this name already exists.');
    dept ? updateDept(dept.id, { name: n, head }) : addDept({ name: n, head });
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title={dept ? 'Edit department' : 'Add department'}
      footer={<><Button variant="outline" block onClick={onClose}>Cancel</Button><Button block onClick={save}>{dept ? 'Save' : 'Add department'}</Button></>}>
      <TextInput label="Department name" value={name} onChange={(e) => { setName(e.target.value); setErr(''); }} error={err} placeholder="e.g. Finance" />
      <Select label="Department head" value={head} onChange={(e) => setHead(e.target.value)} options={people.filter((p) => p.role !== 'Admin').map((p) => p.name)} />
    </Sheet>
  );
}
