// Maps role to its dashboard route.
// Extend this as Admin and User dashboards are built.
export const getDashboardRoute = (role) => {
  switch (role) {
    case 'superadmin':
      return '/superadmin/dashboard';
    case 'admin':
      return '/admin/dashboard';
    case 'user':
      return '/dashboard';
    default:
      return '/login';
  }
};
