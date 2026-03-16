import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '@/utils/classNames';
const variants = {
    primary: 'bg-accent text-white hover:bg-[#1d3d55]',
    secondary: 'bg-white text-ink border border-line hover:bg-mist',
    ghost: 'bg-transparent text-ink hover:bg-mist',
    danger: 'bg-danger text-white hover:bg-[#8f2d2d]',
};
export const Button = ({ children, className, variant = 'primary', ...props }) => (_jsx("button", { className: cn('inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60', variants[variant], className), ...props, children: children }));
