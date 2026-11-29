import React from 'react';
import { KpiStrip } from '../components/ui/KpiStrip';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { LossRateLineChart } from '../components/ui/Charts';
import { LOSS_RATE_SERIES } from '../data/mockData';
import { useApp } from '../context/AppContext';

export function SustainabilityPage() {
  const { recommendations } = useApp();

  const extraSavedKg = recommendations
    .filter((r) => r.completed)
    .reduce((s, r) => s + r.wastePreventedKg, 0);
  const extraSavedDollars = recommendations
    .filter((r) => r.completed)
    .reduce((s, r) => s + r.benefitAmount, 0);

  const kpiItems = [
    {
      label: 'Food Waste Avoided (30d)',
      topRight: <Badge tone="success">Verified</Badge>,
      value: `${(3420 + extraSavedKg).toLocaleString()} kg`,
      subtext: 'Confirmed via completed markdowns & dispatches',
    },
    {
      label: 'Losses Prevented (30d)',
      topRight: <Badge tone="neutral">Estimated</Badge>,
      value: `$${(8940 + extraSavedDollars).toLocaleString()}`,
      subtext: 'Projected wholesale value saved vs. baseline',
    },
    {
      label: 'Inventory Efficiency',
      topRight: <Badge tone="success">Verified</Badge>,
      value: '97.6%',
      subtext: '2.4% spoilage rate (down from 6.1%)',
    },
  ];

  return (
    <div className="space-y-5">
      <KpiStrip items={kpiItems} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5">
          <CardHeader
            title="Monthly Food-Loss Rate Trend"
            subtitle="Percentage of perishable inventory lost to spoilage (verified ledger)"
          />
          <div className="mt-2.5 text-[12px] font-medium text-[#15803D]">
            Target: &lt; 3.0%
          </div>
          <div className="mt-2">
            <LossRateLineChart data={LOSS_RATE_SERIES} />
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 flex flex-col justify-between">
          <div>
            <Badge tone="success">SDG 12.3 Alignment</Badge>
            <h2 className="mt-3 text-[15px] font-semibold text-[#111827]">
              Responsible Consumption &amp; Production
            </h2>
            <p className="mt-1.5 text-[12px] text-[#4B5563] leading-relaxed">
              UN SDG Target 12.3 aims to halve per-capita food waste and reduce post-harvest
              supply-chain losses by 2030.
            </p>
          </div>

          <div className="mt-5 divide-y divide-[#F3F4F6] border-t border-[#F3F4F6] text-[12px]">
            <div className="flex items-center justify-between py-3">
              <span className="text-[#4B5563]">Post-harvest loss reduction (YoY)</span>
              <span className="font-semibold text-[#15803D] tabular-nums">-60.6%</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#4B5563]">Est. CO₂e emissions avoided</span>
              <span className="font-semibold text-[#111827] tabular-nums">6.5 tons</span>
            </div>
            <div className="flex items-center justify-between py-3 pb-0">
              <span className="text-[#4B5563]">Audit status</span>
              <span className="font-medium text-[#111827]">Internal ledger · Q4</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
