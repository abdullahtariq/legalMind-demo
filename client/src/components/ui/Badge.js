import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '@/utils/classNames';
const statusStyles = {
    uploading: 'bg-[#E8F1F7] text-accent',
    processing: 'bg-[#FFF3E6] text-[#8C5A19]',
    indexed: 'bg-[#ECF5EB] text-success',
    ready: 'bg-[#E6F3ED] text-success',
    failed: 'bg-[#FBEAEA] text-danger',
};
export const StatusBadge = ({ status }) => (_jsx("span", { className: cn('rounded-full px-2.5 py-1 text-xs font-medium capitalize', statusStyles[status]), children: status }));
