import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login } from '../services/authService';
import { validateUsername, validatePassword } from '../utils/validators';
import { getDashboardRoute } from '../utils/roleRedirect';

const UserIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const LockIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = ({ open }) => open ? (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
) : (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const InfoIcon = () => (
  <svg className="w-3.5 h-3.5 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

export default function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [fields, setFields] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUsernameChange = (e) => {
    const raw = e.target.value;
    if (/\d/.test(raw)) return;
    
    setFields((prev) => ({ ...prev, username: raw }));
    if (errors.username) setErrors((prev) => ({ ...prev, username: null }));
    if (serverError) setServerError('');
  };

  const handlePasswordChange = (e) => {
    setFields((prev) => ({ ...prev, password: e.target.value }));
    if (errors.password) setErrors((prev) => ({ ...prev, password: null }));
    if (serverError) setServerError('');
  };

  const validate = () => {
    const usernameErr = validateUsername(fields.username);
    const passwordErr = validatePassword(fields.password);
    const newErrors = {};
    if (usernameErr) newErrors.username = usernameErr;
    if (passwordErr) newErrors.password = passwordErr;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await login({ username: fields.username.trim(), password: fields.password });
      const normalizedRole = data.user.role.toLowerCase();
setUser({ ...data.user, role: normalizedRole });
navigate(getDashboardRoute(normalizedRole), { replace: true });
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) {
        setServerError('Incorrect username or password.');
      } else if (status === 403) {
        setServerError('Your account or subscription has been deactivated. Contact your administrator.');
      } else {
        setServerError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ backgroundColor: '#E8F3FC' }}
    >
      {/* Decorative circles */}
      <div
        className="absolute -top-16 -left-16 w-60 h-60 rounded-full opacity-90"
        style={{ backgroundColor: '#0A3D6B' }}
      />
      <div
        className="absolute -bottom-14 -right-14 w-52 h-52 rounded-full opacity-35"
        style={{ backgroundColor: '#4BAFD6' }}
      />

      {/* Card */}
      <div
        className="relative z-10 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex"
        style={{ minHeight: '430px', backgroundColor: '#FFFFFF' }}
      >
        {/* Left panel — blue-to-teal gradient */}
        <div
          className="hidden md:flex flex-col justify-between p-8 w-[42%] relative"
          style={{
            background: 'linear-gradient(150deg, #0A3D6B 0%, #1260A8 55%, #1A8A8B 100%)',
          }}
        >
          {/* Logo + brand */}
          <div>
            <div className="flex items-center gap-3 mb-1">
              {/* Deskgoo logo — inverted to white since panel is dark */}
              <img
                src="/deskgoo-logo.png"
                alt="Deskgoo"
                className="h-45 w-auto"
                style={{ filter: 'brightness(0) invert(1)' }}
                
              />
            </div>

            <div
              className="text-xs font-semibold tracking-widest uppercase mb-2 mt-0"
              style={{ color: '#7EC8E3' }}
            >
              HR System
            </div>

            <h1
              className="text-3xl font-extrabold leading-tight mb-4 text-white"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Welcome<br />back.
            </h1>

            <p className="text-sm leading-relaxed" style={{ color: '#A8CFEA' }}>
              Manage your organization, employees, and HR operations from one simple and powerful platform.
            </p>
          </div>

          {/* Pagination dots */}
          <div className="flex gap-2 mt-8">
            <div className="w-6 h-1.5 rounded-full" style={{ backgroundColor: '#7EC8E3' }} />
            <div className="w-3 h-1.5 rounded-full" style={{ backgroundColor: '#1A5F7A' }} />
            <div className="w-3 h-1.5 rounded-full" style={{ backgroundColor: '#1A5F7A' }} />
          </div>
        </div>

        {/* Right panel — form */}
        <div className="flex-1 flex flex-col justify-center px-8 py-10" style={{ backgroundColor: '#FFFFFF' }}>
          <h2
            className="text-2xl font-bold mb-1"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", color: '#0A3D6B' }}
          >
            Sign in
          </h2>
          <p className="text-sm mb-7" style={{ color: '#64748B' }}>
            Use your assigned account credentials.
          </p>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            {/* Server error */}
            {serverError && (
              <div
                className="flex items-start gap-2 text-sm px-3 py-2.5 rounded-lg"
                style={{ backgroundColor: '#FEE2E2', color: '#B91C1C' }}
              >
                <InfoIcon />
                <span>{serverError}</span>
              </div>
            )}

            {/* Username */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="username" className="text-sm font-medium" style={{ color: '#0A3D6B' }}>
                Username
              </label>
              <div
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 border transition-all ${
                  errors.username
                    ? 'border-red-400 bg-red-50'
                    : 'border-transparent focus-within:border-[#1260A8]'
                }`}
                style={!errors.username ? { backgroundColor: '#EBF4FB' } : {}}
              >
                <span style={{ color: errors.username ? '#B91C1C' : '#1260A8' }}>
                  <UserIcon />
                </span>
                <input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  value={fields.username}
                  onChange={handleUsernameChange}
                  autoComplete="username"
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
                  style={{ color: '#0A3D6B' }}
                />
              </div>
              {errors.username && (
                <p className="text-xs" style={{ color: '#B91C1C' }}>{errors.username}</p>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm font-medium" style={{ color: '#0A3D6B' }}>
                Password
              </label>
              <div
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 border transition-all ${
                  errors.password
                    ? 'border-red-400 bg-red-50'
                    : 'border-transparent focus-within:border-[#1260A8]'
                }`}
                style={!errors.password ? { backgroundColor: '#EBF4FB' } : {}}
              >
                <span style={{ color: errors.password ? '#B91C1C' : '#1260A8' }}>
                  <LockIcon />
                </span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter password"
                  value={fields.password}
                  onChange={handlePasswordChange}
                  autoComplete="current-password"
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
                  style={{ color: '#0A3D6B' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="transition-colors"
                  style={{ color: '#1260A8' }}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
              {errors.password && (
                <p className="text-xs" style={{ color: '#B91C1C' }}>{errors.password}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg text-sm font-semibold text-white transition-all mt-1 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{
                background: loading
                  ? '#1260A8'
                  : 'linear-gradient(90deg, #0A3D6B 0%, #1260A8 100%)',
              }}
              onMouseEnter={(e) => {
                if (!loading) e.currentTarget.style.background = 'linear-gradient(90deg, #0D4F8C 0%, #1A6DB8 100%)';
              }}
              onMouseLeave={(e) => {
                if (!loading) e.currentTarget.style.background = 'linear-gradient(90deg, #0A3D6B 0%, #1260A8 100%)';
              }}
            >
              {loading && (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Footer note */}
          <div className="flex items-start gap-1.5 mt-6">
            <span style={{ color: '#94A3B8' }}><InfoIcon /></span>
            <p className="text-xs" style={{ color: '#94A3B8' }}>
              Accounts are provisioned by your administrator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}