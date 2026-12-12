import { StatTile, TopBar } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { LeaveList } from '../hr/Leaves';

export default function AdminLeaves() {
  const { leaves } = useApp();
  const c = (s) => leaves.filter((l) => l.status === s).length;
  return (
    <>
      <TopBar title="Leave Management" />
      <div className="scroll">
        <div className="grid2" style={{ marginBottom: 14 }}>
          <StatTile label="To verify" value={c('forwarded')} sub="Forwarded by HR" tone="orange" /><StatTile label="With HR" value={c('pending')} sub="Awaiting HR review" tone="blue" />
          <StatTile label="Approved" value={c('approved')} tone="green" /><StatTile label="Rejected" value={c('rejected')} tone="red" />
        </div>
        <p className="small muted" style={{ marginBottom: 10 }}>Employees apply to HR. HR approves and forwards here — you give the final verification.</p>
        <LeaveList role="admin" />
      </div>
    </>
  );
}
