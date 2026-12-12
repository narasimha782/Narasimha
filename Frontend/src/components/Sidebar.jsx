import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Icon from './Icon';
import logoLight from '../assets/web-logo.png';
import { Avatar } from './ui';
import { useApp } from '../context/AppContext';
import { NAV, TOOLS } from '../nav';
//Web_logo
export const SIDEBAR_W = 240;

const itemSx = {
  borderRadius: '6px', mb: 0.25, py: 0.35, minHeight: 36, px: 1, color: 'rgba(255,255,255,.72)',
  '& .MuiListItemIcon-root': { minWidth: 30, color: 'inherit' },
  '& .MuiListItemText-primary': { fontSize: 13, fontWeight: 500, lineHeight: 1.3 },
  '&:hover': { bgcolor: 'rgba(255,255,255,.08)', color: '#fff' },
  '&.Mui-selected': { bgcolor: 'rgba(255,255,255,.10)', color: '#fff', boxShadow: 'inset 3px 0 #F59E0B', '&:hover': { bgcolor: 'rgba(255,255,255,.15)' } },
};

/* Desktop navigation (permanent drawer) */
export default function Sidebar() {
  const { role, tabs, setTab, stack, goTo, unreadCount, user, confirmSignOut } = useApp();
  const top = stack[stack.length - 1];
  const unread = unreadCount;
  const tools = TOOLS[role];
  // On desktop the "More" hub is replaced by direct links, so drop it from the primary list.
  const primary = NAV[role].filter((n) => n.key !== 'more');
  const roleLabel = { employee: 'Employee', hr: 'HR workspace', admin: 'Administrator' }[role];

  return (
    <Drawer variant="permanent" open
      sx={{ width: SIDEBAR_W, flex: 'none', '& .MuiDrawer-paper': { width: SIDEBAR_W, boxSizing: 'border-box', border: 0, color: '#fff', background: '#1F2A44', px: 1.25, py: 1.5 } }}>
      <Box sx={{ px: 1, mb: 1.5 }}>
        <Box component="img" src={logoLight} alt="Narasimha Solutions" sx={{ display: 'block', width: 150, height: 'auto', mb: 0.5 }} />
        <Typography sx={{ fontSize: 11, color: '#F59E0B', fontWeight: 600, letterSpacing: '.04em', pl: 0.5 }}>{roleLabel}</Typography>
      </Box>

      <Box sx={{ flex: 2, minHeight: 0, overflowY: 'auto', overflowX: 'hidden', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
        <List disablePadding component="nav" aria-label="Main navigation">
          {primary.map((n) => {
            const selected = !top && tabs[role] === n.key;
            return (
              <ListItemButton key={n.key} selected={selected} onClick={() => setTab(n.key)} sx={itemSx} aria-current={selected ? 'page' : undefined}>
                <ListItemIcon>
                  {n.key === 'notifications' ? <Badge badgeContent={unread} color="error" invisible={!unread}><Icon name={n.icon} size={20} /></Badge> : <Icon name={n.icon} size={20} />}
                </ListItemIcon>
                <ListItemText primary={n.label === 'Alerts' ? 'Notifications' : n.label} />
              </ListItemButton>
            );
          })}
        </List>

        {tools.length > 0 && (
          <List disablePadding component="nav" aria-label="More"
            subheader={<ListSubheader disableSticky sx={{ bgcolor: 'transparent', color: '#7f9bc4', fontSize: 11, fontWeight: 700, letterSpacing: '.1em', lineHeight: '24px', mt: 0.5, px: 1.5 }}>{role === 'employee' ? 'SHORTCUTS' : 'MANAGE'}</ListSubheader>}>
            {tools.map((t) => {
              const selected = top?.name === t.name;
              return (
                <ListItemButton key={t.name} selected={selected} onClick={() => goTo(t.name)} sx={itemSx}>
                  <ListItemIcon><Icon name={t.icon} size={20} /></ListItemIcon>
                  <ListItemText primary={t.label} />
                  {t.name === 'notifications' && unread > 0 && <Badge badgeContent={unread} color="error" sx={{ mr: 1 }} />}
                </ListItemButton>
              );
            })}
          </List>
        )}
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,.12)', my: 1 }} />
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: 0.5 }}>
        <Avatar name={user.name} size={38} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography noWrap sx={{ fontWeight: 700, fontSize: 13 }}>{user.name}</Typography>
          <Typography noWrap sx={{ fontSize: 11, color: '#F59E0B' }}>{user.title || user.designation}</Typography>
        </Box>
        <Box component="button" type="button" onClick={confirmSignOut} title="Sign out" aria-label="Sign out"
          sx={{ border: 0, bgcolor: 'rgba(255,255,255,.1)', color: '#fff', borderRadius: '8px', width: 36, height: 36, display: 'grid', placeItems: 'center', cursor: 'pointer', '&:hover': { bgcolor: 'rgba(255,255,255,.2)' } }}>
          <Icon name="logout" size={18} />
        </Box>
      </Stack>
    </Drawer>
  );
}