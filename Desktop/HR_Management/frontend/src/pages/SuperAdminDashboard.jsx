import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

// ── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const DashboardIcon = () => <Icon d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10" />;
const SubscriptionIcon = () => <Icon d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />;
const CompanyIcon = () => <Icon d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />;
const UsersIcon = () => <Icon d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75" />;
const AuditIcon = () => <Icon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8" />;
const LogoutIcon = () => <Icon d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9" />;
const PlusIcon = () => <Icon d="M12 5v14 M5 12h14" size={14} />;
const BuildingIcon = () => <Icon d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z M3 6h18 M16 10a4 4 0 01-8 0" size={14} />;
const UserPlusIcon = () => <Icon d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2 M12 7a4 4 0 110 8 4 4 0 010-8z M20 8v6 M23 11h-6" size={14} />;
const ReportIcon = () => <Icon d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z M4 22v-7" size={14} />;

// Clean Hamburger Menu Icon
const HamburgerIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="12" x2="20" y2="12"></line>
    <line x1="4" y1="6" x2="20" y2="6"></line>
    <line x1="4" y1="18" x2="20" y2="18"></line>
  </svg>
);

// ── Dummy data ────────────────────────────────────────────────────────────────
const userTrendData = [
  { month: 'Jan', users: 0 }, { month: 'Feb', users: 0 },
  { month: 'Mar', users: 0 }, { month: 'Apr', users: 0 },
  { month: 'May', users: 0 }, { month: 'Jun', users: 0 },
];

const subscriptionPieData = [
  { name: 'Active', value: 0 },
  { name: 'Expiring Soon', value: 0 },
  { name: 'Expired', value: 0 },
];
const PIE_COLORS = ['#1260A8', '#4BAFD6', '#CBD5E1'];

const recentActivity = [
  { name: '—', action: 'No recent activity', time: '', tag: null },
];

// ── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, accent }) => (
  <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 flex flex-col gap-2">
    <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: accent }}>
      {label}
    </span>
    <span className="text-3xl font-bold" style={{ color: '#0A3D6B' }}>{value}</span>
    <span className="text-xs text-slate-400">{sub}</span>
  </div>
);

// ── Sidebar nav item ──────────────────────────────────────────────────────────
const NavItem = ({ to, icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
        isActive
          ? 'bg-white/15 text-white'
          : 'text-white/60 hover:bg-white/10 hover:text-white'
      }`
    }
  >
    {icon}
    {label}
  </NavLink>
);

// ── Tag badge ─────────────────────────────────────────────────────────────────
const Tag = ({ label }) => {
  const colors = {
    Company: { bg: '#DBEAFE', text: '#1D4ED8' },
    User: { bg: '#DCFCE7', text: '#15803D' },
    Subscription: { bg: '#FEF9C3', text: '#A16207' },
  };
  const c = colors[label] || { bg: '#F1F5F9', text: '#475569' };
  return (
    <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: c.bg, color: c.text }}>
      {label}
    </span>
  );
};

// ── Main Dashboard ─────────────────────────────────────────────────────────────
export default function SuperAdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#F0F6FC', fontFamily: "'Inter', sans-serif" }}>

      {/* ── Sidebar ── */}
      <aside
        className="flex flex-col justify-between py-6 px-3 shrink-0 transition-all duration-300"
        style={{
          width: sidebarOpen ? '220px' : '64px',
          background: 'linear-gradient(160deg, #0A3D6B 0%, #1260A8 60%, #1A8A8B 100%)',
        }}
      >
        <div className="flex flex-col gap-1">
          {/* Logo */}
          <div className="flex items-center px-2 mb-6 overflow-hidden">
            {sidebarOpen ? (
              <span className="text-white font-black text-lg tracking-tight" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", letterSpacing: '-0.5px' }}>
                deskgoo<span style={{ color: '#4BAFD6' }}>.</span>
              </span>
            ) : (
              <span className="text-white font-black text-sm" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                dg<span style={{ color: '#4BAFD6' }}>.</span>
              </span>
            )}
          </div>

          {sidebarOpen && (
            <p className="text-white/30 text-xs font-semibold uppercase tracking-widest px-4 mb-2">
              Main Menu
            </p>
          )}

          <NavItem to="/superadmin/dashboard" icon={<DashboardIcon />} label={sidebarOpen ? 'Dashboard' : ''} />
          <NavItem to="/superadmin/subscriptions" icon={<SubscriptionIcon />} label={sidebarOpen ? 'Subscriptions' : ''} />
          <NavItem to="/superadmin/companies" icon={<CompanyIcon />} label={sidebarOpen ? 'Companies' : ''} />
          <NavItem to="/superadmin/users" icon={<UsersIcon />} label={sidebarOpen ? 'Users' : ''} />
          <NavItem to="/superadmin/audit-logs" icon={<AuditIcon />} label={sidebarOpen ? 'Audit Logs' : ''} />
        </div>

        {/* Bottom: user + logout */}
        <div className="flex flex-col gap-2 px-1">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
              style={{ backgroundColor: '#4BAFD6', color: '#fff' }}>
              {user?.name?.charAt(0) || 'S'}
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <div className="text-white text-sm font-medium truncate">{user?.name || 'Super Admin'}</div>
                <div className="text-white/40 text-xs">Super Administrator</div>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:bg-white/10 hover:text-white transition-all w-full"
          >
            <LogoutIcon />
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 flex flex-col min-w-0">

        {/* Top bar */}
        <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-slate-100 shadow-sm">
          <div className="flex items-center gap-4">
            {/* Hamburger Button */}
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 active:scale-95 transition-all"
              aria-label="Toggle Sidebar"
            >
              <HamburgerIcon />
            </button>

            <div>
              <p className="text-xs text-slate-400 mb-0.5">Welcome back,</p>
              <h1 className="text-xl font-bold capitalize" style={{ color: '#0A3D6B' }}>
                {user?.name || 'Super Admin'}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">Here's what's happening on your platform today.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400">
              {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </header>

        <div className="flex-1 p-8 flex flex-col gap-6">

          {/* ── Stat cards ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Subscriptions" value="0" sub="Active subscriptions" accent="#1260A8" />
            <StatCard label="Total Companies" value="0" sub="Across all subscriptions" accent="#1A8A8B" />
            <StatCard label="Total Users" value="0" sub="Across all companies" accent="#1260A8" />
            <StatCard label="New Users (This Month)" value="0" sub="No change from last month" accent="#4BAFD6" />
          </div>

          {/* ── Charts row ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

            {/* Subscription pie */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold" style={{ color: '#0A3D6B' }}>Subscriptions Overview</h2>
                <span className="text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded-lg">This Month</span>
              </div>
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="50%" height={160}>
                  <PieChart>
                    <Pie data={subscriptionPieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                      dataKey="value" stroke="none">
                      {subscriptionPieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-col gap-2">
                  {subscriptionPieData.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i] }} />
                      <span className="text-xs text-slate-500">{d.name}</span>
                      <span className="text-xs font-semibold ml-auto pl-3" style={{ color: '#0A3D6B' }}>{d.value} (0%)</span>
                    </div>
                  ))}
                  <a href="/superadmin/subscriptions"
                    className="text-xs font-medium mt-2 hover:underline" style={{ color: '#1260A8' }}>
                    View all subscriptions →
                  </a>
                </div>
              </div>
            </div>

            {/* Users area chart */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold" style={{ color: '#0A3D6B' }}>Users Overview</h2>
                <span className="text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded-lg">This Month</span>
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={userTrendData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1260A8" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#1260A8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E2E8F0', color: '#0A3D6B' }}
                    cursor={{ stroke: '#1260A8', strokeWidth: 1, strokeDasharray: '4 2' }}
                  />
                  <Area type="monotone" dataKey="users" stroke="#1260A8" strokeWidth={2}
                    fill="url(#userGrad)" dot={{ fill: '#1260A8', r: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ── Bottom row ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

            {/* Recent activity */}
            <div className="lg:col-span-2 bg-white rounded-xl p-5 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold" style={{ color: '#0A3D6B' }}>Recent Activity</h2>
                <button className="text-xs font-medium hover:underline" style={{ color: '#1260A8' }}>
                  View all
                </button>
              </div>
              <table className="w-full text-sm">
                <tbody>
                  {recentActivity.map((row, i) => (
                    <tr key={i} className="border-t border-slate-50 first:border-0">
                      <td className="py-3 font-medium" style={{ color: '#0A3D6B' }}>{row.name}</td>
                      <td className="py-3 text-slate-400 text-xs">{row.action}</td>
                      <td className="py-3 text-right">
                        {row.tag && <Tag label={row.tag} />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Quick actions */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
              <h2 className="text-sm font-semibold mb-4" style={{ color: '#0A3D6B' }}>Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Add Subscription', icon: <PlusIcon />, to: '/superadmin/subscriptions' },
                  { label: 'Add Company', icon: <BuildingIcon />, to: '/superadmin/companies' },
                  { label: 'Add User', icon: <UserPlusIcon />, to: '/superadmin/users' },
                  { label: 'Generate Report', icon: <ReportIcon />, to: '#' },
                ].map((action) => (
                  <button
                    key={action.label}
                    onClick={() => navigate(action.to)}
                    className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl text-xs font-medium border transition-all hover:shadow-md"
                    style={{
                      backgroundColor: '#EBF4FB',
                      color: '#0A3D6B',
                      borderColor: '#DBEAFE',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.backgroundColor = '#DBEAFE';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.backgroundColor = '#EBF4FB';
                    }}
                  >
                    <span style={{ color: '#1260A8' }}>{action.icon}</span>
                    {action.label}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}