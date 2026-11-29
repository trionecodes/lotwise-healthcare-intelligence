import React, { useState } from 'react';
import { FilterBar } from '../components/layout/FilterBar';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useApp } from '../context/AppContext';

export function DecisionSupportPage() {
  const { evidenceRecommendations, summaryKpis, vacancyBurnoutCorr } = useApp();

  // Hypothetical What-If Scenario parameters
  const [vacancyReductionPts, setVacancyReductionPts] = useState(2.5);
  const [edFlowGainPts, setEdFlowGainPts] = useState(5.0);
  const [theatreThroughputBoostPct, setTheatreThroughputBoostPct] = useState(12);

  // Transparent associative/hypothetical calculations
  const projectedVacancy = Math.max(2, summaryKpis.vacancyRate - vacancyReductionPts);
  const projectedBurnout = Math.max(
    30,
    summaryKpis.burnoutIndex - vacancyReductionPts * Math.max(0, vacancyBurnoutCorr.slope)
  );
  const projectedEd4hr = Math.min(96, summaryKpis.ed4hr + edFlowGainPts);
  const projectedElectiveWait = Math.max(
    4.0,
    summaryKpis.electiveWait * (1 - theatreThroughputBoostPct / 100)
  );

  return (
    <div className="space-y-5">
      <FilterBar />

      {/* Section 1: Observed Evidence-Based Recommendations */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] px-5 py-3.5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[14px] font-semibold text-[#111827]">
                Evidence-Based Operational Recommendations
              </h2>
              <Badge tone="success">Observed Dataset Patterns</Badge>
            </div>
            <p className="mt-0.5 text-[12px] text-[#6B7280]">
              Dynamically calculated from filtered country, phase, and workforce survey
              records
            </p>
          </div>
          <span className="text-[11px] text-[#6B7280]">
            {evidenceRecommendations.length} board actions
          </span>
        </div>

        <div className="divide-y divide-[#F3F4F6]">
          {evidenceRecommendations.map((rec) => (
            <div key={rec.id} className="px-5 py-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge tone={rec.tone}>{rec.category}</Badge>
                  <h3 className="text-[13px] font-semibold text-[#111827]">
                    {rec.title}
                  </h3>
                </div>
                <Badge tone={rec.priority === 'High' ? 'danger' : 'warning'}>
                  {rec.priority} Priority
                </Badge>
              </div>

              <p className="text-[12px] text-[#111827] bg-[#F9FAFB] rounded-lg px-3 py-2 border border-[#F3F4F6]">
                <strong className="font-semibold">Supporting Metric:</strong>{' '}
                {rec.supportingMetric}
              </p>

              <p className="text-[12px] text-[#374151] leading-relaxed">
                <strong className="font-semibold text-[#111827]">
                  Board Recommendation:
                </strong>{' '}
                {rec.recommendation}
              </p>

              <p className="text-[11px] text-[#6B7280]">
                <strong>Scope &amp; Caveat:</strong> {rec.caveat}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Section 2: Hypothetical What-If Scenario Simulator */}
      <Card className="p-5">
        <CardHeader
          title="What-If Capacity & Workforce Scenario Simulator"
          subtitle="Adjust hypothetical operational levers to compare against observed baseline averages"
          right={<Badge tone="warning">Hypothetical Scenario · Not Observed</Badge>}
        />

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-lg border border-[#E5E7EB] p-3.5">
              <div className="flex justify-between text-[12px] font-medium text-[#111827]">
                <span>Vacancy Rate Reduction</span>
                <span className="tabular-nums text-[#166534]">
                  -{vacancyReductionPts.toFixed(1)} percentage pts
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="6"
                step="0.5"
                value={vacancyReductionPts}
                onChange={(e) => setVacancyReductionPts(Number(e.target.value))}
                className="mt-2 w-full accent-[#166534]"
              />
              <p className="mt-1 text-[11px] text-[#6B7280]">
                Projects burnout shift using observed linear slope (+
                {vacancyBurnoutCorr.slope.toFixed(2)} pts/1% vacancy, r ={' '}
                {vacancyBurnoutCorr.r.toFixed(2)}).
              </p>
            </div>

            <div className="rounded-lg border border-[#E5E7EB] p-3.5">
              <div className="flex justify-between text-[12px] font-medium text-[#111827]">
                <span>ED Discharge &amp; Triage Flow Gain</span>
                <span className="tabular-nums text-[#166534]">
                  +{edFlowGainPts.toFixed(1)} percentage pts
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="12"
                step="0.5"
                value={edFlowGainPts}
                onChange={(e) => setEdFlowGainPts(Number(e.target.value))}
                className="mt-2 w-full accent-[#166534]"
              />
              <p className="mt-1 text-[11px] text-[#6B7280]">
                Models directional improvement in 4-hour ED compliance toward 80% target.
              </p>
            </div>

            <div className="rounded-lg border border-[#E5E7EB] p-3.5">
              <div className="flex justify-between text-[12px] font-medium text-[#111827]">
                <span>Elective Surgical Throughput Boost</span>
                <span className="tabular-nums text-[#166534]">
                  +{theatreThroughputBoostPct}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="2"
                value={theatreThroughputBoostPct}
                onChange={(e) => setTheatreThroughputBoostPct(Number(e.target.value))}
                className="mt-2 w-full accent-[#166534]"
              />
              <p className="mt-1 text-[11px] text-[#6B7280]">
                Applies proportional wait-week reduction assuming ring-fenced theatre slots.
              </p>
            </div>
          </div>

          {/* Observed vs Hypothetical comparison */}
          <div className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="rounded-xl border border-[#E5E7EB] p-4">
                <div className="text-[11px] font-medium text-[#6B7280]">
                  Clinical Vacancy Rate
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <div>
                    <div className="text-[11px] text-[#6B7280]">Observed</div>
                    <div className="text-[18px] font-semibold tabular-nums">
                      {summaryKpis.vacancyRate.toFixed(1)}%
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-[#B45309]">Hypothetical</div>
                    <div className="text-[18px] font-semibold text-[#166534] tabular-nums">
                      {projectedVacancy.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] p-4">
                <div className="text-[11px] font-medium text-[#6B7280]">
                  Projected Staff Burnout Index
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <div>
                    <div className="text-[11px] text-[#6B7280]">Observed</div>
                    <div className="text-[18px] font-semibold tabular-nums">
                      {summaryKpis.burnoutIndex.toFixed(1)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-[#B45309]">Hypothetical</div>
                    <div className="text-[18px] font-semibold text-[#166534] tabular-nums">
                      {projectedBurnout.toFixed(1)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] p-4">
                <div className="text-[11px] font-medium text-[#6B7280]">
                  ED 4-Hour Compliance
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <div>
                    <div className="text-[11px] text-[#6B7280]">Observed</div>
                    <div className="text-[18px] font-semibold tabular-nums">
                      {summaryKpis.ed4hr.toFixed(1)}%
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-[#B45309]">Hypothetical</div>
                    <div className="text-[18px] font-semibold text-[#166534] tabular-nums">
                      {projectedEd4hr.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] p-4">
                <div className="text-[11px] font-medium text-[#6B7280]">
                  Median Elective Wait
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <div>
                    <div className="text-[11px] text-[#6B7280]">Observed</div>
                    <div className="text-[18px] font-semibold tabular-nums">
                      {summaryKpis.electiveWait.toFixed(1)} wks
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-[#B45309]">Hypothetical</div>
                    <div className="text-[18px] font-semibold text-[#166534] tabular-nums">
                      {projectedElectiveWait.toFixed(1)} wks
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[11px] text-[#92400E] leading-relaxed">
              <strong>Methodology Disclaimer:</strong> Values on the right are
              hypothetical scenario illustrations, not empirical predictions from a fitted
              causal model. Vacancy-to-burnout sensitivity uses the filtered sample linear
              slope; ED and elective projections illustrate user-selected operational targets.
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
