import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
vi.mock('@/app/providers/AuthProviderWithConfig', () => ({
    AuthProviderWithConfig: ({ children }) => _jsx(_Fragment, { children: children }),
}));
describe('AppProviders', () => {
    it('renders children', () => {
        render(_jsx(AppProviders, { children: _jsx("p", { children: "child-content" }) }));
        expect(screen.getByText('child-content')).toBeInTheDocument();
    });
});
