import React from 'react';
import { ConcreteItemKind, renderItemGlyph } from './ObjectCollectionVisual';
import { MathText } from '../../MathText';

export type FractionModelVariant =
  | 'circle'
  | 'pizza'
  | 'pie'
  | 'grid'
  | 'chocolate'
  | 'hundred_grid'
  | 'square_diagonals'
  | 'triangle'
  | 'hexagon'
  | 'pentagon'
  | 'octagon'
  | 'jar'
  | 'set'
  | 'bar';

export interface SingleFractionSpec {
  numerator: number;
  denominator: number;
  variant?: FractionModelVariant;
  item?: ConcreteItemKind;
  label?: string;
  fillColor?: string;
}

export interface FractionVisualData extends SingleFractionSpec {
  title?: string;
  caption?: string;
  secondary?: SingleFractionSpec;
}

interface FractionVisualProps {
  visualData: FractionVisualData;
  defaultVariant?: FractionModelVariant;
}

const getGridDimensions = (den: number): [number, number] => {
  switch (den) {
    case 2:
      return [1, 2];
    case 3:
      return [1, 3];
    case 4:
      return [2, 2];
    case 5:
      return [1, 5];
    case 6:
      return [2, 3];
    case 8:
      return [2, 4];
    case 9:
      return [3, 3];
    case 10:
      return [2, 5];
    case 12:
      return [3, 4];
    case 100:
      return [10, 10];
    default: {
      if (den > 12) {
        const cols = Math.min(10, Math.ceil(Math.sqrt(den)));
        const rows = Math.ceil(den / cols);
        return [rows, cols];
      }
      return [1, Math.max(1, den)];
    }
  }
};

const regularPolygonPoints = (
  cx: number,
  cy: number,
  r: number,
  sides: number,
  angleOffset = -Math.PI / 2
): Array<[number, number]> =>
  Array.from({ length: sides }, (_, k) => {
    const a = angleOffset + (k * 2 * Math.PI) / sides;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

const ptsToStr = (pts: Array<[number, number]>): string =>
  pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

function renderSingleModel(
  spec: SingleFractionSpec,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number,
  uid: string,
  fallbackVariant: FractionModelVariant
): React.ReactNode {
  const den = Math.max(1, Math.round(Number(spec.denominator) || 4));
  const num = Math.max(0, Math.min(den, Math.round(Number(spec.numerator) || 0)));
  const variant: FractionModelVariant = spec.variant || fallbackVariant;
  const fillColor = spec.fillColor || '#0ea5e9';
  const strokeMain = '#334155';

  // 1. 10x10 Hundredths Grid
  if (variant === 'hundred_grid' || den === 100) {
    const size = Math.min(maxW, maxH) * 0.92;
    const cell = size / 10;
    const x0 = cx - size / 2;
    const y0 = cy - size / 2;
    return (
      <g key={`${uid}-100`}>
        <rect
          x={x0}
          y={y0}
          width={size}
          height={size}
          fill="#ffffff"
          stroke={strokeMain}
          strokeWidth="1.8"
          rx="2"
        />
        {Array.from({ length: 100 }, (_, i) => {
          const row = Math.floor(i / 10);
          const col = i % 10;
          const active = i < num;
          return (
            <rect
              key={`${uid}-c-${i}`}
              x={x0 + col * cell}
              y={y0 + row * cell}
              width={cell}
              height={cell}
              fill={active ? fillColor : '#ffffff'}
              stroke="#64748b"
              strokeWidth="0.7"
            />
          );
        })}
        {/* Emphasize 5x5 quadrant guidelines softly for easier visual counting */}
        <line
          x1={cx}
          y1={y0}
          x2={cx}
          y2={y0 + size}
          stroke="#1e293b"
          strokeWidth="1.2"
        />
        <line
          x1={x0}
          y1={cy}
          x2={x0 + size}
          y2={cy}
          stroke="#1e293b"
          strokeWidth="1.2"
        />
        <rect
          x={x0}
          y={y0}
          width={size}
          height={size}
          fill="none"
          stroke={strokeMain}
          strokeWidth="1.8"
          rx="2"
        />
      </g>
    );
  }

  // 2. Circle / Pizza / Pie
  if (variant === 'circle' || variant === 'pizza' || variant === 'pie') {
    const r = Math.min(maxW, maxH) * 0.45;
    if (den === 1) {
      return (
        <g key={`${uid}-c1`}>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill={num >= 1 ? (variant === 'pizza' ? '#facc15' : variant === 'pie' ? '#fb7185' : fillColor) : '#f8fafc'}
            stroke={strokeMain}
            strokeWidth="2"
          />
        </g>
      );
    }

    const rInner = variant === 'pizza' ? r * 0.84 : variant === 'pie' ? r * 0.88 : r;

    return (
      <g key={`${uid}-${variant}`}>
        {/* Plate / Base circle */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="#f8fafc"
          stroke={variant === 'pizza' ? '#cbd5e1' : strokeMain}
          strokeWidth={variant === 'pizza' ? '1.8' : '2'}
        />

        {/* Slices */}
        {Array.from({ length: den }, (_, i) => {
          const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / den;
          const a2 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / den;
          const aMid = (a1 + a2) / 2;
          const largeArc = (2 * Math.PI) / den > Math.PI ? 1 : 0;
          const active = i < num;

          const x1 = cx + r * Math.cos(a1);
          const y1 = cy + r * Math.sin(a1);
          const x2 = cx + r * Math.cos(a2);
          const y2 = cy + r * Math.sin(a2);

          const ix1 = cx + rInner * Math.cos(a1);
          const iy1 = cy + rInner * Math.sin(a1);
          const ix2 = cx + rInner * Math.cos(a2);
          const iy2 = cy + rInner * Math.sin(a2);

          const outerPath = `M ${cx.toFixed(2)} ${cy.toFixed(2)} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
          const innerPath = `M ${cx.toFixed(2)} ${cy.toFixed(2)} L ${ix1.toFixed(2)} ${iy1.toFixed(2)} A ${rInner.toFixed(2)} ${rInner.toFixed(2)} 0 ${largeArc} 1 ${ix2.toFixed(2)} ${iy2.toFixed(2)} Z`;

          if (variant === 'pizza') {
            const pepDist = rInner * 0.56;
            const px = cx + pepDist * Math.cos(aMid);
            const py = cy + pepDist * Math.sin(aMid);
            const pep2Dist = rInner * 0.34;
            const p2x = cx + pep2Dist * Math.cos(aMid + 0.14);
            const p2y = cy + pep2Dist * Math.sin(aMid + 0.14);
            return (
              <g key={`${uid}-sl-${i}`}>
                {active ? (
                  <>
                    <path d={outerPath} fill="#d97706" stroke="#92400e" strokeWidth="1.4" />
                    <path d={innerPath} fill="#fde047" stroke="#b45309" strokeWidth="1.1" />
                    <circle cx={px} cy={py} r={Math.max(3, r * 0.085)} fill="#dc2626" stroke="#991b1b" strokeWidth="0.8" />
                    {den <= 6 && (
                      <circle cx={p2x} cy={p2y} r={Math.max(2.5, r * 0.065)} fill="#dc2626" stroke="#991b1b" strokeWidth="0.8" />
                    )}
                  </>
                ) : (
                  <path
                    d={outerPath}
                    fill="#ffffff"
                    stroke="#64748b"
                    strokeWidth="1.3"
                    strokeDasharray="3,2"
                  />
                )}
              </g>
            );
          }

          if (variant === 'pie') {
            const berryDist = rInner * 0.55;
            const bx = cx + berryDist * Math.cos(aMid);
            const by = cy + berryDist * Math.sin(aMid);
            return (
              <g key={`${uid}-pie-${i}`}>
                {active ? (
                  <>
                    <path d={outerPath} fill="#f59e0b" stroke="#92400e" strokeWidth="1.3" />
                    <path d={innerPath} fill="#fb7185" stroke="#be123c" strokeWidth="1.1" />
                    <circle cx={bx} cy={by} r={Math.max(2.5, r * 0.065)} fill="#fff1f2" opacity="0.85" />
                  </>
                ) : (
                  <path d={outerPath} fill="#ffffff" stroke="#475569" strokeWidth="1.4" />
                )}
              </g>
            );
          }

          // Geometric circle
          return (
            <path
              key={`${uid}-gc-${i}`}
              d={outerPath}
              fill={active ? fillColor : '#ffffff'}
              stroke={strokeMain}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          );
        })}

        {/* Crisp outer & center highlight */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={variant === 'pizza' ? '#78350f' : strokeMain}
          strokeWidth="1.8"
        />
      </g>
    );
  }

  // 3. Square divided by diagonals (den = 4, or 2)
  if (variant === 'square_diagonals') {
    const s = Math.min(maxW, maxH) * 0.84;
    const hs = s / 2;
    const tl: [number, number] = [cx - hs, cy - hs];
    const tr: [number, number] = [cx + hs, cy - hs];
    const br: [number, number] = [cx + hs, cy + hs];
    const bl: [number, number] = [cx - hs, cy + hs];
    const center: [number, number] = [cx, cy];

    const polys: Array<Array<[number, number]>> =
      den === 2
        ? [
            [tl, tr, bl],
            [tr, br, bl],
          ]
        : [
            [tl, tr, center],
            [tr, br, center],
            [br, bl, center],
            [bl, tl, center],
          ];

    return (
      <g key={`${uid}-sqd`}>
        {polys.map((poly, idx) => (
          <polygon
            key={`${uid}-sqd-${idx}`}
            points={ptsToStr(poly)}
            fill={idx < num ? fillColor : '#ffffff'}
            stroke={strokeMain}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        ))}
      </g>
    );
  }

  // 4. Equilateral Triangle divided into 2 or 4 congruent triangles
  if (variant === 'triangle') {
    const side = Math.min(maxW * 0.9, maxH / 0.866 * 0.9);
    const h = (side * Math.sqrt(3)) / 2;
    const top: [number, number] = [cx, cy - h / 2];
    const bl: [number, number] = [cx - side / 2, cy + h / 2];
    const br: [number, number] = [cx + side / 2, cy + h / 2];

    let polys: Array<Array<[number, number]>>;
    if (den === 2) {
      const mb: [number, number] = [cx, cy + h / 2];
      polys = [
        [top, mb, bl],
        [top, br, mb],
      ];
    } else {
      const ml: [number, number] = [(top[0] + bl[0]) / 2, (top[1] + bl[1]) / 2];
      const mr: [number, number] = [(top[0] + br[0]) / 2, (top[1] + br[1]) / 2];
      const mb: [number, number] = [(bl[0] + br[0]) / 2, (bl[1] + br[1]) / 2];
      polys = [
        [top, mr, ml],
        [ml, mb, bl],
        [ml, mr, mb],
        [mr, br, mb],
      ];
    }

    return (
      <g key={`${uid}-tri`}>
        {polys.map((poly, idx) => (
          <polygon
            key={`${uid}-tri-${idx}`}
            points={ptsToStr(poly)}
            fill={idx < num ? fillColor : '#ffffff'}
            stroke={strokeMain}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        ))}
      </g>
    );
  }

  // 5. Regular Hexagon (2 trapezoids, 3 rhombuses, or 6 equilateral triangles)
  if (variant === 'hexagon') {
    const r = Math.min(maxW, maxH) * 0.45;
    const v = regularPolygonPoints(cx, cy, r, 6, -Math.PI / 2);
    const center: [number, number] = [cx, cy];

    let polys: Array<Array<[number, number]>>;
    if (den === 2) {
      polys = [
        [v[0], v[1], v[2], v[3]],
        [v[3], v[4], v[5], v[0]],
      ];
    } else if (den === 3) {
      polys = [
        [center, v[0], v[1], v[2]],
        [center, v[2], v[3], v[4]],
        [center, v[4], v[5], v[0]],
      ];
    } else {
      polys = Array.from({ length: 6 }, (_, k) => [center, v[k], v[(k + 1) % 6]]);
    }

    return (
      <g key={`${uid}-hex`}>
        {polys.map((poly, idx) => (
          <polygon
            key={`${uid}-hex-${idx}`}
            points={ptsToStr(poly)}
            fill={idx < num ? fillColor : '#ffffff'}
            stroke={strokeMain}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        ))}
      </g>
    );
  }

  // 6. Regular Pentagon (5 congruent triangles) or Octagon (8 congruent triangles)
  if (variant === 'pentagon' || variant === 'octagon') {
    const sides = variant === 'pentagon' ? 5 : 8;
    const r = Math.min(maxW, maxH) * 0.45;
    const offset = variant === 'octagon' ? -Math.PI / 2 + Math.PI / 8 : -Math.PI / 2;
    const v = regularPolygonPoints(cx, cy, r, sides, offset);
    const center: [number, number] = [cx, cy];

    return (
      <g key={`${uid}-${variant}`}>
        {Array.from({ length: sides }, (_, k) => (
          <polygon
            key={`${uid}-${variant}-${k}`}
            points={ptsToStr([center, v[k], v[(k + 1) % sides]])}
            fill={k < num ? fillColor : '#ffffff'}
            stroke={strokeMain}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        ))}
      </g>
    );
  }

  // 7. Graduated Jar / Measuring Pitcher
  if (variant === 'jar') {
    const jarW = Math.min(maxW * 0.56, 86);
    const jarH = Math.min(maxH * 0.84, 108);
    const x0 = cx - jarW / 2 - 6;
    const y0 = cy - jarH / 2 + 4;
    const levelH = jarH / den;
    const liquidColor = spec.fillColor || '#38bdf8';

    return (
      <g key={`${uid}-jar`}>
        {/* Pitcher handle */}
        <path
          d={`M ${x0 + jarW} ${y0 + jarH * 0.18} C ${x0 + jarW + 24} ${y0 + jarH * 0.18}, ${x0 + jarW + 24} ${y0 + jarH * 0.72}, ${x0 + jarW} ${y0 + jarH * 0.72}`}
          fill="none"
          stroke={strokeMain}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d={`M ${x0 + jarW} ${y0 + jarH * 0.18} C ${x0 + jarW + 24} ${y0 + jarH * 0.18}, ${x0 + jarW + 24} ${y0 + jarH * 0.72}, ${x0 + jarW} ${y0 + jarH * 0.72}`}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Glass interior background */}
        <rect
          x={x0}
          y={y0}
          width={jarW}
          height={jarH}
          rx="6"
          fill="#ffffff"
        />

        {/* Filled levels from bottom up */}
        {Array.from({ length: den }, (_, idx) => {
          const bandFromBottom = idx;
          const isFilled = bandFromBottom < num;
          const by = y0 + jarH - (idx + 1) * levelH;
          return (
            <rect
              key={`${uid}-jar-${idx}`}
              x={x0 + 1.5}
              y={by}
              width={jarW - 3}
              height={levelH}
              fill={isFilled ? liquidColor : '#f8fafc'}
            />
          );
        })}

        {/* Graduation division lines across the glass */}
        {Array.from({ length: den - 1 }, (_, k) => {
          const ly = y0 + (k + 1) * levelH;
          return (
            <line
              key={`${uid}-jline-${k}`}
              x1={x0}
              y1={ly}
              x2={x0 + jarW}
              y2={ly}
              stroke="#475569"
              strokeWidth="1.3"
              strokeDasharray="4,2"
            />
          );
        })}

        {/* Left tick marks for quick counting */}
        {Array.from({ length: den + 1 }, (_, k) => {
          const ly = y0 + k * levelH;
          return (
            <line
              key={`${uid}-jtick-${k}`}
              x1={x0 - 4}
              y1={ly}
              x2={x0 + 9}
              y2={ly}
              stroke="#1e293b"
              strokeWidth="1.5"
            />
          );
        })}

        {/* Glass outline + pouring lip */}
        <path
          d={`M ${x0 - 7} ${y0} L ${x0} ${y0 + 7} L ${x0} ${y0 + jarH - 6} Q ${x0} ${y0 + jarH} ${x0 + 6} ${y0 + jarH} L ${x0 + jarW - 6} ${y0 + jarH} Q ${x0 + jarW} ${y0 + jarH} ${x0 + jarW} ${y0 + jarH - 6} L ${x0 + jarW} ${y0} Z`}
          fill="none"
          stroke={strokeMain}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  // 8. Discrete Set / Collection of Everyday Objects
  if (variant === 'set') {
    const itemKind: ConcreteItemKind = spec.item || 'apple';
    const cols = den <= 4 ? den : den <= 6 ? 3 : den === 8 || den === 12 ? 4 : 5;
    const rows = Math.ceil(den / cols);
    const cellSize = Math.min(
      Math.floor((maxW * 0.92) / cols),
      Math.floor((maxH * 0.9) / rows),
      38
    );
    const gridW = cols * cellSize;
    const gridH = rows * cellSize;
    const x0 = cx - gridW / 2;
    const y0 = cy - gridH / 2;

    return (
      <g key={`${uid}-set`}>
        {Array.from({ length: den }, (_, i) => {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const ix = x0 + c * cellSize + cellSize / 2;
          const iy = y0 + r * cellSize + cellSize / 2;
          const active = i < num;
          const boxS = cellSize - 5;
          return (
            <g key={`${uid}-set-${i}`}>
              <rect
                x={ix - boxS / 2}
                y={iy - boxS / 2}
                width={boxS}
                height={boxS}
                rx="8"
                fill={active ? '#e0f2fe' : '#ffffff'}
                stroke={active ? '#0284c7' : '#94a3b8'}
                strokeWidth={active ? '1.6' : '1.3'}
                strokeDasharray={active ? undefined : '3,2'}
              />
              {renderItemGlyph(itemKind, ix, iy, `${uid}-g-${i}`, !active)}
            </g>
          );
        })}
      </g>
    );
  }

  // 9. Grid or Chocolate Bar (2D rectangular grid)
  if (variant === 'grid' || variant === 'chocolate') {
    const [rows, cols] = getGridDimensions(den);
    const cellW = Math.min((maxW * 0.88) / cols, (maxH * 0.85) / rows, 42);
    const cellH = variant === 'chocolate' ? cellW * 0.85 : cellW;
    const totalW = cols * cellW;
    const totalH = rows * cellH;
    const x0 = cx - totalW / 2;
    const y0 = cy - totalH / 2;
    const isChoc = variant === 'chocolate';

    return (
      <g key={`${uid}-${variant}`}>
        {isChoc && (
          <rect
            x={x0 - 4}
            y={y0 - 4}
            width={totalW + 8}
            height={totalH + 8}
            rx="6"
            fill="#f1f5f9"
            stroke="#64748b"
            strokeWidth="1.4"
          />
        )}
        {Array.from({ length: den }, (_, i) => {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const rx = x0 + c * cellW;
          const ry = y0 + r * cellH;
          const active = i < num;
          return (
            <g key={`${uid}-cell-${i}`}>
              <rect
                x={rx}
                y={ry}
                width={cellW}
                height={cellH}
                fill={active ? (isChoc ? '#78350f' : fillColor) : '#ffffff'}
                stroke={isChoc ? '#451a03' : strokeMain}
                strokeWidth="1.6"
              />
              {isChoc && active && (
                <rect
                  x={rx + 4}
                  y={ry + 4}
                  width={Math.max(4, cellW - 8)}
                  height={Math.max(4, cellH - 8)}
                  rx="2"
                  fill="#92400e"
                  stroke="#b45309"
                  strokeWidth="0.9"
                />
              )}
            </g>
          );
        })}
      </g>
    );
  }

  // 10. Clean SVG Horizontal Bar (fallback / bar variant without spoiler text)
  const barW = Math.min(maxW * 0.92, 224);
  const barH = Math.min(maxH * 0.42, 46);
  const bx = cx - barW / 2;
  const by = cy - barH / 2;
  const segW = barW / den;

  return (
    <g key={`${uid}-bar`}>
      {Array.from({ length: den }, (_, i) => (
        <rect
          key={`${uid}-bar-${i}`}
          x={bx + i * segW}
          y={by}
          width={segW}
          height={barH}
          fill={i < num ? fillColor : '#ffffff'}
          stroke={strokeMain}
          strokeWidth="1.8"
        />
      ))}
    </g>
  );
}

export const FractionVisual: React.FC<FractionVisualProps> = ({
  visualData,
  defaultVariant = 'circle',
}) => {
  if (!visualData) return null;
  const { title, caption, secondary, ...primary } = visualData;
  const uid = React.useId().replace(/:/g, '');

  const isDual = Boolean(secondary);
  const width = isDual ? 340 : 260;
  const height = isDual
    ? primary.label || secondary?.label
      ? 162
      : 146
    : 148;

  return (
    <div className="my-2 flex flex-col items-center w-full">
      <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 sm:p-3 shadow-xs w-full max-w-md flex flex-col items-center">
        {title && (
          <div className="text-xs font-bold text-slate-700 text-center mb-1.5">
            <MathText text={title} />
          </div>
        )}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-44 bg-slate-50/60 rounded-lg border border-slate-100"
        >
          {isDual && secondary ? (
            <>
              {renderSingleModel(primary, 82, 68, 140, 114, `${uid}-a`, defaultVariant)}
              {primary.label && (
                <text
                  x="82"
                  y="148"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="bold"
                  fill="#334155"
                >
                  {primary.label}
                </text>
              )}
              <line
                x1="170"
                y1="16"
                x2="170"
                y2={height - 16}
                stroke="#cbd5e1"
                strokeWidth="1.4"
                strokeDasharray="4,3"
              />
              {renderSingleModel(secondary, 258, 68, 140, 114, `${uid}-b`, defaultVariant)}
              {secondary.label && (
                <text
                  x="258"
                  y="148"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="bold"
                  fill="#334155"
                >
                  {secondary.label}
                </text>
              )}
            </>
          ) : (
            renderSingleModel(primary, 130, 74, 224, 126, `${uid}-s`, defaultVariant)
          )}
        </svg>
        {caption && (
          <span className="text-[11px] font-medium text-slate-500 mt-1.5 text-center">
            <MathText text={caption} />
          </span>
        )}
      </div>
    </div>
  );
};
