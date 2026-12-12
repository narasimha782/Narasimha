
import AttendanceTrend from '../../components/AttendanceTrend';
import Meetings from '../../components/Meetings';
import CompanyCalendar from '../../components/CompanyCalendar';
import { useEffect, useState } from 'react';

import {
  Avatar,
  Badge,
  Button,
  Card,
  Confirm,
  DashHeader,
  IconBox,
  Section,
  SkeletonDash,
  StatTile
} from '../../components/ui';

import { LeaveBadge } from '../../components/LeaveFlow';
import { DeptBars, Donut, Legend } from '../../components/Charts';
import { useApp } from '../../context/AppContext';

import { fmtDate, fmtDateLong, timeAgo } from '../../utils';

const DC = ['#1F2A44', '#F59E0B', '#64748B', '#A6BCE0', '#B45309', '#34425F'];

export default function AdminDashboard() {

  const {
    user,
    setTab,
    navigate,
    depts,
    companyStats,
    audit,
    leaves,
    unreadCount,
    decideLeave
  } = useApp();

  const [reject, setReject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(t);
  }, []);

  if (loading) return <SkeletonDash />;

  const S = companyStats;

  const pendingLeaves = leaves.filter(
    (l) => l.status === 'forwarded'
  );

  const toVerify = pendingLeaves.length;

  const total = depts.reduce(
    (a, d) => a + d.total, 0
  );

  const presentPercentage = S.total
    ? ((S.present / S.total) * 100).toFixed(1)
    : 0;

  const absentPercentage = S.total
    ? ((S.absent / S.total) * 100).toFixed(1)
    : 0;

  return (
    <div className="scroll dashboard">

      {/* 1. Dashboard Header */}

      <DashHeader
        title="Admin Console"
        sub={`${fmtDateLong(new Date())} · ${user.name}`}
        name={user.name}
        unread={unreadCount}
        onBell={() => navigate('notifications')}
        onAvatar={() => setTab('more')}
      />

      {/* 2. Attendance Overview */}

      <Section title="Attendance overview" />

      <div className="grid2 dashboard-metrics">

        <StatTile
          label="Total Employees"
          value={S.total}
          sub={`Across ${depts.length} departments`}
          icon="users"
          tone="blue"
        />

        <StatTile
          label="HR Users"
          value={S.hr}
          sub="HR accounts"
          icon="briefcase"
          tone="purple"
        />

        <StatTile
          label="Present Today"
          value={S.present}
          sub={`${presentPercentage}% attendance`}
          icon="checkcircle"
          tone="green"
        />

        <StatTile
          label="Absent Today"
          value={S.absent}
          sub={`${absentPercentage}% of staff`}
          icon="xcircle"
          tone="red"
        />

      </div>

      {/* 3. Employees On Leave */}

      <div className="stat mt-s row between">
        <div>
          <div className="k">On leave today</div>
          <div className="v">{S.leave}</div>
        </div>

        <Badge tone="blue" dot>
          Approved
        </Badge>
      </div>

      {/* 4. Company Calendar */}

      <div className="mt-s">
        <CompanyCalendar />
      </div>

      {/* 5. Upcoming Meetings */}

      <div className="mt-s">
        <Meetings />
      </div>

      {/* 6. Leave Management */}

      <Section
        title={`Leave Management · ${toVerify} to verify`}
        action="View all"
        onAction={() => navigate('adminLeaves')}
      />

      <div className="list">

        {toVerify === 0 && (
          <Card className="center muted">
            All caught up — no leave waiting for verification.
          </Card>
        )}

        {pendingLeaves.map((l) => (
          <Card key={l.id}>

            <div className="row">

              <Avatar
                name={l.employee}
                size={40}
              />

              <div className="grow">

                <div className="bold">
                  {l.employee}
                </div>

                <div className="small muted">
                  {l.type} · {fmtDate(l.from)}

                  {l.to !== l.from &&
                    ` – ${fmtDate(l.to)}`}

                  {' '}({l.days}d)
                </div>

              </div>

              <LeaveBadge status={l.status} />

            </div>

            <div className="small muted mt-s">
              “{l.reason}” · approved by HR

              {l.trail?.at(-1)?.comment
                ? ` — ${l.trail.at(-1).comment}`
                : ''}
            </div>

            <div
              className="row"
              style={{ marginTop: 12 }}
            >

              <Button
                size="sm"
                variant="success"
                block
                onClick={() =>
                  decideLeave(l.id, 'approved', '')
                }
              >
                Verify &amp; approve
              </Button>

              <Button
                size="sm"
                variant="danger-soft"
                block
                onClick={() => setReject(l)}
              >
                Reject
              </Button>

            </div>

          </Card>
        ))}

      </div>

      {/* 7. Department Statistics */}

      <Section title="Department statistics" />

      <Card>

        <div className="row" style={{ gap: 16 }}>

          <Donut
            size={128}
            thickness={15}
            segments={depts.map((d, i) => ({
              value: d.total,
              color: DC[i % DC.length],
              label: d.name
            }))}
            center={
              <div>
                <b style={{ fontSize: 22 }}>
                  {total}
                </b>
                <div className="tiny muted">
                  Staff
                </div>
              </div>
            }
          />

          <div className="grow">

            <Legend
              items={depts.map((d, i) => ({
                label: d.name,
                color: DC[i % DC.length],
                value: d.total
              }))}
            />

          </div>

        </div>

      </Card>

      {/* 8. Department Attendance */}

      <Section title="Department attendance" />

      <Card>
        <DeptBars items={depts} />
      </Card>

      {/* 9. Attendance Trend */}

      <Section
        title="Attendance trend"
        action="Reports"
        onAction={() => setTab('reports')}
      />

      <Card>
        <AttendanceTrend />
      </Card>

      {/* 10. Quick Actions */}

      <Section title="Quick actions" />

      <div className="grid2">

        {[
          [
            'userplus',
            'blue',
            'Create user',
            'Add an account',
            () => setTab('users')
          ],
          [
            'building',
            'purple',
            'Departments',
            'Add or edit',
            () => navigate('departments')
          ],
          [
            'calendar',
            'green',
            'Timetable',
            'Hours, breaks, holidays',
            () => navigate('timetable')
          ],
          [
            'calcheck',
            'orange',
            'Leave Management',
            'Verify HR-approved leave',
            () => navigate('adminLeaves')
          ]
        ].map(([i, t, a, b, go]) => (

          <button
            key={a}
            className="card tap"
            onClick={go}
          >

            <IconBox name={i} tone={t} />

            <div
              className="bold"
              style={{ marginTop: 10 }}
            >
              {a}
            </div>

            <div className="small muted">
              {b}
            </div>

          </button>

        ))}

      </div>

      {/* 11. Recent Activity */}

      <Section
        title="Recent activity"
        action="View all"
        onAction={() => navigate('audit')}
      />

      <div className="list">

        {audit.slice(0, 3).map((a) => (

          <div
            key={a.id}
            className="li"
            style={{ alignItems: 'flex-start' }}
          >

            <IconBox name="list" tone="grey" />

            <div className="grow">

              <div className="row between">

                <div className="t">
                  {a.action}
                </div>

                <span className="tiny muted">
                  {timeAgo(a.time)}
                </span>

              </div>

              <div className="d">
                {a.detail}
              </div>

            </div>

          </div>

        ))}

      </div>

      {/* 12. Reject Confirmation */}

      <Confirm
        open={!!reject}
        tone="danger"
        icon="xcircle"
        title="Reject leave request?"
        message={`${reject?.employee}'s ${reject?.type} will be rejected. To add a comment, open Leave Management.`}
        confirmLabel="Reject"
        onConfirm={() => {
          if (reject) {
            decideLeave(
              reject.id,
              'rejected',
              'Rejected from dashboard'
            );
            setReject(null);
          }
        }}
        onClose={() => setReject(null)}
      />

    </div>
  );
}
