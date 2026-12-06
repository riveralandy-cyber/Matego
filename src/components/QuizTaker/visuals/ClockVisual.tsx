import React from 'react';

export interface ClockData {
  hour: number;
  minute: number;
  title?: string;
  label?: string;
  period?: string;
  showDigitalBadge?: boolean;
  secondClock?: {
    hour: number;
    minute: number;
    label?: string;
    period?: string;
  };
}

const renderSingleClockFace = (
  cx: number,
  cy: number,
  r: number,
  hour: number,
  minute: number,
  label?: string,
  period?: string,
  showDigitalBadge?: boolean
) => {
  const safeMin = ((Math.round(minute) % 60) + 60) % 60;
  const safeHour12 = ((hour % 12) + 12) % 12;
  const hourAngleDeg = (safeHour12 + safeMin / 60) * 30 - 90;
  const minAngleDeg = safeMin * 6 - 90;
  const hourRad = (hourAngleDeg * Math.PI) / 180;
  const minRad = (minAngleDeg * Math.PI) / 180;

  const hx = cx + Math.cos(hourRad) * (r * 0.52);
  const hy = cy + Math.sin(hourRad) * (r * 0.52);
  const mx = cx + Math.cos(minRad) * (r * 0.76);
  const my = cy + Math.sin(minRad) * (r * 0.76);

  return (
    <g>
      {label && (
        <text x={cx} y={cy - r - 10} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#334155">
          {label}
        </text>
      )}
      <circle cx={cx} cy={cy} r={r + 4} fill="#e2e8f0" stroke="#475569" strokeWidth="2.2" />
      <circle cx={cx} cy={cy} r={r} fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" />

      {/* 60 minute ticks */}
      {Array.from({ length: 60 }, (_, idx) => {
        const isHourTick = idx % 5 === 0;
        const aRad = ((idx * 6 - 90) * Math.PI) / 180;
        const innerR = isHourTick ? r - 8 : r - 4;
        const outerR = r - 1.5;
        return (
          <line
            key={idx}
            x1={cx + Math.cos(aRad) * innerR}
            y1={cy + Math.sin(aRad) * innerR}
            x2={cx + Math.cos(aRad) * outerR}
            y2={cy + Math.sin(aRad) * outerR}
            stroke={isHourTick ? '#1e293b' : '#94a3b8'}
            strokeWidth={isHourTick ? '2' : '1'}
            strokeLinecap="round"
          />
        );
      })}

      {/* 1..12 numerals */}
      {Array.from({ length: 12 }, (_, idx) => {
        const num = idx === 0 ? 12 : idx;
        const aRad = ((idx * 30 - 90) * Math.PI) / 180;
        const numR = r - 17;
        return (
          <text
            key={num}
            x={cx + Math.cos(aRad) * numR}
            y={cy + Math.sin(aRad) * numR + 3.5}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="bold"
            fill="#0f172a"
          >
            {num}
          </text>
        );
      })}

      {/* Minute hand (longer, sky-blue) */}
      <line
        x1={cx}
        y1={cy}
        x2={mx.toFixed(1)}
        y2={my.toFixed(1)}
        stroke="#0284c7"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      {/* Hour hand (shorter, dark slate) */}
      <line
        x1={cx}
        y1={cy}
        x2={hx.toFixed(1)}
        y2={hy.toFixed(1)}
        stroke="#0f172a"
        strokeWidth="3.8"
        strokeLinecap="round"
      />

      {/* Center cap */}
      <circle cx={cx} cy={cy} r="4" fill="#0f172a" stroke="#ffffff" strokeWidth="1.2" />

      {(period || showDigitalBadge) && (
        <g transform={`translate(${cx}, ${cy + r + 17})`}>
          <rect x="-32" y="-10" width="64" height="17" rx="5" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.2" />
          <text x="0" y="2" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#334155">
            {showDigitalBadge
              ? `${String(hour).padStart(2, '0')}:${String(safeMin).padStart(2, '0')}${period ? ` ${period}` : ''}`
              : period}
          </text>
        </g>
      )}
    </g>
  );
};

export const ClockVisual: React.FC<{ visualData: ClockData }> = ({ visualData }) => {
  const {
    hour = 3,
    minute = 0,
    title,
    label,
    period,
    showDigitalBadge = false,
    secondClock,
  } = visualData || {};

  if (secondClock) {
    const hasBottomBadge = Boolean(period || secondClock.period || showDigitalBadge);
    const hasTopLabel = Boolean(label || secondClock.label);
    const viewH = 152 + (hasTopLabel ? 16 : 0) + (hasBottomBadge ? 18 : 0);
    const cy = 74 + (hasTopLabel ? 14 : 0);

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 shadow-xs w-full max-w-md">
          {title && (
            <div className="text-xs font-bold text-slate-700 text-center mb-1">
              {title}
            </div>
          )}
          <svg viewBox={`0 0 340 ${viewH}`} className="w-full h-auto bg-slate-50/60 rounded-lg border border-slate-200">
            {renderSingleClockFace(82, cy, 56, hour, minute, label || 'Inicio', period, showDigitalBadge)}
            {/* Arrow between clocks */}
            <line x1="152" y1={cy} x2="184" y2={cy} stroke="#0284c7" strokeWidth="2.8" strokeLinecap="round" />
            <polygon points={`189,${cy} 180,${cy - 5} 180,${cy + 5}`} fill="#0284c7" />
            {renderSingleClockFace(
              258,
              cy,
              56,
              secondClock.hour,
              secondClock.minute,
              secondClock.label || 'Término',
              secondClock.period,
              showDigitalBadge
            )}
          </svg>
        </div>
      </div>
    );
  }

  const hasBottomBadge = Boolean(period || showDigitalBadge);
  const hasTopLabel = Boolean(label);
  const viewH = 156 + (hasTopLabel ? 16 : 0) + (hasBottomBadge ? 18 : 0);
  const cy = 76 + (hasTopLabel ? 14 : 0);

  return (
    <div className="my-2 flex flex-col items-center w-full">
      <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 shadow-xs w-full max-w-xs">
        {title && (
          <div className="text-xs font-bold text-slate-700 text-center mb-1">
            {title}
          </div>
        )}
        <svg viewBox={`0 0 200 ${viewH}`} className="w-full h-auto bg-slate-50/60 rounded-lg border border-slate-200">
          {renderSingleClockFace(100, cy, 60, hour, minute, label, period, showDigitalBadge)}
        </svg>
      </div>
    </div>
  );
};
