import React from 'react';

export interface VerticalOperationVisualData {
  operator: '+' | '-' | '−';
  top: number | string;
  bottom: number | string;
  result?: number | string;
  showPlaceHeaders?: boolean;
  minCols?: number;
  caption?: string;
}

const PLACE_COLORS: Record<string, { text: string; bg: string; border: string }> = {
  DM: { text: '#be185d', bg: '#fdf2f8', border: '#fbcfe8' },
  UM: { text: '#6d28d9', bg: '#f5f3ff', border: '#ddd6fe' },
  C: { text: '#047857', bg: '#ecfdf5', border: '#a7f3d0' },
  D: { text: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' },
  U: { text: '#b45309', bg: '#fffbeb', border: '#fde68a' },
};

const PLACE_NAMES_ALL = ['DM', 'UM', 'C', 'D', 'U'];

function parseOperandChars(val: number | string): string[] {
  const s = String(val).trim().replace(/\./g, '');
  return s.split('');
}

export const VerticalOperationVisual: React.FC<{
  visualData: VerticalOperationVisualData;
  printMode?: boolean;
}> = ({ visualData, printMode = false }) => {
  const {
    operator = '+',
    top,
    bottom,
    result,
    showPlaceHeaders = true,
    minCols,
    caption,
  } = visualData || { operator: '+', top: 0, bottom: 0 };

  const opSymbol = operator === '-' ? '−' : operator;
  const topChars = parseOperandChars(top);
  const bottomChars = parseOperandChars(bottom);
  const hasConcreteResult =
    result !== undefined &&
    result !== null &&
    String(result).trim() !== '' &&
    String(result).trim() !== '?';
  const resultChars = hasConcreteResult ? parseOperandChars(result as number | string) : [];

  const maxOperandLen = Math.max(topChars.length, bottomChars.length, resultChars.length);
  const cols = Math.max(minCols ?? 2, maxOperandLen);
  const placeLabels =
    cols <= PLACE_NAMES_ALL.length
      ? PLACE_NAMES_ALL.slice(PLACE_NAMES_ALL.length - cols)
      : [...Array(cols - PLACE_NAMES_ALL.length).fill(''), ...PLACE_NAMES_ALL];

  const cellW = 38;
  const opColW = 32;
  const padX = 20;
  const gridW = cols * cellW;
  const svgW = padX * 2 + opColW + gridW;

  const headerTop = 12;
  const headerH = showPlaceHeaders ? 24 : 0;
  const row1Y = headerTop + headerH + 26;
  const row2Y = row1Y + 36;
  const lineY = row2Y + 14;
  const row3Y = lineY + 30;
  const svgH = row3Y + 18;

  const gridStartX = padX + opColW;
  const opX = padX + opColW / 2 - 2;

  const padLeft = (chars: string[]): (string | null)[] => {
    const diff = cols - chars.length;
    if (diff <= 0) return chars;
    return [...Array(diff).fill(null), ...chars];
  };

  const topCells = padLeft(topChars);
  const bottomCells = padLeft(bottomChars);
  const resultCells = hasConcreteResult ? padLeft(resultChars) : [];

  const renderDigitCell = (char: string | null, colIdx: number, baselineY: number, keyPrefix: string) => {
    if (char === null) return null;
    const cx = gridStartX + colIdx * cellW + cellW / 2;
    if (char === '?') {
      const boxW = 28;
      const boxH = 30;
      return (
        <g key={`${keyPrefix}-${colIdx}`}>
          <rect
            x={cx - boxW / 2}
            y={baselineY - 22}
            width={boxW}
            height={boxH}
            rx={6}
            fill={printMode ? '#f8fafc' : '#eef2ff'}
            stroke={printMode ? '#475569' : '#4f46e5'}
            strokeWidth={2}
            strokeDasharray="4 2"
          />
          <text
            x={cx}
            y={baselineY - 6}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={20}
            fontWeight={800}
            fill={printMode ? '#0f172a' : '#4338ca'}
            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Arial, sans-serif"
          >
            ?
          </text>
        </g>
      );
    }

    return (
      <text
        key={`${keyPrefix}-${colIdx}`}
        x={cx}
        y={baselineY - 6}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={26}
        fontWeight={800}
        fill="#0f172a"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Arial, sans-serif"
      >
        {char}
      </text>
    );
  };

  const cardWidthClass = cols >= 4 ? 'max-w-[290px]' : cols <= 2 ? 'max-w-[215px]' : 'max-w-[255px]';

  return (
    <div className="my-2 flex flex-col items-center w-full">
      <div className={`bg-white border-2 border-slate-200 rounded-xl px-4 py-3 shadow-xs w-full ${cardWidthClass}`}>
        {caption && (
          <div className="text-[11px] font-bold text-slate-500 text-center mb-1 uppercase tracking-wide">
            {caption}
          </div>
        )}
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto"
          role="img"
          aria-label={`Operación vertical: ${top} ${opSymbol} ${bottom}`}
        >
          {/* Place value headers (C, D, U) */}
          {showPlaceHeaders &&
            placeLabels.map((lbl, idx) => {
              if (!lbl) return null;
              const cx = gridStartX + idx * cellW + cellW / 2;
              const palette = printMode
                ? { text: '#334155', bg: '#f1f5f9', border: '#cbd5e1' }
                : PLACE_COLORS[lbl] || PLACE_COLORS.U;
              return (
                <g key={`hdr-${lbl}-${idx}`}>
                  <rect
                    x={cx - 13}
                    y={headerTop}
                    width={26}
                    height={19}
                    rx={5}
                    fill={palette.bg}
                    stroke={palette.border}
                    strokeWidth={1.2}
                  />
                  <text
                    x={cx}
                    y={headerTop + 10}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={11.5}
                    fontWeight={800}
                    fill={palette.text}
                    fontFamily="Arial, Helvetica, sans-serif"
                  >
                    {lbl}
                  </text>
                </g>
              );
            })}

          {/* Subtle vertical column guides */}
          {Array.from({ length: cols + 1 }).map((_, idx) => {
            const x = gridStartX + idx * cellW;
            return (
              <line
                key={`col-guide-${idx}`}
                x1={x}
                y1={row1Y - 22}
                x2={x}
                y2={lineY - 2}
                stroke="#f1f5f9"
                strokeWidth={1}
              />
            );
          })}

          {/* Top operand */}
          {topCells.map((ch, idx) => renderDigitCell(ch, idx, row1Y, 'top'))}

          {/* Operator */}
          <text
            x={opX}
            y={row2Y - 6}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={25}
            fontWeight={800}
            fill={printMode ? '#0f172a' : opSymbol === '+' ? '#1d4ed8' : '#b91c1c'}
            fontFamily="Arial, Helvetica, sans-serif"
          >
            {opSymbol}
          </text>

          {/* Bottom operand */}
          {bottomCells.map((ch, idx) => renderDigitCell(ch, idx, row2Y, 'bot'))}

          {/* Horizontal equals line */}
          <line
            x1={padX + 4}
            y1={lineY}
            x2={gridStartX + gridW - 2}
            y2={lineY}
            stroke="#0f172a"
            strokeWidth={2.8}
            strokeLinecap="round"
          />

          {/* Result row */}
          {hasConcreteResult ? (
            resultCells.map((ch, idx) => renderDigitCell(ch, idx, row3Y, 'res'))
          ) : (
            <g>
              <rect
                x={gridStartX + 4}
                y={lineY + 8}
                width={gridW - 8}
                height={30}
                rx={7}
                fill={printMode ? '#ffffff' : '#f8fafc'}
                stroke={printMode ? '#94a3b8' : '#cbd5e1'}
                strokeWidth={1.6}
                strokeDasharray="5 3"
              />
              <text
                x={gridStartX + gridW / 2}
                y={lineY + 23.5}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={18}
                fontWeight={800}
                fill={printMode ? '#475569' : '#64748b'}
                fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Arial, sans-serif"
              >
                ?
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
