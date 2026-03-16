import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '@/utils/classNames';
export const Panel = ({ children, className }) => (_jsx("section", { className: cn('rounded-panel border border-line bg-white p-4 shadow-panel', className), children: children }));
