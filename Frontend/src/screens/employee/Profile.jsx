
import { Button, Stack } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { PageTitle, Card, Avatar } from '../../components/ui';
import Icon from '../../components/Icon';
import EditProfile from '../../components/EditProfile';

export default function Profile() {
  const { user, confirmSignOut } = useApp();

  if (!user) return null;

  const fields = [
    { key: 'empId', label: 'Employee ID' },
    { key: 'email', label: 'Email Address' },
    { key: 'phone', label: 'Mobile Number' },
    { key: 'dept', label: 'Department' },
    { key: 'designation', label: 'Designation' },
    { key: 'manager', label: 'Reporting Manager' },
    { key: 'address', label: 'Residential Address' },
    { key: 'emergencyContact', label: 'Emergency Contact' }
  ];

  return (
    <div className="scroll dashboard">
      <PageTitle title="My Profile" />

      <Card>
        <Avatar name={user.name} size={64} />

        <h2>{user.name}</h2>

        {fields.map(({ key, label }) => (
          <div
            className="kv"
            key={key}
            style={{
              gap: '16px',
              padding: '14px 0',
              alignItems: 'flex-start'
            }}
          >
            <span>{label}</span>

            <span
              style={{
                minWidth: 0,
                maxWidth: '60%',
                overflowWrap: 'anywhere',
                textAlign: 'right',
                fontWeight: 500
              }}
            >
              {user[key] || '—'}
            </span>
          </div>
        ))}

        <Stack
          direction="row"
          spacing={2}
          useFlexGap
          flexWrap="wrap"
          sx={{ mt: 3 }}
        >
          <EditProfile />

          <Button
            color="error"
            variant="outlined"
            startIcon={<Icon name="logout" size={18} />}
            onClick={confirmSignOut}
          >
            Sign out
          </Button>
        </Stack>
      </Card>
    </div>
  );
}
