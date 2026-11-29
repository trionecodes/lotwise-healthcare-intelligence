import countryCsv from '../../data/country.csv?raw';
import dateCsv from '../../data/date.csv?raw';
import perfCsv from '../../data/fact_health_performance.csv?raw';
import workforceCsv from '../../data/workforce.csv?raw';

function parseCsv(rawText) {
  const clean = rawText.replace(/^\uFEFF/, '').trim();
  if (!clean) return [];
  const lines = clean.split(/\r?\n/);
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const cols = line.split(',');
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = cols[j] !== undefined ? cols[j].trim() : '';
    }
    rows.push(obj);
  }
  return rows;
}

const rawCountries = parseCsv(countryCsv).map((r) => ({
  country_id: Number(r.country_id),
  iso3: r.iso3,
  country_name: r.country_name,
  who_region: r.who_region,
  income_group: r.income_group,
  is_oecd_member: r.is_oecd_member === 'TRUE',
  is_eu_member: r.is_eu_member === 'TRUE',
  healthcare_model: r.healthcare_model,
  population_millions: Number(r.population_millions),
}));

const rawDates = parseCsv(dateCsv).map((r) => ({
  date_id: Number(r.date_id),
  quarter_start_date: r.quarter_start_date,
  quarter_end_date: r.quarter_end_date,
  year: Number(r.year),
  quarter: Number(r.quarter),
  year_quarter: r.year_quarter,
  uk_fiscal_year: r.uk_fiscal_year,
  pandemic_phase: r.pandemic_phase,
  is_acute_pandemic: r.is_acute_pandemic === 'TRUE',
}));

const rawPerf = parseCsv(perfCsv).map((r) => ({
  perf_id: Number(r.perf_id),
  system_id: Number(r.system_id),
  country_id: Number(r.country_id),
  date_id: Number(r.date_id),
  beds_per_1000: Number(r.beds_per_1000),
  icu_occupancy_pct: Number(r.icu_occupancy_pct),
  ed_4hr_pct: Number(r.ed_4hr_pct),
  elective_wait_weeks: Number(r.elective_wait_weeks),
  excess_mortality_per_100k: Number(r.excess_mortality_per_100k),
  mortality_per_1000: Number(r.mortality_per_1000),
  readmission_30d_pct: Number(r.readmission_30d_pct),
  avg_length_of_stay_days: Number(r.avg_length_of_stay_days),
  cardiovascular_prevalence_pct: Number(r.cardiovascular_prevalence_pct),
  diabetes_prevalence_pct: Number(r.diabetes_prevalence_pct),
  cancer_incidence_per_100k: Number(r.cancer_incidence_per_100k),
  respiratory_illness_pct: Number(r.respiratory_illness_pct),
  health_spend_per_capita_usd: Number(r.health_spend_per_capita_usd),
}));

const rawWorkforce = parseCsv(workforceCsv).map((r) => ({
  workforce_id: Number(r.workforce_id),
  system_id: Number(r.system_id),
  country_id: Number(r.country_id),
  date_id: Number(r.date_id),
  survey_year: Number(r.survey_year),
  doctors_per_1000: Number(r.doctors_per_1000),
  nurses_per_1000: Number(r.nurses_per_1000),
  vacancy_rate_pct: Number(r.vacancy_rate_pct),
  burnout_index: Number(r.burnout_index),
  international_recruit_pct: Number(r.international_recruit_pct),
}));

export const COUNTRIES = rawCountries;
export const DATES = rawDates;
export const FACT_PERFORMANCE = rawPerf;
export const FACT_WORKFORCE = rawWorkforce;

export const COUNTRY_MAP = new Map(COUNTRIES.map((c) => [c.country_id, c]));
export const DATE_MAP = new Map(DATES.map((d) => [d.date_id, d]));

export const WHO_REGIONS = Array.from(new Set(COUNTRIES.map((c) => c.who_region)));
export const INCOME_GROUPS = [
  'High income',
  'Upper middle income',
  'Lower middle income',
  'Low income',
];
export const PANDEMIC_PHASES = [
  'Pre-Pandemic',
  'Acute Pandemic',
  'Recovery',
  'Post-Pandemic',
];

export const DATASET_META = {
  countryCount: COUNTRIES.length,
  dateCount: DATES.length,
  perfRowCount: FACT_PERFORMANCE.length,
  workforceRowCount: FACT_WORKFORCE.length,
  regionCount: new Set(FACT_PERFORMANCE.map((r) => r.system_id)).size,
  disclaimer:
    'Synthetic Challenge Dataset (2018 Q1–2024 Q4): Country reference attributes are drawn from public sources, while all health system performance, workforce, and spending values are simulated for the 10Alytics Track 1 Health training scenario. Do not cite as real-world clinical or national statistics.',
};
