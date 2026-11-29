import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { KpiStrip } from '../components/ui/KpiStrip';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge, statusToTone } from '../components/ui/Badge';
import { RevenueBarChart } from '../components/ui/Charts';
import { useApp } from '../context/AppContext';

export function SalesManagementPage() {
  const {
    timeframe,
    timeframeMetrics,
    salesByProduce,
    transactions,
    setActiveModal,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState('All');

  const kpiItems = [
    {
      label: `Gross Revenue (${timeframe})`,
      value: `$${timeframeMetrics.salesTotal.toLocaleString()}`,
      delta: timeframeMetrics.salesDelta,
      deltaTone: 'success',
    },
    {
      label: `Sales Volume (${timeframe})`,
      value: `${timeframeMetrics.salesVolumeKg.toLocaleString()} kg`,
      subtext: `${timeframeMetrics.ordersFulfilled} orders fulfilled`,
    },
    {
      label: 'Avg. Order Value',
      value: `$${timeframeMetrics.avgOrderValue.toFixed(2)}`,
      delta: `${timeframeMetrics.marginLabel} margin`,
      deltaTone: 'success',
    },
  ];

  const filteredTx = useMemo(() => {
    if (statusFilter === 'All') return transactions;
    return transactions.filter((t) => t.status === statusFilter);
  }, [transactions, statusFilter]);

  return (
    <div className="space-y-5">
      <KpiStrip items={kpiItems} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5">
          <CardHeader
            title="Daily Revenue Trend"
            subtitle="Completed wholesale and retail dispatches (USD)"
            right={
              <button
                type="button"
                onClick={() => setActiveModal({ type: 'addSale' })}
                className="inline-flex items-center gap-1 rounded-lg bg-[#166534] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#14532D] transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Sale
              </button>
            }
          />
          <div className="mt-4">
            <RevenueBarChart data={timeframeMetrics.dailyRevenueBars} />
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <CardHeader title="Sales by Produce" />
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[11px] font-medium text-[#6B7280]">
                  <th className="py-2 pr-2">Produce</th>
                  <th className="py-2 px-2 text-right">Volume</th>
                  <th className="py-2 pl-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
                {salesByProduce.map((row) => (
                  <tr key={row.produce}>
                    <td className="py-3 pr-2 font-semibold text-[#111827]">
                      {row.produce}
                    </td>
                    <td className="py-3 px-2 text-right text-[#4B5563] tabular-nums whitespace-nowrap">
                      {row.volumeKg.toLocaleString()} kg
                    </td>
                    <td className="py-3 pl-2 text-right font-semibold text-[#111827] tabular-nums whitespace-nowrap">
                      ${Math.round(row.revenue).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <CardHeader
          title="Transaction Records"
          right={
            <div className="flex items-center gap-3 flex-wrap">
              <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-white p-0.5">
                {['All', 'Settled', 'In Transit'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      statusFilter === st
                        ? 'bg-[#F3F4F6] text-[#111827]'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-[#6B7280]">
                Showing latest {filteredTx.length} invoices
              </span>
            </div>
          }
        />

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[11px] font-medium text-[#6B7280]">
                <th className="py-2.5 pr-3">Invoice</th>
                <th className="py-2.5 px-3">Buyer</th>
                <th className="py-2.5 px-3">Items</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
              {filteredTx.map((tx) => (
                <tr key={tx.invoice} className="hover:bg-[#F9FAFB] transition-colors">
                  <td className="py-3.5 pr-3 font-semibold text-[#111827] whitespace-nowrap">
                    {tx.invoice}
                  </td>
                  <td className="py-3.5 px-3 text-[#374151]">{tx.buyer}</td>
                  <td className="py-3.5 px-3 text-[#4B5563]">{tx.items}</td>
                  <td className="py-3.5 px-3 text-right font-semibold text-[#111827] tabular-nums whitespace-nowrap">
                    ${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <Badge tone={statusToTone(tx.status)}>{tx.status}</Badge>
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
