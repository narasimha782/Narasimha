import { useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Icon from './Icon';
import { Button, Sheet } from './ui';
import { useApp } from '../context/AppContext';
import { EMAIL_RE } from '../utils';

/* ---------- rules shared by the Create and Edit modals ---------- */
export const USERNAME_RE = /^[A-Za-z0-9._-]{3,30}$/;
const ROLES = ['Employee', 'HR', 'Admin'];
// Admin can create Employee and HR accounts; HR can create Employee accounts only.
export const creatableRoles = (actorRole) => (actorRole === 'admin' ? ['Employee', 'HR'] : actorRole === 'hr' ? ['Employee'] : []);
const canonicalRole = (v) => ROLES.find((r) => r.toLowerCase() === String(v).trim().toLowerCase());

export function passwordProblem(pw) {
  if (pw.length < 8) return 'Use at least 8 characters.';
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return 'Include upper-case, lower-case and a number.';
  return null;
}

/* ---------- layout primitives ---------- */
const fieldSx = {
  '& .MuiOutlinedInput-root': { height: 52, borderRadius: '12px', fontSize: 15 },
  '& .MuiOutlinedInput-input': { py: 0, height: '100%', boxSizing: 'border-box' },
  '& .MuiOutlinedInput-root.Mui-readOnly': { bgcolor: 'grey.50' },
  '& .MuiFormHelperText-root': { mx: 0.25, mt: 0.5 },
};

function Field({ label, error, children }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography component="label" sx={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'text.primary', mb: 0.75 }}>{label}</Typography>
      {children}
      {error && <Typography role="alert" sx={{ fontSize: 12, fontWeight: 600, color: 'error.main', mt: 0.5, mx: 0.25 }}>{error}</Typography>}
    </Box>
  );
}

function Input({ label, error, id, inputProps, readOnly, endAdornment, ...rest }) {
  return (
    <Field label={label} error={error}>
      <TextField {...rest} id={id} fullWidth error={!!error} sx={fieldSx}
        slotProps={{ htmlInput: { 'aria-label': label, 'aria-invalid': !!error, ...inputProps }, input: { readOnly, endAdornment } }} />
    </Field>
  );
}

function PasswordField({ label, placeholder, value, onChange, error, autoComplete = 'new-password' }) {
  const [show, setShow] = useState(false);
  return (
    <Input label={label} placeholder={placeholder} value={value} onChange={onChange} error={error}
      type={show ? 'text' : 'password'} inputProps={{ autoComplete }}
      endAdornment={<InputAdornment position="end"><IconButton size="small" edge="end" onClick={() => setShow((s) => !s)} aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}><Icon name={show ? 'eyeoff' : 'eye'} size={18} /></IconButton></InputAdornment>} />
  );
}

// Two equal columns on tablet/desktop, one column on phones. 16px gaps both ways.
const Grid = ({ children }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, columnGap: '16px', rowGap: '16px', alignItems: 'start' }}>{children}</Box>
);
const Footer = ({ children }) => <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', width: '100%' }}>{children}</Box>;

/* ---------- Create / Edit account ---------- */
export function AccountForm({ person, fixedRole, onClose }) {
  const { role: actor, depts, addUser, updateUser } = useApp();
  const editing = !!person;
  const allowed = creatableRoles(actor);
  // HR (and the role-specific admin screens) cannot choose another role, so the field is locked.
  const roleLocked = actor === 'hr' || !!fixedRole;
  const [f, setF] = useState({
    name: person?.name || '', email: person?.email || '',
    username: person?.username || person?.email?.split('@')[0] || '', role: person?.role || fixedRole || (actor === 'hr' ? 'Employee' : ''),
    password: '', confirm: '', dept: person?.dept || '', designation: person?.designation || '',
  });
  const [e, setE] = useState({});
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);
  const set = (k) => (ev) => { setF((x) => ({ ...x, [k]: ev.target.value })); setE((x) => ({ ...x, [k]: undefined, form: undefined })); };

  const save = async () => {
    const d = {
      name: f.name.trim(), email: f.email.trim().toLowerCase(), username: f.username.trim(),
      role: canonicalRole(f.role), dept: f.dept.trim(), designation: f.designation.trim(),
    };
    const err = {};
    if (d.name.length < 2) err.name = 'Full name is required.';
    if (!f.email.trim()) err.email = 'Email is required.';
    else if (!EMAIL_RE.test(d.email)) err.email = 'Enter a valid email address.';
    if (!d.username) err.username = 'Username is required.';
    else if (!USERNAME_RE.test(d.username)) err.username = '3–30 characters: letters, numbers, . _ -';
    if (!f.role.trim()) err.role = 'Role is required.';
    else if (!d.role) err.role = 'Enter a valid role (Employee or HR).';
    else if (!allowed.includes(d.role) && !(editing && actor === 'admin' && d.role === person.role)) {
      err.role = actor === 'hr' ? 'HR can create Employee accounts only.' : 'Admin can create Employee or HR accounts only.';
    }
    if (!d.dept) err.dept = 'Department is required.';
    if (!d.designation) err.designation = 'Designation is required.';
    if (!editing) {
      if (!f.password) err.password = 'Password is required.';
      else if (passwordProblem(f.password)) err.password = passwordProblem(f.password);
      if (!f.confirm) err.confirm = 'Confirm the password.';
      else if (f.confirm !== f.password) err.confirm = 'Passwords do not match.';
    }
    // Keep department names consistent with existing ones (case-insensitive match).
    const known = depts.find((x) => x.name.toLowerCase() === d.dept.toLowerCase());
    if (known) d.dept = known.name;
    setE(err);
    if (Object.keys(err).length) return;

    setBusy(true);
    const res = editing ? await updateUser(person.id, d) : await addUser({ ...d, password: f.password, confirm_password: f.confirm });
    setBusy(false);
    if (res.ok) onClose();
    else setE(res.field && res.field in f ? { [res.field]: res.message } : { form: res.message });
  };

  return (
    <>
      <Sheet open onClose={onClose} width={750} noScrollX title={editing ? 'Edit account' : 'Create account'}
        footer={<Footer><Button variant="outline" block onClick={onClose} disabled={busy}>Cancel</Button><Button block onClick={save} loading={busy}>{editing ? 'Save' : 'Create'}</Button></Footer>}>
        <Box component="form" noValidate onSubmit={(ev) => { ev.preventDefault(); save(); }} sx={{ pt: 0.5 }}>
          <Grid>
            <Input label="Full Name" placeholder="Enter Full Name" value={f.name} onChange={set('name')} error={e.name} inputProps={{ autoComplete: 'off' }} />
            <Input label="Email" type="email" placeholder="Enter Email" value={f.email} onChange={set('email')} error={e.email} inputProps={{ autoComplete: 'off', autoCapitalize: 'off' }} />
            <Input label="Username" placeholder="Enter Username" value={f.username} onChange={set('username')} error={e.username} inputProps={{ autoComplete: 'off', autoCapitalize: 'off', spellCheck: false }} />
            <Input label="Role" placeholder="Enter Role" value={f.role} onChange={set('role')} error={e.role} readOnly={roleLocked} inputProps={{ autoComplete: 'off' }} />
            {!editing && <PasswordField label="Password" placeholder="Enter Password" value={f.password} onChange={set('password')} error={e.password} />}
            {!editing && <PasswordField label="Confirm Password" placeholder="Confirm Password" value={f.confirm} onChange={set('confirm')} error={e.confirm} />}
            <Input label="Department" placeholder="Enter Department" value={f.dept} onChange={set('dept')} error={e.dept}
              inputProps={{ list: 'wt-dept-options', autoComplete: 'off' }} />
            <Input label="Designation" placeholder="Enter Designation" value={f.designation} onChange={set('designation')} error={e.designation} inputProps={{ autoComplete: 'off' }} />
          </Grid>
          <datalist id="wt-dept-options">{depts.map((x) => <option key={x.id} value={x.name} />)}</datalist>
          {e.form && <Typography role="alert" sx={{ mt: 2, fontSize: 13, fontWeight: 600, color: 'error.main' }}>{e.form}</Typography>}
          {editing && (
            <Button variant="outline" size="sm" icon="key" onClick={() => setResetting(true)} sx={{ mt: 2.5 }}>Reset password</Button>
          )}
          <button type="submit" hidden />
        </Box>
      </Sheet>
      {resetting && <ResetPasswordSheet person={person} onClose={() => setResetting(false)} />}
    </>
  );
}

/* ---------- Reset password (never shows the current password) ---------- */
export function ResetPasswordSheet({ person, onClose }) {
  const { resetPassword } = useApp();
  const [pw, setPw] = useState('');
  const [cf, setCf] = useState('');
  const [e, setE] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const err = {};
    if (!pw) err.pw = 'New password is required.';
    else if (passwordProblem(pw)) err.pw = passwordProblem(pw);
    if (!cf) err.cf = 'Confirm the password.';
    else if (cf !== pw) err.cf = 'Passwords do not match.';
    setE(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    const res = await resetPassword(person.id, pw, cf);
    setBusy(false);
    if (res.ok) onClose(); else setE({ form: res.message });
  };

  return (
    <Sheet open onClose={onClose} width={750} noScrollX title={`Reset password · ${person.name}`}
      footer={<Footer><Button variant="outline" block onClick={onClose} disabled={busy}>Cancel</Button><Button block onClick={submit} loading={busy}>Reset password</Button></Footer>}>
      <Box component="form" noValidate onSubmit={(ev) => { ev.preventDefault(); submit(); }} sx={{ pt: 0.5 }}>
        <Grid>
          <PasswordField label="New Password" placeholder="Enter New Password" value={pw} onChange={(ev) => { setPw(ev.target.value); setE((x) => ({ ...x, pw: undefined, form: undefined })); }} error={e.pw} />
          <PasswordField label="Confirm Password" placeholder="Confirm Password" value={cf} onChange={(ev) => { setCf(ev.target.value); setE((x) => ({ ...x, cf: undefined })); }} error={e.cf} />
        </Grid>
        {e.form && <Typography role="alert" sx={{ mt: 2, fontSize: 13, fontWeight: 600, color: 'error.main' }}>{e.form}</Typography>}
        <button type="submit" hidden />
      </Box>
    </Sheet>
  );
}
