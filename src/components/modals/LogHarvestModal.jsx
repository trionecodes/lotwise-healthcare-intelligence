import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';

const CATEGORIES = [
  'Vine Crops',
  'Tropical Fruit',
  'Nightshades',
  'Alliums',
  'Root Crops',
  'Leafy Greens',
];

const CHAMBERS = [
  { label: 'Cold Room A', temp: '4.1°C', rh: '92% RH' },
  { label: 'Cold Room B', temp: '7.4°C', rh: '89% RH' },
  { label: 'Ripening Bay 1', temp: '14.5°C', rh: '88% RH' },
  { label: 'Dry Store 1', temp: '8.2°C', rh: '70% RH' },
  { label: 'Dry Store 3', temp: '8.4°C', rh: '65% RH' },
];

export function LogHarvestModal() {
  const { activeModal, setActiveModal, logHarvestBatch } = useApp();
  const isOpen = activeModal?.type === 'logHarvest';

  const [name, setName] = useState('Heirloom Tomatoes');
  const [lotId, setLotId] = useState('HT-421');
  const [category, setCategory] = useState('Vine Crops');
  const [quantityKg, setQuantityKg] = useState('540');
  const [pricePerKg, setPricePerKg] = useState('3.20');
  const [shelfLifeHours, setShelfLifeHours] = useState('96');
  const [chamber, setChamber] = useState('Cold Room A');
  const [plot, setPlot] = useState('North Plot');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || Number(quantityKg) <= 0) return;
    const ch = CHAMBERS.find((c) => c.label === chamber) || CHAMBERS[0];
    logHarvestBatch({
      name,
      lotId,
      category,
      quantityKg,
      pricePerKg,
      shelfLifeHours,
      storageChamber: ch.label,
      storageTemp: ch.temp,
      storageHumidity: ch.rh,
      plot,
    });
    setActiveModal(null);
  };

  return (
    <Modal
      open={isOpen}
      onClose={() => setActiveModal(null)}
      title="Log Harvest Batch"
      subtitle="Record incoming harvest intake into active cold-storage inventory"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Produce Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] text-[#111827] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Batch / Lot ID
            </label>
            <input
              type="text"
              required
              value={lotId}
              onChange={(e) => setLotId(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] text-[#111827] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Crop Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-[13px] text-[#111827] focus:border-[#166534] focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Harvest Origin Plot
            </label>
            <input
              type="text"
              value={plot}
              onChange={(e) => setPlot(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] text-[#111827] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Quantity (kg)
            </label>
            <input
              type="number"
              min="1"
              required
              value={quantityKg}
              onChange={(e) => setQuantityKg(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] text-[#111827] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Wholesale Price ($/kg)
            </label>
            <input
              type="number"
              step="0.05"
              min="0.1"
              required
              value={pricePerKg}
              onChange={(e) => setPricePerKg(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] text-[#111827] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Storage Chamber
            </label>
            <select
              value={chamber}
              onChange={(e) => setChamber(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-[13px] text-[#111827] focus:border-[#166534] focus:outline-none"
            >
              {CHAMBERS.map((ch) => (
                <option key={ch.label} value={ch.label}>
                  {ch.label} ({ch.temp})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Est. Shelf Life (hours)
            </label>
            <input
              type="number"
              min="12"
              required
              value={shelfLifeHours}
              onChange={(e) => setShelfLifeHours(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] text-[#111827] focus:border-[#166534] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F3F4F6]">
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-[12px] font-medium text-[#374151] hover:bg-[#F9FAFB]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#166534] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#14532D]"
          >
            Log Batch to Inventory
          </button>
        </div>
      </form>
    </Modal>
  );
}
