import React, { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';

export function AddSaleModal() {
  const { activeModal, setActiveModal, inventory, createSale } = useApp();
  const isOpen = activeModal?.type === 'addSale';

  const [buyer, setBuyer] = useState('FreshMart Regional');
  const [lotId, setLotId] = useState(inventory[0]?.id || 'RM-408');
  const [quantityKg, setQuantityKg] = useState('150');
  const [pricePerKg, setPricePerKg] = useState('2.85');
  const [status, setStatus] = useState('Settled');

  useEffect(() => {
    if (!isOpen) return;
    const preselected = activeModal?.lot || inventory[0];
    if (preselected) {
      setLotId(preselected.id);
      setPricePerKg(String(preselected.pricePerKg));
      setQuantityKg(String(Math.min(150, preselected.availableKg || 100)));
    }
  }, [isOpen, activeModal, inventory]);

  const selectedLot = inventory.find((i) => i.id === lotId);

  const handleLotChange = (newId) => {
    setLotId(newId);
    const found = inventory.find((i) => i.id === newId);
    if (found) setPricePerKg(String(found.pricePerKg));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!buyer.trim() || Number(quantityKg) <= 0) return;
    createSale({
      buyer,
      lotId,
      quantityKg,
      pricePerKg,
      status,
    });
    setActiveModal(null);
  };

  const totalAmount = (Number(quantityKg || 0) * Number(pricePerKg || 0)).toFixed(2);

  return (
    <Modal
      open={isOpen}
      onClose={() => setActiveModal(null)}
      title="Create Wholesale Sale"
      subtitle="Dispatch produce from inventory and generate an invoice record"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Buyer / Account Name
            </label>
            <input
              type="text"
              required
              value={buyer}
              onChange={(e) => setBuyer(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Produce Lot
            </label>
            <select
              value={lotId}
              onChange={(e) => handleLotChange(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            >
              {inventory.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} (#{item.id}) — {item.availableKg.toLocaleString()} kg avail
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Quantity (kg)
            </label>
            <input
              type="number"
              min="1"
              max={selectedLot?.availableKg || 10000}
              required
              value={quantityKg}
              onChange={(e) => setQuantityKg(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Unit Price ($/kg)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.1"
              required
              value={pricePerKg}
              onChange={(e) => setPricePerKg(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Fulfillment Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            >
              <option value="Settled">Settled</option>
              <option value="In Transit">In Transit</option>
            </select>
          </div>

          <div className="flex flex-col justify-end">
            <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2">
              <div className="text-[11px] text-[#6B7280]">Invoice Total</div>
              <div className="text-[15px] font-semibold text-[#111827] tabular-nums">
                ${Number(totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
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
            Record Sale
          </button>
        </div>
      </form>
    </Modal>
  );
}
