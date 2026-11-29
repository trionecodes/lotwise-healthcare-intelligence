import React from 'react';
import { Check, Download, Menu, Plus, RotateCcw } from 'lucide-react';
import { PAGE_IDS, useApp } from '../../context/AppContext';

const PAGE_META = {
  [PAGE_IDS.OVERVIEW]: {
    title: 'Executive Overview',
    subtitle: 'Global & Regional Health System Performance (2018 Q1–2024 Q4)',
  },
  [PAGE_IDS.CAPACITY]: {
    title: 'Capacity & Patient Access',
    subtitle: 'ICU Occupancy, ED 4-Hour Compliance & Elective Waits',
  },
  [PAGE_IDS.WORKFORCE]: {
    title: 'Workforce Intelligence',
    subtitle: 'Annual Q4 Staffing Survey: Density, Vacancies & Burnout',
  },
  [PAGE_IDS.SPENDING]: {
    title: 'Spending & Health Trends',
    subtitle: 'Per-Capita Expenditure, UK vs. EU & Chronic Disease Burden',
  },
  [PAGE_IDS.SUPPLY]: {
    title: 'Supply & Waste Intelligence',
    subtitle: 'Illustrative Demonstration Module — Medical Supply Lots',
  },
  [PAGE_IDS.DECISION]: {
    title: 'Decision Support',
    subtitle: 'Evidence-Based Operational Insights & What-If Scenario Model',
  },
  [PAGE_IDS.SETTINGS]: {
    title: 'Methodology & Settings',
    subtitle: 'Data Dictionary, Star-Schema Rules & Alert Thresholds',
  },
};

export function TopBar() {
  const {
    activePage,
    filtersActive,
    resetFilters,
    setActiveModal,
    setMobileNavOpen,
    exportCurrentPageCsv,
    settingsDirty,
    saveSettings,
    resetSettings,
  } = useApp();

  const meta = PAGE_META[activePage] || PAGE_META[PAGE_IDS.OVERVIEW];
  const isSettings = activePage === PAGE_IDS.SETTINGS;
  const isSupply = activePage === PAGE_IDS.SUPPLY;

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-4 sm:px-6 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="rounded-lg border border-[#E5E7EB] p-1.5 text-[#374151] hover:bg-[#F3F4F6] lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="flex items-baseline gap-2.5 min-w-0 flex-wrap">
          <h1 className="text-[16px] sm:text-[17px] font-semibold tracking-tight text-[#111827] truncate">
            {meta.title}
          </h1>
          <span className="text-[12px] text-[#6B7280] hidden md:inline truncate">
            {meta.subtitle}
          </span>
        </div>
      </div>

      {isSettings ? (
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline text-[12px] text-[#6B7280] mr-1">
            {settingsDirty ? 'Unsaved changes' : 'All changes saved'}
          </span>
          <button
            type="button"
            onClick={resetSettings}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-[#F9FAFB] transition-colors"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={saveSettings}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#166534] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#14532D] transition-colors"
          >
            <Check className="h-3.5 w-3.5" />
            Save Changes
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`hidden xl:inline-flex items-center rounded-md px-2 py-1 text-[11px] font-medium ${
              isSupply
                ? 'bg-[#FEF3C7] text-[#B45309]'
                : 'bg-[#F3F4F6] text-[#4B5563]'
            }`}
          >
            {isSupply ? 'Illustrative Demo Data' : 'Synthetic Challenge Data · 2018–2024'}
          </span>

          {!isSupply && filtersActive && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-[#F9FAFB] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#6B7280]" />
              <span className="hidden sm:inline">Reset Filters</span>
            </button>
          )}

          <button
            type="button"
            onClick={exportCurrentPageCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-[#F9FAFB] transition-colors"
          >
            <Download className="h-3.5 w-3.5 text-[#6B7280]" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {isSupply && (
            <button
              type="button"
              onClick={() => setActiveModal({ type: 'logSupplyLot' })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#166534] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#14532D] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log Supply Lot</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
