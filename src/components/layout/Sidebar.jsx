import React from 'react';
import {
  Activity,
  BedDouble,
  Users,
  HeartPulse,
  PackageCheck,
  Lightbulb,
  BookOpen,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PAGE_IDS, useApp } from '../../context/AppContext';

export function Sidebar() {
  const {
    activePage,
    setActivePage,
    activeScopeSummary,
    criticalAlerts,
    mobileNavOpen,
    setMobileNavOpen,
  } = useApp();

  const intelligenceItems = [
    { id: PAGE_IDS.OVERVIEW, label: 'Executive Overview', icon: Activity },
    { id: PAGE_IDS.CAPACITY, label: 'Capacity & Access', icon: BedDouble },
    { id: PAGE_IDS.WORKFORCE, label: 'Workforce Intelligence', icon: Users },
    { id: PAGE_IDS.SPENDING, label: 'Spending & Health', icon: HeartPulse },
  ];

  const strategyItems = [
    {
      id: PAGE_IDS.SUPPLY,
      label: 'Supply & Waste',
      icon: PackageCheck,
      pill: 'Demo',
    },
    {
      id: PAGE_IDS.DECISION,
      label: 'Decision Support',
      icon: Lightbulb,
      badge: criticalAlerts.length,
    },
    { id: PAGE_IDS.SETTINGS, label: 'Methodology & Settings', icon: BookOpen },
  ];

  const handleNav = (id) => {
    setActivePage(id);
    setMobileNavOpen(false);
  };

  const renderNavItem = (item) => {
    const Icon = item.icon;
    const isActive = activePage === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNav(item.id)}
        className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
          isActive
            ? 'bg-[#EAF7EF] text-[#166534] font-medium'
            : 'text-[#374151] hover:bg-[#F3F4F6] font-normal'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`h-4 w-4 shrink-0 ${
              isActive ? 'text-[#166534]' : 'text-[#6B7280]'
            }`}
          />
          <span className="truncate">{item.label}</span>
        </span>
        {item.badge > 0 && (
          <span className="inline-flex items-center justify-center rounded-md bg-[#FEE2E2] px-1.5 py-0.5 text-[11px] font-semibold text-[#DC2626] tabular-nums leading-none">
            {item.badge}
          </span>
        )}
        {item.pill && (
          <span className="inline-flex items-center justify-center rounded-md bg-[#F3F4F6] px-1.5 py-0.5 text-[10px] font-medium text-[#4B5563] leading-none">
            {item.pill}
          </span>
        )}
      </button>
    );
  };

  const content = (
    <div className="flex h-full w-60 flex-col border-r border-[#E5E7EB] bg-white select-none">
      {/* Brand header */}
      <div className="flex h-14 items-center justify-between border-b border-[#E5E7EB] px-4 shrink-0">
        <button
          type="button"
          onClick={() => handleNav(PAGE_IDS.OVERVIEW)}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#166534] text-white shadow-xs">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <div className="text-[14px] font-semibold tracking-tight text-[#111827]">
              LOTWISE
            </div>
            <div className="text-[10px] text-[#6B7280] tracking-tight">
              Predict. Allocate. Preserve.
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="rounded-md p-1 text-[#6B7280] hover:bg-[#F3F4F6] lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Active Cohort Scope */}
      <div className="px-3 py-3 border-b border-[#F3F4F6]">
        <div className="rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2">
          <div className="text-[12px] font-semibold text-[#111827] truncate">
            {activeScopeSummary.title}
          </div>
          <div className="text-[11px] text-[#6B7280] truncate">
            {activeScopeSummary.subtitle}
          </div>
        </div>
      </div>

      {/* Navigation sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        <div>
          <div className="px-2.5 pb-1.5 text-[11px] font-medium text-[#9CA3AF]">
            Health Intelligence
          </div>
          <div className="space-y-0.5">{intelligenceItems.map(renderNavItem)}</div>
        </div>

        <div className="border-t border-[#F3F4F6] pt-4">
          <div className="px-2.5 pb-1.5 text-[11px] font-medium text-[#9CA3AF]">
            Operations &amp; Governance
          </div>
          <div className="space-y-0.5">{strategyItems.map(renderNavItem)}</div>
        </div>
      </nav>

      {/* Track footer */}
      <div className="border-t border-[#E5E7EB] px-4 py-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#EAF7EF] text-[11px] font-semibold text-[#166534]">
            T1
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-semibold text-[#111827] truncate">
              Regional Authority
            </div>
            <div className="text-[11px] text-[#6B7280] truncate">
              10Alytics Track 1 · Health
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{content}</aside>

      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden bg-black/35"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
        >
          <div className="h-full">{content}</div>
        </div>
      )}
    </>
  );
}
