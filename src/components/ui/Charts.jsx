import React from 'react';

export function MultiSeriesLineChart({
  data,
  series,
  xKey = 'label',
  unit = '',
  yMin,
  yMax,
  height = 215,
  xTickStep = 1,
}) {
  if (!data || !data.length) {
    return (
      <div className="py-12 text-center text-[12px] text-[#6B7280]">
        No observations match the selected filters.
      </div>
    );
  }

  const width = 620;
  const padL = 44;
  const padR = 18;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const allVals = [];
  for (const row of data) {
    for (const s of series) {
      if (row[s.key] !== null && row[s.key] !== undefined && !Number.isNaN(row[s.key])) {
        allVals.push(Number(row[s.key]));
      }
    }
  }
  const rawMin = yMin !== undefined ? yMin : Math.min(...allVals);
  const rawMax = yMax !== undefined ? yMax : Math.max(...allVals);
  const span = Math.max(1, rawMax - rawMin);
  const minVal = yMin !== undefined ? yMin : Math.floor(rawMin - span * 0.12);
  const maxVal = yMax !== undefined ? yMax : Math.ceil(rawMax + span * 0.12);

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => minVal + (maxVal - minVal) * t);

  const getX = (i) =>
    data.length <= 1 ? padL + plotW / 2 : padL + (i / (data.length - 1)) * plotW;
  const getY = (val) =>
    padT + plotH - ((val - minVal) / Math.max(0.001, maxVal - minVal)) * plotH;

  const formatTick = (v) => {
    if (Math.abs(maxVal - minVal) >= 100) return `${Math.round(v)}${unit}`;
    return `${v.toFixed(1).replace(/\.0$/, '')}${unit}`;
  };

  return (
    <div className="w-full overflow-hidden">
      <div className="flex flex-wrap items-center gap-4 mb-2 text-[11px] text-[#4B5563]">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-0.5 w-3.5"
              style={{
                backgroundColor: s.dashed ? 'transparent' : s.color,
                borderTop: s.dashed ? `2px dashed ${s.color}` : 'none',
              }}
            />
            {s.label}
          </span>
        ))}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block">
        {ticks.map((tick, idx) => {
          const y = getY(tick);
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#F1F5F9"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor="end"
                className="fill-[#9CA3AF] text-[10px]"
              >
                {formatTick(tick)}
              </text>
            </g>
          );
        })}

        {series.map((s) => {
          const pts = data
            .map((d, i) => {
              const v = d[s.key];
              if (v === null || v === undefined || Number.isNaN(v)) return null;
              return `${getX(i)},${getY(v)}`;
            })
            .filter(Boolean)
            .join(' ');
          return (
            <g key={s.key}>
              <polyline
                fill="none"
                stroke={s.color}
                strokeWidth="2"
                strokeDasharray={s.dashed ? '4 4' : undefined}
                points={pts}
              />
              {data.map((d, i) => {
                const v = d[s.key];
                if (v === null || v === undefined || Number.isNaN(v)) return null;
                return (
                  <circle
                    key={`${s.key}-${i}`}
                    cx={getX(i)}
                    cy={getY(v)}
                    r={data.length > 16 ? '2' : '2.8'}
                    fill={s.color}
                  >
                    <title>{`${d[xKey]} · ${s.label}: ${Number(v).toFixed(1)}${unit}`}</title>
                  </circle>
                );
              })}
            </g>
          );
        })}

        {data.map((d, i) => {
          if (i % xTickStep !== 0 && i !== data.length - 1) return null;
          return (
            <text
              key={`xl-${i}`}
              x={getX(i)}
              y={height - 6}
              textAnchor="middle"
              className="fill-[#9CA3AF] text-[10px]"
            >
              {d[xKey]}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export function GroupedBarChart({
  data,
  series,
  xKey = 'label',
  unit = '',
  prefix = '',
  height = 205,
}) {
  if (!data || !data.length) {
    return (
      <div className="py-12 text-center text-[12px] text-[#6B7280]">
        No observations match the selected filters.
      </div>
    );
  }

  const width = 620;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  let rawMax = 0;
  for (const row of data) {
    for (const s of series) {
      rawMax = Math.max(rawMax, Number(row[s.key]) || 0);
    }
  }
  const maxVal = Math.max(10, Math.ceil(rawMax * 1.15));
  const ticks = [0, 0.33, 0.66, 1].map((t) => maxVal * t);

  const slotW = plotW / data.length;
  const innerGroupW = Math.min(44, slotW * 0.65);
  const barW = Math.max(6, (innerGroupW - (series.length - 1) * 4) / series.length);

  const fmt = (v) => {
    if (v === 0) return `${prefix}0${unit}`;
    if (maxVal >= 1000) return `${prefix}${(v / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    return `${prefix}${Math.round(v)}${unit}`;
  };

  return (
    <div className="w-full overflow-hidden">
      <div className="flex flex-wrap items-center gap-4 mb-2 text-[11px] text-[#4B5563]">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-xs"
              style={{ backgroundColor: s.color }}
            />
            {s.label}
          </span>
        ))}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block">
        {ticks.map((tick, idx) => {
          const y = padT + plotH - (tick / maxVal) * plotH;
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#F1F5F9"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor="end"
                className="fill-[#9CA3AF] text-[10px]"
              >
                {fmt(tick)}
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const groupStart = padL + i * slotW + (slotW - innerGroupW) / 2;
          return (
            <g key={d[xKey]}>
              {series.map((s, si) => {
                const v = Number(d[s.key]) || 0;
                const h = Math.max(2, (v / maxVal) * plotH);
                const x = groupStart + si * (barW + 4);
                const y = padT + plotH - h;
                return (
                  <rect
                    key={s.key}
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx="3"
                    fill={s.color}
                  >
                    <title>{`${d[xKey]} · ${s.label}: ${prefix}${v.toFixed(1)}${unit}`}</title>
                  </rect>
                );
              })}
              <text
                x={padL + i * slotW + slotW / 2}
                y={height - 6}
                textAnchor="middle"
                className="fill-[#9CA3AF] text-[10px]"
              >
                {d[xKey]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ScatterPlotChart({
  points,
  xLabel,
  yLabel,
  regression,
  height = 230,
}) {
  if (!points || !points.length) {
    return (
      <div className="py-12 text-center text-[12px] text-[#6B7280]">
        No survey points match the selected filters.
      </div>
    );
  }

  const width = 560;
  const padL = 44;
  const padR = 18;
  const padT = 16;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.max(0, Math.floor(Math.min(...xs) - 1));
  const maxX = Math.ceil(Math.max(...xs) + 1);
  const minY = Math.max(0, Math.floor(Math.min(...ys) - 5));
  const maxY = Math.min(100, Math.ceil(Math.max(...ys) + 5));

  const getX = (x) => padL + ((x - minX) / Math.max(1, maxX - minX)) * plotW;
  const getY = (y) => padT + plotH - ((y - minY) / Math.max(1, maxY - minY)) * plotH;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minY + (maxY - minY) * t);
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minX + (maxX - minX) * t);

  const regX1 = minX;
  const regX2 = maxX;
  const regY1 = regression ? regression.intercept + regression.slope * regX1 : 0;
  const regY2 = regression ? regression.intercept + regression.slope * regX2 : 0;

  // Subsample cleanly if >450 points so SVG remains ultra crisp
  const step = points.length > 450 ? Math.ceil(points.length / 450) : 1;
  const displayPoints = points.filter((_, idx) => idx % step === 0);

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block">
        {yTicks.map((t, idx) => {
          const y = getY(t);
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#F1F5F9"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor="end"
                className="fill-[#9CA3AF] text-[10px]"
              >
                {Math.round(t)}
              </text>
            </g>
          );
        })}

        {xTicks.map((t, idx) => (
          <text
            key={idx}
            x={getX(t)}
            y={height - 16}
            textAnchor="middle"
            className="fill-[#9CA3AF] text-[10px]"
          >
            {`${Math.round(t)}%`}
          </text>
        ))}

        <text
          x={padL + plotW / 2}
          y={height - 2}
          textAnchor="middle"
          className="fill-[#6B7280] text-[10px]"
        >
          {xLabel}
        </text>
        <text
          x={12}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 12 ${padT + plotH / 2})`}
          className="fill-[#6B7280] text-[10px]"
        >
          {yLabel}
        </text>

        {displayPoints.map((p, idx) => (
          <circle
            key={idx}
            cx={getX(p.x)}
            cy={getY(p.y)}
            r="2.8"
            fill="#166534"
            fillOpacity="0.45"
          >
            <title>{`${p.label}: Vacancy ${p.x.toFixed(1)}%, Burnout ${p.y.toFixed(1)}`}</title>
          </circle>
        ))}

        {regression && (
          <line
            x1={getX(regX1)}
            y1={getY(Math.max(minY, Math.min(maxY, regY1)))}
            x2={getX(regX2)}
            y2={getY(Math.max(minY, Math.min(maxY, regY2)))}
            stroke="#DC2626"
            strokeWidth="1.75"
            strokeDasharray="5 3"
          />
        )}
      </svg>
    </div>
  );
}
