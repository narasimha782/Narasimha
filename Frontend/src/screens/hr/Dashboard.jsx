import PersonalAttendance from '../../components/PersonalAttendance';
import { useEffect, useState } from 'react';

import AttendanceTrend from '../../components/AttendanceTrend';
import Meetings from '../../components/Meetings';
import CompanyCalendar from '../../components/CompanyCalendar';
import Icon from '../../components/Icon';

import {
  Avatar,
  Badge,
  Button,
  Card,
  Confirm,
  IconBox,
  Section,
  SkeletonDash,
  StatusBadge
} from '../../components/ui';

import { DeptBars } from '../../components/Charts';

import {
  BreakBanner,
  HolidaysCard,
  TimetableCard
} from '../../components/TimetableCard';

import { useApp } from '../../context/AppContext';

import { fmtDate, fmtDateLong } from '../../utils';

export default function HRDashboard() {

  const {
    user,
    setTab,
    navigate,
    leaves,
    decideLeave,
    depts,
    companyStats,
    people,
    unreadCount
  } = useApp();

  const [loading, setLoading] = useState(true);
  const [reject, setReject] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <SkeletonDash />;

  const S = companyStats;

  const pending = leaves.filter(
    (l) => l.status === 'pending'
  );

  const live = people
    .filter((p) => p.role === 'Employee' && p.today?.in)
    .slice(0, 4);

  const percentage = (value) =>
    S.total
      ? ((value / S.total) * 100).toFixed(1)
      : '0.0';

  const presentPercentage = percentage(S.present);
  const absentPercentage = percentage(S.absent);
  const leavePercentage = percentage(S.leave);

  const metrics = [
    {
      label: 'Total workforce',
      value: S.total,
      icon: 'users',
      tone: 'neutral',
      sub: `${depts.length} departments`
    },
    {
      label: 'Present today',
      value: S.present,
      icon: 'checkcircle',
      tone: 'green',
      sub: `${presentPercentage}% attendance`
    },
    {
      label: 'Absent today',
      value: S.absent,
      icon: 'xcircle',
      tone: 'red',
      sub: `${absentPercentage}% of workforce`
    },
    {
      label: 'On leave',
      value: S.leave,
      icon: 'briefcase',
      tone: 'blue',
      sub: `${leavePercentage}% of workforce`
    },
    {
      label: 'Late arrivals',
      value: S.late,
      icon: 'clock',
      tone: 'orange',
      sub: 'Beyond grace period'
    }
  ];

  return (
    <div className="scroll dashboard hr-dashboard">


      {/* Internal CSS */}

      <style>{`

        .hr-dashboard {
          background: #f6f8fa;
          color: #1e293b;
          padding: 24px;
          box-sizing: border-box;
        }

        .hr-dashboard * {
          box-sizing: border-box;
        }

        /* Header */

        .hr-page-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          background: #FFFFFF;
          border-bottom: 1px solid #E2E8F0;
          border-radius: 8px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: none;
        }

        .hr-page-header h1 {
          font-size: 26px;
          font-weight: 650;
          letter-spacing: -0.5px;
          color: #1F2A44;
          margin: 0 0 6px;
          line-height: 1.3;
        }

        .hr-page-header p {
          font-size: 13px;
          color: #64748B;
          margin: 0;
          line-height: 1.6;
        }

        .hr-header-actions {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-shrink: 0;
        }

        .hr-notification-btn {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: #ffffff;
          color: #475569;
          cursor: pointer;
          transition: background 0.2s;
        }

        .hr-notification-btn:hover {
          background: #E8F0FE;
        }

        .hr-notification-btn svg {
          width: 19px;
          height: 19px;
        }

        .hr-notification-count {
          position: absolute;
          top: -5px;
          right: -5px;
          min-width: 18px;
          height: 18px;
          padding: 0 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #ffffff;
          background: #dc2626;
          color: #ffffff;
          font-size: 10px;
          font-weight: 600;
          border-radius: 50px;
        }

        .hr-profile-btn {
          padding: 0;
          border: none;
          background: transparent;
          cursor: pointer;
        }

        /* Section heading */

        .hr-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 16px;
        }

        .hr-section-heading h2 {
          margin: 0 0 5px;
          font-size: 17px;
          font-weight: 600;
          color: #1e293b;
          letter-spacing: -0.2px;
        }

        .hr-section-heading p {
          margin: 0;
          font-size: 12px;
          color: #64748b;
          line-height: 1.5;
        }

        .hr-date {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          padding: 9px 12px;
          font-size: 12px;
          color: #475569;
          white-space: nowrap;
        }

        .hr-date svg {
          width: 16px;
          height: 16px;
        }

        /* Attendance cards */

        .hr-metrics-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }

        .hr-metric-card {
          min-width: 0;
          min-height: 145px;
          padding: 18px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
          transition: border-color 0.2s ease;
        }

        .hr-metric-card:hover {
          border-color: #aabaca;
        }

        .hr-metric-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          font-size: 13px;
          font-weight: 500;
          color: #64748b;
        }

        .hr-metric-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 8px;
          flex-shrink: 0;
        }

        .hr-metric-icon svg {
          width: 19px;
          height: 19px;
        }

        .hr-metric-value {
          font-size: 30px;
          font-weight: 650;
          color: #182b49;
          letter-spacing: -1px;
          line-height: 1.2;
          margin-top: 12px;
          font-variant-numeric: tabular-nums;
        }

        .hr-metric-sub {
          margin-top: 6px;
          font-size: 12px;
          line-height: 1.5;
          color: #64748b;
        }

        /* Card icon colours */

        .hr-metric-card.neutral .hr-metric-icon {
          background: #edf1f6;
          color: #475569;
        }

        .hr-metric-card.green .hr-metric-icon {
          background: #eaf5ef;
          color: #16805c;
        }

        .hr-metric-card.green .hr-metric-sub {
          color: #16805c;
        }

        .hr-metric-card.red .hr-metric-icon {
          background: #fdf0ef;
          color: #c04444;
        }

        .hr-metric-card.red .hr-metric-sub {
          color: #c04444;
        }

        .hr-metric-card.blue .hr-metric-icon {
          background: #edf3fb;
          color: #35659a;
        }

        .hr-metric-card.blue .hr-metric-sub {
          color: #35659a;
        }

        .hr-metric-card.orange .hr-metric-icon {
          background: #fdf4e6;
          color: #b17a25;
        }

        .hr-metric-card.orange .hr-metric-sub {
          color: #a16a1d;
        }

        /* Attendance progress */

        .hr-progress {
          width: 100%;
          height: 6px;
          margin-top: 12px;
          background: #e5eae8;
          border-radius: 4px;
          overflow: hidden;
        }

        .hr-progress-fill {
          height: 100%;
          background: #16805c;
          border-radius: 4px;
          transition: width 0.3s ease;
        }

        /* Content sections */

        .hr-content-panel {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 24px;
          min-width: 0;
        }

        .hr-calendar-section > .card {
          border: none;
          box-shadow: none;
          padding: 0;
          margin: 0;
        }

        .hr-calendar-section {
          overflow-x: auto;
        }

        .hr-dashboard .card {
          border-radius: 8px;
          box-shadow: none;
          border: 1px solid #e2e8f0;
        }

        .hr-dashboard .li {
          border-radius: 8px;
          box-shadow: none;
        }

        .hr-dashboard .list {
          gap: 12px;
        }

        .hr-dashboard .hr-block {
          margin-bottom: 24px;
          min-width: 0;
        }

        /* Charts */

        .hr-chart-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 24px;
        }

        .hr-chart-panel {
          min-width: 0;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 20px;
        }

        .hr-chart-panel h3 {
          font-size: 15px;
          font-weight: 600;
          color: #1e293b;
          margin: 0 0 5px;
        }

        .hr-chart-description {
          font-size: 12px;
          color: #64748b;
          margin: 0 0 20px;
        }

        /* Empty states */

        .hr-empty-state {
          padding: 24px 16px;
          text-align: center;
          background: #ffffff;
          border: 1px dashed #d7dfe7;
          border-radius: 8px;
          font-size: 13px;
          color: #64748b;
          line-height: 1.6;
        }

        /* Large desktop */

        @media (min-width: 1600px) {
          .hr-metrics-grid {
            grid-template-columns: repeat(6, minmax(0, 1fr));
          }
        }

        /* Tablet */

        @media (max-width: 1000px) {

          .hr-dashboard {
            padding: 20px;
          }

          .hr-metrics-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .hr-chart-grid {
            grid-template-columns: 1fr;
          }
        }

        /* Mobile */

        @media (max-width: 600px) {

          .hr-dashboard {
            padding: 14px;
          }

          .hr-page-header {
            padding: 18px 16px;
            gap: 12px;
            margin-bottom: 20px;
          }

          .hr-page-header h1 {
            font-size: 22px;
          }

          .hr-page-header p {
            font-size: 12px;
          }

          .hr-header-actions {
            gap: 8px;
          }

          .hr-notification-btn {
            width: 35px;
            height: 35px;
          }

          .hr-section-heading {
            flex-wrap: wrap;
          }

          .hr-section-heading h2 {
            font-size: 16px;
          }

          .hr-metrics-grid {
            gap: 10px;
            margin-bottom: 20px;
          }

          .hr-metric-card {
            padding: 13px;
            min-height: 125px;
          }

          .hr-metric-top {
            font-size: 12px;
            gap: 5px;
          }

          .hr-metric-value {
            font-size: 25px;
          }

          .hr-metric-icon {
            width: 30px;
            height: 30px;
          }

          .hr-metric-icon svg {
            width: 16px;
            height: 16px;
          }

          .hr-metric-sub {
            font-size: 11px;
          }

          .hr-content-panel,
          .hr-chart-panel {
            padding: 12px;
          }

          .hr-chart-grid {
            gap: 14px;
          }

          .hr-date {
            font-size: 11px;
            padding: 7px 9px;
          }
        }

        @media (max-width: 360px) {
          .hr-metrics-grid {
            grid-template-columns: 1fr;
          }
        }

      `}</style>

      {/* ==========================
          1. Dashboard Header
      ========================== */}

      <header className="hr-page-header">

        <div>
          <h1>HR Dashboard</h1>

          <p>
            Welcome back, {user.name.split(' ')[0]}.
            Here's your workforce overview.
          </p>
        </div>

        <div className="hr-header-actions">

          <button
            type="button"
            className="hr-notification-btn"
            aria-label="Notifications"
            onClick={() => navigate('notifications')}
          >

            <Icon name="bell" />

            {unreadCount > 0 && (
              <span className="hr-notification-count">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}

          </button>

          <button
            type="button"
            className="hr-profile-btn"
            aria-label="Open profile"
            onClick={() => setTab('more')}
          >
            <Avatar name={user.name} size={38} />
          </button>

        </div>

      </header>

      {/* ==========================
          2. Workforce Overview
      ========================== */}

      <PersonalAttendance />
      <div className="hr-section-heading">

        <div>
          <h2>Workforce overview</h2>
          <p>Daily attendance summary</p>
        </div>

        <div className="hr-date">
          <Icon name="calendar" />
          {fmtDateLong(new Date())}
        </div>

      </div>

      <div className="hr-metrics-grid">

        {metrics.map((item) => (

          <div
            key={item.label}
            className={`hr-metric-card ${item.tone}`}
          >

            <div className="hr-metric-top">

              <span>{item.label}</span>

              <div className="hr-metric-icon">
                <Icon name={item.icon} />
              </div>

            </div>

            <div className="hr-metric-value">
              {item.value}
            </div>

            <div className="hr-metric-sub">
              {item.sub}
            </div>

          </div>

        ))}

        {/* Attendance Rate */}

        <div className="hr-metric-card green">

          <div className="hr-metric-top">

            <span>Attendance rate</span>

            <div className="hr-metric-icon">
              <Icon name="checkcircle" />
            </div>

          </div>

          <div className="hr-metric-value">
            {presentPercentage}%
          </div>

          <div
            className="hr-progress"
            role="progressbar"
            aria-label="Attendance rate"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={
              Math.min(100, Math.max(0, Number(presentPercentage)))
            }
          >

            <div
              className="hr-progress-fill"
              style={{
                width: `${Math.min(
                  100,
                  Math.max(0, Number(presentPercentage))
                )}%`
              }}
            />

          </div>

          <div className="hr-metric-sub">
            Today's workforce
          </div>

        </div>

      </div>

      {/* ==========================
          3. Company Calendar
      ========================== */}

      <div className="hr-content-panel hr-calendar-section">

        <div className="hr-section-heading">

          <div>
            <h2>Company calendar</h2>
            <p>Holidays, meetings and company events</p>
          </div>

        </div>

        <CompanyCalendar />

      </div>

      {/* ==========================
          4. Upcoming Meetings
      ========================== */}

      <div className="hr-block">
        <Meetings />
      </div>

      {/* ==========================
          5. Break Schedule
      ========================== */}

      <div className="hr-block">
        <BreakBanner />
      </div>

      {/* ==========================
          6. Leave Management
      ========================== */}

      <div className="hr-block">

        <Section
          title={`Leave requests · ${pending.length} pending`}
          action="View all"
          onAction={() => setTab('leaves')}
        />

        <div className="list">

          {pending.length === 0 && (

            <div className="hr-empty-state">
              All caught up. No pending leave requests.
            </div>

          )}

          {pending.slice(0, 2).map((l) => (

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

                  </div>

                </div>

                <Badge tone="orange">
                  {l.days}d
                </Badge>

              </div>

              {l.reason && (
                <div className="small muted mt-s">
                  {l.reason}
                </div>
              )}

              <div
                className="row"
                style={{ marginTop: 14 }}
              >

                <Button
                  size="sm"
                  variant="success"
                  block
                  onClick={() =>
                    decideLeave(l.id, 'approved', '')
                  }
                >
                  Approve &amp; forward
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

          {/* Punch Rectification */}

          <Card>

            <div className="row">

              <IconBox
                name="alert"
                tone="orange"
              />

              <div className="grow">

                <div className="bold">
                  Punch rectification
                </div>

                <div className="small muted">
                  Review and correct employee attendance records.
                </div>

              </div>

            </div>

            <Button
              size="sm"
              variant="secondary"
              block
              style={{ marginTop: 12 }}
              onClick={() => setTab('attendance')}
            >
              Review &amp; correct
            </Button>

          </Card>

        </div>

      </div>

      {/* ==========================
          7. Attendance Charts
      ========================== */}

      <div className="hr-section-heading">

        <div>
          <h2>Attendance analytics</h2>
          <p>Monitor workforce attendance and performance</p>
        </div>

      </div>

      <div className="hr-chart-grid">

        <div className="hr-chart-panel">

          <h3>Attendance trend</h3>

          <p className="hr-chart-description">
            Workforce attendance over time
          </p>

          <AttendanceTrend />

        </div>

        <div className="hr-chart-panel">

          <h3>Department attendance</h3>

          <p className="hr-chart-description">
            Attendance breakdown by department
          </p>

          <DeptBars
            items={depts.filter((d) => d.total > 0)}
          />

        </div>

      </div>

      {/* ==========================
          8. Live Check-ins
      ========================== */}

      <div className="hr-block">

        <Section
          title="Live check-ins"
          action="View attendance"
          onAction={() => setTab('attendance')}
        />

        <div className="list">

          {live.length === 0 && (

            <div className="hr-empty-state">
              No employee check-ins recorded today.
            </div>

          )}

          {live.map((p) => (

            <div key={p.id} className="li">

              <Avatar
                name={p.name}
                size={40}
              />

              <div className="grow">

                <div className="t truncate">
                  {p.name}
                </div>

                <div className="d">
                  Checked in at {p.today.in}
                </div>

              </div>

              <StatusBadge
                status={p.today.state}
              />

            </div>

          ))}

        </div>

      </div>

      {/* ==========================
          9. Company Timetable
      ========================== */}

      <div className="hr-block">

        <Section
          title="Company timetable"
          action="Full schedule"
          onAction={() => navigate('schedule')}
        />

        <TimetableCard compact />

      </div>

      {/* ==========================
          10. Upcoming Holidays
      ========================== */}

      <div className="hr-block">

        <Section title="Upcoming holidays" />

        <HolidaysCard />

      </div>

      {/* ==========================
          11. Reject Confirmation
      ========================== */}

      <Confirm
        open={!!reject}
        tone="danger"
        icon="xcircle"
        title="Reject leave request?"
        message={`${reject?.employee}'s ${reject?.type} will be rejected. To add your own comment, use the Leaves tab.`}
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
