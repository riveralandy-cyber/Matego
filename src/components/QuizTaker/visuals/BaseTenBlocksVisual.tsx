import React from 'react';

export interface BaseTenGroupData {
  thousands?: number;
  hundreds?: number;
  tens?: number;
  ones?: number;
  label?: string;
}

export interface BaseTenBlocksVisualData {
  title?: string;
  layout?: 'single' | 'compare' | 'operation';
  thousands?: number;
  hundreds?: number;
  tens?: number;
  ones?: number;
  showPlaceLabels?: boolean;
  showLegend?: boolean;
  groupA?: BaseTenGroupData;
  groupB?: BaseTenGroupData;
  groupALabel?: string;
  groupBLabel?: string;
  operator?: '+' | '-';
}

interface GroupDimensions {
  width: number;
  height: number;
  thCols: number;
  thRows: number;
  hCols: number;
  hRows: number;
  tCols: number;
  tRows: number;
  oCols: number;
  oRows: number;
  thW: number;
  hW: number;
  tW: number;
  oW: number;
  thSlotW: number;
  hSlotW: number;
  tSlotW: number;
  oSlotW: number;
  gap: number;
}

function measureGroup(g: BaseTenGroupData, showPlaceLabels = false): GroupDimensions {
  const th = Math.max(0, Math.min(9, g.thousands || 0));
  const h = Math.max(0, Math.min(9, g.hundreds || 0));
  const t = Math.max(0, Math.min(19, g.tens || 0));
  const o = Math.max(0, Math.min(19, g.ones || 0));

  const thCols = th === 0 ? 0 : th <= 2 ? th : Math.min(3, Math.ceil(Math.sqrt(th)));
  const thRows = th === 0 ? 0 : Math.ceil(th / thCols);

  const hCols = h === 0 ? 0 : h <= 3 ? h : 3;
  const hRows = h === 0 ? 0 : Math.ceil(h / hCols);

  const tCols = t === 0 ? 0 : Math.min(t, 10);
  const tRows = t === 0 ? 0 : Math.ceil(t / 10);

  const oCols = o === 0 ? 0 : Math.ceil(o / 5);
  const oRows = o === 0 ? 0 : Math.min(o, 5);

  const thW = thCols > 0 ? thCols * 66 - 8 : 0;
  const hW = hCols > 0 ? hCols * 56 - 6 : 0;
  const tW = tCols > 0 ? tCols * 17 - 4 : 0;
  const oW = oCols > 0 ? oCols * 18 - 4 : 0;

  const thSlotW = th > 0 ? Math.max(thW, showPlaceLabels ? 74 : 0) : 0;
  const hSlotW = h > 0 ? Math.max(hW, showPlaceLabels ? 86 : 0) : 0;
  const tSlotW = t > 0 ? Math.max(tW, showPlaceLabels ? 78 : 0) : 0;
  const oSlotW = o > 0 ? Math.max(oW, showPlaceLabels ? 78 : 0) : 0;
  const gap = showPlaceLabels ? 20 : 18;

  const sections = [thSlotW, hSlotW, tSlotW, oSlotW].filter(w => w > 0);
  const totalW = sections.length > 0 ? sections.reduce((a, b) => a + b, 0) + (sections.length - 1) * gap : 60;

  const thH = thRows > 0 ? thRows * 62 : 0;
  const hH = hRows > 0 ? hRows * 56 : 0;
  const tH = tRows > 0 ? tRows * 86 : 0;
  const oH = oRows > 0 ? oRows * 18 : 0;
  const maxH = Math.max(68, thH, hH, tH, oH);

  return {
    width: Math.max(84, totalW),
    height: maxH,
    thCols,
    thRows,
    hCols,
    hRows,
    tCols,
    tRows,
    oCols,
    oRows,
    thW,
    hW,
    tW,
    oW,
    thSlotW,
    hSlotW,
    tSlotW,
    oSlotW,
    gap,
  };
}

function renderThousandCube(x: number, y: number, key: string) {
  const s = 44;
  const d = 11;
  return (
    <g key={key}>
      {/* Top face */}
      <polygon
        points={`${x},${y + d} ${x + d},${y} ${x + s + d},${y} ${x + s},${y + d}`}
        fill="#c4b5fd"
        stroke="#5b21b6"
        strokeWidth="1.4"
      />
      {/* Right face */}
      <polygon
        points={`${x + s},${y + d} ${x + s + d},${y} ${x + s + d},${y + s} ${x + s},${y + s + d}`}
        fill="#7c3aed"
        stroke="#5b21b6"
        strokeWidth="1.4"
      />
      {/* Front face */}
      <rect
        x={x}
        y={y + d}
        width={s}
        height={s}
        fill="#8b5cf6"
        stroke="#5b21b6"
        strokeWidth="1.5"
      />
      {[1, 2, 3, 4].map(i => {
        const step = (s / 5) * i;
        return (
          <React.Fragment key={i}>
            <line x1={x + step} y1={y + d} x2={x + step} y2={y + d + s} stroke="#ddd6fe" strokeWidth="0.7" opacity="0.65" />
            <line x1={x} y1={y + d + step} x2={x + s} y2={y + d + step} stroke="#ddd6fe" strokeWidth="0.7" opacity="0.65" />
          </React.Fragment>
        );
      })}
    </g>
  );
}

function renderHundredPlate(x: number, y: number, key: string) {
  const s = 50;
  return (
    <g key={key}>
      <rect
        x={x}
        y={y}
        width={s}
        height={s}
        rx="2"
        fill="#34d399"
        stroke="#047857"
        strokeWidth="1.5"
      />
      {Array.from({ length: 9 }, (_, idx) => {
        const offset = (idx + 1) * (s / 10);
        return (
          <React.Fragment key={idx}>
            <line x1={x + offset} y1={y} x2={x + offset} y2={y + s} stroke="#065f46" strokeWidth="0.65" opacity="0.45" />
            <line x1={x} y1={y + offset} x2={x + s} y2={y + offset} stroke="#065f46" strokeWidth="0.65" opacity="0.45" />
          </React.Fragment>
        );
      })}
    </g>
  );
}

function renderTenRod(x: number, y: number, key: string) {
  const w = 13;
  const h = 80;
  return (
    <g key={key}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="2"
        fill="#60a5fa"
        stroke="#1d4ed8"
        strokeWidth="1.35"
      />
      {Array.from({ length: 9 }, (_, idx) => {
        const ly = y + (idx + 1) * (h / 10);
        return (
          <line
            key={idx}
            x1={x}
            y1={ly}
            x2={x + w}
            y2={ly}
            stroke="#1e3a8a"
            strokeWidth="0.75"
            opacity="0.55"
          />
        );
      })}
    </g>
  );
}

function renderOneCube(x: number, y: number, key: string) {
  const s = 14;
  return (
    <g key={key}>
      <rect
        x={x}
        y={y}
        width={s}
        height={s}
        rx="2.5"
        fill="#fbbf24"
        stroke="#b45309"
        strokeWidth="1.35"
      />
      <rect
        x={x + 2.5}
        y={y + 2}
        width={s - 5}
        height={3}
        rx="1"
        fill="#fef3c7"
        opacity="0.65"
      />
    </g>
  );
}

function renderBlockGroup(
  g: BaseTenGroupData,
  startX: number,
  startY: number,
  dims: GroupDimensions,
  showPlaceLabels: boolean,
  prefix: string
) {
  const th = Math.max(0, Math.min(9, g.thousands || 0));
  const h = Math.max(0, Math.min(9, g.hundreds || 0));
  const t = Math.max(0, Math.min(19, g.tens || 0));
  const o = Math.max(0, Math.min(19, g.ones || 0));

  const { thW, hW, tW, oW, thSlotW, hSlotW, tSlotW, oSlotW, gap } = dims;

  let curX = startX;
  const labelOffsetY = showPlaceLabels ? 16 : 0;
  const bodyY = startY + labelOffsetY;

  const nodes: React.ReactNode[] = [];

  if (th > 0) {
    if (showPlaceLabels) {
      nodes.push(
        <text
          key={`${prefix}-lbl-th`}
          x={curX + thSlotW / 2}
          y={startY + 9}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#5b21b6"
        >
          UM (1.000)
        </text>
      );
    }
    const blockX = curX + (thSlotW - thW) / 2;
    for (let i = 0; i < th; i++) {
      const col = i % dims.thCols;
      const row = Math.floor(i / dims.thCols);
      nodes.push(renderThousandCube(blockX + col * 66, bodyY + row * 62, `${prefix}-th-${i}`));
    }
    curX += thSlotW + gap;
  }

  if (h > 0) {
    if (showPlaceLabels) {
      nodes.push(
        <text
          key={`${prefix}-lbl-h`}
          x={curX + hSlotW / 2}
          y={startY + 9}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#047857"
        >
          Centenas (100)
        </text>
      );
    }
    const blockX = curX + (hSlotW - hW) / 2;
    for (let i = 0; i < h; i++) {
      const col = i % dims.hCols;
      const row = Math.floor(i / dims.hCols);
      nodes.push(renderHundredPlate(blockX + col * 56, bodyY + row * 56, `${prefix}-h-${i}`));
    }
    curX += hSlotW + gap;
  }

  if (t > 0) {
    if (showPlaceLabels) {
      nodes.push(
        <text
          key={`${prefix}-lbl-t`}
          x={curX + tSlotW / 2}
          y={startY + 9}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#1d4ed8"
        >
          Decenas (10)
        </text>
      );
    }
    const blockX = curX + (tSlotW - tW) / 2;
    for (let i = 0; i < t; i++) {
      const col = i % 10;
      const row = Math.floor(i / 10);
      nodes.push(renderTenRod(blockX + col * 17, bodyY + row * 86, `${prefix}-t-${i}`));
    }
    curX += tSlotW + gap;
  }

  if (o > 0) {
    if (showPlaceLabels) {
      nodes.push(
        <text
          key={`${prefix}-lbl-o`}
          x={curX + oSlotW / 2}
          y={startY + 9}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#b45309"
        >
          Unidades (1)
        </text>
      );
    }
    const blockX = curX + (oSlotW - oW) / 2;
    for (let i = 0; i < o; i++) {
      const col = Math.floor(i / 5);
      const row = i % 5;
      // Align bottom-up or top-down neatly within row
      nodes.push(renderOneCube(blockX + col * 18, bodyY + row * 18, `${prefix}-o-${i}`));
    }
  }

  if (th === 0 && h === 0 && t === 0 && o === 0) {
    nodes.push(
      <text
        key={`${prefix}-zero`}
        x={startX + dims.width / 2}
        y={bodyY + 38}
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fill="#64748b"
      >
        (Sin bloques = 0)
      </text>
    );
  }

  return nodes;
}

export const BaseTenBlocksVisual: React.FC<{ visualData?: BaseTenBlocksVisualData }> = ({
  visualData,
}) => {
  if (!visualData) return null;

  const {
    title,
    layout = 'single',
    thousands = 0,
    hundreds = 0,
    tens = 0,
    ones = 0,
    showPlaceLabels = false,
    showLegend = true,
    groupA,
    groupB,
    groupALabel = 'Opción A',
    groupBLabel = 'Opción B',
    operator = '+',
  } = visualData;

  const renderLegendRow = (
    y: number,
    svgWidth: number,
    hasTh: boolean,
    hasH: boolean,
    hasT: boolean,
    hasO: boolean
  ) => {
    const items: Array<{ key: string; label: string; color: string; stroke: string; kind: 'th' | 'h' | 't' | 'o' }> = [];
    if (hasTh) items.push({ key: 'th', label: 'Cubo = 1.000', color: '#8b5cf6', stroke: '#5b21b6', kind: 'th' });
    if (hasH) items.push({ key: 'h', label: 'Placa = 100', color: '#34d399', stroke: '#047857', kind: 'h' });
    if (hasT || !hasH) items.push({ key: 't', label: 'Barra = 10', color: '#60a5fa', stroke: '#1d4ed8', kind: 't' });
    if (hasO || !hasH) items.push({ key: 'o', label: 'Cubito = 1', color: '#fbbf24', stroke: '#b45309', kind: 'o' });

    const itemWidth = 94;
    const totalLegendW = items.length * itemWidth;
    let lx = Math.max(12, (svgWidth - totalLegendW) / 2);

    return (
      <g>
        <line x1={16} y1={y - 6} x2={svgWidth - 16} y2={y - 6} stroke="#e2e8f0" strokeWidth="1" />
        {items.map(it => {
          const x0 = lx;
          lx += itemWidth;
          return (
            <g key={it.key}>
              {it.kind === 't' ? (
                <rect x={x0 + 4} y={y + 1} width={5} height={14} rx="1" fill={it.color} stroke={it.stroke} strokeWidth="1" />
              ) : (
                <rect x={x0} y={y + 2} width={12} height={12} rx="2" fill={it.color} stroke={it.stroke} strokeWidth="1" />
              )}
              <text x={x0 + 17} y={y + 12} fontSize="10.5" fontWeight="600" fill="#475569">
                {it.label}
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  if ((layout === 'compare' || layout === 'operation') && groupA && groupB) {
    const dimA = measureGroup(groupA, false);
    const dimB = measureGroup(groupB, false);
    const padX = 16;
    const boxPad = 14;
    const midGap = layout === 'operation' ? 38 : 20;
    const boxAW = dimA.width + boxPad * 2;
    const boxBW = dimB.width + boxPad * 2;
    const bodyH = Math.max(dimA.height, dimB.height);
    const headerH = 26;
    const legendH = showLegend ? 26 : 6;
    const hasTh = (groupA.thousands || 0) > 0 || (groupB.thousands || 0) > 0;
    const hasH = (groupA.hundreds || 0) > 0 || (groupB.hundreds || 0) > 0;
    const hasT = (groupA.tens || 0) > 0 || (groupB.tens || 0) > 0;
    const hasO = (groupA.ones || 0) > 0 || (groupB.ones || 0) > 0;
    const legendCount = (hasTh ? 1 : 0) + (hasH ? 1 : 0) + (hasT || !hasH ? 1 : 0) + (hasO || !hasH ? 1 : 0);
    const svgW = Math.max(340, padX * 2 + boxAW + midGap + boxBW, showLegend ? legendCount * 94 + 24 : 0);
    const boxY = 10;
    const boxH = headerH + bodyH + 14;
    const svgH = boxY + boxH + legendH + 8;

    const totalBoxesW = boxAW + midGap + boxBW;
    const boxAX = (svgW - totalBoxesW) / 2;
    const boxBX = boxAX + boxAW + midGap;

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 sm:p-3 shadow-xs w-full max-w-2xl">
          {title && (
            <div className="text-xs font-bold text-slate-700 text-center mb-1.5">
              {title}
            </div>
          )}
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto bg-slate-50/50 rounded-lg border border-slate-200"
          >
            {/* Box A */}
            <rect
              x={boxAX}
              y={boxY}
              width={boxAW}
              height={boxH}
              rx="10"
              fill="#ffffff"
              stroke="#93c5fd"
              strokeWidth="1.8"
            />
            <text
              x={boxAX + boxAW / 2}
              y={boxY + 18}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#1d4ed8"
            >
              {groupA.label || groupALabel}
            </text>
            {renderBlockGroup(
              groupA,
              boxAX + boxPad,
              boxY + headerH + (bodyH - dimA.height) / 2,
              dimA,
              false,
              'a'
            )}

            {/* Operator if operation mode */}
            {layout === 'operation' && (
              <text
                x={boxAX + boxAW + midGap / 2}
                y={boxY + boxH / 2 + 6}
                textAnchor="middle"
                fontSize="24"
                fontWeight="800"
                fill="#0f172a"
              >
                {operator}
              </text>
            )}

            {/* Box B */}
            <rect
              x={boxBX}
              y={boxY}
              width={boxBW}
              height={boxH}
              rx="10"
              fill="#ffffff"
              stroke="#fcd34d"
              strokeWidth="1.8"
            />
            <text
              x={boxBX + boxBW / 2}
              y={boxY + 18}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#b45309"
            >
              {groupB.label || groupBLabel}
            </text>
            {renderBlockGroup(
              groupB,
              boxBX + boxPad,
              boxY + headerH + (bodyH - dimB.height) / 2,
              dimB,
              false,
              'b'
            )}

            {showLegend && renderLegendRow(boxY + boxH + 10, svgW, hasTh, hasH, hasT, hasO)}
          </svg>
        </div>
      </div>
    );
  }

  const singleGroup: BaseTenGroupData = { thousands, hundreds, tens, ones };
  const dims = measureGroup(singleGroup, showPlaceLabels);
  const padX = 24;
  const padTop = 14;
  const labelH = showPlaceLabels ? 16 : 0;
  const legendH = showLegend ? 28 : 8;
  const legendCount =
    (thousands > 0 ? 1 : 0) +
    (hundreds > 0 ? 1 : 0) +
    (tens > 0 || hundreds === 0 ? 1 : 0) +
    (ones > 0 || hundreds === 0 ? 1 : 0);
  const svgW = Math.max(280, dims.width + padX * 2, showLegend ? legendCount * 94 + 24 : 0);
  const svgH = padTop + labelH + dims.height + 12 + legendH;
  const startX = (svgW - dims.width) / 2;

  return (
    <div className="my-2 flex flex-col items-center w-full">
      <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 sm:p-3 shadow-xs w-full max-w-lg">
        {title && (
          <div className="text-xs font-bold text-slate-700 text-center mb-1.5">
            {title}
          </div>
        )}
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto bg-slate-50/50 rounded-lg border border-slate-200"
        >
          {renderBlockGroup(singleGroup, startX, padTop, dims, showPlaceLabels, 'single')}
          {showLegend &&
            renderLegendRow(
              padTop + labelH + dims.height + 12,
              svgW,
              thousands > 0,
              hundreds > 0,
              tens > 0,
              ones > 0
            )}
        </svg>
      </div>
    </div>
  );
};
