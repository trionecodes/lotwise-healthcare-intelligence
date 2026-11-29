import React from 'react';

export function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, right, className = '' }) {
  return (
    <div className={`flex flex-wrap items-start justify-between gap-2 ${className}`}>
      <div>
        <h2 className="text-[14px] font-semibold text-[#111827] leading-5">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[12px] text-[#6B7280] leading-4">{subtitle}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}
