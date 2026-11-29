/**
 * ILLUSTRATIVE DEMONSTRATION DATA ONLY
 * -------------------------------------------------------------------------
 * The 10Alytics Track 1 Health challenge CSVs (country.csv, date.csv,
 * fact_health_performance.csv, workforce.csv) do NOT contain hospital supply
 * lot numbers, expiry dates, stock levels, or procurement waste records.
 *
 * This module contains clearly labelled synthetic demonstration data so the
 * LOTWISE "Supply & Waste Intelligence" workflow can illustrate cold-chain lot
 * tracking, expiry triage, and allocation actions alongside the real challenge
 * analytics without fabricating findings on the challenge dataset.
 */

export const INITIAL_SUPPLY_LOTS = [
  {
    id: 'SUP-408',
    name: 'mRNA Vaccine Cold-Chain Batch',
    category: 'Biologics & Cold Chain',
    availableUnits: 420,
    unitLabel: 'vials',
    arrivalDate: 'Nov 24',
    receivedDate: 'Nov 24, 2026',
    expiryLabel: '36h left',
    expiryHours: 36,
    unitCostUsd: 18.5,
    status: 'Urgent',
    storageLocation: 'Pharmacy Cold Vault B · 2.8°C (Excursion +0.8°C)',
    riskNote:
      'Illustrative demo: Cold Vault B logged a +0.8°C drift overnight; 420 vials require priority clinic redistribution within 36h.',
    recommendedAction: 'Redistribute to High-Throughput Clinics',
  },
  {
    id: 'SUP-312',
    name: 'Platelet Concentrate Units (O-Neg)',
    category: 'Blood & Plasma Products',
    availableUnits: 95,
    unitLabel: 'units',
    arrivalDate: 'Nov 25',
    receivedDate: 'Nov 25, 2026',
    expiryLabel: '48h left',
    expiryHours: 48,
    unitCostUsd: 210.0,
    status: 'Urgent',
    storageLocation: 'Blood Bank Agitator 1 · 22.0°C',
    riskNote:
      'Illustrative demo: Short 5-day platelet shelf life reaching 48h threshold; transfer surplus to Trauma Hub ER.',
    recommendedAction: 'Route to Trauma & Surgical Hub',
  },
  {
    id: 'SUP-219',
    name: 'Insulin Glargine 100 IU/mL Pens',
    category: 'Endocrine Therapeutics',
    availableUnits: 640,
    unitLabel: 'pens',
    arrivalDate: 'Nov 22',
    receivedDate: 'Nov 22, 2026',
    expiryLabel: '4.0d left',
    expiryHours: 96,
    unitCostUsd: 24.0,
    status: 'Monitor',
    storageLocation: 'Cold Room A · 4.1°C · 60% RH',
    riskNote:
      'Illustrative demo: Approaching regional clinic replenishment cycle; queue for outpatient dispensary dispatch.',
    recommendedAction: 'Queue Outpatient Dispatch',
  },
  {
    id: 'SUP-415',
    name: 'Sterile Laparoscopic Procedure Kits',
    category: 'Surgical Consumables',
    availableUnits: 310,
    unitLabel: 'kits',
    arrivalDate: 'Nov 19',
    receivedDate: 'Nov 19, 2026',
    expiryLabel: '4.5d left',
    expiryHours: 108,
    unitCostUsd: 68.0,
    status: 'Monitor',
    storageLocation: 'Central Sterile Store 2 · 20.5°C',
    riskNote:
      'Illustrative demo: Sterility seal re-validation window approaching; prioritize for scheduled elective theatres.',
    recommendedAction: 'Assign to Elective Theatres',
  },
  {
    id: 'SUP-104',
    name: 'IV Ringer’s Lactate 1000 mL Bags',
    category: 'Critical Care Fluids',
    availableUnits: 2400,
    unitLabel: 'bags',
    arrivalDate: 'Nov 12',
    receivedDate: 'Nov 12, 2026',
    expiryLabel: '21d left',
    expiryHours: 504,
    unitCostUsd: 4.2,
    status: 'Optimal',
    storageLocation: 'General Pharmacy Store 3 · 19.0°C',
    riskNote: 'Illustrative demo: Ambient storage within specification; buffer stock adequate.',
    recommendedAction: null,
  },
  {
    id: 'SUP-502',
    name: 'N95 Particulate Respirator Packs',
    category: 'Protective Equipment',
    availableUnits: 4800,
    unitLabel: 'packs',
    arrivalDate: 'Nov 08',
    receivedDate: 'Nov 08, 2026',
    expiryLabel: '45d left',
    expiryHours: 1080,
    unitCostUsd: 11.5,
    status: 'Optimal',
    storageLocation: 'Dry Logistics Annex 1 · 45% RH',
    riskNote: 'Illustrative demo: Stock rotation FIFO active; no expiry risk.',
    recommendedAction: null,
  },
];

export const INITIAL_SUPPLY_ACTIVITY = [
  {
    id: 'sa-1',
    item: 'mRNA Vaccine Cold-Chain Batch',
    lotId: '#SUP-408',
    action: 'Demo temp variance (+0.8°C)',
    tone: 'danger',
    quantity: '420 vials',
    when: '18m ago',
  },
  {
    id: 'sa-2',
    item: 'IV Ringer’s Lactate 1000 mL Bags',
    lotId: '#SUP-104',
    action: 'Demo ward replenishment',
    tone: 'neutral',
    quantity: '-320 bags',
    when: '1h ago',
  },
  {
    id: 'sa-3',
    item: 'Platelet Concentrate Units (O-Neg)',
    lotId: '#SUP-312',
    action: 'Demo expiry alert (<48h)',
    tone: 'warning',
    quantity: '95 units',
    when: '2h ago',
  },
  {
    id: 'sa-4',
    item: 'Insulin Glargine 100 IU/mL Pens',
    lotId: '#SUP-219',
    action: 'Demo intake logged',
    tone: 'success',
    quantity: '+640 pens',
    when: '4h ago',
  },
];
