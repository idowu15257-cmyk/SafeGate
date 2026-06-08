import React from 'react';

type StatusType = 'SUBMITTED' | 'RECEIVED' | 'IN_PROGRESS' | 'RESOLVED';

interface StatusBadgeProps {
  status: StatusType | string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalizedStatus = (status || '').toUpperCase() as StatusType;

  const styles: Record<StatusType, string> = {
    SUBMITTED: 'bg-amber-50 text-amber-700 border-amber-200',
    RECEIVED: 'bg-blue-50 text-blue-700 border-blue-200',
    IN_PROGRESS: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  const currentStyle = styles[normalizedStatus] || 'bg-slate-50 text-slate-700 border-slate-200';

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold border ${currentStyle}`}>
      {status}
    </span>
  );
};
