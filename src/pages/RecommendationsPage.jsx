import React from 'react';
import { KpiStrip } from '../components/ui/KpiStrip';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useApp } from '../context/AppContext';

export function RecommendationsPage() {
  const { recommendations, toggleRecommendationCompleted } = useApp();

  const openRecs = recommendations.filter((r) => !r.completed);
  const totalBenefit = openRecs.reduce((s, r) => s + r.benefitAmount, 0);
  const totalWasteKg = openRecs.reduce((s, r) => s + r.wastePreventedKg, 0);

  const kpiItems = [
    {
      label: 'Open Recommendations',
      value: `${openRecs.length} actions`,
    },
    {
      label: 'Est. Financial Benefit',
      value: `$${totalBenefit.toLocaleString()}`,
      valueTone: 'success',
    },
    {
      label: 'Est. Waste Prevented',
      value: `${totalWasteKg.toLocaleString()} kg`,
    },
  ];

  return (
    <div className="space-y-5">
      <KpiStrip items={kpiItems} />

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] px-5 py-3.5">
          <h2 className="text-[14px] font-semibold text-[#111827]">
            Prioritized Operational Queue
          </h2>
          <span className="text-[11px] text-[#6B7280]">
            Ranked by urgency &amp; dollar impact
          </span>
        </div>

        <div className="divide-y divide-[#F3F4F6]">
          {recommendations.map((rec, idx) => (
            <div
              key={rec.id}
              className={`flex flex-col md:flex-row md:items-center justify-between gap-4 px-5 py-4 transition-colors ${
                rec.completed ? 'bg-[#FAFAFA] opacity-75' : 'bg-white'
              }`}
            >
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge tone={rec.tagTone}>{rec.tag}</Badge>
                  <h3
                    className={`text-[13px] font-semibold ${
                      rec.completed ? 'line-through text-[#6B7280]' : 'text-[#111827]'
                    }`}
                  >
                    {rec.title}
                  </h3>
                </div>
                <p className="text-[12px] text-[#4B5563] leading-relaxed">
                  <span className="font-medium text-[#374151]">Why:</span> {rec.why}
                </p>
                <div className="text-[12px] font-medium text-[#15803D]">
                  Expected benefit: {rec.expectedBenefit}
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleRecommendationCompleted(rec.id)}
                className={`rounded-lg px-3.5 py-2 text-[12px] font-medium transition-colors shrink-0 self-start md:self-center ${
                  rec.completed
                    ? 'border border-[#D1FAE5] bg-[#ECFDF5] text-[#15803D]'
                    : idx === 0
                      ? 'bg-[#166534] text-white hover:bg-[#14532D]'
                      : 'border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F9FAFB]'
                }`}
              >
                {rec.completed ? 'Completed ✓' : 'Mark as Completed'}
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
