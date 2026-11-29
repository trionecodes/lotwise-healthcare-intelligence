import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge, statusToTone } from '../components/ui/Badge';
import { useApp } from '../context/AppContext';

export function InventoryPage() {
  const { inventory, selectedLotId, setSelectedLotId, setActiveModal } = useApp();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const counts = useMemo(() => {
    return {
      All: inventory.length,
      Urgent: inventory.filter((i) => i.status === 'Urgent').length,
      Monitor: inventory.filter((i) => i.status === 'Monitor').length,
      Optimal: inventory.filter((i) => i.status === 'Optimal').length,
    };
  }, [inventory]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter((item) => {
      const matchesStatus = filterStatus === 'All' || item.status === filterStatus;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [inventory, search, filterStatus]);

  const selectedLot =
    inventory.find((i) => i.id === selectedLotId) || filtered[0] || inventory[0];

  const shelfColor = (status) => {
    if (status === 'Urgent') return 'text-[#DC2626] font-medium';
    if (status === 'Monitor') return 'text-[#D97706] font-medium';
    return 'text-[#15803D] font-medium';
  };

  return (
    <div className="space-y-4">
      {/* Search, filter tabs, and Add Product */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
          <div className="relative w-full sm:max-w-[290px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search produce or lot ID..."
              className="w-full rounded-lg border border-[#E5E7EB] bg-white pl-8.5 pr-3 py-1.5 text-[12px] text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#166534] focus:outline-none"
            />
          </div>

          <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-white p-0.5 self-start overflow-x-auto max-w-full">
            {['All', 'Urgent', 'Monitor', 'Optimal'].map((tab) => {
              const active = filterStatus === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterStatus(tab)}
                  className={`rounded-md px-2.5 py-1 text-[12px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#F3F4F6] text-[#111827]'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  {tab} ({counts[tab]})
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveModal({ type: 'addProduct' })}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Product
        </button>
      </div>

      {/* Main split table + detail panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <Card className="xl:col-span-8 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-[11px] font-medium text-[#6B7280]">
                  <th className="py-3 pl-5 pr-3">Product</th>
                  <th className="py-3 px-3 text-right">Available</th>
                  <th className="py-3 px-3">Arrival</th>
                  <th className="py-3 px-3">Shelf Life</th>
                  <th className="py-3 px-3 text-right">Price</th>
                  <th className="py-3 px-3">Freshness</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[#6B7280]">
                      No produce lots match your current search or filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => {
                    const isSelected = selectedLot?.id === item.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedLotId(item.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#F8FAF8]' : 'hover:bg-[#F9FAFB]'
                        }`}
                      >
                        <td className="py-3.5 pl-5 pr-3">
                          <div className="font-semibold text-[#111827]">{item.name}</div>
                          <div className="text-[11px] text-[#6B7280]">
                            {item.category} · #{item.id}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-right font-semibold text-[#111827] tabular-nums whitespace-nowrap">
                          {item.availableKg.toLocaleString()} kg
                        </td>
                        <td className="py-3.5 px-3 text-[#4B5563] whitespace-nowrap">
                          {item.arrivalDate}
                        </td>
                        <td
                          className={`py-3.5 px-3 whitespace-nowrap ${shelfColor(
                            item.status
                          )}`}
                        >
                          {item.shelfLifeLabel}
                        </td>
                        <td className="py-3.5 px-3 text-right font-medium text-[#111827] tabular-nums whitespace-nowrap">
                          ${item.pricePerKg.toFixed(2)}/kg
                        </td>
                        <td className="py-3.5 px-3">
                          <Badge tone={statusToTone(item.status)} dot>
                            {item.status}
                          </Badge>
                        </td>
                        <td
                          className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-2.5 text-[12px] font-medium">
                            <button
                              type="button"
                              onClick={() => setSelectedLotId(item.id)}
                              className="text-[#4B5563] hover:text-[#111827]"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveModal({ type: 'editProduct', lot: item })
                              }
                              className="text-[#166534] hover:underline"
                            >
                              Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right detail drawer/card */}
        {selectedLot && (
          <Card className="xl:col-span-4 p-5">
            <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#F3F4F6]">
              <div>
                <h2 className="text-[15px] font-semibold text-[#111827]">
                  {selectedLot.name}
                </h2>
                <p className="mt-0.5 text-[12px] text-[#6B7280]">
                  {selectedLot.category} · #{selectedLot.id}
                </p>
              </div>
              <Badge tone={statusToTone(selectedLot.status)} dot>
                {selectedLot.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4 border-b border-[#F3F4F6]">
              <div>
                <div className="text-[11px] text-[#6B7280]">Available Stock</div>
                <div className="mt-1 text-[14px] font-semibold text-[#111827] tabular-nums">
                  {selectedLot.availableKg.toLocaleString()} kg
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6B7280]">Selling Price</div>
                <div className="mt-1 text-[14px] font-semibold text-[#111827] tabular-nums">
                  ${selectedLot.pricePerKg.toFixed(2)} / kg
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6B7280]">Harvest Date</div>
                <div className="mt-1 text-[13px] font-medium text-[#111827]">
                  {selectedLot.harvestDate}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6B7280]">Est. Shelf Life</div>
                <div className="mt-1 text-[13px] font-medium text-[#111827]">
                  {selectedLot.shelfLifeHours} hours
                </div>
              </div>
            </div>

            <div className="py-4 border-b border-[#F3F4F6]">
              <div className="text-[11px] text-[#6B7280]">Storage Environment</div>
              <div className="mt-1 text-[13px] font-medium text-[#111827]">
                {selectedLot.storageChamber} · {selectedLot.storageTemp} ·{' '}
                {selectedLot.storageHumidity}
              </div>
            </div>

            <div className="pt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setActiveModal({ type: 'adjustStock', lot: selectedLot })
                }
                className="rounded-lg bg-[#166534] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#14532D] transition-colors"
              >
                Adjust Stock
              </button>
              <button
                type="button"
                onClick={() => setActiveModal({ type: 'addSale', lot: selectedLot })}
                className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[12px] font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors"
              >
                Create Sale
              </button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
