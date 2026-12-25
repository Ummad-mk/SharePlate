import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '@/shared/components/ProtectedRoute.jsx';

vi.mock('@/shared/context/AuthContext.jsx', () => ({
  useAuth: vi.fn()
}));

import { useAuth } from '@/shared/context/AuthContext.jsx';

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users to /login', () => {
    useAuth.mockReturnValue({
      currentUser: null,
      ROLES: { ADMIN: 'admin' },
      ROLE_DASHBOARD_ROUTES: {}
    });

    render(
      <MemoryRouter initialEntries={['/donor/dashboard']}>
        <Routes>
          <Route
            path="/donor/dashboard"
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <div>Donor Secret</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Screen</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('allows matching role to render protected content', () => {
    useAuth.mockReturnValue({
      currentUser: { role: 'donor', name: 'Chef Usman' },
      ROLES: { ADMIN: 'admin' },
      ROLE_DASHBOARD_ROUTES: { donor: '/donor/dashboard' }
    });

    render(
      <MemoryRouter initialEntries={['/donor/dashboard']}>
        <Routes>
          <Route
            path="/donor/dashboard"
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <div>Donor Secret</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Donor Secret')).toBeInTheDocument();
  });
});
