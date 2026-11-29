import React from 'react';

const TONE_CLASSES = {
  danger: 'bg-[#FEF2F2] text-[#DC2626]',
  warning: 'bg-[#FEF3C7] text-[#B45309]',
  success: 'bg-[#DCFCE7] text-[#15803D]',
  neutral: 'bg-[#F3F4F6] text-[#4B5563]',
};

const DOT_CLASSES = {
  danger: 'bg-[#EF4444]',
  warning: 'bg-[#F59E0B]',
  success: 'bg-[#16A34A]',
  neutral: 'bg-[#6B7280]',
};

export function Badge({ children, tone = 'neutral', dot = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap ${
        TONE_CLASSES[tone] || TONE_CLASSES.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone] || DOT_CLASSES.neutral}`}
        />
      )}
      {children}
    </span>
  );
}

export function statusToTone(status) {
  if (!status) return 'neutral';
  const s = status.toLowerCase();
  if (s === 'urgent' || s === 'high' || s === 'discount' || s === 'sell first') return 'danger';
  if (
    s === 'monitor' ||
    s === 'in transit' ||
    s === 'redistribute' ||
    s.startsWith('excess')
  ) {
    return 'warning';
  }
  if (
    s === 'optimal' ||
    s === 'settled' ||
    s === 'verified' ||
    s === 'active' ||
    s === 'balanced' ||
    s === 'understocked' ||
    s === 'storage' ||
    s === 'ok'
  ) {
    return 'success';
  }
  return 'neutral';
}
