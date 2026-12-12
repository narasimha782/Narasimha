import { useState } from 'react';
import MuiButton from '@mui/material/Button';
import MuiAvatar from '@mui/material/Avatar';
import MuiChip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import ButtonBase from '@mui/material/ButtonBase';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import MuiBadge from '@mui/material/Badge';
import LinearProgress from '@mui/material/LinearProgress';
import MuiSkeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Switch from '@mui/material/Switch';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { alpha, useTheme } from '@mui/material/styles';
import Icon from './Icon';
import { useApp } from '../context/AppContext';
import { initials } from '../utils';

/* ---------- Status ---------- */
export const STATUS = {
  present: { tone: 'green', label: 'Present' },
  late: { tone: 'orange', label: 'Late' },
  absent: { tone: 'red', label: 'Absent' },
  leave: { tone: 'blue', label: 'On Leave' },
  half: { tone: 'orange', label: 'Half Day' },
  holiday: { tone: 'purple', label: 'Holiday' },
  weekend: { tone: 'grey', label: 'Weekly Off' },
  today: { tone: 'blue', label: 'In Progress' },
  future: { tone: 'grey', label: 'Upcoming' },
  pending: { tone: 'orange', label: 'Pending' },
  approved: { tone: 'green', label: 'Approved' },
  rejected: { tone: 'red', label: 'Rejected' },
  active: { tone: 'green', label: 'Active' },
  inactive: { tone: 'grey', label: 'Inactive' },
  locked: { tone: 'red', label: 'Locked' },
  open: { tone: 'green', label: 'Open' },
  checkedin: { tone: 'green', label: 'Checked in' },
  checkedout: { tone: 'grey', label: 'Checked out' },
};

const TONES = {
  green: ['#dcfce7', '#15803d'], red: ['#fee2e2', '#b91c1c'], orange: ['#ffedd5', '#b45309'],
  blue: ['#E8F0FE', '#1F2A44'], purple: ['#E8F0FE', '#34425F'], grey: ['#eef1f6', '#334155'],
  navy: ['#1F2A44', '#ffffff'],
};

export function Badge({ tone = 'grey', dot = false, children }) {
  const [bg, fg] = TONES[tone] || TONES.grey;
  return (
    <MuiChip size="small" label={<Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
      {dot && <Box component="i" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'currentColor' }} />}{children}
    </Box>}
    sx={{ bgcolor: bg, color: fg, fontWeight: 700, fontSize: 11, height: 22, flex: 'none', '& .MuiChip-label': { px: 1.1 } }} />
  );
}
export function StatusBadge({ status }) {
  const s = STATUS[status] || { tone: 'grey', label: status };
  return <Badge tone={s.tone} dot>{s.label}</Badge>;
}

/* ---------- Basics ---------- */
const AV = ['#1F2A44', '#1F2A44', '#34425F', '#1F2A44', '#356789'];
export function Avatar({ name = '?', size = 42 }) {
  const c = AV[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AV.length];
  return <MuiAvatar sx={{ width: size, height: size, bgcolor: c, fontSize: size * 0.36, fontWeight: 700, flex: 'none' }}>{initials(name)}</MuiAvatar>;
}

const BTN = {
  primary: { variant: 'contained', color: 'primary' },
  secondary: { variant: 'outlined', color: 'inherit', outline: true },
  outline: { variant: 'outlined', color: 'inherit', outline: true },
  success: { variant: 'contained', color: 'success' },
  danger: { variant: 'contained', color: 'error' },
  'danger-soft': { variant: 'contained', color: 'error', soft: true },
  'success-soft': { variant: 'contained', color: 'success', soft: true },
};
export function Button({ variant = 'primary', size = 'md', icon, loading, block, children, className, sx, ...rest }) {
  const v = BTN[variant] || BTN.primary;
  const theme = useTheme();
  const softSx = v.soft ? {
    bgcolor: alpha(theme.palette[v.color].main, 0.1), color: theme.palette[v.color].main,
    '&:hover': { bgcolor: alpha(theme.palette[v.color].main, 0.18) },
  } : {};
  const outlineSx = v.outline ? { borderColor: 'divider', borderWidth: 1.5, bgcolor: '#fff', color: 'text.primary', '&:hover': { borderWidth: 1.5, bgcolor: 'grey.50' } } : {};
  const sizeSx = size === 'sm' ? { py: 0.75, px: 1.5, fontSize: 12, borderRadius: '8px' } : size === 'lg' ? { py: 1.5, px: 2.25, fontSize: 15 } : { py: 1.25, px: 2 };
  const ic = icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />;
  return (
    <MuiButton variant={v.variant} color={v.color} fullWidth={!!block} disabled={loading || rest.disabled}
      startIcon={loading ? <Box component="span" sx={{ width: 16, height: 16, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'wtspin .7s linear infinite', '@keyframes wtspin': { to: { transform: 'rotate(360deg)' } } }} /> : ic}
      className={className} sx={{ ...sizeSx, ...softSx, ...outlineSx, ...sx, borderRadius: '6px' }} {...rest}>
      {children}
    </MuiButton>
  );
}
export function Card({ children, className = '', onClick, style, sx }) {
  const cls = `card ${className}`;
  if (onClick) return <Paper component={ButtonBase} className={cls} onClick={onClick} style={style} sx={{ display: 'block', textAlign: 'left', width: '100%', ...sx }}>{children}</Paper>;
  return <Paper className={cls} style={style} sx={sx}>{children}</Paper>;
}
export function Section({ title, action, onAction }) {
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 3, mb: 1.25 }}>
      <Typography variant="h3" sx={{ fontSize: { xs: 15, md: 16 } }}>{title}</Typography>
      {action && <MuiButton size="small" onClick={onAction} sx={{ fontWeight: 700, fontSize: 13, minWidth: 0 }}>{action}</MuiButton>}
    </Stack>
  );
}
export function IconBox({ name, tone = 'blue', size = 'md' }) {
  const map = { blue: ['#e9f0fa', '#34425F'], green: ['#e6f4ee', '#17684f'], red: ['#fbebec', '#a8323a'], orange: ['#fbf1e1', '#9a5b0c'], purple: ['#ebeef7', '#35457f'], navy: ['#1F2A44', '#fff'], grey: ['#eef1f6', '#475569'] };
  const [bg, fg] = map[tone] || map.blue;
  const d = size === 'lg' ? 50 : 38;
  return <Box sx={{ width: d, height: d, borderRadius: size === 'lg' ? '12px' : '10px', bgcolor: bg, color: fg, border: '1px solid', borderColor: `${fg}1f`, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={name} size={size === 'lg' ? 24 : 18} stroke={1.6} /></Box>;
}
export function Progress({ value, tone = '' }) {
  const color = { green: '#22c55e', orange: '#f59e0b', red: '#ef4444' }[tone] || '#1F2A44';
  return <LinearProgress variant="determinate" value={Math.max(0, Math.min(100, value))}
    sx={{ height: 7, borderRadius: 99, bgcolor: 'rgba(148,163,184,.22)', '& .MuiLinearProgress-bar': { borderRadius: 99, bgcolor: color } }} />;
}
export function StatTile({ label, value, sub, tone, icon }) {
  const col = { green: 'success.main', red: 'error.main', orange: 'warning.main', blue: 'text.primary' }[tone];
  return (
    <Paper elevation={0} sx={{ p: { xs: 1.75, md: 2.25 }, minWidth: 0 }} className="card metric-card">
      <Stack direction="row" justifyContent="flex-start" alignItems="center" spacing={1.25} sx={{ color: 'text.secondary', mb: 1 }}>
        {icon && <IconBox name={icon} tone="blue" />}
        <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.secondary' }}>{label}</Typography>
      </Stack>
      <Typography sx={{ fontSize: { xs: 24, md: 28 }, fontWeight: 600, mt: 0.5, mb: 0.25, color: col, lineHeight: 1.2, overflowWrap: 'anywhere' }}>{value}</Typography>
      {sub && <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{sub}</Typography>}
    </Paper>
  );
}
export function EmptyState({ icon = 'info', title, text, action, onAction }) {
  return (
    <Stack alignItems="center" textAlign="center" spacing={1} sx={{ py: 4, px: 2, gridColumn: '1 / -1' }}>
      <IconBox name={icon} tone="grey" size="lg" />
      <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
      <Typography variant="body2" color="text.secondary">{text}</Typography>
      {action && <Button size="sm" variant="secondary" onClick={onAction}>{action}</Button>}
    </Stack>
  );
}
export function Skeleton({ h = 20, r = 10 }) {
  return <MuiSkeleton variant="rounded" animation="wave" height={h} sx={{ borderRadius: `${r}px`, flex: 'none' }} />;
}
export function SkeletonDash() {
  return <div className="scroll"><Stack spacing={1.75} sx={{ pt: 2.25 }}><Skeleton h={50} /><Skeleton h={110} r={18} /><Skeleton h={110} r={18} /><Skeleton h={200} r={18} /></Stack></div>;
}

/* ---------- Headers ---------- */
export function PageTitle({ title, sub, right }) {
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5} sx={{ pt: { xs: 2.25, md: 3.5 }, pb: { xs: 1.75, md: 2.5 } }}>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="h1" sx={{ fontSize: { xs: 24, md: 28 } }}>{title}</Typography>
        {sub && <Typography variant="body2" color="text.secondary">{sub}</Typography>}
      </Box>
      {right}
    </Stack>
  );
}
const iconBtnSx = { width: 40, height: 40, borderRadius: '12px', bgcolor: 'background.paper', boxShadow: 1, flex: 'none', '&:hover': { bgcolor: 'grey.100' } };
export function TopBar({ title, right }) {
  const { back } = useApp();
  return (
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: { xs: 2, md: 4 }, py: { xs: 1.5, md: 2.25 }, flex: 'none' }}>
      <IconButton onClick={back} aria-label="Back" sx={iconBtnSx}><Icon name="chevL" size={22} /></IconButton>
      <Typography variant="h2" noWrap sx={{ flex: 1, fontSize: { xs: 18, md: 22 } }}>{title}</Typography>
      {right}
    </Stack>
  );
}
export function DashHeader({ title, sub, name, unread = 0, onBell, onAvatar }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ py: 2, my: 1, borderBottom: '1px solid #E2E8F0', background: '#fff', color: '#1F2A44' }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="h1" sx={{ fontSize: { xs: 20, md: 28 }, overflowWrap: 'anywhere' }}>{title}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>{sub}</Typography>
      </Box>
      <IconButton onClick={onBell} aria-label="Notifications" sx={iconBtnSx}>
        <MuiBadge badgeContent={unread} color="error" invisible={!unread}><Icon name="bell" /></MuiBadge>
      </IconButton>
      <IconButton onClick={onAvatar} aria-label="Open profile" sx={{ p: 0 }}><Avatar name={name} size={40} /></IconButton>
    </Stack>
  );
}

/* ---------- Forms ---------- */
const fieldProps = (label, error) => ({ label, error: !!error, helperText: error || undefined, fullWidth: true, margin: 'dense', sx: { mb: 1 } });
const NATIVE_ATTRS = ['min', 'max', 'step', 'maxLength', 'minLength', 'pattern', 'autoCapitalize', 'inputMode', 'name', 'id'];
function split(rest) {
  const html = {}; const other = {};
  Object.entries(rest).forEach(([k, v]) => (NATIVE_ATTRS.includes(k) ? (html[k] = v) : (other[k] = v)));
  return [html, other];
}
const dateShrink = (type) => (type === 'date' || type === 'time' ? { inputLabel: { shrink: true } } : {});
export function TextInput({ label, error, icon, type, ...rest }) {
  const [html, other] = split(rest);
  return (
    <TextField {...fieldProps(label, error)} type={type} {...other}
      slotProps={{ htmlInput: html, ...dateShrink(type), input: icon ? { startAdornment: <InputAdornment position="start"><Icon name={icon} size={18} /></InputAdornment> } : undefined }} />
  );
}
export function PasswordInput({ label = 'Password', error, ...rest }) {
  const [show, setShow] = useState(false);
  const [html, other] = split(rest);
  return (
    <TextField {...fieldProps(label, error)} {...other} type={show ? 'text' : 'password'} autoComplete="current-password"
      slotProps={{ htmlInput: html, input: {
        startAdornment: <InputAdornment position="start"><Icon name="lock" size={18} /></InputAdornment>,
        endAdornment: <InputAdornment position="end"><IconButton size="small" edge="end" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}><Icon name={show ? 'eyeoff' : 'eye'} size={18} /></IconButton></InputAdornment>,
      } }} />
  );
}
export function TextArea({ label, error, ...rest }) {
  const [html, other] = split(rest);
  return <TextField {...fieldProps(label, error)} {...other} multiline minRows={3} slotProps={{ htmlInput: html }} />;
}
const toOption = (o) => (typeof o === 'string' ? { value: o, label: o } : o);
export function Select({ label, error, options, ...rest }) {
  const [html, other] = split(rest);
  return (
    <TextField {...fieldProps(label, error)} {...other} select slotProps={{ select: { native: true }, htmlInput: html }}>
      {options.map(toOption).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </TextField>
  );
}
export function Toggle({ checked, onChange, label, disabled }) {
  return <Switch checked={!!checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} slotProps={{ input: { 'aria-label': label } }} />;
}
export function SearchBar({ value, onChange, placeholder, onFilter }) {
  return (
    <Stack direction="row" spacing={1.25} alignItems="center">
      <TextField fullWidth value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        slotProps={{ htmlInput: { 'aria-label': placeholder }, input: { startAdornment: <InputAdornment position="start"><Icon name="search" size={18} /></InputAdornment> } }} />
      {onFilter && <IconButton onClick={onFilter} aria-label="Filters" sx={{ ...iconBtnSx, width: 48, height: 48 }}><Icon name="filter" size={18} /></IconButton>}
    </Stack>
  );
}
export function SegTabs({ value, onChange, options }) {
  return (
    <ToggleButtonGroup exclusive fullWidth value={value} onChange={(_, v) => v && onChange(v)}
      sx={{ bgcolor: 'rgba(148,163,184,.2)', p: 0.5, gap: 0.5, borderRadius: '8px', maxWidth: { md: 520 }, '& .MuiToggleButtonGroup-grouped': { border: 0, borderRadius: '10px !important', py: 1, fontWeight: 700, fontSize: 13, color: 'text.secondary', textTransform: 'none',
        '&.Mui-selected': { bgcolor: '#fff', color: 'text.primary', boxShadow: 1, '&:hover': { bgcolor: '#fff' } } } }}>
      {options.map(toOption).map((o) => <ToggleButton key={o.value} value={o.value}>{o.label}</ToggleButton>)}
    </ToggleButtonGroup>
  );
}
function ChoiceChip({ on, onClick, children }) {
  return (
    <MuiChip clickable onClick={onClick} aria-pressed={on} label={children}
      sx={{ flex: 'none', fontWeight: 700, fontSize: 12, height: 34, borderRadius: 99, border: '1.5px solid', borderColor: on ? 'navy.main' : 'divider', bgcolor: on ? 'navy.main' : '#fff', color: on ? '#fff' : 'text.primary',
        '&:hover': { bgcolor: on ? 'navy.main' : 'grey.100' } }} />
  );
}
export function Chips({ value, onChange, options }) {
  return (
    <Stack direction="row" spacing={1} sx={{ overflowX: { xs: 'auto', md: 'visible' }, flexWrap: { md: 'wrap' }, rowGap: 1, py: 0.5, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' }, flex: 'none' }}>
      {options.map(toOption).map((o) => (
        <ChoiceChip key={o.value} on={value === o.value} onClick={() => onChange(o.value)}>{o.label}{o.count != null ? ` (${o.count})` : ''}</ChoiceChip>
      ))}
    </Stack>
  );
}
/* Multi-select chips (e.g. working days) that wrap instead of scrolling. */
export function MultiChips({ values, onToggle, options }) {
  return (
    <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
      {options.map(toOption).map((o) => (
        <ChoiceChip key={o.value} on={values.includes(o.value)} onClick={() => onToggle(o.value)}>{o.label}</ChoiceChip>
      ))}
    </Stack>
  );
}
export function IconBtn({ icon, label, onClick, color, size = 18 }) {
  return <IconButton onClick={onClick} aria-label={label} sx={{ ...iconBtnSx, boxShadow: 'none', border: '1px solid', borderColor: 'divider', color: color || 'text.primary' }}><Icon name={icon} size={size} /></IconButton>;
}
export function ErrorText({ children }) {
  return <Typography role="alert" variant="caption" sx={{ display: 'block', color: 'error.main', fontWeight: 600, mt: 1 }}>{children}</Typography>;
}

/* ---------- Overlays ---------- */
/* Bottom sheet on phones, centred dialog on larger screens. */
export function Sheet({ open, onClose, title, footer, children }) {
  return (
    <Dialog open={!!open} onClose={onClose} fullWidth maxWidth="xs" aria-label={title}
      sx={{ '& .MuiDialog-container': { alignItems: { xs: 'flex-end', sm: 'center' } } }}
      slotProps={{ paper: { sx: { m: { xs: 0, sm: 3 }, width: { xs: '100%', sm: 'calc(100% - 48px)' }, maxWidth: { xs: '100%', sm: 520 }, maxHeight: { xs: '92%', sm: 'calc(100% - 48px)' }, borderRadius: { xs: '26px 26px 0 0', sm: '22px' } } } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1, fontWeight: 600, fontSize: 18 }}>
        {title}
        <IconButton onClick={onClose} aria-label="Close" sx={iconBtnSx}><Icon name="x" size={18} /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ pt: '8px !important' }}>{children}</DialogContent>
      {footer && <DialogActions sx={{ gap: 1.25, px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', '& > :not(style) ~ :not(style)': { ml: 0 } }}>{footer}</DialogActions>}
    </Dialog>
  );
}
export function Confirm({ open, tone = 'primary', icon = 'info', title, message, confirmLabel = 'Confirm', onConfirm, onClose }) {
  return (
    <Sheet open={open} onClose={onClose} title={title || ''}
      footer={<><Button variant="outline" block onClick={onClose}>Cancel</Button><Button variant={tone} block onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button></>}>
      <Stack direction="row" spacing={1.5} alignItems="center"><IconBox name={icon} tone={tone === 'danger' ? 'red' : 'blue'} size="lg" /><Typography color="text.secondary" sx={{ flex: 1 }}>{message}</Typography></Stack>
    </Sheet>
  );
}
export function Toast({ message, tone = 'success' }) {
  const severity = tone === 'error' ? 'error' : tone === 'info' ? 'info' : 'success';
  return (
    <Snackbar open anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} sx={{ bottom: { xs: 88, md: 24 } }}>
      <Alert severity={severity} variant="filled" icon={<Icon name={tone === 'error' ? 'xcircle' : tone === 'info' ? 'info' : 'checkcircle'} size={18} />}
        sx={{ borderRadius: '8px', fontWeight: 600, boxShadow: 6, bgcolor: severity === 'success' ? 'navy.main' : undefined, alignItems: 'center' }}>{message}</Alert>
    </Snackbar>
  );
}
