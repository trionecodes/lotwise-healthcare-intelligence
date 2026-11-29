import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';

export function AdjustStockModal() {
  const { activeModal, setActiveModal, adjustStock } = useApp();
  const isOpen = activeModal?.type === 'adjustStock';
  const lot = activeModal?.lot;

  const [mode, setMode] = useState('remove');
  const [amount, setAmount] = useState('50');
  const [reason, setReason] = useState('Quality cull / sorting');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!lot) return;
    const qty = Math.abs(Number(amount) || 0);
    if (qty === 0) return;
    adjustStock(lot.id, mode === 'add' ? qty : -qty, reason);
    setActiveModal(null);
  };

  return (
    <Modal
      open={isOpen}
      onClose={() => setActiveModal(null)}
      title={`Adjust Stock · #${lot?.id || ''}`}
      subtitle={lot ? `${lot.name} · Current stock ${lot.availableKg.toLocaleString()} kg` : ''}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode('remove')}
            className={`rounded-lg border px-3 py-2 text-[12px] font-medium transition-colors ${
              mode === 'remove'
                ? 'border-[#166534] bg-[#EAF7EF] text-[#166534]'
                : 'border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]'
            }`}
          >
            Deduct Stock (-)
          </button>
          <button
            type="button"
            onClick={() => setMode('add')}
            className={`rounded-lg border px-3 py-2 text-[12px] font-medium transition-colors ${
              mode === 'add'
                ? 'border-[#166534] bg-[#EAF7EF] text-[#166534]'
                : 'border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]'
            }`}
          >
            Add Stock (+)
          </button>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#374151] mb-1">
            Quantity (kg)
          </label>
          <input
            type="number"
            min="1"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#374151] mb-1">
            Adjustment Reason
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
            className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-[12px] font-medium text-[#374151] hover:bg-[#F9FAFB]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#166534] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#14532D]"
          >
            Apply Adjustment
          </button>
        </div>
      </form>
    </Modal>
  );
}
