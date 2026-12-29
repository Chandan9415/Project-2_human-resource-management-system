import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import api, { errMsg, money } from '../api';
import { useAuth } from '../AuthContext';

const Stat = ({ label, value, warn }) => (
  <div className="col-6 col-lg-3">
    <div className={`stat h-100 ${warn ? 'warn' : ''}`}>
      <div className="stat-label">{label}</div>
      <div className="num">{value}</div>
    </div>
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [bal, setBal] = useState(null);
  const [error, setError] = useState('');
  const staff = user.role !== 'Employee';
  const firstName = user.name.split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    (staff ? api.get('/dashboard').then((r) => setD(r.data)) : Promise.resolve()).catch((e) => setError(errMsg(e)));
    api.get('/leaves/balance').then((r) => setBal(r.data)).catch(() => {});
  }, [staff]);

  return (
    <>
      <div className="dashboard-intro">
        <div>
          <span className="section-eyebrow">{staff ? 'YOUR TEAM, AT A GLANCE' : 'YOUR EMPLOYEE SPACE'}</span>
          <h1>{greeting}, {firstName}</h1>
          <p>{staff ? 'Here is what is happening across your organization today.' : 'Keep track of your attendance, leave balance, and work essentials.'}</p>
        </div>
        <span className="dashboard-status"><span className="status-dot" />Workspace overview</span>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}

      {!staff && (
        <div className="row g-3">
          <div className="col-12"><div className="section-heading"><h2>Leave balance</h2><span>Available days</span></div></div>
          {bal && Object.entries(bal).map(([type, b]) => (
            <Stat key={type} label={`${type} leave left (of ${b.total})`} value={b.remaining} />
          ))}
          <div className="col-12"><div className="section-heading mt-3"><h2>Quick actions</h2><span>Common tasks</span></div></div>
          <div className="col-md-6">
            <Link className="action-card" to="/attendance">
              <span className="action-card-mark" aria-hidden="true">A</span>
              <span><strong>Attendance</strong><small>View or mark your attendance</small></span>
              <span className="action-arrow" aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="col-md-6">
            <Link className="action-card" to="/leaves">
              <span className="action-card-mark action-card-mark-warm" aria-hidden="true">L</span>
              <span><strong>Request time off</strong><small>Submit or review a leave request</small></span>
              <span className="action-arrow" aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      )}

      {staff && d && (
        <>
          <div className="row g-3 mb-3">
            <Stat label="Total employees" value={d.totalEmployees} />
            <Stat label="Present today" value={d.presentToday} />
            <Stat label="Absent today" value={d.absentToday} />
            <Stat label="Pending leave requests" value={d.pendingLeaves} warn />
          </div>
          {d.payroll && (
            <div className="panel payroll-summary mb-3">
              <div>
                <span className="section-eyebrow">PAYROLL SUMMARY</span>
                <div className="payroll-title">{d.payroll.month}</div>
              </div>
              <div className="payroll-total">
                <strong>{money(d.payroll.total)}</strong>
                <span>{d.payroll.slips} salary slip(s)</span>
              </div>
            </div>
          )}
          <div className="row g-3">
            <div className="col-lg-6"><div className="panel">
              <div className="chart-heading"><div><span className="section-eyebrow">TEAM STRUCTURE</span><h2>Employees by department</h2></div></div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={d.departmentCounts}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
                  <Bar dataKey="count" fill="#1F7A6D" /></BarChart>
              </ResponsiveContainer></div></div>
            <div className="col-lg-6"><div className="panel">
              <div className="chart-heading"><div><span className="section-eyebrow">ATTENDANCE TREND</span><h2>Check-ins, last 7 days</h2></div></div>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={d.last7}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis allowDecimals={false} /><Tooltip />
                  <Line type="monotone" dataKey="present" stroke="#16324F" strokeWidth={2} /></LineChart>
              </ResponsiveContainer></div></div>
          </div>
        </>
      )}
    </>
  );
}
