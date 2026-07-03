import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// allowedRoles: optional array e.g. ['superadmin'] to restrict further
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E8F4F4]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-[#2A9D9E] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-[#1A6B6C] font-medium">Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  // if (!user) return children; // bypass auth for dev preview

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Authenticated but wrong role — send to their own dashboard
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
