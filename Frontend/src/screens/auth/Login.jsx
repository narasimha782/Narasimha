import { useState } from 'react';
import MuiButton from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';
import AuthLayout from '../../components/AuthLayout';
import { Button, TextInput, PasswordInput, Toggle, Sheet, IconBox } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { EMAIL_RE } from '../../utils';

const CFG = {
  employee: { title: 'Employee Login', icon: 'user', tone: 'blue', label: 'Username / Employee ID', ph: 'Enter username', },
  hr: { title: 'HR Login', icon: 'users', tone: 'blue', label: 'Username / Email', ph: 'Enter username', },
  admin: { title: 'Admin Login', icon: 'shield', tone: 'blue', label: 'Username / Admin ID', ph: 'Enter username',  },
};

export default function Login({ role = 'employee' }) {
  const { signIn, toast, back } = useApp();
  const c = CFG[role];
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);

  const validate = () => {
    const e = {};
    const v = id.trim();
    if (!v) e.id = `${c.label.split(' /')[0]} is required.`;
    else if (role === 'hr' && v.includes('@') && !EMAIL_RE.test(v)) e.id = 'Enter a valid official email address.';
    else if (v.length < 3) e.id = 'ID looks too short — check and try again.';
    if (!pw) e.pw = 'Password is required.';
    else if (pw.length < 6) e.pw = 'Password must be at least 6 characters.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault(); if (!validate()) return; setLoading(true);
    const result=await signIn(role,id.trim(),pw,remember); setLoading(false);
    if(!result.ok){setErrors({pw:result.message});toast(result.message,'error');}
    else toast('Signed in successfully');
  };

  return (
    <AuthLayout compact>
      <Button variant="outline" size="sm" icon="chevL" onClick={back} sx={{ mb: 2.5 }}>Back</Button>
      <Paper component="form" onSubmit={submit} noValidate sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: '8px', border: '1px solid #E2E8F0', boxShadow: '0 18px 55px rgba(16,47,98,.10)'  }}>
        <IconBox name={c.icon} tone={c.tone} size="lg" />
        <Typography sx={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.4, color: 'primary.main', mt: 2 }}>WORKTRACK PORTAL</Typography>
        <Typography variant="h1" sx={{ fontSize: 30, mt: 0.75, mb: 0.5 }}>{c.title}</Typography>
        <Typography color="text.secondary" sx={{ mb: 2.5 }}>{c.sub}</Typography>

        <TextInput label={c.label} icon={role === 'hr' ? 'mail' : 'user'} placeholder={c.ph} value={id}
          onChange={(e) => { setId(e.target.value); setErrors((x) => ({ ...x, id: undefined })); }} error={errors.id} autoCapitalize="off" autoComplete="username" />
        <PasswordInput value={pw} placeholder="Enter your password" onChange={(e) => { setPw(e.target.value); setErrors((x) => ({ ...x, pw: undefined })); }} error={errors.pw} />

        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 0.5, mb: 2.5 }}>
          <FormControlLabel control={<Toggle checked={remember} onChange={setRemember} label="Remember this device" />}
            label={<Typography variant="body2" sx={{ fontWeight: 700 }}>Remember device</Typography>} sx={{ mr: 0 }} />
          <MuiButton size="small" onClick={() => setForgot(true)} sx={{ fontWeight: 700 }}>Forgot password?</MuiButton>
        </Stack>

        <Button type="submit" size="lg" block loading={loading} icon="lock">{loading ? 'Signing in...' : 'Sign in'}</Button>
      </Paper>

      <Sheet open={forgot} title="Forgot password?" onClose={() => setForgot(false)}
        footer={<Button block onClick={() => setForgot(false)}>Close</Button>}>
        <Typography>Contact your HR team or system administrator to reset your password.</Typography>
      </Sheet>
    </AuthLayout>
  );
}
