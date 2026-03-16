import { render, screen } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';

vi.mock('@/app/providers/AuthProviderWithConfig', () => ({
  AuthProviderWithConfig: ({ children }: PropsWithChildren) => <>{children}</>,
}));

describe('AppProviders', () => {
  it('renders children', () => {
    render(
      <AppProviders>
        <p>child-content</p>
      </AppProviders>
    );

    expect(screen.getByText('child-content')).toBeInTheDocument();
  });
});
