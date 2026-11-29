import React from 'react';
import { KpiStrip } from '../components/ui/KpiStrip';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { PAGE_IDS, useApp } from '../context/AppContext';

export function FreshnessMonitorPage() {
  const {
    inventory,
    applyMarkdown,
    setActivePage,
    setSelectedLotId,
    setActiveModal,
    showToast,
  } = useApp();

  const urgentLots = inventory.filter((i) => i.status === 'Urgent');
  const monitorLots = inventory.filter((i) => i.status === 'Monitor');
  const optimalLots = inventory.filter((i) => i.status === 'Optimal');

  const highRiskKg = urgentLots.reduce((s, i) => s + i.availableKg, 0);
  const modRiskKg = monitorLots.reduce((s, i) => s + i.availableKg, 0);
  const optimalKg = optimalLots.reduce((s, i) => s + i.availableKg, 0);

  const kpiItems = [
    {
      label: 'High Risk (< 48 hours)',
      labelTone: 'danger',
      value: `${highRiskKg.toLocaleString()} kg`,
      subtext: `${urgentLots.length} active lots`,
    },
    {
      label: 'Moderate Risk (2–5 days)',
      labelTone: 'warning',
      value: `${modRiskKg.toLocaleString()} kg`,
      subtext: `${monitorLots.length} active lots`,
    },
    {
      label: 'Optimal (> 5 days)',
      labelTone: 'success',
      value: `${optimalKg.toLocaleString()} kg`,
      subtext: `${optimalLots.length} active lots`,
    },
  ];

  const timelineLots = [...inventory]
    .sort((a, b) => a.shelfLifeHours - b.shelfLifeHours)
    .slice(0, 4);

  const getBarMeta = (lot) => {
    const pct = Math.min(92, Math.max(10, (lot.shelfLifeHours / 360) * 100));
    if (lot.status === 'Urgent') {
      return { pct: Math.min(22, Math.max(11, pct)), bar: 'bg-[#DC2626]', text: 'text-[#DC2626]' };
    }
    if (lot.status === 'Monitor') {
      return { pct: Math.max(28, Math.min(48, pct)), bar: 'bg-[#D97706]', text: 'text-[#D97706]' };
    }
    return { pct: Math.max(72, pct), bar: 'bg-[#16A34A]', text: 'text-[#15803D]' };
  };

  return (
    <div className="space-y-5">
      <KpiStrip items={kpiItems} />

      {/* Shelf-Life Decay Timeline */}
      <Card className="p-5">
        <CardHeader
          title="Shelf-Life Decay Timeline"
          subtitle="Estimated remaining usable window across monitored lots"
          right={<span className="text-[11px] text-[#9CA3AF]">0d — 14d+ horizon</span>}
        />

        <div className="mt-4 space-y-3.5">
          {timelineLots.map((lot) => {
            const meta = getBarMeta(lot);
            return (
              <div
                key={lot.id}
                className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLotId(lot.id);
                    setActivePage(PAGE_IDS.INVENTORY);
                  }}
                  className="sm:col-span-3 text-left text-[12px] font-medium text-[#111827] hover:text-[#166534] truncate"
                >
                  {lot.name} (#{lot.id})
                </button>
                <div className="sm:col-span-8 h-2 rounded-full bg-[#F3F4F6] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${meta.bar} transition-all duration-300`}
                    style={{ width: `${meta.pct}%` }}
                  />
                </div>
                <div
                  className={`sm:col-span-1 sm:text-right text-[12px] font-medium tabular-nums ${meta.text}`}
                >
                  {lot.shelfLifeLabel}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Immediate Attention Required */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#FFF5F5] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
            <h2 className="text-[13px] font-semibold text-[#111827]">
              Immediate Attention Required
            </h2>
          </div>
          <span className="text-[12px] font-medium text-[#DC2626]">
            {urgentLots.length} lots
          </span>
        </div>

        <div className="divide-y divide-[#F3F4F6]">
          {urgentLots.map((lot) => (
            <div
              key={lot.id}
              className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-5 py-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[13px] font-semibold text-[#111827]">
                    {lot.name} · #{lot.id}
                  </span>
                  <Badge tone="danger">
                    {lot.shelfLifeHours}h remaining
                  </Badge>
                </div>
                <p className="text-[12px] text-[#4B5563]">
                  <span className="font-medium text-[#374151]">Risk:</span> {lot.riskNote}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                {lot.id === 'RM-408' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => applyMarkdown(lot.id)}
                      className="rounded-lg bg-[#166534] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#14532D] transition-colors"
                    >
                      {lot.markdownApplied ? '15% Markdown Applied ✓' : 'Apply 15% Markdown'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePage(PAGE_IDS.SETTINGS)}
                      className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors"
                    >
                      Inspect Cold Room
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveModal({ type: 'addSale', lot })}
                    className="rounded-lg bg-[#166534] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#14532D] transition-colors"
                  >
                    Schedule Priority Dispatch
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Monitor & Optimal Stock */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-white px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#D97706]" />
            <h2 className="text-[13px] font-semibold text-[#111827]">
              Monitor &amp; Optimal Stock
            </h2>
          </div>
          <span className="text-[12px] text-[#6B7280]">
            {monitorLots.length + optimalLots.length} lots
          </span>
        </div>

        <div className="divide-y divide-[#F3F4F6]">
          {monitorLots.map((lot) => (
            <div
              key={lot.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[13px] font-semibold text-[#111827]">
                    {lot.name} · #{lot.id}
                  </span>
                  <Badge tone="warning">
                    {(lot.shelfLifeHours / 24).toFixed(1)}d remaining
                  </Badge>
                </div>
                <p className="text-[12px] text-[#4B5563]">{lot.riskNote}</p>
              </div>
              <button
                type="button"
                onClick={() => showToast(`Queued ${lot.name} (#${lot.id}) for Tuesday retail route`)}
                className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors self-start sm:self-center shrink-0"
              >
                Queue for Tuesday
              </button>
            </div>
          ))}

          {optimalLots.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[13px] font-semibold text-[#111827]">
                    {optimalLots.map((l) => `${l.name} (#${l.id})`).join(' & ')}
                  </span>
                  <Badge tone="success">14–28d remaining</Badge>
                </div>
                <p className="text-[12px] text-[#4B5563]">
                  {optimalKg.toLocaleString()} kg combined across Dry Stores 1 &amp; 3. Airflow and
                  curing humidity are within target thresholds.
                </p>
              </div>
              <span className="text-[12px] font-medium text-[#15803D] shrink-0">
                No action needed
              </span>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
