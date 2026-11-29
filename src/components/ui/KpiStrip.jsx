import React from 'react';

export function KpiStrip({ items }) {
  const colsClass =
    items.length === 4
      ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-3';

  return (
    <div
      className={`grid ${colsClass} rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)] divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB]`}
    >
      {items.map((item) => (
        <div key={item.label} className="px-5 py-4">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[12px] font-medium ${
                item.labelTone === 'danger'
                  ? 'text-[#DC2626]'
                  : item.labelTone === 'warning'
                    ? 'text-[#B45309]'
                    : item.labelTone === 'success'
                      ? 'text-[#15803D]'
                      : 'text-[#6B7280]'
              }`}
            >
              {item.label}
            </span>
            {item.topRight}
          </div>

          <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
            <span
              className={`text-[24px] font-semibold tracking-tight tabular-nums leading-7 ${
                item.valueTone === 'success' ? 'text-[#15803D]' : 'text-[#111827]'
              }`}
            >
              {item.value}
            </span>
            {item.delta && (
              <span
                className={`text-[12px] font-medium tabular-nums ${
                  item.deltaTone === 'danger'
                    ? 'text-[#DC2626]'
                    : item.deltaTone === 'warning'
                      ? 'text-[#B45309]'
                      : 'text-[#15803D]'
                }`}
              >
                {item.delta}
              </span>
            )}
          </div>

          {item.subtext && (
            <p
              className={`mt-1.5 text-[12px] leading-4 ${
                item.subtextTone === 'warning'
                  ? 'text-[#B45309] font-medium'
                  : 'text-[#6B7280]'
              }`}
            >
              {item.subtext}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
