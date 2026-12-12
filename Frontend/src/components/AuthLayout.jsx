import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import logoLight from '../assets/web-logo.png';

const FONT = '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif';

/* Brand hero. Compact banner on phones, full-height left panel on desktop. */
export function Hero({ compact }) {
  return (
    <Box sx={{
      fontFamily: FONT, color: '#fff', position: 'relative', overflow: 'hidden',
      flex: { xs: '0 0 auto', md: '0 0 46%' }, flexShrink: 0,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: { md: 'center' }, textAlign: 'center', gap: { md: 5 },
      px: { xs: 3, md: 8 }, py: { xs: 3, md: 7 },
      background: 'linear-gradient(160deg, #1F2A44 0%, #18223A 55%, #12301F 140%)',
      '&::before': { content: '""', position: 'absolute', width: 420, height: 420, right: -160, top: -140, borderRadius: '50%', background: 'radial-gradient(circle, rgba(75,175,123,.28), transparent 70%)', display: { xs: 'none', md: 'block' } },
      '&::after': { content: '""', position: 'absolute', width: 360, height: 360, left: -140, bottom: -140, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,158,11,.14), transparent 70%)', display: { xs: 'none', md: 'block' } },
    }}>
      <Box component="img" src={logoLight} alt="Narasimha Solutions"
        sx={{ display: 'block', width: { xs: 'min(200px, 70%)', md: 'min(340px, 100%)' }, height: 'auto', display: 'block', position: 'relative', zIndex: 1 }} />

      <Box sx={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 'none', display: { xs: 'none', md: 'block' } }}>
        <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: '.14em', color: '#F59E0B' }}>YOUR WORKDAY, CONNECTED</Typography>
        <Typography component="h1" sx={{ fontFamily: 'inherit', fontSize: 'clamp(22px, 2.3vw, 34px)', whiteSpace: 'nowrap', fontWeight: 700, letterSpacing: '-.01em', lineHeight: 1.2, mt: 1.25, mb: 1.5 }}>
          Manage your workday smarter
        </Typography>
        <Typography sx={{ color: '#C9D6EA', fontSize: 16, lineHeight: 1.6 }}>
          One place for your people, time and team operations.
        </Typography>

      </Box>
    </Box>
  );
}

/* Two-pane on desktop, single column on mobile. */
export default function AuthLayout({ children, compact, overlap = false }) {
  return (
    <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, overflowY: 'auto', background: '#FFFFFF' }}>
      <Hero compact={compact} />
      <Box sx={{
        flex: { xs: '1 0 auto', md: 1 }, minWidth: 0, display: 'flex', justifyContent: 'center', alignItems: { md: 'center' },
        px: { xs: 2.25, sm: 4, md: 6 }, pb: 5, pt: { xs: 3.5, md: 5 }, position: 'relative',
        background: { xs: '#fff', md: '#F1F5F9' },
        borderTopLeftRadius: { xs: 20, md: 0 }, mt: { xs: '-16px', md: 0 }, zIndex: 2,
      }}>
        <Box sx={{ width: '100%', maxWidth: 480, background: '#fff', borderRadius: { xs: 0, md: '20px' }, p: { xs: 0, md: 5 }, boxShadow: { xs: 'none', md: '0 20px 50px rgba(15,23,42,.08), 0 2px 6px rgba(15,23,42,.04)' }, border: { xs: 0, md: '1px solid #E2E8F0' } }}>{children}</Box>
      </Box>
    </Box>
  );
}