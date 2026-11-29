import React, { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';

export function AddProductModal() {
  const { activeModal, setActiveModal, logHarvestBatch, updateProduct } = useApp();
  const isAdd = activeModal?.type === 'addProduct';
  const isEdit = activeModal?.type === 'editProduct';
  const lot = activeModal?.lot;

  const [name, setName] = useState('');
  const [lotId, setLotId] = useState('');
  const [category, setCategory] = useState('Vine Crops');
  const [availableKg, setAvailableKg] = useState('350');
  const [pricePerKg, setPricePerKg] = useState('2.50');
  const [shelfLifeHours, setShelfLifeHours] = useState('96');
  const [storageChamber, setStorageChamber] = useState('Cold Room A');

  useEffect(() => {
    if (isEdit && lot) {
      setName(lot.name);
      setLotId(lot.id);
      setCategory(lot.category);
      setAvailableKg(String(lot.availableKg));
      setPricePerKg(String(lot.pricePerKg));
      setShelfLifeHours(String(lot.shelfLifeHours));
      setStorageChamber(lot.storageChamber);
    } else if (isAdd) {
      setName('');
      setLotId(`LOT-${Math.floor(510 + Math.random() * 400)}`);
      setCategory('Vine Crops');
      setAvailableKg('400');
      setPricePerKg('2.60');
      setShelfLifeHours('144');
      setStorageChamber('Cold Room A');
    }
  }, [isAdd, isEdit, lot]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEdit && lot) {
      updateProduct(lot.id, {
        name: name.trim(),
        category,
        availableKg: Number(availableKg),
        pricePerKg: Number(pricePerKg),
        shelfLifeHours: Number(shelfLifeHours),
        storageChamber,
      });
    } else if (isAdd) {
      logHarvestBatch({
        name,
        lotId,
        category,
        quantityKg: availableKg,
        pricePerKg,
        shelfLifeHours,
        storageChamber,
        plot: 'East Field',
      });
    }
    setActiveModal(null);
  };

  return (
    <Modal
      open={isAdd || isEdit}
      onClose={() => setActiveModal(null)}
      title={isEdit ? `Edit Lot #${lot?.id}` : 'Add Product Lot'}
      subtitle={
        isEdit
          ? 'Update stock parameters, pricing, or storage assignment'
          : 'Register a new produce lot into Valley Ridge Hub inventory'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Product Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Yukon Gold Potatoes"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Lot ID
            </label>
            <input
              type="text"
              required
              disabled={isEdit}
              value={lotId}
              onChange={(e) => setLotId(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] disabled:bg-[#F9FAFB] disabled:text-[#6B7280] focus:border-[#166534] focus:outline-none"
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
              {['Vine Crops', 'Tropical Fruit', 'Nightshades', 'Alliums', 'Root Crops', 'Leafy Greens'].map(
                (c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Storage Chamber
            </label>
            <select
              value={storageChamber}
              onChange={(e) => setStorageChamber(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            >
              {['Cold Room A', 'Cold Room B', 'Ripening Bay 1', 'Dry Store 1', 'Dry Store 3'].map(
                (ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Available Stock (kg)
            </label>
            <input
              type="number"
              min="0"
              required
              value={availableKg}
              onChange={(e) => setAvailableKg(e.target.value)}
              className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Selling Price ($/kg)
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
          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[#374151] mb-1">
              Estimated Remaining Shelf Life (hours)
            </label>
            <input
              type="number"
              min="1"
              required
              value={shelfLifeHours}
              onChange={(e) => setShelfLifeHours(e.target.value)}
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
            {isEdit ? 'Save Lot Changes' : 'Add Product'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
