import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Paper from '@mui/material/Paper';
import Badge from '@mui/material/Badge';
import Icon from './Icon';
import { useApp } from '../context/AppContext';
import { NAV } from '../nav';

/* Mobile / tablet navigation */
export default function BottomNav() {
  const { role, tabs, setTab, unreadCount: unread } = useApp();
  return (
    <Paper component="nav" aria-label="Main navigation" square elevation={0}
      sx={{ flex: 'none', borderTop: '1px solid', borderColor: 'divider', pb: 'env(safe-area-inset-bottom)' }}>
      <BottomNavigation showLabels value={tabs[role]} onChange={(_, v) => setTab(v)} sx={{ height: 66, bgcolor: 'transparent' }}>
        {NAV[role].map((n) => {
          const on = tabs[role] === n.key;
          const icon = <Icon name={n.icon} size={22} stroke={on ? 1.9 : 1.6} />;
          return (
            <BottomNavigationAction key={n.key} value={n.key} label={n.label}
              icon={role === 'employee' && n.key === 'notifications' ? <Badge badgeContent={unread} color="error" invisible={!unread}>{icon}</Badge> : icon}
              sx={{ minWidth: 0, fontWeight: 700, '& .MuiBottomNavigationAction-label': { fontSize: 10.5, fontWeight: 700, '&.Mui-selected': { fontSize: 10.5 } },
                '&.Mui-selected': { color: '#1F2A44', boxShadow: 'inset 0 3px #F59E0B' } }} />
          );
        })}
      </BottomNavigation>
    </Paper>
  );
}
