import { useEffect } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Icon from '../../components/Icon';
import AuthLayout from '../../components/AuthLayout';
import { useApp } from '../../context/AppContext';

const FONT = '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif';
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

const ROLES = [
  { role: 'employee', title: 'Employee', desc: 'Attendance, shifts and leave', icon: 'user' },
  { role: 'hr', title: 'HR', desc: 'Approvals, shifts and live attendance', icon: 'users' },
  { role: 'admin', title: 'Administrator', desc: 'Roles, policies and audit logs', icon: 'shield' },
];

export default function Welcome() {
  const { navigate } = useApp();

  // Load the web font once (also add the same <link> to index.html for faster first paint).
  useEffect(() => {
    if (document.querySelector(`link[href="${FONT_URL}"]`)) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = FONT_URL;
    document.head.appendChild(l);
  }, []);

  return (
    <AuthLayout overlap>
      <Box sx={{ fontFamily: FONT, '& *': { fontFamily: 'inherit' } }}>
        <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: '.14em', color: '#126443', mb: 1, display: { xs: 'none', md: 'block' } }}>
          WORKTRACK PORTAL
        </Typography>
        <Typography component="h1" sx={{ fontSize: { xs: 24, md: 32 }, fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.15, color: '#1F2A44' }}>
          Welcome back
        </Typography>
        <Typography sx={{ fontSize: 15, color: '#64748B', mt: 0.75, mb: 3.5, lineHeight: 1.5 }}>
          Choose your role to sign in.
        </Typography>

        <Stack spacing={1.5}>
          {ROLES.map((r) => (
            <ButtonBase
              key={r.role}
              onClick={() => navigate('login', { role: r.role })}
              sx={{
                display: 'flex', alignItems: 'center', gap: 2, width: '100%', textAlign: 'left',
                p: 2, borderRadius: '12px', background: '#fff', border: '1px solid #E2E8F0',
                boxShadow: '0 1px 2px rgba(15,23,42,.04)',
                transition: 'border-color .18s, box-shadow .18s, transform .18s',
                '&:hover': { borderColor: '#4BAF7B', boxShadow: '0 8px 24px rgba(18,100,67,.12)', transform: 'translateY(-2px)' },
                '&:hover .arrow': { transform: 'translateX(3px)', color: '#126443' },
                '&:hover .tile': { background: '#126443', color: '#fff' },
                '&:focus-visible': { outline: '2px solid #126443', outlineOffset: 2 },
              }}
            >
              <Box className="tile" sx={{ width: 46, height: 46, flex: 'none', borderRadius: '10px', display: 'grid', placeItems: 'center', background: '#E8F5EE', color: '#126443', transition: 'background .18s, color .18s' }}>
                <Icon name={r.icon} size={22} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: 16, fontWeight: 700, color: '#1F2A44', lineHeight: 1.25 }}>{r.title}</Typography>
                <Typography sx={{ fontSize: 13, color: '#64748B', mt: 0.25 }}>{r.desc}</Typography>
              </Box>
              <Box className="arrow" sx={{ display: 'flex', color: '#94A3B8', transition: 'transform .18s, color .18s' }}>
                <Icon name="chevR" />
              </Box>
            </ButtonBase>
          ))}
        </Stack>

        <Stack direction="row" alignItems="center" justifyContent="center" spacing={1} sx={{ mt: 4, color: '#64748B', fontSize: 13, fontWeight: 500 }}>
          <Icon name="lock" size={16} />
          <span>Secured by Narasimha Solutions</span>
        </Stack>
        <Typography align="center" sx={{ fontSize: 12, color: '#94A3B8', mt: 1.5 }}>
          Privacy policy · Terms of service
        </Typography>
      </Box>
    </AuthLayout>
  );
}