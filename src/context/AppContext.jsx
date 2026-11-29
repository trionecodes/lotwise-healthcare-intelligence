import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  COUNTRIES,
  DATASET_META,
  DATE_MAP,
  DATES,
} from '../data/healthData';
import {
  INITIAL_SUPPLY_ACTIVITY,
  INITIAL_SUPPLY_LOTS,
} from '../data/supplyDemoData';
import {
  aggregateCountryScorecard,
  aggregatePerfByPhase,
  aggregatePerfByQuarter,
  aggregateWorkforceByYear,
  computeDiseaseTrends,
  computePandemicShockByCountry,
  computeUkVsEuSeries,
  computeVacancyBurnoutCorrelation,
  DEFAULT_FILTERS,
  filterPerformanceFacts,
  filterWorkforceFacts,
  generateEvidenceRecommendations,
  mean,
} from '../utils/healthAnalytics';
import { downloadCsv } from '../utils/exportCsv';

const AppContext = createContext(null);

export const PAGE_IDS = {
  OVERVIEW: 'overview',
  CAPACITY: 'capacity',
  WORKFORCE: 'workforce',
  SPENDING: 'spending',
  SUPPLY: 'supply',
  DECISION: 'decision',
  SETTINGS: 'settings',
};

const DEFAULT_THRESHOLDS = {
  icuCriticalPct: '85',
  ed4hrTargetPct: '80',
  vacancyAlertPct: '12',
  burnoutAlertIndex: '70',
  showSyntheticBanner: true,
  includeCaveatsInCsv: true,
};

function computeExpiryLabel(hours) {
  if (hours <= 48) return `${hours}h left`;
  const days = hours / 24;
  if (days < 10) return `${days.toFixed(1)}d left`;
  return `${Math.round(days)}d left`;
}

function computeLotStatus(hours) {
  if (hours <= 48) return 'Urgent';
  if (hours <= 144) return 'Monitor';
  return 'Optimal';
}

export function AppProvider({ children }) {
  const [activePage, setActivePage] = useState(PAGE_IDS.OVERVIEW);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [toast, setToast] = useState(null);

  // Supply & Waste Demonstration Module State (explicitly separated from challenge CSVs)
  const [supplyLots, setSupplyLots] = useState(INITIAL_SUPPLY_LOTS);
  const [selectedSupplyId, setSelectedSupplyId] = useState(INITIAL_SUPPLY_LOTS[0].id);
  const [supplyActivity, setSupplyActivity] = useState(INITIAL_SUPPLY_ACTIVITY);

  // Methodology & Workspace Alert Thresholds
  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS);
  const [savedSnapshot, setSavedSnapshot] = useState(JSON.stringify(DEFAULT_THRESHOLDS));

  const showToast = (message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
    setTimeout(() => {
      setToast((current) => (current && current.message === message ? null : current));
    }, 3400);
  };

  const updateFilter = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'whoRegion' || key === 'incomeGroup') {
        // Reset country selection if it no longer matches region/income filters
        if (next.countryId !== 'all') {
          const c = COUNTRIES.find((x) => x.country_id === Number(next.countryId));
          if (
            !c ||
            (next.whoRegion !== 'all' && c.who_region !== next.whoRegion) ||
            (next.incomeGroup !== 'all' && c.income_group !== next.incomeGroup)
          ) {
            next.countryId = 'all';
          }
        }
      }
      if (key === 'startDateId' && Number(value) > next.endDateId) {
        next.endDateId = Number(value);
      }
      if (key === 'endDateId' && Number(value) < next.startDateId) {
        next.startDateId = Number(value);
      }
      return next;
    });
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    showToast('Filters reset to full 2018 Q1–2024 Q4 global cohort');
  };

  const filtersActive = useMemo(
    () =>
      filters.countryId !== 'all' ||
      filters.whoRegion !== 'all' ||
      filters.incomeGroup !== 'all' ||
      filters.pandemicPhase !== 'all' ||
      filters.startDateId !== 1 ||
      filters.endDateId !== 28,
    [filters]
  );

  // Separate fact-table filtering & independent aggregation (never raw-joined!)
  const perfRows = useMemo(() => filterPerformanceFacts(filters), [filters]);
  const wfRows = useMemo(() => filterWorkforceFacts(filters), [filters]);

  const quarterlyPerf = useMemo(() => aggregatePerfByQuarter(perfRows), [perfRows]);
  const phasePerf = useMemo(() => aggregatePerfByPhase(perfRows), [perfRows]);
  const countryScorecard = useMemo(
    () => aggregateCountryScorecard(perfRows, wfRows),
    [perfRows, wfRows]
  );
  const yearlyWorkforce = useMemo(() => aggregateWorkforceByYear(wfRows), [wfRows]);
  const vacancyBurnoutCorr = useMemo(
    () => computeVacancyBurnoutCorrelation(wfRows),
    [wfRows]
  );
  const pandemicShockCountries = useMemo(
    () => computePandemicShockByCountry(filters),
    [filters]
  );
  const ukVsEuSeries = useMemo(() => computeUkVsEuSeries(filters), [filters]);
  const diseaseTrends = useMemo(() => computeDiseaseTrends(perfRows), [perfRows]);

  const evidenceRecommendations = useMemo(
    () => generateEvidenceRecommendations(perfRows, wfRows, countryScorecard),
    [perfRows, wfRows, countryScorecard]
  );

  const summaryKpis = useMemo(() => {
    return {
      perfRowsCount: perfRows.length,
      wfRowsCount: wfRows.length,
      countriesCount: countryScorecard.length,
      icuOccupancy: mean(perfRows, 'icu_occupancy_pct'),
      ed4hr: mean(perfRows, 'ed_4hr_pct'),
      electiveWait: mean(perfRows, 'elective_wait_weeks'),
      excessMortality: mean(perfRows, 'excess_mortality_per_100k'),
      bedsPer1000: mean(perfRows, 'beds_per_1000'),
      spendPerCapita: mean(perfRows, 'health_spend_per_capita_usd'),
      respiratoryPct: mean(perfRows, 'respiratory_illness_pct'),
      doctorsPer1000: mean(wfRows, 'doctors_per_1000'),
      nursesPer1000: mean(wfRows, 'nurses_per_1000'),
      vacancyRate: mean(wfRows, 'vacancy_rate_pct'),
      burnoutIndex: mean(wfRows, 'burnout_index'),
    };
  }, [perfRows, wfRows, countryScorecard]);

  const criticalAlerts = useMemo(() => {
    const icuLimit = Number(thresholds.icuCriticalPct) || 85;
    const edLimit = Number(thresholds.ed4hrTargetPct) || 80;
    const vacLimit = Number(thresholds.vacancyAlertPct) || 12;
    const burnLimit = Number(thresholds.burnoutAlertIndex) || 70;

    const alerts = [];
    for (const c of countryScorecard) {
      if (c.icu_occupancy_pct >= icuLimit - 4) {
        alerts.push({
          id: `al-icu-${c.country_id}`,
          country: c.country_name,
          iso3: c.iso3,
          metric: `ICU Occupancy ${c.icu_occupancy_pct.toFixed(1)}%`,
          detail: `${c.beds_per_1000.toFixed(2)} beds/1,000 · ${c.who_region}`,
          tone: c.icu_occupancy_pct >= icuLimit ? 'danger' : 'warning',
          page: PAGE_IDS.CAPACITY,
        });
      }
      if (c.ed_4hr_pct < edLimit - 8) {
        alerts.push({
          id: `al-ed-${c.country_id}`,
          country: c.country_name,
          iso3: c.iso3,
          metric: `ED 4-hr ${c.ed_4hr_pct.toFixed(1)}%`,
          detail: `Elective wait ${c.elective_wait_weeks.toFixed(1)} wks`,
          tone: c.ed_4hr_pct < edLimit - 14 ? 'danger' : 'warning',
          page: PAGE_IDS.CAPACITY,
        });
      }
      if (
        c.burnout_index !== null &&
        (c.burnout_index >= burnLimit - 3 || c.vacancy_rate_pct >= vacLimit)
      ) {
        alerts.push({
          id: `al-wf-${c.country_id}`,
          country: c.country_name,
          iso3: c.iso3,
          metric: `Burnout ${c.burnout_index.toFixed(1)} · Vacancy ${c.vacancy_rate_pct.toFixed(1)}%`,
          detail: `${c.nurses_per_1000.toFixed(2)} nurses/1,000`,
          tone: c.burnout_index >= burnLimit ? 'danger' : 'warning',
          page: PAGE_IDS.WORKFORCE,
        });
      }
    }
    return alerts.slice(0, 6);
  }, [countryScorecard, thresholds]);

  // Supply Demo Actions
  const logSupplyLot = (lot) => {
    const newId =
      lot.lotId?.trim().replace(/^#/, '') ||
      `SUP-${Math.floor(600 + Math.random() * 350)}`;
    const hours = Number(lot.expiryHours) || 120;
    const newItem = {
      id: newId,
      name: lot.name.trim(),
      category: lot.category,
      availableUnits: Number(lot.quantity),
      unitLabel: lot.unitLabel || 'units',
      arrivalDate: 'Nov 29',
      receivedDate: 'Nov 29, 2026',
      expiryLabel: computeExpiryLabel(hours),
      expiryHours: hours,
      unitCostUsd: Number(lot.unitCostUsd) || 15,
      status: computeLotStatus(hours),
      storageLocation: lot.storageLocation,
      riskNote: `Illustrative demo: Newly logged medical supply lot stored at ${lot.storageLocation}.`,
      recommendedAction: hours <= 48 ? 'Prioritize Clinical Allocation' : 'Monitor Cold-Chain',
    };
    setSupplyLots((prev) => [newItem, ...prev]);
    setSelectedSupplyId(newItem.id);
    setSupplyActivity((prev) => [
      {
        id: `sa-${Date.now()}`,
        item: newItem.name,
        lotId: `#${newItem.id}`,
        action: 'Demo intake logged',
        tone: 'success',
        quantity: `+${newItem.availableUnits} ${newItem.unitLabel}`,
        when: 'Just now',
      },
      ...prev,
    ]);
    showToast(`Logged demonstration supply lot #${newItem.id}`);
  };

  const adjustSupplyStock = (lotId, delta, reason) => {
    let target = null;
    setSupplyLots((prev) =>
      prev.map((item) => {
        if (item.id !== lotId) return item;
        target = item;
        return {
          ...item,
          availableUnits: Math.max(0, item.availableUnits + delta),
        };
      })
    );
    if (target) {
      const sign = delta >= 0 ? '+' : '';
      setSupplyActivity((prev) => [
        {
          id: `sa-${Date.now()}`,
          item: target.name,
          lotId: `#${lotId}`,
          action: `Demo: ${reason || 'Allocation adjustment'}`,
          tone: delta < 0 ? 'neutral' : 'success',
          quantity: `${sign}${delta} ${target.unitLabel}`,
          when: 'Just now',
        },
        ...prev,
      ]);
      showToast(`Updated demo stock for #${lotId} (${sign}${delta} ${target.unitLabel})`);
    }
  };

  const allocateSupplyLot = (lotId, facility, quantity) => {
    const qty = Number(quantity) || 0;
    if (qty <= 0) return;
    adjustSupplyStock(lotId, -qty, `Allocated to ${facility}`);
  };

  const settingsDirty = useMemo(
    () => JSON.stringify(thresholds) !== savedSnapshot,
    [thresholds, savedSnapshot]
  );

  const saveSettings = () => {
    setSavedSnapshot(JSON.stringify(thresholds));
    showToast('Threshold & methodology preferences saved');
  };

  const resetSettings = () => {
    setThresholds(DEFAULT_THRESHOLDS);
    setSavedSnapshot(JSON.stringify(DEFAULT_THRESHOLDS));
    showToast('Restored default operational alert thresholds');
  };

  const exportCurrentPageCsv = () => {
    if (activePage === PAGE_IDS.SUPPLY) {
      downloadCsv(
        'lotwise-supply-demo-illustrative.csv',
        ['Notice', 'Lot ID', 'Supply Item', 'Category', 'Available', 'Unit', 'Expiry Window', 'Status', 'Storage'],
        supplyLots.map((s) => [
          'ILLUSTRATIVE DEMO DATA ONLY',
          `#${s.id}`,
          s.name,
          s.category,
          s.availableUnits,
          s.unitLabel,
          s.expiryLabel,
          s.status,
          s.storageLocation,
        ])
      );
      showToast('Exported illustrative supply demo CSV');
      return;
    }

    if (activePage === PAGE_IDS.WORKFORCE) {
      downloadCsv(
        'lotwise-workforce-country-summary.csv',
        ['ISO3', 'Country', 'WHO Region', 'Doctors / 1,000', 'Nurses / 1,000', 'Vacancy (%)', 'Burnout (0-100)', 'Intl Recruit (%)'],
        countryScorecard.map((c) => [
          c.iso3,
          c.country_name,
          c.who_region,
          c.doctors_per_1000?.toFixed(2) ?? '',
          c.nurses_per_1000?.toFixed(2) ?? '',
          c.vacancy_rate_pct?.toFixed(1) ?? '',
          c.burnout_index?.toFixed(1) ?? '',
          c.international_recruit_pct?.toFixed(1) ?? '',
        ])
      );
      showToast('Exported aggregated workforce CSV');
      return;
    }

    downloadCsv(
      'lotwise-country-health-performance.csv',
      [
        'ISO3',
        'Country',
        'WHO Region',
        'Income Group',
        'ICU Occupancy (%)',
        'ED 4-Hr (%)',
        'Elective Wait (wks)',
        'Excess Mortality (/100k)',
        'Spend / Capita (USD)',
        'Beds / 1,000',
      ],
      countryScorecard.map((c) => [
        c.iso3,
        c.country_name,
        c.who_region,
        c.income_group,
        c.icu_occupancy_pct.toFixed(1),
        c.ed_4hr_pct.toFixed(1),
        c.elective_wait_weeks.toFixed(1),
        c.excess_mortality_per_100k.toFixed(1),
        Math.round(c.health_spend_per_capita_usd),
        c.beds_per_1000.toFixed(2),
      ])
    );
    showToast('Exported aggregated country performance CSV');
  };

  const activeScopeSummary = useMemo(() => {
    const startLabel = DATE_MAP.get(filters.startDateId)?.year_quarter || '2018 Q1';
    const endLabel = DATE_MAP.get(filters.endDateId)?.year_quarter || '2024 Q4';
    const countryLabel =
      filters.countryId === 'all'
        ? `${countryScorecard.length} Countries`
        : COUNTRIES.find((c) => c.country_id === Number(filters.countryId))?.country_name ||
          'Selected Country';
    return {
      title: countryLabel,
      subtitle:
        filters.pandemicPhase === 'all'
          ? `${startLabel} – ${endLabel}`
          : `${filters.pandemicPhase} · ${startLabel}–${endLabel}`,
    };
  }, [filters, countryScorecard.length]);

  const value = {
    activePage,
    setActivePage,
    filters,
    updateFilter,
    resetFilters,
    filtersActive,
    activeScopeSummary,
    mobileNavOpen,
    setMobileNavOpen,
    activeModal,
    setActiveModal,
    toast,
    showToast,
    datasetMeta: DATASET_META,
    perfRows,
    wfRows,
    quarterlyPerf,
    phasePerf,
    countryScorecard,
    yearlyWorkforce,
    vacancyBurnoutCorr,
    pandemicShockCountries,
    ukVsEuSeries,
    diseaseTrends,
    evidenceRecommendations,
    summaryKpis,
    criticalAlerts,
    supplyLots,
    selectedSupplyId,
    setSelectedSupplyId,
    supplyActivity,
    logSupplyLot,
    adjustSupplyStock,
    allocateSupplyLot,
    thresholds,
    setThresholds,
    settingsDirty,
    saveSettings,
    resetSettings,
    exportCurrentPageCsv,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
