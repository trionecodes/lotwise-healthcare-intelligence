import React, { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Search } from 'lucide-react';
import { KpiStrip } from '../components/ui/KpiStrip';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge, statusToTone } from '../components/ui/Badge';
import { useApp } from '../context/AppContext';

export function SupplyWastePage() {
  const {
    supplyLots,
    selectedSupplyId,
    setSelectedSupplyId,
    supplyActivity,
    setActiveModal,
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const counts = useMemo(
    () => ({
      All: supplyLots.length,
      Urgent: supplyLots.filter((i) => i.status === 'Urgent').length,
      Monitor: supplyLots.filter((i) => i.status === 'Monitor').length,
      Optimal: supplyLots.filter((i) => i.status === 'Optimal').length,
    }),
    [supplyLots]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return supplyLots.filter((item) => {
      const okStatus = statusFilter === 'All' || item.status === statusFilter;
      const okSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return okStatus && okSearch;
    });
  }, [supplyLots, search, statusFilter]);

  const selectedLot =
    supplyLots.find((i) => i.id === selectedSupplyId) || filtered[0] || supplyLots[0];

  const kpiItems = [
    {
      label: 'Demo Expiring Lots (< 48h)',
      labelTone: 'danger',
      topRight: <Badge tone="warning">Demo Only</Badge>,
      value: `${counts.Urgent} lots`,
      subtext: 'Illustrative cold-chain & blood product triage',
    },
    {
      label: 'Demo Monitored Lots (2–6d)',
      labelTone: 'warning',
      topRight: <Badge tone="warning">Demo Only</Badge>,
      value: `${counts.Monitor} lots`,
      subtext: 'Illustrative outpatient & theatre rotation queue',
    },
    {
      label: 'Demo Optimal Buffer (> 6d)',
      labelTone: 'success',
      topRight: <Badge tone="warning">Demo Only</Badge>,
      value: `${counts.Optimal} lots`,
      subtext: 'Illustrative FIFO ambient & PPE stock',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Explicit Demonstration Data Disclosure */}
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 flex items-start gap-3">
        <AlertTriangle className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" />
        <div className="text-[12px] text-[#92400E] leading-relaxed">
          <strong className="font-semibold">
            Illustrative Operational Demonstration Interface (Non-Challenge Data):
          </strong>{' '}
          The supplied 10Alytics challenge CSVs (<code className="font-mono">country.csv</code>,{' '}
          <code className="font-mono">date.csv</code>,{' '}
          <code className="font-mono">fact_health_performance.csv</code>,{' '}
          <code className="font-mono">workforce.csv</code>) do not contain supply lot
          numbers, expiry dates, stock levels, or wastage records. All supply lots,
          allocations, and alerts shown below are illustrative synthetic workflows only and
          do not report findings from the challenge dataset.
        </div>
      </div>

      <KpiStrip items={kpiItems} />

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
          <div className="relative w-full sm:max-w-[290px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search demo supply item or lot..."
              className="w-full rounded-lg border border-[#E5E7EB] bg-white pl-8.5 pr-3 py-1.5 text-[12px] text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#166534] focus:outline-none"
            />
          </div>

          <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-white p-0.5 self-start overflow-x-auto max-w-full">
            {['All', 'Urgent', 'Monitor', 'Optimal'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-md px-2.5 py-1 text-[12px] font-medium whitespace-nowrap transition-colors ${
                  statusFilter === tab
                    ? 'bg-[#F3F4F6] text-[#111827]'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                {tab} ({counts[tab]})
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveModal({ type: 'logSupplyLot' })}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#111827] hover:bg-[#F9FAFB] shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Log Demo Lot
        </button>
      </div>

      {/* Table + Selected Lot Detail */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <Card className="xl:col-span-8 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-[11px] font-medium text-[#6B7280]">
                  <th className="py-3 pl-5 pr-3">Medical Supply Lot (Demo)</th>
                  <th className="py-3 px-3 text-right">Available</th>
                  <th className="py-3 px-3">Received</th>
                  <th className="py-3 px-3">Expiry Window</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedSupplyId(item.id)}
                    className={`cursor-pointer transition-colors ${
                      selectedLot?.id === item.id ? 'bg-[#F8FAF8]' : 'hover:bg-[#F9FAFB]'
                    }`}
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="font-semibold text-[#111827]">{item.name}</div>
                      <div className="text-[11px] text-[#6B7280]">
                        {item.category} · #{item.id}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-semibold tabular-nums whitespace-nowrap">
                      {item.availableUnits.toLocaleString()} {item.unitLabel}
                    </td>
                    <td className="py-3.5 px-3 text-[#4B5563] whitespace-nowrap">
                      {item.arrivalDate}
                    </td>
                    <td className="py-3.5 px-3 font-medium whitespace-nowrap">
                      {item.expiryLabel}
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
                      <button
                        type="button"
                        onClick={() =>
                          setActiveModal({ type: 'allocateSupply', lot: item })
                        }
                        className="text-[12px] font-medium text-[#166534] hover:underline"
                      >
                        Allocate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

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
                  {selectedLot.availableUnits.toLocaleString()} {selectedLot.unitLabel}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6B7280]">Demo Unit Cost</div>
                <div className="mt-1 text-[14px] font-semibold text-[#111827] tabular-nums">
                  ${selectedLot.unitCostUsd.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6B7280]">Received</div>
                <div className="mt-1 text-[13px] font-medium text-[#111827]">
                  {selectedLot.receivedDate}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6B7280]">Expiry Window</div>
                <div className="mt-1 text-[13px] font-medium text-[#111827]">
                  {selectedLot.expiryHours} hours
                </div>
              </div>
            </div>

            <div className="py-4 border-b border-[#F3F4F6] space-y-2">
              <div>
                <div className="text-[11px] text-[#6B7280]">Storage Environment</div>
                <div className="mt-0.5 text-[12px] font-medium text-[#111827]">
                  {selectedLot.storageLocation}
                </div>
              </div>
              <p className="text-[11px] text-[#4B5563] leading-relaxed">
                {selectedLot.riskNote}
              </p>
            </div>

            <div className="pt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setActiveModal({ type: 'adjustSupply', lot: selectedLot })
                }
                className="rounded-lg bg-[#166534] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#14532D]"
              >
                Adjust Stock
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveModal({ type: 'allocateSupply', lot: selectedLot })
                }
                className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[12px] font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                Allocate Lot
              </button>
            </div>
          </Card>
        )}
      </div>

      {/* Demo Activity Ledger */}
      <Card className="p-5">
        <CardHeader
          title="Illustrative Supply Activity Log"
          subtitle="Tracks demonstration adjustments and allocations made in this browser session"
          right={<Badge tone="warning">Demonstration Only</Badge>}
        />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[11px] font-medium text-[#6B7280]">
                <th className="py-2 pr-3">Supply Item</th>
                <th className="py-2 px-3">Event</th>
                <th className="py-2 px-3 text-right">Quantity</th>
                <th className="py-2 pl-3 text-right">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
              {supplyActivity.slice(0, 6).map((row) => (
                <tr key={row.id}>
                  <td className="py-2.5 pr-3">
                    <span className="font-semibold text-[#111827]">{row.item}</span>{' '}
                    <span className="text-[11px] text-[#6B7280]">{row.lotId}</span>
                  </td>
                  <td className="py-2.5 px-3 text-[#4B5563]">{row.action}</td>
                  <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                    {row.quantity}
                  </td>
                  <td className="py-2.5 pl-3 text-right text-[#6B7280]">{row.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
