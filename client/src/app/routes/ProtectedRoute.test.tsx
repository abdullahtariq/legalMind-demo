/*
File: ProtectedRoute.test.tsx
Purpose: Validates authenticated route guard behavior.
Key Features:
- Redirects unauthenticated users to login
- Mocks useCurrentUser contract used by route guard
Dependencies:
- Parent: frontend test suite
- Children: ProtectedRoute and useCurrentUser hook
- External: @testing-library/react, react-router-dom, vitest
*/

import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '@/app/routes/ProtectedRoute';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';

vi.mock('@/features/auth/hooks/useCurrentUser', () => ({
  useCurrentUser: vi.fn(),
}));

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users to login', () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      isLoading: false,
      isAuthenticated: false,
      user: null,
      capabilities: null,
      loginWithRedirect: vi.fn(),
      logout: vi.fn(),
      getAccessTokenSilently: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/app']}>
        <Routes>
          <Route path="/login" element={<p>Login Screen</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<p>App Screen</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });
});
