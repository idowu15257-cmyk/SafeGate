import React from 'react';

type SeverityType = 'Low' | 'Medium' | 'High' | 'Critical';

interface SeverityBadgeProps {
  severity: SeverityType | string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity }) => {
  // Normalize formatting (e.g. capitalize)
  const formatted = (severity || 'Medium').trim();
  const normalized = (formatted.charAt(0).toUpperCase() + formatted.slice(1).toLowerCase()) as SeverityType;

  const styles: Record<SeverityType, string> = {
    Low: 'bg-slate-100 text-slate-700 border-slate-200',
    Medium: 'bg-sky-50 text-sky-700 border-sky-200',
    High: 'bg-orange-50 text-orange-700 border-orange-200',
    Critical: 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse',
  };

  const currentStyle = styles[normalized] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium border ${currentStyle}`}>
      {formatted}
    </span>
  );
};
