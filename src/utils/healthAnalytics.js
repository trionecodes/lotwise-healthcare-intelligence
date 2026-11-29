import {
  COUNTRIES,
  COUNTRY_MAP,
  DATE_MAP,
  DATES,
  FACT_PERFORMANCE,
  FACT_WORKFORCE,
  INCOME_GROUPS,
  PANDEMIC_PHASES,
  WHO_REGIONS,
} from '../data/healthData';

export const DEFAULT_FILTERS = {
  countryId: 'all',
  whoRegion: 'all',
  incomeGroup: 'all',
  pandemicPhase: 'all',
  startDateId: 1,
  endDateId: 28,
};

export function mean(rows, field) {
  if (!rows.length) return 0;
  let sum = 0;
  for (let i = 0; i < rows.length; i++) {
    sum += rows[i][field];
  }
  return sum / rows.length;
}

export function getMatchingCountryIds(filters) {
  const ids = new Set();
  for (const c of COUNTRIES) {
    if (filters.countryId !== 'all' && c.country_id !== Number(filters.countryId)) {
      continue;
    }
    if (filters.whoRegion !== 'all' && c.who_region !== filters.whoRegion) {
      continue;
    }
    if (filters.incomeGroup !== 'all' && c.income_group !== filters.incomeGroup) {
      continue;
    }
    ids.add(c.country_id);
  }
  return ids;
}

export function getMatchingDateIds(filters) {
  const ids = new Set();
  for (const d of DATES) {
    if (d.date_id < filters.startDateId || d.date_id > filters.endDateId) continue;
    if (filters.pandemicPhase !== 'all' && d.pandemic_phase !== filters.pandemicPhase) {
      continue;
    }
    ids.add(d.date_id);
  }
  return ids;
}

/**
 * Filter quarterly fact_health_performance independently.
 */
export function filterPerformanceFacts(filters) {
  const cIds = getMatchingCountryIds(filters);
  const dIds = getMatchingDateIds(filters);
  return FACT_PERFORMANCE.filter(
    (row) => cIds.has(row.country_id) && dIds.has(row.date_id)
  );
}

/**
 * Filter annual Q4 workforce survey independently.
 * Matches survey_year against matching quarters' years (since workforce date_id is always Q4 of survey_year).
 */
export function filterWorkforceFacts(filters) {
  const cIds = getMatchingCountryIds(filters);
  const dIds = getMatchingDateIds(filters);
  const allowedYears = new Set();
  for (const dId of dIds) {
    const d = DATE_MAP.get(dId);
    if (d) allowedYears.add(d.year);
  }
  return FACT_WORKFORCE.filter(
    (row) => cIds.has(row.country_id) && allowedYears.has(row.survey_year)
  );
}

/**
 * Aggregate fact_health_performance by quarter (date_id).
 */
export function aggregatePerfByQuarter(perfRows) {
  const buckets = new Map();
  for (const row of perfRows) {
    let arr = buckets.get(row.date_id);
    if (!arr) {
      arr = [];
      buckets.set(row.date_id, arr);
    }
    arr.push(row);
  }
  return Array.from(buckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([dateId, rows]) => {
      const d = DATE_MAP.get(dateId);
      return {
        date_id: dateId,
        year_quarter: d.year_quarter,
        year: d.year,
        quarter: d.quarter,
        pandemic_phase: d.pandemic_phase,
        count: rows.length,
        icu_occupancy_pct: mean(rows, 'icu_occupancy_pct'),
        ed_4hr_pct: mean(rows, 'ed_4hr_pct'),
        elective_wait_weeks: mean(rows, 'elective_wait_weeks'),
        excess_mortality_per_100k: mean(rows, 'excess_mortality_per_100k'),
        respiratory_illness_pct: mean(rows, 'respiratory_illness_pct'),
        readmission_30d_pct: mean(rows, 'readmission_30d_pct'),
        beds_per_1000: mean(rows, 'beds_per_1000'),
        health_spend_per_capita_usd: mean(rows, 'health_spend_per_capita_usd'),
      };
    });
}

/**
 * Aggregate fact_health_performance by pandemic phase (respecting active country/date filters).
 */
export function aggregatePerfByPhase(perfRows) {
  const buckets = new Map(PANDEMIC_PHASES.map((p) => [p, []]));
  for (const row of perfRows) {
    const d = DATE_MAP.get(row.date_id);
    if (d && buckets.has(d.pandemic_phase)) {
      buckets.get(d.pandemic_phase).push(row);
    }
  }
  return PANDEMIC_PHASES.map((phase) => {
    const rows = buckets.get(phase);
    return {
      phase,
      count: rows.length,
      icu_occupancy_pct: mean(rows, 'icu_occupancy_pct'),
      ed_4hr_pct: mean(rows, 'ed_4hr_pct'),
      elective_wait_weeks: mean(rows, 'elective_wait_weeks'),
      excess_mortality_per_100k: mean(rows, 'excess_mortality_per_100k'),
      respiratory_illness_pct: mean(rows, 'respiratory_illness_pct'),
      health_spend_per_capita_usd: mean(rows, 'health_spend_per_capita_usd'),
      readmission_30d_pct: mean(rows, 'readmission_30d_pct'),
      avg_length_of_stay_days: mean(rows, 'avg_length_of_stay_days'),
    };
  }).filter((p) => p.count > 0);
}

/**
 * Aggregate fact_health_performance and workforce SEPARATELY by country_id,
 * then combine country-level aggregated metrics by country_id (zero raw row cross-joins).
 */
export function aggregateCountryScorecard(perfRows, wfRows) {
  const perfByCountry = new Map();
  for (const row of perfRows) {
    let arr = perfByCountry.get(row.country_id);
    if (!arr) {
      arr = [];
      perfByCountry.set(row.country_id, arr);
    }
    arr.push(row);
  }

  const wfByCountry = new Map();
  for (const row of wfRows) {
    let arr = wfByCountry.get(row.country_id);
    if (!arr) {
      arr = [];
      wfByCountry.set(row.country_id, arr);
    }
    arr.push(row);
  }

  const results = [];
  for (const [countryId, pRows] of perfByCountry.entries()) {
    const c = COUNTRY_MAP.get(countryId);
    const wRows = wfByCountry.get(countryId) || [];
    results.push({
      country_id: countryId,
      iso3: c.iso3,
      country_name: c.country_name,
      who_region: c.who_region,
      income_group: c.income_group,
      is_eu_member: c.is_eu_member,
      is_oecd_member: c.is_oecd_member,
      healthcare_model: c.healthcare_model,
      population_millions: c.population_millions,
      perfCount: pRows.length,
      wfCount: wRows.length,
      beds_per_1000: mean(pRows, 'beds_per_1000'),
      icu_occupancy_pct: mean(pRows, 'icu_occupancy_pct'),
      ed_4hr_pct: mean(pRows, 'ed_4hr_pct'),
      elective_wait_weeks: mean(pRows, 'elective_wait_weeks'),
      excess_mortality_per_100k: mean(pRows, 'excess_mortality_per_100k'),
      readmission_30d_pct: mean(pRows, 'readmission_30d_pct'),
      health_spend_per_capita_usd: mean(pRows, 'health_spend_per_capita_usd'),
      cardiovascular_prevalence_pct: mean(pRows, 'cardiovascular_prevalence_pct'),
      diabetes_prevalence_pct: mean(pRows, 'diabetes_prevalence_pct'),
      cancer_incidence_per_100k: mean(pRows, 'cancer_incidence_per_100k'),
      doctors_per_1000: wRows.length ? mean(wRows, 'doctors_per_1000') : null,
      nurses_per_1000: wRows.length ? mean(wRows, 'nurses_per_1000') : null,
      vacancy_rate_pct: wRows.length ? mean(wRows, 'vacancy_rate_pct') : null,
      burnout_index: wRows.length ? mean(wRows, 'burnout_index') : null,
      international_recruit_pct: wRows.length ? mean(wRows, 'international_recruit_pct') : null,
    });
  }
  return results;
}

/**
 * Aggregate workforce facts by survey_year independently.
 */
export function aggregateWorkforceByYear(wfRows) {
  const buckets = new Map();
  for (const row of wfRows) {
    let arr = buckets.get(row.survey_year);
    if (!arr) {
      arr = [];
      buckets.set(row.survey_year, arr);
    }
    arr.push(row);
  }
  return Array.from(buckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, rows]) => ({
      year,
      count: rows.length,
      doctors_per_1000: mean(rows, 'doctors_per_1000'),
      nurses_per_1000: mean(rows, 'nurses_per_1000'),
      vacancy_rate_pct: mean(rows, 'vacancy_rate_pct'),
      burnout_index: mean(rows, 'burnout_index'),
      international_recruit_pct: mean(rows, 'international_recruit_pct'),
    }));
}

/**
 * Pearson correlation r between vacancy_rate_pct and burnout_index across region-year rows.
 */
export function computeVacancyBurnoutCorrelation(wfRows) {
  const n = wfRows.length;
  if (n < 2) return { r: 0, slope: 0, intercept: 0, n };
  const meanX = mean(wfRows, 'vacancy_rate_pct');
  const meanY = mean(wfRows, 'burnout_index');
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (const row of wfRows) {
    const dx = row.vacancy_rate_pct - meanX;
    const dy = row.burnout_index - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const r = denX && denY ? num / Math.sqrt(denX * denY) : 0;
  const slope = denX ? num / denX : 0;
  const intercept = meanY - slope * meanX;
  return { r, slope, intercept, n };
}

/**
 * Pre-Pandemic vs Acute Pandemic ICU & Elective Wait shift by country (for Capacity module).
 */
export function computePandemicShockByCountry(filters) {
  const cIds = getMatchingCountryIds(filters);
  const preBuckets = new Map();
  const acuteBuckets = new Map();
  const postBuckets = new Map();

  for (const row of FACT_PERFORMANCE) {
    if (!cIds.has(row.country_id)) continue;
    const d = DATE_MAP.get(row.date_id);
    if (!d) continue;
    const target =
      d.pandemic_phase === 'Pre-Pandemic'
        ? preBuckets
        : d.pandemic_phase === 'Acute Pandemic'
          ? acuteBuckets
          : d.pandemic_phase === 'Post-Pandemic'
            ? postBuckets
            : null;
    if (!target) continue;
    let arr = target.get(row.country_id);
    if (!arr) {
      arr = [];
      target.set(row.country_id, arr);
    }
    arr.push(row);
  }

  const out = [];
  for (const cId of cIds) {
    const c = COUNTRY_MAP.get(cId);
    const pre = preBuckets.get(cId) || [];
    const acute = acuteBuckets.get(cId) || [];
    const post = postBuckets.get(cId) || [];
    if (!pre.length || !acute.length) continue;
    const preIcu = mean(pre, 'icu_occupancy_pct');
    const acuteIcu = mean(acute, 'icu_occupancy_pct');
    const postIcu = post.length ? mean(post, 'icu_occupancy_pct') : acuteIcu;
    const preWait = mean(pre, 'elective_wait_weeks');
    const acuteWait = mean(acute, 'elective_wait_weeks');
    const postWait = post.length ? mean(post, 'elective_wait_weeks') : acuteWait;
    out.push({
      country_id: cId,
      iso3: c.iso3,
      country_name: c.country_name,
      who_region: c.who_region,
      preIcu,
      acuteIcu,
      postIcu,
      icuDelta: acuteIcu - preIcu,
      preWait,
      acuteWait,
      postWait,
      waitDelta: acuteWait - preWait,
    });
  }
  return out.sort((a, b) => b.icuDelta - a.icuDelta);
}

/**
 * Compute UK vs EU year-by-year spending, elective waits, and vacancy rates (respecting date range).
 */
export function computeUkVsEuSeries(filters) {
  const ukId = 1;
  const euIds = new Set(COUNTRIES.filter((c) => c.is_eu_member).map((c) => c.country_id));

  const dIds = getMatchingDateIds(filters);
  const years = Array.from(new Set(Array.from(dIds).map((id) => DATE_MAP.get(id).year))).sort(
    (a, b) => a - b
  );

  return years.map((year) => {
    const yearDateIds = new Set(
      DATES.filter((d) => d.year === year && dIds.has(d.date_id)).map((d) => d.date_id)
    );
    const ukPerf = FACT_PERFORMANCE.filter(
      (r) => r.country_id === ukId && yearDateIds.has(r.date_id)
    );
    const euPerf = FACT_PERFORMANCE.filter(
      (r) => euIds.has(r.country_id) && yearDateIds.has(r.date_id)
    );
    const ukWf = FACT_WORKFORCE.filter(
      (r) => r.country_id === ukId && r.survey_year === year
    );
    const euWf = FACT_WORKFORCE.filter(
      (r) => euIds.has(r.country_id) && r.survey_year === year
    );

    return {
      year,
      ukSpend: mean(ukPerf, 'health_spend_per_capita_usd'),
      euSpend: mean(euPerf, 'health_spend_per_capita_usd'),
      ukWait: mean(ukPerf, 'elective_wait_weeks'),
      euWait: mean(euPerf, 'elective_wait_weeks'),
      ukVacancy: mean(ukWf, 'vacancy_rate_pct'),
      euVacancy: mean(euWf, 'vacancy_rate_pct'),
      ukBurnout: mean(ukWf, 'burnout_index'),
      euBurnout: mean(euWf, 'burnout_index'),
    };
  });
}

/**
 * Disease burden trends by WHO Region and Cancer incidence by Income Group.
 */
export function computeDiseaseTrends(perfRows) {
  const years = Array.from(
    new Set(perfRows.map((r) => DATE_MAP.get(r.date_id)?.year).filter(Boolean))
  ).sort((a, b) => a - b);

  const byWhoRegion = WHO_REGIONS.map((region) => {
    const rIds = new Set(
      COUNTRIES.filter((c) => c.who_region === region).map((c) => c.country_id)
    );
    const regionRows = perfRows.filter((r) => rIds.has(r.country_id));
    if (!regionRows.length) return null;
    const yearly = years.map((yr) => {
      const yRows = regionRows.filter((r) => DATE_MAP.get(r.date_id)?.year === yr);
      return {
        year: yr,
        cardio: mean(yRows, 'cardiovascular_prevalence_pct'),
        diabetes: mean(yRows, 'diabetes_prevalence_pct'),
      };
    });
    const first = yearly[0];
    const last = yearly[yearly.length - 1];
    return {
      region,
      countryCount: COUNTRIES.filter((c) => c.who_region === region).length,
      cardioAvg: mean(regionRows, 'cardiovascular_prevalence_pct'),
      diabetesAvg: mean(regionRows, 'diabetes_prevalence_pct'),
      cardioChange: last && first ? last.cardio - first.cardio : 0,
      diabetesChange: last && first ? last.diabetes - first.diabetes : 0,
      yearly,
    };
  }).filter(Boolean);

  const byIncomeGroup = INCOME_GROUPS.map((group) => {
    const gIds = new Set(
      COUNTRIES.filter((c) => c.income_group === group).map((c) => c.country_id)
    );
    const groupRows = perfRows.filter((r) => gIds.has(r.country_id));
    if (!groupRows.length) return null;
    const yearly = years.map((yr) => {
      const yRows = groupRows.filter((r) => DATE_MAP.get(r.date_id)?.year === yr);
      return {
        year: yr,
        cancer: mean(yRows, 'cancer_incidence_per_100k'),
      };
    });
    const first = yearly[0];
    const last = yearly[yearly.length - 1];
    return {
      incomeGroup: group,
      cancerAvg: mean(groupRows, 'cancer_incidence_per_100k'),
      cancerFirst: first ? first.cancer : 0,
      cancerLast: last ? last.cancer : 0,
      cancerDelta: last && first ? last.cancer - first.cancer : 0,
      yearly,
    };
  }).filter(Boolean);

  return { years, byWhoRegion, byIncomeGroup };
}

/**
 * Derive evidence-based operational alerts and decision-support recommendations
 * directly from the aggregated filtered datasets.
 */
export function generateEvidenceRecommendations(perfRows, wfRows, countryScorecard) {
  const recs = [];
  if (!perfRows.length) return recs;

  const avgIcu = mean(perfRows, 'icu_occupancy_pct');
  const avgEd4 = mean(perfRows, 'ed_4hr_pct');
  const avgWait = mean(perfRows, 'elective_wait_weeks');
  const avgVac = wfRows.length ? mean(wfRows, 'vacancy_rate_pct') : 0;
  const avgBurnout = wfRows.length ? mean(wfRows, 'burnout_index') : 0;
  const corr = computeVacancyBurnoutCorrelation(wfRows);

  const highIcuCountries = [...countryScorecard]
    .filter((c) => c.icu_occupancy_pct >= 80)
    .sort((a, b) => b.icu_occupancy_pct - a.icu_occupancy_pct);

  const lowEdCountries = [...countryScorecard]
    .filter((c) => c.ed_4hr_pct < 72)
    .sort((a, b) => a.ed_4hr_pct - b.ed_4hr_pct);

  const longWaitCountries = [...countryScorecard]
    .filter((c) => c.elective_wait_weeks >= 14)
    .sort((a, b) => b.elective_wait_weeks - a.elective_wait_weeks);

  const highStrainWorkforce = [...countryScorecard]
    .filter((c) => c.burnout_index !== null && c.burnout_index >= 66)
    .sort((a, b) => b.burnout_index - a.burnout_index);

  recs.push({
    id: 'ds-ed-flow',
    category: 'Acute Flow',
    tone: avgEd4 < 75 ? 'danger' : 'warning',
    title: 'Target Discharge Flow & Triage Buffering to Restore ED 4-Hour Performance',
    supportingMetric: `Filtered ED 4-hr compliance averages ${avgEd4.toFixed(1)}% (${lowEdCountries.length} country cohorts below 72% threshold${lowEdCountries[0] ? `, lowest: ${lowEdCountries[0].country_name} at ${lowEdCountries[0].ed_4hr_pct.toFixed(1)}%` : ''}).`,
    recommendation:
      'Prioritize same-day discharge coordination and step-down bed transfers in regions where ED 4-hour compliance trails the 80%+ pre-pandemic baseline.',
    caveat:
      'Dataset reports aggregate quarterly ED 4-hour share and average length of stay; patient-level acuity mix is not observed.',
    priority: 'High',
  });

  recs.push({
    id: 'ds-icu-surge',
    category: 'ICU Capacity',
    tone: avgIcu >= 78 ? 'danger' : 'warning',
    title: 'Establish Cross-Regional ICU Escalation Triggers Above 80% Occupancy',
    supportingMetric: `Mean ICU occupancy is ${avgIcu.toFixed(1)}% across ${perfRows.length.toLocaleString()} region-quarters (${highIcuCountries.length} countries averaging ≥ 80%${highIcuCountries[0] ? `; peak: ${highIcuCountries[0].country_name} at ${highIcuCountries[0].icu_occupancy_pct.toFixed(1)}%` : ''}).`,
    recommendation:
      'Trigger flexible surge bed conversion and elective schedule rebalancing before regional ICU occupancy crosses 82–85% sustained thresholds.',
    caveat:
      'Occupancy is a quarterly regional mean; intra-quarter weekly spikes may exceed the quarterly figure.',
    priority: highIcuCountries.length ? 'High' : 'Moderate',
  });

  if (wfRows.length) {
    recs.push({
      id: 'ds-workforce',
      category: 'Workforce Retention',
      tone: avgBurnout >= 65 ? 'danger' : 'warning',
      title: 'Reduce Clinical Post Vacancies to Mitigate Severe Staff Burnout',
      supportingMetric: `Across ${wfRows.length.toLocaleString()} annual Q4 survey observations, vacancy rate averages ${avgVac.toFixed(1)}% and burnout index averages ${avgBurnout.toFixed(1)}/100 (Pearson r = ${corr.r.toFixed(2)}${highStrainWorkforce[0] ? `; highest burnout: ${highStrainWorkforce[0].country_name} at ${highStrainWorkforce[0].burnout_index.toFixed(1)}` : ''}).`,
      recommendation:
        'Pair targeted recruitment with shift-intensity caps in high-vacancy systems rather than relying solely on short-term overtime.',
      caveat:
        'Workforce survey is collected once annually in Q4; correlation (r) indicates association rather than direct causal proof.',
      priority: 'High',
    });
  }

  recs.push({
    id: 'ds-elective',
    category: 'Elective Backlog',
    tone: avgWait >= 13 ? 'warning' : 'success',
    title: 'Dedicate Ring-Fenced Surgical Capacity for High-Wait Systems',
    supportingMetric: `Median elective wait averages ${avgWait.toFixed(1)} weeks (${longWaitCountries.length} countries averaging ≥ 14.0 weeks${longWaitCountries[0] ? `; longest: ${longWaitCountries[0].country_name} at ${longWaitCountries[0].elective_wait_weeks.toFixed(1)} wks` : ''}).`,
    recommendation:
      'Separate planned diagnostic/surgical theatres from acute respiratory surges to prevent renewed backlog growth during recovery cycles.',
    caveat:
      'Wait times reflect median planned treatment weeks and do not disaggregate by specialty (e.g., orthopaedics vs. oncology).',
    priority: avgWait >= 13 ? 'High' : 'Moderate',
  });

  return recs;
}
