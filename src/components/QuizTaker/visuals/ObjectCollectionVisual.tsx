import React from 'react';

export type ConcreteItemKind =
  | 'apple'
  | 'pencil'
  | 'star'
  | 'flower'
  | 'ball'
  | 'butterfly'
  | 'cookie'
  | 'car'
  | 'balloon'
  | 'fish'
  | 'book'
  | 'candy';

export interface ObjectCollectionData {
  item: ConcreteItemKind;
  count: number;
  title?: string;
  layout?: 'grid' | 'ten_frame' | 'two_groups';
  emptyTarget?: number;
  groupACount?: number;
  groupBCount?: number;
  groupALabel?: string;
  groupBLabel?: string;
  groupBItem?: ConcreteItemKind;
}

export const renderItemGlyph = (
  kind: ConcreteItemKind,
  cx: number,
  cy: number,
  key: string | number,
  isGhost = false
) => {
  const opacity = isGhost ? 0.35 : 1;
  switch (kind) {
    case 'apple':
      return (
        <g key={key} transform={`translate(${cx}, ${cy})`} opacity={opacity}>
          <path
            d="M 0 -9 C -6 -10 -12 -6 -11 2 C -10 10 -4 13 0 11 C 4 13 10 10 11 2 C 12 -6 6 -10 0 -9 Z"
            fill={isGhost ? '#f8fafc' : '#ef4444'}
            stroke={isGhost ? '#94a3b8' : '#b91c1c'}
            strokeWidth="1.5"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
          {!isGhost && (
            <>
              <path d="M 0 -9 Q 1 -14 3 -15" fill="none" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
              <ellipse cx="4.5" cy="-12" rx="4" ry="2.2" transform="rotate(-20 4.5 -12)" fill="#22c55e" stroke="#15803d" strokeWidth="1" />
              <ellipse cx="-4" cy="-3" rx="2" ry="3.5" fill="#fca5a5" opacity="0.65" />
            </>
          )}
        </g>
      );
    case 'star':
      return (
        <g key={key} transform={`translate(${cx}, ${cy})`} opacity={opacity}>
          <polygon
            points="0,-13 3.8,-4.5 13,-3.8 6,2.5 8,11.5 0,6.8 -8,11.5 -6,2.5 -13,-3.8 -3.8,-4.5"
            fill={isGhost ? '#f8fafc' : '#facc15'}
            stroke={isGhost ? '#94a3b8' : '#ca8a04'}
            strokeWidth="1.6"
            strokeLinejoin="round"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
        </g>
      );
    case 'pencil':
      return (
        <g key={key} transform={`translate(${cx}, ${cy}) rotate(-35)`} opacity={opacity}>
          <rect
            x="-4"
            y="-9"
            width="8"
            height="15"
            rx="1"
            fill={isGhost ? '#f8fafc' : '#fbbf24'}
            stroke={isGhost ? '#94a3b8' : '#b45309'}
            strokeWidth="1.4"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
          {!isGhost && (
            <>
              <rect x="-4" y="-12" width="8" height="3.5" rx="1" fill="#f472b6" stroke="#be185d" strokeWidth="1" />
              <polygon points="-4,6 4,6 0,13" fill="#fde68a" stroke="#b45309" strokeWidth="1.2" />
              <polygon points="-1.4,10.5 1.4,10.5 0,13" fill="#1e293b" />
            </>
          )}
        </g>
      );
    case 'flower':
      return (
        <g key={key} transform={`translate(${cx}, ${cy})`} opacity={opacity}>
          {[0, 60, 120, 180, 240, 300].map(deg => {
            const rad = (deg * Math.PI) / 180;
            const px = Math.cos(rad) * 7.2;
            const py = Math.sin(rad) * 7.2;
            return (
              <circle
                key={deg}
                cx={px}
                cy={py}
                r="4.8"
                fill={isGhost ? '#f8fafc' : '#f472b6'}
                stroke={isGhost ? '#94a3b8' : '#db2777'}
                strokeWidth="1.2"
                strokeDasharray={isGhost ? '2,2' : undefined}
              />
            );
          })}
          <circle
            cx="0"
            cy="0"
            r="4.5"
            fill={isGhost ? '#f8fafc' : '#facc15'}
            stroke={isGhost ? '#94a3b8' : '#ca8a04'}
            strokeWidth="1.2"
          />
        </g>
      );
    case 'ball':
      return (
        <g key={key} transform={`translate(${cx}, ${cy})`} opacity={opacity}>
          <circle
            cx="0"
            cy="0"
            r="11.5"
            fill={isGhost ? '#f8fafc' : '#38bdf8'}
            stroke={isGhost ? '#94a3b8' : '#0369a1'}
            strokeWidth="1.6"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
          {!isGhost && (
            <>
              <path d="M -8 -7 Q 0 -1 8 -7" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M -9 6 Q 0 1 9 6" fill="none" stroke="#0284c7" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="0" cy="0" r="3" fill="#fef08a" stroke="#0369a1" strokeWidth="1" />
            </>
          )}
        </g>
      );
    case 'butterfly':
      return (
        <g key={key} transform={`translate(${cx}, ${cy})`} opacity={opacity}>
          <ellipse
            cx="-6.5"
            cy="-3.5"
            rx="6"
            ry="5"
            fill={isGhost ? '#f8fafc' : '#a78bfa'}
            stroke={isGhost ? '#94a3b8' : '#6d28d9'}
            strokeWidth="1.3"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
          <ellipse
            cx="6.5"
            cy="-3.5"
            rx="6"
            ry="5"
            fill={isGhost ? '#f8fafc' : '#a78bfa'}
            stroke={isGhost ? '#94a3b8' : '#6d28d9'}
            strokeWidth="1.3"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
          <ellipse
            cx="-5"
            cy="4.5"
            rx="4.5"
            ry="4"
            fill={isGhost ? '#f8fafc' : '#c4b5fd'}
            stroke={isGhost ? '#94a3b8' : '#6d28d9'}
            strokeWidth="1.2"
          />
          <ellipse
            cx="5"
            cy="4.5"
            rx="4.5"
            ry="4"
            fill={isGhost ? '#f8fafc' : '#c4b5fd'}
            stroke={isGhost ? '#94a3b8' : '#6d28d9'}
            strokeWidth="1.2"
          />
          {!isGhost && (
            <>
              <rect x="-1.8" y="-8" width="3.6" height="16" rx="1.8" fill="#334155" />
              <path d="M -1 -8 Q -4 -12 -6 -12 M 1 -8 Q 4 -12 6 -12" fill="none" stroke="#334155" strokeWidth="1.2" strokeLinecap="round" />
            </>
          )}
        </g>
      );
    case 'cookie':
      return (
        <g key={key} transform={`translate(${cx}, ${cy})`} opacity={opacity}>
          <circle
            cx="0"
            cy="0"
            r="11.5"
            fill={isGhost ? '#f8fafc' : '#d97706'}
            stroke={isGhost ? '#94a3b8' : '#92400e'}
            strokeWidth="1.5"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
          {!isGhost && (
            <>
              <circle cx="-4" cy="-4" r="1.7" fill="#451a03" />
              <circle cx="4.5" cy="-2.5" r="1.8" fill="#451a03" />
              <circle cx="-2" cy="4.5" r="1.6" fill="#451a03" />
              <circle cx="4" cy="4" r="1.5" fill="#451a03" />
              <circle cx="0" cy="-0.5" r="1.4" fill="#451a03" />
            </>
          )}
        </g>
      );
    case 'car':
      return (
        <g key={key} transform={`translate(${cx}, ${cy})`} opacity={opacity}>
          <path
            d="M -12 2 L -9 -6 L 4 -6 L 9 0 L 13 1 L 13 6 L -12 6 Z"
            fill={isGhost ? '#f8fafc' : '#22c55e'}
            stroke={isGhost ? '#94a3b8' : '#15803d'}
            strokeWidth="1.4"
            strokeLinejoin="round"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
          {!isGhost && (
            <>
              <polygon points="-7,-4.2 3,-4.2 6.5,0 -7,0" fill="#bae6fd" stroke="#15803d" strokeWidth="0.9" />
              <circle cx="-6.5" cy="6.5" r="3.2" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx="7" cy="6.5" r="3.2" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1" />
            </>
          )}
        </g>
      );
    case 'balloon':
      return (
        <g key={key} transform={`translate(${cx}, ${cy})`} opacity={opacity}>
          <ellipse
            cx="0"
            cy="-2"
            rx="9"
            ry="11"
            fill={isGhost ? '#f8fafc' : '#fb7185'}
            stroke={isGhost ? '#94a3b8' : '#e11d48'}
            strokeWidth="1.5"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
          {!isGhost && (
            <>
              <ellipse cx="-3" cy="-6" rx="2" ry="3.2" fill="#ffe4e6" opacity="0.7" />
              <path d="M 0 9 Q -2 13 1 16" fill="none" stroke="#64748b" strokeWidth="1.3" strokeLinecap="round" />
            </>
          )}
        </g>
      );
    case 'fish':
      return (
        <g key={key} transform={`translate(${cx}, ${cy})`} opacity={opacity}>
          <polygon
            points="7,0 13,-6 13,6"
            fill={isGhost ? '#f8fafc' : '#fb923c'}
            stroke={isGhost ? '#94a3b8' : '#c2410c'}
            strokeWidth="1.2"
          />
          <ellipse
            cx="-2"
            cy="0"
            rx="10"
            ry="6.8"
            fill={isGhost ? '#f8fafc' : '#fb923c'}
            stroke={isGhost ? '#94a3b8' : '#c2410c'}
            strokeWidth="1.4"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
          {!isGhost && (
            <>
              <circle cx="-6.5" cy="-1.5" r="1.6" fill="#0f172a" />
              <path d="M -2 -3 Q 1 0 -2 3" fill="none" stroke="#fed7aa" strokeWidth="1.2" />
            </>
          )}
        </g>
      );
    case 'book':
      return (
        <g key={key} transform={`translate(${cx}, ${cy})`} opacity={opacity}>
          <rect
            x="-9.5"
            y="-10.5"
            width="19"
            height="21"
            rx="2"
            fill={isGhost ? '#f8fafc' : '#3b82f6'}
            stroke={isGhost ? '#94a3b8' : '#1d4ed8'}
            strokeWidth="1.4"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
          {!isGhost && (
            <>
              <rect x="-9.5" y="-10.5" width="4" height="21" rx="1" fill="#1d4ed8" />
              <rect x="-2.5" y="-6" width="9" height="5" rx="1" fill="#fef08a" />
            </>
          )}
        </g>
      );
    case 'candy':
    default:
      return (
        <g key={key} transform={`translate(${cx}, ${cy})`} opacity={opacity}>
          <polygon
            points="-8,0 -13,-5 -13,5"
            fill={isGhost ? '#f8fafc' : '#f43f5e'}
            stroke={isGhost ? '#94a3b8' : '#be123c'}
            strokeWidth="1.2"
          />
          <polygon
            points="8,0 13,-5 13,5"
            fill={isGhost ? '#f8fafc' : '#f43f5e'}
            stroke={isGhost ? '#94a3b8' : '#be123c'}
            strokeWidth="1.2"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="8.5"
            ry="6.5"
            fill={isGhost ? '#f8fafc' : '#ec4899'}
            stroke={isGhost ? '#94a3b8' : '#be123c'}
            strokeWidth="1.4"
            strokeDasharray={isGhost ? '2,2' : undefined}
          />
          {!isGhost && (
            <path d="M -3 -5 L 2 5 M 1 -5 L 5 3" stroke="#fbcfe8" strokeWidth="1.6" strokeLinecap="round" />
          )}
        </g>
      );
  }
};

export const ObjectCollectionVisual: React.FC<{ visualData: ObjectCollectionData }> = ({ visualData }) => {
  const {
    item = 'apple',
    count = 0,
    title,
    layout = 'grid',
    emptyTarget,
    groupACount,
    groupBCount,
    groupALabel = 'Grupo A',
    groupBLabel = 'Grupo B',
    groupBItem,
  } = visualData || {};

  // Two separate groups side by side (comparison or 10 + u composition)
  if (layout === 'two_groups' && typeof groupACount === 'number' && typeof groupBCount === 'number') {
    const safeA = Math.max(0, Math.min(20, groupACount));
    const safeB = Math.max(0, Math.min(20, groupBCount));
    const rowsA = Math.max(1, Math.ceil(safeA / 5));
    const rowsB = Math.max(1, Math.ceil(safeB / 5));
    const maxRows = Math.max(rowsA, rowsB);
    const cellW = 34;
    const cellH = 34;
    const padY = 34;
    const height = padY + maxRows * cellH + 14;
    const width = 410;

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 sm:p-3 shadow-xs w-full max-w-md">
          {title && (
            <div className="text-xs font-bold text-slate-700 text-center mb-1.5">
              {title}
            </div>
          )}
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto bg-slate-50/70 rounded-lg border border-slate-200">
            {/* Group A Box */}
            <rect x="10" y="8" width="185" height={height - 16} rx="10" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.8" />
            <text x="102" y="24" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#0369a1">
              {groupALabel}
            </text>
            {Array.from({ length: safeA }, (_, i) => {
              const col = i % 5;
              const row = Math.floor(i / 5);
              const cx = 34 + col * cellW;
              const cy = padY + 14 + row * cellH;
              return renderItemGlyph(item, cx, cy, `a-${i}`);
            })}

            {/* Group B Box */}
            <rect x="215" y="8" width="185" height={height - 16} rx="10" fill="#ffffff" stroke="#fed7aa" strokeWidth="1.8" />
            <text x="307" y="24" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#c2410c">
              {groupBLabel}
            </text>
            {Array.from({ length: safeB }, (_, i) => {
              const col = i % 5;
              const row = Math.floor(i / 5);
              const cx = 239 + col * cellW;
              const cy = padY + 14 + row * cellH;
              return renderItemGlyph(groupBItem || item, cx, cy, `b-${i}`);
            })}
          </svg>
        </div>
      </div>
    );
  }

  // Ten-frame / twenty-frame or clean rows of 5
  const safeCount = Math.max(0, Math.min(20, count));
  const totalSlots = emptyTarget ? Math.max(safeCount, Math.min(20, emptyTarget)) : safeCount;
  const useFrames = layout === 'ten_frame' || Boolean(emptyTarget);
  const cols = 5;

  if (useFrames) {
    const framesCount = totalSlots > 10 ? 2 : 1;
    const width = framesCount === 2 ? 410 : 220;
    const height = 104;
    const cell = 36;
    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 sm:p-3 shadow-xs w-full max-w-md">
          {title && (
            <div className="text-xs font-bold text-slate-700 text-center mb-1.5">
              {title}
            </div>
          )}
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto bg-slate-50/60 rounded-lg border border-slate-200">
            {Array.from({ length: framesCount }, (_, fIdx) => {
              const offsetX = fIdx === 0 ? 18 : 212;
              const offsetY = 16;
              return (
                <g key={fIdx}>
                  <rect
                    x={offsetX}
                    y={offsetY}
                    width={cols * cell}
                    height={2 * cell}
                    rx="6"
                    fill="#ffffff"
                    stroke="#64748b"
                    strokeWidth="2"
                  />
                  {/* Grid lines */}
                  {[1, 2, 3, 4].map(c => (
                    <line
                      key={`v-${c}`}
                      x1={offsetX + c * cell}
                      y1={offsetY}
                      x2={offsetX + c * cell}
                      y2={offsetY + 2 * cell}
                      stroke="#cbd5e1"
                      strokeWidth="1.2"
                    />
                  ))}
                  <line
                    x1={offsetX}
                    y1={offsetY + cell}
                    x2={offsetX + cols * cell}
                    y2={offsetY + cell}
                    stroke="#cbd5e1"
                    strokeWidth="1.2"
                  />
                  {Array.from({ length: 10 }, (_, idxInFrame) => {
                    const globalIdx = fIdx * 10 + idxInFrame;
                    if (globalIdx >= totalSlots) return null;
                    const col = idxInFrame % 5;
                    const row = Math.floor(idxInFrame / 5);
                    const cx = offsetX + col * cell + cell / 2;
                    const cy = offsetY + row * cell + cell / 2;
                    const isGhost = globalIdx >= safeCount;
                    return renderItemGlyph(item, cx, cy, `tf-${globalIdx}`, isGhost);
                  })}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  // Standard clean 5-per-row concrete collection (for 0..20)
  const displaySlots = Math.max(1, safeCount);
  const numCols = Math.min(5, displaySlots);
  const numRows = Math.ceil(displaySlots / 5);
  const cellW = 42;
  const cellH = 40;
  const padX = 24;
  const padY = 20;
  const width = Math.max(220, padX * 2 + numCols * cellW);
  const height = padY * 2 + numRows * cellH;
  const startX = (width - numCols * cellW) / 2 + cellW / 2;

  return (
    <div className="my-2 flex flex-col items-center w-full">
      <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 sm:p-3 shadow-xs w-full max-w-sm">
        {title && (
          <div className="text-xs font-bold text-slate-700 text-center mb-1.5">
            {title}
          </div>
        )}
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto bg-amber-50/40 rounded-lg border border-amber-200/80">
          {safeCount === 0 ? (
            <text x={width / 2} y={height / 2 + 4} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#94a3b8">
              (Canasta vacía)
            </text>
          ) : (
            Array.from({ length: safeCount }, (_, i) => {
              const col = i % 5;
              const row = Math.floor(i / 5);
              const cx = startX + col * cellW;
              const cy = padY + row * cellH + cellH / 2 - 2;
              return renderItemGlyph(item, cx, cy, `obj-${i}`);
            })
          )}
        </svg>
      </div>
    </div>
  );
};
