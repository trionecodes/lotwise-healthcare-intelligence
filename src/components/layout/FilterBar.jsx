import React, { useMemo } from 'react';
import { Info, RotateCcw } from 'lucide-react';
import {
  COUNTRIES,
  DATES,
  INCOME_GROUPS,
  PANDEMIC_PHASES,
  WHO_REGIONS,
} from '../../data/healthData';
import { useApp } from '../../context/AppContext';

export function FilterBar({ showDateControls = true }) {
  const {
    filters,
    updateFilter,
    resetFilters,
    filtersActive,
    thresholds,
    datasetMeta,
    summaryKpis,
  } = useApp();

  const availableCountries = useMemo(() => {
    return COUNTRIES.filter((c) => {
      if (filters.whoRegion !== 'all' && c.who_region !== filters.whoRegion) return false;
      if (filters.incomeGroup !== 'all' && c.income_group !== filters.incomeGroup) return false;
      return true;
    }).sort((a, b) => a.country_name.localeCompare(b.country_name));
  }, [filters.whoRegion, filters.incomeGroup]);

  return (
    <div className="space-y-3">
      {thresholds.showSyntheticBanner && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-[11px] text-[#4B5563]">
          <div className="flex items-center gap-2 min-w-0">
            <Info className="h-3.5 w-3.5 text-[#166534] shrink-0" />
            <span>
              <strong className="font-semibold text-[#111827]">
                Synthetic Challenge Dataset:
              </strong>{' '}
              Simulated 2018 Q1–2024 Q4 figures across 32 countries and 212 fictional
              regions. Performance (quarterly) and workforce (annual Q4) tables are
              aggregated independently.
            </span>
          </div>
          <span className="text-[#6B7280] tabular-nums shrink-0">
            {summaryKpis.perfRowsCount.toLocaleString()} perf rows ·{' '}
            {summaryKpis.wfRowsCount.toLocaleString()} survey rows
          </span>
        </div>
      )}

      <div className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end">
          <div>
            <label className="block text-[10px] font-medium uppercase tracking-wide text-[#6B7280] mb-1">
              WHO Region
            </label>
            <select
              value={filters.whoRegion}
              onChange={(e) => updateFilter('whoRegion', e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#166534] focus:outline-none"
            >
              <option value="all">All WHO Regions (6)</option>
              {WHO_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-medium uppercase tracking-wide text-[#6B7280] mb-1">
              Income Group
            </label>
            <select
              value={filters.incomeGroup}
              onChange={(e) => updateFilter('incomeGroup', e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#166534] focus:outline-none"
            >
              <option value="all">All Income Groups (4)</option>
              {INCOME_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-medium uppercase tracking-wide text-[#6B7280] mb-1">
              Country
            </label>
            <select
              value={filters.countryId}
              onChange={(e) => updateFilter('countryId', e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#166534] focus:outline-none"
            >
              <option value="all">
                All Countries ({availableCountries.length})
              </option>
              {availableCountries.map((c) => (
                <option key={c.country_id} value={c.country_id}>
                  {c.country_name} ({c.iso3})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-medium uppercase tracking-wide text-[#6B7280] mb-1">
              Pandemic Phase
            </label>
            <select
              value={filters.pandemicPhase}
              onChange={(e) => updateFilter('pandemicPhase', e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#166534] focus:outline-none"
            >
              <option value="all">All Phases (2018–2024)</option>
              {PANDEMIC_PHASES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {showDateControls && (
            <>
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wide text-[#6B7280] mb-1">
                  Start Quarter
                </label>
                <select
                  value={filters.startDateId}
                  onChange={(e) => updateFilter('startDateId', Number(e.target.value))}
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#166534] focus:outline-none"
                >
                  {DATES.map((d) => (
                    <option key={d.date_id} value={d.date_id}>
                      {d.year_quarter}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1 min-w-0">
                  <label className="block text-[10px] font-medium uppercase tracking-wide text-[#6B7280] mb-1">
                    End Quarter
                  </label>
                  <select
                    value={filters.endDateId}
                    onChange={(e) => updateFilter('endDateId', Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#166534] focus:outline-none"
                  >
                    {DATES.map((d) => (
                      <option key={d.date_id} value={d.date_id}>
                        {d.year_quarter}
                      </option>
                    ))}
                  </select>
                </div>

                {filtersActive && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    title="Reset all filters"
                    className="rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] p-1.5 text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827] shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
