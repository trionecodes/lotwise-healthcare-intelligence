import React from 'react';
import { KpiStrip } from '../components/ui/KpiStrip';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ForecastLineChart } from '../components/ui/Charts';
import {
  FORECAST_SERIES,
  PRODUCT_DEMAND_ROWS,
  SEASONAL_PATTERNS,
} from '../data/mockData';

export function DemandForecastPage() {
  const kpiItems = [
    {
      label: 'Predicted Weekly Demand',
      value: '15,240 kg',
      delta: '+10.4% vs last wk',
      deltaTone: 'success',
    },
    {
      label: 'Model Confidence',
      value: '91.8%',
      subtext: '30-day rolling accuracy',
    },
    {
      label: 'Projected Excess Stock',
      value: '640 kg',
      delta: 'Tomatoes & Bananas',
      deltaTone: 'warning',
    },
  ];

  return (
    <div className="space-y-5">
      <KpiStrip items={kpiItems} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5">
          <CardHeader
            title="Historical Sales vs. Predicted Demand"
            subtitle="4-week historical actuals followed by 2-week demand projection (metric tons)"
          />
          <div className="mt-3 flex items-center gap-5 text-[11px] text-[#4B5563]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-3 bg-[#166534]" />
              Historical
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-3 border-t-2 border-dashed border-[#22C55E]" />
              Predicted
            </span>
          </div>
          <div className="mt-3">
            <ForecastLineChart data={FORECAST_SERIES} />
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <CardHeader title="Seasonal Patterns" />
          <div className="mt-4 divide-y divide-[#F3F4F6]">
            {SEASONAL_PATTERNS.map((pattern) => (
              <div key={pattern.title} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#111827]">
                    {pattern.title}
                  </span>
                  <span
                    className={`text-[12px] font-semibold tabular-nums ${
                      pattern.positive ? 'text-[#15803D]' : 'text-[#D97706]'
                    }`}
                  >
                    {pattern.delta}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-[#4B5563] leading-relaxed">
                  {pattern.description}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <CardHeader
          title="Product Demand & Inventory Adjustments"
          right={<span className="text-[11px] text-[#6B7280]">Next 7 days</span>}
        />

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[11px] font-medium text-[#6B7280]">
                <th className="py-2.5 pr-3">Produce</th>
                <th className="py-2.5 px-3 text-right">Current Stock</th>
                <th className="py-2.5 px-3 text-right">Predicted Demand</th>
                <th className="py-2.5 px-3 text-right">Confidence</th>
                <th className="py-2.5 px-3">Risk</th>
                <th className="py-2.5 pl-3 text-right">Suggested Adjustment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
              {PRODUCT_DEMAND_ROWS.map((row) => (
                <tr key={row.produce} className="hover:bg-[#F9FAFB] transition-colors">
                  <td className="py-3.5 pr-3 font-semibold text-[#111827]">
                    {row.produce}
                  </td>
                  <td className="py-3.5 px-3 text-right text-[#374151] tabular-nums whitespace-nowrap">
                    {row.currentStock}
                  </td>
                  <td className="py-3.5 px-3 text-right text-[#374151] tabular-nums whitespace-nowrap">
                    {row.predictedDemand}
                  </td>
                  <td className="py-3.5 px-3 text-right text-[#4B5563] tabular-nums">
                    {row.confidence}
                  </td>
                  <td className="py-3.5 px-3">
                    <Badge tone={row.riskTone}>{row.risk}</Badge>
                  </td>
                  <td className="py-3.5 pl-3 text-right text-[#374151]">
                    {row.adjustment}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
