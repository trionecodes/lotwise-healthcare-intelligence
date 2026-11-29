import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';

export function LogSupplyLotModal() {
  const { activeModal, setActiveModal, logSupplyLot } = useApp();
  const isOpen = activeModal?.type === 'logSupplyLot';

  const [name, setName] = useState('Monoclonal Antibody Infusions');
  const [lotId, setLotId] = useState('SUP-614');
  const [category, setCategory] = useState('Biologics & Cold Chain');
  const [quantity, setQuantity] = useState('180');
  const [unitLabel, setUnitLabel] = useState('vials');
  const [unitCostUsd, setUnitCostUsd] = useState('85');
  const [expiryHours, setExpiryHours] = useState('72');
  const [storageLocation, setStorageLocation] = useState('Cold Room A · 4.1°C');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || Number(quantity) <= 0) return;
    logSupplyLot({
      name,
      lotId,
      category,
      quantity,
      unitLabel,
      unitCostUsd,
      expiryHours,
      storageLocation,
    });
    setActiveModal(null);
  };

  return (
    <Modal
      open={isOpen}
      onClose={() => setActiveModal(null)}
      title="Log Demonstration Supply Lot"
      subtitle="Illustrative workflow only — does not modify challenge CSV metrics"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Supply Item Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Demo Lot ID
            </label>
            <input
              type="text"
              required
              value={lotId}
              onChange={(e) => setLotId(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            >
              <option>Biologics &amp; Cold Chain</option>
              <option>Blood &amp; Plasma Products</option>
              <option>Endocrine Therapeutics</option>
              <option>Surgical Consumables</option>
              <option>Critical Care Fluids</option>
              <option>Protective Equipment</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Storage Vault / Room
            </label>
            <input
              type="text"
              value={storageLocation}
              onChange={(e) => setStorageLocation(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Quantity
            </label>
            <input
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Unit Label
            </label>
            <input
              type="text"
              required
              value={unitLabel}
              onChange={(e) => setUnitLabel(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Unit Cost (USD)
            </label>
            <input
              type="number"
              step="0.5"
              min="1"
              required
              value={unitCostUsd}
              onChange={(e) => setUnitCostUsd(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Hours Until Expiry / Re-validation
            </label>
            <input
              type="number"
              min="12"
              required
              value={expiryHours}
              onChange={(e) => setExpiryHours(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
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
            Add Demo Lot
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function AdjustSupplyModal() {
  const { activeModal, setActiveModal, adjustSupplyStock } = useApp();
  const isOpen = activeModal?.type === 'adjustSupply';
  const lot = activeModal?.lot;

  const [mode, setMode] = useState('remove');
  const [qty, setQty] = useState('25');
  const [reason, setReason] = useState('Expiry quarantine / audit');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!lot) return;
    const val = Math.abs(Number(qty) || 0);
    if (!val) return;
    adjustSupplyStock(lot.id, mode === 'add' ? val : -val, reason);
    setActiveModal(null);
  };

  return (
    <Modal
      open={isOpen}
      onClose={() => setActiveModal(null)}
      title={`Adjust Demo Stock · #${lot?.id || ''}`}
      subtitle={lot ? `${lot.name} (${lot.availableUnits} ${lot.unitLabel} on hand)` : ''}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode('remove')}
            className={`rounded-lg border px-3 py-2 text-[12px] font-medium ${
              mode === 'remove'
                ? 'border-[#166534] bg-[#EAF7EF] text-[#166534]'
                : 'border-[#E5E7EB] text-[#374151]'
            }`}
          >
            Deduct (-)
          </button>
          <button
            type="button"
            onClick={() => setMode('add')}
            className={`rounded-lg border px-3 py-2 text-[12px] font-medium ${
              mode === 'add'
                ? 'border-[#166534] bg-[#EAF7EF] text-[#166534]'
                : 'border-[#E5E7EB] text-[#374151]'
            }`}
          >
            Replenish (+)
          </button>
        </div>
        <div>
          <label className="block text-[12px] font-medium text-[#374151] mb-1">
            Units ({lot?.unitLabel || 'units'})
          </label>
          <input
            type="number"
            min="1"
            required
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-[#374151] mb-1">
            Reason
          </label>
          <input
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F3F4F6]">
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-[12px] font-medium text-[#374151]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#166534] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#14532D]"
          >
            Apply Demo Adjustment
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function AllocateSupplyModal() {
  const { activeModal, setActiveModal, allocateSupplyLot } = useApp();
  const isOpen = activeModal?.type === 'allocateSupply';
  const lot = activeModal?.lot;

  const [facility, setFacility] = useState('Regional Trauma ICU');
  const [qty, setQty] = useState('40');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!lot) return;
    allocateSupplyLot(lot.id, facility, qty);
    setActiveModal(null);
  };

  return (
    <Modal
      open={isOpen}
      onClose={() => setActiveModal(null)}
      title={`Allocate Demo Lot · #${lot?.id || ''}`}
      subtitle="Illustrative hospital transfer before expiry threshold"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-[#374151] mb-1">
            Receiving Clinical Site
          </label>
          <select
            value={facility}
            onChange={(e) => setFacility(e.target.value)}
            className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
          >
            <option>Regional Trauma ICU</option>
            <option>North Metro Outpatient Clinic</option>
            <option>Elective Surgical Pavilion</option>
            <option>Community Vaccination Hub</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-medium text-[#374151] mb-1">
            Quantity to Transfer ({lot?.unitLabel || 'units'})
          </label>
          <input
            type="number"
            min="1"
            max={lot?.availableUnits || 1000}
            required
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F3F4F6]">
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-[12px] font-medium text-[#374151]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#166534] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#14532D]"
          >
            Confirm Demo Transfer
          </button>
        </div>
      </form>
    </Modal>
  );
}
