import React from 'react';
import { renderEverydayObjectGlyph } from './EverydayObjectsGlyphs';

export interface GeometryDiagramData {
  kind:
    | 'spatial_position'
    | 'shape_2d'
    | 'solid_3d'
    | 'everyday_object'
    | 'net_2d'
    | 'lines_demo'
    | 'symmetry_figure'
    | 'isometry'
    | 'grid_map'
    | 'cartesian_plane'
    | 'ruler_compare'
    | 'unit_grid'
    | 'polygon_diagonals'
    | 'triangle_elements';
  title?: string;
  caption?: string;
  [key: string]: any;
}

const drawMiniToy = (toy: string, cx: number, cy: number) => {
  switch (toy) {
    case 'pelota':
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <circle cx="0" cy="0" r="11" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.6" />
          <path d="M -8 -6 Q 0 0 8 -6" fill="none" stroke="#ffffff" strokeWidth="1.6" />
          <circle cx="0" cy="0" r="3" fill="#fde047" />
        </g>
      );
    case 'libro':
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <rect x="-12" y="-9" width="24" height="18" rx="2" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1.5" />
          <rect x="-12" y="-9" width="5" height="18" rx="1" fill="#1e40af" />
          <rect x="-4" y="-4" width="12" height="5" rx="1" fill="#fef08a" />
        </g>
      );
    case 'oso':
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <circle cx="-7" cy="-8" r="4" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
          <circle cx="7" cy="-8" r="4" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
          <circle cx="0" cy="-1" r="9.5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.4" />
          <ellipse cx="0" cy="2" rx="4.5" ry="3.2" fill="#fde68a" />
          <circle cx="-3.5" cy="-3" r="1.3" fill="#1e293b" />
          <circle cx="3.5" cy="-3" r="1.3" fill="#1e293b" />
          <circle cx="0" cy="1" r="1.5" fill="#78350f" />
        </g>
      );
    case 'flor':
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          {[0, 72, 144, 216, 288].map(a => {
            const r = (a * Math.PI) / 180;
            return <circle key={a} cx={Math.cos(r) * 6.5} cy={Math.sin(r) * 6.5} r="4.3" fill="#f472b6" stroke="#db2777" strokeWidth="1" />;
          })}
          <circle cx="0" cy="0" r="4" fill="#facc15" />
        </g>
      );
    case 'manzana':
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <circle cx="0" cy="1" r="9.5" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.4" />
          <path d="M 0 -8 L 2 -13" stroke="#78350f" strokeWidth="1.8" />
          <ellipse cx="4.5" cy="-10" rx="4" ry="2" fill="#22c55e" />
        </g>
      );
    case 'caja':
    default:
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <rect x="-11" y="-8" width="22" height="16" rx="2" fill="#fb923c" stroke="#c2410c" strokeWidth="1.5" />
          <line x1="-11" y1="0" x2="11" y2="0" stroke="#fed7aa" strokeWidth="2" />
        </g>
      );
  }
};

const drawMini2DShape = (shape: string, cx: number, cy: number, scale = 1, fill = '#e0f2fe', stroke = '#0284c7') => {
  const s = scale;
  switch (shape) {
    case 'cuadrado':
      return <rect x={cx - 26 * s} y={cy - 26 * s} width={52 * s} height={52 * s} fill={fill} stroke={stroke} strokeWidth="2.4" rx="2" />;
    case 'rectangulo':
      return <rect x={cx - 38 * s} y={cy - 22 * s} width={76 * s} height={44 * s} fill={fill} stroke={stroke} strokeWidth="2.4" rx="2" />;
    case 'circulo':
      return <circle cx={cx} cy={cy} r={28 * s} fill={fill} stroke={stroke} strokeWidth="2.4" />;
    case 'triangulo':
    case 'triangulo_equilatero':
      return (
        <polygon
          points={`${cx},${cy - 28 * s} ${cx - 30 * s},${cy + 24 * s} ${cx + 30 * s},${cy + 24 * s}`}
          fill={fill}
          stroke={stroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      );
    case 'pentagono': {
      const pts = Array.from({ length: 5 }, (_, i) => {
        const a = ((i * 72 - 90) * Math.PI) / 180;
        return `${(cx + 28 * s * Math.cos(a)).toFixed(1)},${(cy + 28 * s * Math.sin(a)).toFixed(1)}`;
      }).join(' ');
      return <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />;
    }
    case 'hexagono': {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = ((i * 60 - 90) * Math.PI) / 180;
        return `${(cx + 28 * s * Math.cos(a)).toFixed(1)},${(cy + 28 * s * Math.sin(a)).toFixed(1)}`;
      }).join(' ');
      return <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />;
    }
    default:
      return <rect x={cx - 26 * s} y={cy - 26 * s} width={52 * s} height={52 * s} fill={fill} stroke={stroke} strokeWidth="2.4" />;
  }
};

export const GeometryDiagramVisual: React.FC<{ visualData: GeometryDiagramData }> = ({ visualData }) => {
  const { kind, title, caption } = visualData || {};

  const wrap = (svgContent: React.ReactNode, maxWClass = 'max-w-md') => (
    <div className="my-2 flex flex-col items-center w-full">
      <div className={`bg-white border-2 border-slate-200 rounded-xl p-2.5 sm:p-3 shadow-xs w-full ${maxWClass}`}>
        {title && <div className="text-xs font-bold text-slate-700 text-center mb-1.5">{title}</div>}
        {svgContent}
        {caption && <div className="text-[11px] font-medium text-slate-500 text-center mt-1.5">{caption}</div>}
      </div>
    </div>
  );

  // =========================================================
  // 1. SPATIAL POSITION (1° Básico OA 13)
  // =========================================================
  if (kind === 'spatial_position') {
    const { scene = 'shelf_above_below' } = visualData;
    if (scene === 'shelf_above_below') {
      const { topItem = 'pelota', midItem = 'libro', bottomItem = 'oso', topLabel = 'Pelota', midLabel = 'Libro', bottomLabel = 'Oso' } = visualData;
      return wrap(
        <svg viewBox="0 0 280 170" className="w-full h-auto bg-amber-50/40 rounded-lg border border-amber-200">
          {/* Bookshelf frame */}
          <rect x="48" y="14" width="184" height="144" rx="5" fill="#fef3c7" stroke="#92400e" strokeWidth="3" />
          <line x1="48" y1="62" x2="232" y2="62" stroke="#92400e" strokeWidth="3.5" />
          <line x1="48" y1="110" x2="232" y2="110" stroke="#92400e" strokeWidth="3.5" />
          {/* Items on each shelf */}
          {drawMiniToy(topItem, 110, 38)}
          <text x="168" y="42" fontSize="11.5" fontWeight="bold" fill="#78350f">{topLabel}</text>

          {drawMiniToy(midItem, 110, 86)}
          <text x="168" y="90" fontSize="11.5" fontWeight="bold" fill="#78350f">{midLabel}</text>

          {drawMiniToy(bottomItem, 110, 134)}
          <text x="168" y="138" fontSize="11.5" fontWeight="bold" fill="#78350f">{bottomLabel}</text>
        </svg>,
        'max-w-sm'
      );
    }

    if (scene === 'lineup') {
      const names: string[] = visualData.names || ['Camila', 'Tomás', 'Sofía', 'Lucas'];
      const goalLabel: string = visualData.goalLabel || 'Puerta';
      const colors = ['#38bdf8', '#f472b6', '#22c55e', '#f59e0b'];
      return wrap(
        <svg viewBox="0 0 360 128" className="w-full h-auto bg-sky-50/40 rounded-lg border border-sky-200">
          {/* Floor line */}
          <line x1="15" y1="96" x2="345" y2="96" stroke="#94a3b8" strokeWidth="2" />
          {/* Goal door on the right */}
          <rect x="305" y="34" width="32" height="62" rx="3" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
          <circle cx="312" cy="66" r="2.2" fill="#78350f" />
          <text x="321" y="25" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#b45309">{goalLabel}</text>
          {/* Arrow showing walking direction */}
          <line x1="255" y1="22" x2="294" y2="22" stroke="#0284c7" strokeWidth="2" />
          <polygon points="299,22 291,18 291,26" fill="#0284c7" />
          {/* Students lined up right-to-left (index 0 is closest to goal) */}
          {names.slice(0, 4).map((nm, idx) => {
            const x = 262 - idx * 66;
            const col = colors[idx % colors.length];
            return (
              <g key={nm}>
                <circle cx={x} cy="48" r="10" fill="#fed7aa" stroke="#334155" strokeWidth="1.5" />
                {/* Eyes looking right */}
                <circle cx={x + 4} cy="46" r="1.4" fill="#0f172a" />
                <rect x={x - 9} y="60" width="18" height="22" rx="5" fill={col} stroke="#334155" strokeWidth="1.4" />
                <line x1={x - 4} y1="82" x2={x - 4} y2="95" stroke="#334155" strokeWidth="2.5" />
                <line x1={x + 4} y1="82" x2={x + 4} y2="95" stroke="#334155" strokeWidth="2.5" />
                <text x={x} y="114" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0f172a">
                  {nm}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    if (scene === 'box_inside_outside') {
      const { insideItems = 3, outsideItems = 2 } = visualData;
      return wrap(
        <svg viewBox="0 0 300 135" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
          {/* Box */}
          <rect x="40" y="34" width="118" height="78" rx="6" fill="#fef3c7" stroke="#b45309" strokeWidth="2.5" />
          <text x="99" y="25" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#92400e">Caja</text>
          {Array.from({ length: Math.min(6, insideItems) }, (_, i) => {
            const bx = 64 + (i % 3) * 35;
            const by = 60 + Math.floor(i / 3) * 30;
            return <circle key={`in-${i}`} cx={bx} cy={by} r="10" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />;
          })}
          {/* Outside balls */}
          {Array.from({ length: Math.min(6, outsideItems) }, (_, i) => {
            const bx = 198 + (i % 2) * 38;
            const by = 58 + Math.floor(i / 2) * 32;
            return <circle key={`out-${i}`} cx={bx} cy={by} r="10" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5" />;
          })}
          <text x="218" y="25" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#475569">Fuera de la caja</text>
        </svg>,
        'max-w-sm'
      );
    }

    if (scene === 'chair_table') {
      const { onTopLabel = 'Cuaderno', underLabel = 'Pelota', onTopToy = 'libro', underToy = 'pelota' } = visualData;
      return wrap(
        <svg viewBox="0 0 280 140" className="w-full h-auto bg-emerald-50/40 rounded-lg border border-emerald-200">
          {/* Floor */}
          <line x1="25" y1="120" x2="255" y2="120" stroke="#94a3b8" strokeWidth="2" />
          {/* Table */}
          <rect x="65" y="62" width="150" height="12" rx="3" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          <rect x="78" y="74" width="10" height="46" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
          <rect x="192" y="74" width="10" height="46" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
          {/* On top */}
          {drawMiniToy(onTopToy, 118, 48)}
          <text x="155" y="51" fontSize="11" fontWeight="bold" fill="#1e293b">{onTopLabel}</text>
          {/* Underneath */}
          {drawMiniToy(underToy, 125, 106)}
          <text x="165" y="108" fontSize="11" fontWeight="bold" fill="#1e293b">{underLabel}</text>
        </svg>,
        'max-w-sm'
      );
    }

    if (scene === 'left_right_person') {
      const { leftLabel = 'Árbol', rightLabel = 'Casa', leftToy = 'flor', rightToy = 'caja' } = visualData;
      return wrap(
        <svg viewBox="0 0 320 130" className="w-full h-auto bg-sky-50/40 rounded-lg border border-sky-200">
          <line x1="15" y1="104" x2="305" y2="104" stroke="#94a3b8" strokeWidth="2" />
          {/* Left object */}
          {drawMiniToy(leftToy, 62, 72)}
          <text x="62" y="120" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0f172a">{leftLabel}</text>

          {/* Center child facing forward */}
          <circle cx="160" cy="42" r="13" fill="#fed7aa" stroke="#334155" strokeWidth="1.6" />
          <circle cx="155" cy="40" r="1.5" fill="#0f172a" />
          <circle cx="165" cy="40" r="1.5" fill="#0f172a" />
          <path d="M 155 47 Q 160 51 165 47" fill="none" stroke="#0f172a" strokeWidth="1.3" />
          <rect x="148" y="57" width="24" height="28" rx="6" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5" />
          <line x1="154" y1="85" x2="154" y2="104" stroke="#334155" strokeWidth="3" />
          <line x1="166" y1="85" x2="166" y2="104" stroke="#334155" strokeWidth="3" />

          {/* Right object */}
          {drawMiniToy(rightToy, 258, 72)}
          <text x="258" y="120" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0f172a">{rightLabel}</text>
        </svg>,
        'max-w-sm'
      );
    }

    // blocks_between
    const items: Array<{ label: string; color: string }> = visualData.items || [
      { label: 'Rojo', color: '#ef4444' },
      { label: 'Azul', color: '#3b82f6' },
      { label: 'Verde', color: '#22c55e' },
    ];
    return wrap(
      <svg viewBox="0 0 300 110" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        {items.map((it, idx) => {
          const gap = 240 / items.length;
          const bx = 30 + idx * gap + gap / 2 - 24;
          return (
            <g key={it.label}>
              <rect x={bx} y="24" width="48" height="48" rx="7" fill={it.color} stroke="#1e293b" strokeWidth="1.8" />
              <text x={bx + 24} y="92" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e293b">
                {it.label}
              </text>
            </g>
          );
        })}
      </svg>,
      'max-w-sm'
    );
  }

  // =========================================================
  // 2. 2D SHAPES (1°–7° Básico Geometry & Measurement)
  // =========================================================
  if (kind === 'shape_2d') {
    const {
      shape = 'triangulo',
      sideLabels = [],
      angleLabels = [],
      baseLabel,
      heightLabel,
      topBaseLabel,
      diag1Label,
      diag2Label,
      showVertices = false,
      showRightAngle = false,
      compareShapeA,
      compareShapeB,
      compareLabelA = 'Figura A',
      compareLabelB = 'Figura B',
      groups = [],
    } = visualData;

    if (shape === 'multi_shapes_count' && Array.isArray(groups) && groups.length > 0) {
      const twoGroups = groups.length >= 2;
      const gList = groups.slice(0, 2) as Array<{ shape: string; count: number; label: string }>;
      return wrap(
        <svg viewBox="0 0 320 124" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
          {twoGroups && <line x1="160" y1="12" x2="160" y2="112" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4,3" />}
          {gList.map((grp, gIdx) => {
            const zoneW = twoGroups ? 154 : 304;
            const zoneStart = twoGroups ? (gIdx === 0 ? 4 : 162) : 8;
            const n = Math.max(1, Math.min(5, grp.count || 1));
            const shapeScale = twoGroups ? (n >= 3 ? 0.46 : 0.62) : (n >= 4 ? 0.56 : 0.72);
            const fill = gIdx === 0 ? '#e0f2fe' : '#fef3c7';
            const stroke = gIdx === 0 ? '#0284c7' : '#d97706';
            const textCol = gIdx === 0 ? '#0369a1' : '#b45309';
            return (
              <g key={`${grp.shape}-${gIdx}`}>
                {Array.from({ length: n }, (_, idx) => {
                  const step = zoneW / n;
                  const cx = zoneStart + idx * step + step / 2;
                  return (
                    <g key={idx}>
                      {drawMini2DShape(grp.shape, cx, 50, shapeScale, fill, stroke)}
                    </g>
                  );
                })}
                <text x={zoneStart + zoneW / 2} y="106" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill={textCol}>
                  {grp.label}
                </text>
              </g>
            );
          })}
        </svg>,
        'max-w-sm'
      );
    }

    if (shape === 'pair_compare' && compareShapeA && compareShapeB) {
      return wrap(
        <svg viewBox="0 0 320 120" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
          {drawMini2DShape(compareShapeA, 85, 52, 0.95, '#e0f2fe', '#0284c7')}
          <text x="85" y="106" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0369a1">{compareLabelA}</text>
          {drawMini2DShape(compareShapeB, 235, 52, 0.95, '#fef3c7', '#d97706')}
          <text x="235" y="106" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#b45309">{compareLabelB}</text>
        </svg>,
        'max-w-sm'
      );
    }

    return wrap(
      <svg viewBox="0 0 280 155" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        {(shape === 'cuadrado') && (
          <g>
            <rect x="90" y="26" width="100" height="100" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.6" rx="2" />
            {showRightAngle && <rect x="90" y="114" width="12" height="12" fill="none" stroke="#0369a1" strokeWidth="1.6" />}
            {showVertices && [[90,26],[190,26],[190,126],[90,126]].map(([vx,vy],i)=><circle key={i} cx={vx} cy={vy} r="4.5" fill="#e11d48" />)}
            {sideLabels[0] && <text x="140" y="19" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#0369a1">{sideLabels[0]}</text>}
            {sideLabels[1] && <text x="198" y="80" fontSize="11.5" fontWeight="bold" fill="#0369a1">{sideLabels[1]}</text>}
          </g>
        )}

        {(shape === 'rectangulo') && (
          <g>
            <rect x="55" y="34" width="170" height="86" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.6" rx="2" />
            {showRightAngle && <rect x="55" y="108" width="12" height="12" fill="none" stroke="#0369a1" strokeWidth="1.6" />}
            {showVertices && [[55,34],[225,34],[225,120],[55,120]].map(([vx,vy],i)=><circle key={i} cx={vx} cy={vy} r="4.5" fill="#e11d48" />)}
            {sideLabels[0] && <text x="140" y="25" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#0369a1">{sideLabels[0]}</text>}
            {sideLabels[1] && <text x="233" y="80" fontSize="11.5" fontWeight="bold" fill="#0369a1">{sideLabels[1]}</text>}
            {sideLabels[2] && <text x="140" y="137" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#0369a1">{sideLabels[2]}</text>}
            {sideLabels[3] && <text x="47" y="80" textAnchor="end" fontSize="11.5" fontWeight="bold" fill="#0369a1">{sideLabels[3]}</text>}
          </g>
        )}

        {(shape === 'circulo') && (
          <g>
            <circle cx="140" cy="78" r="52" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.6" />
            {sideLabels[0] && (
              <>
                <line x1="140" y1="78" x2="192" y2="78" stroke="#5b21b6" strokeWidth="2" strokeDasharray="4,3" />
                <circle cx="140" cy="78" r="3" fill="#5b21b6" />
                <text x="166" y="71" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#5b21b6">{sideLabels[0]}</text>
              </>
            )}
          </g>
        )}

        {(shape === 'triangulo' || shape === 'triangulo_equilatero') && (
          <g>
            <polygon points="140,22 72,126 208,126" fill="#fef3c7" stroke="#d97706" strokeWidth="2.6" strokeLinejoin="round" />
            {showVertices && [[140,22],[72,126],[208,126]].map(([vx,vy],i)=><circle key={i} cx={vx} cy={vy} r="4.5" fill="#e11d48" />)}
            {sideLabels[0] && <text x="95" y="72" textAnchor="end" fontSize="11" fontWeight="bold" fill="#b45309">{sideLabels[0]}</text>}
            {sideLabels[1] && <text x="185" y="72" textAnchor="start" fontSize="11" fontWeight="bold" fill="#b45309">{sideLabels[1]}</text>}
            {sideLabels[2] && <text x="140" y="143" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#b45309">{sideLabels[2]}</text>}
            {angleLabels[0] && <text x="140" y="48" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[0]}</text>}
            {angleLabels[1] && <text x="92" y="118" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[1]}</text>}
            {angleLabels[2] && <text x="186" y="118" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[2]}</text>}
          </g>
        )}

        {(shape === 'triangulo_isosceles') && (
          <g>
            <polygon points="140,18 92,128 188,128" fill="#fef3c7" stroke="#d97706" strokeWidth="2.6" strokeLinejoin="round" />
            {/* Equal side tick marks */}
            <line x1="111" y1="71" x2="120" y2="75" stroke="#b45309" strokeWidth="2" />
            <line x1="169" y1="71" x2="160" y2="75" stroke="#b45309" strokeWidth="2" />
            {sideLabels[0] && <text x="103" y="72" textAnchor="end" fontSize="11" fontWeight="bold" fill="#b45309">{sideLabels[0]}</text>}
            {sideLabels[1] && <text x="177" y="72" textAnchor="start" fontSize="11" fontWeight="bold" fill="#b45309">{sideLabels[1]}</text>}
            {sideLabels[2] && <text x="140" y="144" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#b45309">{sideLabels[2]}</text>}
            {angleLabels[0] && <text x="140" y="44" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[0]}</text>}
            {angleLabels[1] && <text x="105" y="121" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[1]}</text>}
            {angleLabels[2] && <text x="175" y="121" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[2]}</text>}
          </g>
        )}

        {(shape === 'triangulo_escaleno') && (
          <g>
            <polygon points="95,24 58,126 220,126" fill="#fef3c7" stroke="#d97706" strokeWidth="2.6" strokeLinejoin="round" />
            {sideLabels[0] && <text x="68" y="72" textAnchor="end" fontSize="11" fontWeight="bold" fill="#b45309">{sideLabels[0]}</text>}
            {sideLabels[1] && <text x="166" y="70" textAnchor="start" fontSize="11" fontWeight="bold" fill="#b45309">{sideLabels[1]}</text>}
            {sideLabels[2] && <text x="140" y="143" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#b45309">{sideLabels[2]}</text>}
            {angleLabels[0] && <text x="98" y="50" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[0]}</text>}
            {angleLabels[1] && <text x="74" y="119" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[1]}</text>}
            {angleLabels[2] && <text x="192" y="119" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[2]}</text>}
          </g>
        )}

        {(shape === 'triangulo_rectangulo') && (
          <g>
            <polygon points="75,124 205,124 75,26" fill="#fef3c7" stroke="#d97706" strokeWidth="2.6" strokeLinejoin="round" />
            <rect x="75" y="110" width="14" height="14" fill="none" stroke="#b45309" strokeWidth="1.8" />
            {sideLabels[0] && <text x="66" y="78" textAnchor="end" fontSize="11" fontWeight="bold" fill="#b45309">{sideLabels[0]}</text>}
            {sideLabels[1] && <text x="140" y="142" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#b45309">{sideLabels[1]}</text>}
            {angleLabels[0] && <text x="90" y="55" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[0]}</text>}
            {angleLabels[1] && <text x="175" y="118" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[1]}</text>}
          </g>
        )}

        {(shape === 'triangulo_obtusangulo') && (
          <g>
            <polygon points="48,36 105,126 226,126" fill="#fef3c7" stroke="#d97706" strokeWidth="2.6" strokeLinejoin="round" />
            {angleLabels[0] && <text x="116" y="116" fontSize="11" fontWeight="bold" fill="#dc2626">{angleLabels[0]}</text>}
            {angleLabels[1] && <text x="64" y="60" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[1]}</text>}
            {angleLabels[2] && <text x="198" y="120" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[2]}</text>}
          </g>
        )}

        {(shape === 'triangulo_area') && (
          <g>
            <polygon points="155,24 62,122 218,122" fill="#fef3c7" stroke="#d97706" strokeWidth="2.6" strokeLinejoin="round" />
            {/* Altitude dashed line */}
            <line x1="155" y1="24" x2="155" y2="122" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,3" />
            <rect x="155" y="110" width="11" height="12" fill="none" stroke="#dc2626" strokeWidth="1.5" />
            {heightLabel && <text x="163" y="78" fontSize="11.5" fontWeight="bold" fill="#dc2626">h = {heightLabel}</text>}
            {baseLabel && <text x="140" y="141" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#b45309">b = {baseLabel}</text>}
          </g>
        )}

        {(shape === 'paralelogramo') && (
          <g>
            <polygon points="88,30 226,30 192,122 54,122" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.6" strokeLinejoin="round" />
            {heightLabel && (
              <>
                <line x1="88" y1="30" x2="88" y2="122" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,3" />
                <rect x="88" y="110" width="11" height="12" fill="none" stroke="#dc2626" strokeWidth="1.5" />
                <text x="95" y="78" fontSize="11" fontWeight="bold" fill="#dc2626">h = {heightLabel}</text>
              </>
            )}
            {baseLabel && <text x="126" y="140" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#15803d">b = {baseLabel}</text>}
            {angleLabels[0] && <text x="72" y="114" fontSize="11" fontWeight="bold" fill="#0369a1">{angleLabels[0]}</text>}
            {angleLabels[1] && <text x="184" y="114" textAnchor="end" fontSize="11" fontWeight="bold" fill="#0369a1">{angleLabels[1]}</text>}
            {angleLabels[2] && <text x="96" y="47" fontSize="11" fontWeight="bold" fill="#0369a1">{angleLabels[2]}</text>}
            {angleLabels[3] && <text x="208" y="47" textAnchor="end" fontSize="11" fontWeight="bold" fill="#0369a1">{angleLabels[3]}</text>}
          </g>
        )}

        {(shape === 'trapecio') && (
          <g>
            <polygon points="94,30 186,30 226,122 54,122" fill="#e0e7ff" stroke="#4338ca" strokeWidth="2.6" strokeLinejoin="round" />
            {heightLabel && (
              <>
                <line x1="94" y1="30" x2="94" y2="122" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,3" />
                <rect x="94" y="110" width="11" height="12" fill="none" stroke="#dc2626" strokeWidth="1.5" />
                <text x="102" y="78" fontSize="11" fontWeight="bold" fill="#dc2626">h = {heightLabel}</text>
              </>
            )}
            {topBaseLabel && <text x="140" y="22" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#3730a3">{topBaseLabel}</text>}
            {baseLabel && <text x="140" y="141" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#3730a3">{baseLabel}</text>}
            {angleLabels[0] && <text x="72" y="114" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[0]}</text>}
            {angleLabels[1] && <text x="208" y="114" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[1]}</text>}
            {angleLabels[2] && <text x="102" y="46" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[2]}</text>}
            {angleLabels[3] && <text x="178" y="46" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#0369a1">{angleLabels[3]}</text>}
          </g>
        )}

        {(shape === 'rombo') && (
          <g>
            <polygon points="140,20 218,78 140,136 62,78" fill="#fce7f3" stroke="#db2777" strokeWidth="2.6" strokeLinejoin="round" />
            {diag1Label && <line x1="62" y1="78" x2="218" y2="78" stroke="#9d174d" strokeWidth="1.8" strokeDasharray="4,3" />}
            {diag2Label && <line x1="140" y1="20" x2="140" y2="136" stroke="#9d174d" strokeWidth="1.8" strokeDasharray="4,3" />}
            {diag1Label && <text x="178" y="72" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#9d174d">{diag1Label}</text>}
            {diag2Label && <text x="146" y="48" fontSize="10.5" fontWeight="bold" fill="#9d174d">{diag2Label}</text>}
            {sideLabels[0] && <text x="90" y="44" textAnchor="end" fontSize="11" fontWeight="bold" fill="#be185d">{sideLabels[0]}</text>}
          </g>
        )}

        {(shape === 'pentagono' || shape === 'hexagono' || shape === 'octagono') && (() => {
          const sides = shape === 'pentagono' ? 5 : shape === 'hexagono' ? 6 : 8;
          const R = 52;
          const pts = Array.from({ length: sides }, (_, i) => {
            const a = ((i * (360 / sides) - 90) * Math.PI) / 180;
            return [140 + R * Math.cos(a), 78 + R * Math.sin(a)];
          });
          return (
            <g>
              <polygon
                points={pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}
                fill="#ecfdf5"
                stroke="#059669"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              {showVertices && pts.map(([vx, vy], i) => <circle key={i} cx={vx} cy={vy} r="4" fill="#e11d48" />)}
              {sideLabels[0] && (
                <text x="140" y="146" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#047857">
                  {sideLabels[0]}
                </text>
              )}
            </g>
          );
        })()}

        {(shape === 'irregular_5') && (
          <g>
            <polygon points="82,36 186,28 216,84 166,128 66,110" fill="#fff7ed" stroke="#ea580c" strokeWidth="2.6" strokeLinejoin="round" />
            {sideLabels[0] && <text x="134" y="24" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#c2410c">{sideLabels[0]}</text>}
            {sideLabels[1] && <text x="208" y="54" fontSize="10.5" fontWeight="bold" fill="#c2410c">{sideLabels[1]}</text>}
            {sideLabels[2] && <text x="200" y="114" fontSize="10.5" fontWeight="bold" fill="#c2410c">{sideLabels[2]}</text>}
            {sideLabels[3] && <text x="114" y="136" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#c2410c">{sideLabels[3]}</text>}
            {sideLabels[4] && <text x="64" y="74" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#c2410c">{sideLabels[4]}</text>}
          </g>
        )}
      </svg>,
      'max-w-sm'
    );
  }

  // =========================================================
  // 3. 3D SOLIDS (1°–6° Básico) & EVERYDAY REFERENCE OBJECTS
  // =========================================================
  if (kind === 'everyday_object') {
    const {
      glyph = 'dado',
      label = 'Dado',
      items,
      compare2DShape,
      compare2DLabel,
    } = visualData as {
      glyph?: string;
      label?: string;
      items?: Array<{ glyph: string; label: string }>;
      compare2DShape?: string;
      compare2DLabel?: string;
    };

    if (items && items.length > 0) {
      return wrap(
        <svg viewBox="0 0 320 120" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
          {items.slice(0, 4).map((it, idx) => {
            const total = Math.min(4, items.length);
            const slotW = 300 / total;
            const cx = 10 + idx * slotW + slotW / 2;
            return (
              <g key={`${it.glyph}-${idx}`}>
                {renderEverydayObjectGlyph(it.glyph, cx, 50, total >= 3 ? 1.15 : 1.35)}
                <text x={cx} y="103" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1e293b">
                  {it.label}
                </text>
              </g>
            );
          })}
        </svg>,
        'max-w-sm'
      );
    }

    if (compare2DShape) {
      return wrap(
        <svg viewBox="0 0 300 130" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
          {renderEverydayObjectGlyph(glyph, 84, 54, 1.45)}
          <text x="84" y="114" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e293b">
            {label}
          </text>
          <line x1="128" y1="60" x2="168" y2="60" stroke="#64748b" strokeWidth="2.2" strokeDasharray="4,3" />
          <polygon points="174,60 165,55 165,65" fill="#64748b" />
          {drawMini2DShape(compare2DShape, 224, 58, 0.9, '#e0f2fe', '#0284c7')}
          <text x="224" y="114" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0369a1">
            {compare2DLabel || 'Huella / Cara'}
          </text>
        </svg>,
        'max-w-sm'
      );
    }

    return wrap(
      <svg viewBox="0 0 260 128" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        {renderEverydayObjectGlyph(glyph, 130, 52, 1.55)}
        {label && (
          <text x="130" y="112" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#1e293b">
            {label}
          </text>
        )}
      </svg>,
      'max-w-xs'
    );
  }

  if (kind === 'solid_3d') {
    const { body = 'cubo', dims, viewTarget, stackCount, everydayGlyph, everydayLabel } = visualData;

    const renderBody = (b: string, ox = 0) => {
      if (b === 'cubo') {
        return (
          <g transform={`translate(${ox}, 0)`}>
            <rect x="92" y="52" width="66" height="66" fill="#e0e7ff" stroke="#4338ca" strokeWidth="2.2" />
            <polygon points="92,52 122,28 188,28 158,52" fill="#c7d2fe" stroke="#4338ca" strokeWidth="2.2" />
            <polygon points="158,52 188,28 188,94 158,118" fill="#a5b4fc" stroke="#4338ca" strokeWidth="2.2" />
            <line x1="92" y1="118" x2="122" y2="94" stroke="#6366f1" strokeWidth="1.2" strokeDasharray="3,3" />
            <line x1="122" y1="28" x2="122" y2="94" stroke="#6366f1" strokeWidth="1.2" strokeDasharray="3,3" />
            <line x1="122" y1="94" x2="188" y2="94" stroke="#6366f1" strokeWidth="1.2" strokeDasharray="3,3" />
            {dims?.l && <text x="125" y="135" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e293b">{dims.l}</text>}
          </g>
        );
      }
      if (b === 'paralelepipedo') {
        return (
          <g transform={`translate(${ox}, 0)`}>
            <rect x="65" y="56" width="110" height="58" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.2" />
            <polygon points="65,56 98,32 208,32 175,56" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2.2" />
            <polygon points="175,56 208,32 208,90 175,114" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="65" y1="114" x2="98" y2="90" stroke="#3b82f6" strokeWidth="1.2" strokeDasharray="3,3" />
            <line x1="98" y1="32" x2="98" y2="90" stroke="#3b82f6" strokeWidth="1.2" strokeDasharray="3,3" />
            <line x1="98" y1="90" x2="208" y2="90" stroke="#3b82f6" strokeWidth="1.2" strokeDasharray="3,3" />
            {dims?.l && <text x="120" y="132" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1e293b">{dims.l}</text>}
            {dims?.w && <text x="196" y="112" fontSize="10.5" fontWeight="bold" fill="#1e293b">{dims.w}</text>}
            {dims?.h && <text x="58" y="88" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#1e293b">{dims.h}</text>}
          </g>
        );
      }
      if (b === 'esfera') {
        return (
          <g transform={`translate(${ox}, 0)`}>
            <circle cx="140" cy="76" r="46" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.4" />
            <ellipse cx="140" cy="76" rx="46" ry="14" fill="none" stroke="#0369a1" strokeWidth="1.5" strokeDasharray="4,3" />
            <ellipse cx="122" cy="56" rx="11" ry="16" fill="#e0f2fe" opacity="0.65" />
          </g>
        );
      }
      if (b === 'cilindro') {
        return (
          <g transform={`translate(${ox}, 0)`}>
            <path d="M 96 42 L 96 110 A 44 13 0 0 0 184 110 L 184 42" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.2" />
            <ellipse cx="140" cy="42" rx="44" ry="13" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.2" />
            <ellipse cx="140" cy="110" rx="44" ry="13" fill="none" stroke="#0369a1" strokeWidth="1.4" strokeDasharray="3,3" />
          </g>
        );
      }
      if (b === 'cono') {
        return (
          <g transform={`translate(${ox}, 0)`}>
            <path d="M 140 24 L 94 112 A 46 13 0 0 0 186 112 Z" fill="#fed7aa" stroke="#ea580c" strokeWidth="2.2" strokeLinejoin="round" />
            <ellipse cx="140" cy="112" rx="46" ry="13" fill="#fdba74" fillOpacity="0.6" stroke="#ea580c" strokeWidth="2" />
          </g>
        );
      }
      if (b === 'piramide_cuadrada') {
        return (
          <g transform={`translate(${ox}, 0)`}>
            <polygon points="84,114 166,114 196,92 114,92" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" strokeDasharray="3,3" />
            <polygon points="140,22 84,114 166,114" fill="#fef3c7" stroke="#d97706" strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="140,22 166,114 196,92" fill="#fde68a" stroke="#d97706" strokeWidth="2.2" strokeLinejoin="round" />
            <line x1="140" y1="22" x2="114" y2="92" stroke="#b45309" strokeWidth="1.3" strokeDasharray="3,3" />
          </g>
        );
      }
      if (b === 'piramide_triangular') {
        return (
          <g transform={`translate(${ox}, 0)`}>
            <polygon points="140,22 86,114 152,122" fill="#fef3c7" stroke="#d97706" strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="140,22 152,122 194,102" fill="#fde68a" stroke="#d97706" strokeWidth="2.2" strokeLinejoin="round" />
            <line x1="86" y1="114" x2="194" y2="102" stroke="#b45309" strokeWidth="1.4" strokeDasharray="3,3" />
          </g>
        );
      }
      if (b === 'prisma_triangular') {
        return (
          <g transform={`translate(${ox}, 0)`}>
            <polygon points="90,42 130,108 66,108" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="90,42 178,34 218,100 130,108" fill="#bbf7d0" stroke="#16a34a" strokeWidth="2.2" strokeLinejoin="round" />
            <line x1="66" y1="108" x2="154" y2="100" stroke="#15803d" strokeWidth="1.3" strokeDasharray="3,3" />
            <line x1="154" y1="100" x2="178" y2="34" stroke="#15803d" strokeWidth="1.3" strokeDasharray="3,3" />
            <line x1="154" y1="100" x2="218" y2="100" stroke="#15803d" strokeWidth="1.3" strokeDasharray="3,3" />
          </g>
        );
      }
      // cube_stack (small stack of n cubes)
      const count = Math.max(2, Math.min(4, stackCount || 3));
      return (
        <g>
          {Array.from({ length: count }, (_, idx) => {
            const x = 66 + idx * 42;
            const y = 66;
            return (
              <g key={idx}>
                <rect x={x} y={y} width="42" height="42" fill="#e0e7ff" stroke="#4338ca" strokeWidth="2" />
                <polygon points={`${x},${y} ${x + 16},${y - 14} ${x + 58},${y - 14} ${x + 42},${y}`} fill="#c7d2fe" stroke="#4338ca" strokeWidth="2" />
                <polygon points={`${x + 42},${y} ${x + 58},${y - 14} ${x + 58},${y + 28} ${x + 42},${y + 42}`} fill="#a5b4fc" stroke="#4338ca" strokeWidth="2" />
              </g>
            );
          })}
        </g>
      );
    };

    if (everydayGlyph) {
      return wrap(
        <svg viewBox="0 0 320 145" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
          {renderEverydayObjectGlyph(everydayGlyph, 74, 62, 1.45)}
          {everydayLabel && (
            <text x="74" y="128" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1e293b">
              {everydayLabel}
            </text>
          )}
          <line x1="122" y1="68" x2="146" y2="68" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3,3" />
          <g transform="translate(80, 0) scale(0.92)">{renderBody(body, 0)}</g>
        </svg>,
        'max-w-sm'
      );
    }

    return wrap(
      <svg viewBox="0 0 280 150" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        {renderBody(body, viewTarget ? 12 : 0)}
        {viewTarget === 'desde_arriba' && (
          <g>
            <line x1="152" y1="6" x2="152" y2="24" stroke="#e11d48" strokeWidth="2.5" />
            <polygon points="152,29 147,20 157,20" fill="#e11d48" />
            <text x="152" y="13" textAnchor="start" dx="12" fontSize="10" fontWeight="bold" fill="#e11d48">Vista superior</text>
          </g>
        )}
        {viewTarget === 'de_frente' && (
          <g>
            <line x1="20" y1="84" x2="58" y2="84" stroke="#e11d48" strokeWidth="2.5" />
            <polygon points="64,84 55,79 55,89" fill="#e11d48" />
            <text x="14" y="72" fontSize="10" fontWeight="bold" fill="#e11d48">De frente</text>
          </g>
        )}
        {viewTarget === 'de_lado' && (
          <g>
            <line x1="262" y1="84" x2="224" y2="84" stroke="#e11d48" strokeWidth="2.5" />
            <polygon points="218,84 227,79 227,89" fill="#e11d48" />
            <text x="266" y="72" textAnchor="end" fontSize="10" fontWeight="bold" fill="#e11d48">De lado</text>
          </g>
        )}
      </svg>,
      'max-w-sm'
    );
  }

  // =========================================================
  // 4. 2D NETS (Redes de cuerpos 3D - 3° OA 15, 6° OA 13)
  // =========================================================
  if (kind === 'net_2d') {
    const { net = 'cubo_cruz' } = visualData;
    const sq = (x: number, y: number, s = 30, fill = '#dbeafe', stroke = '#1d4ed8') => (
      <rect key={`${x}-${y}`} x={x} y={y} width={s} height={s} fill={fill} stroke={stroke} strokeWidth="1.8" />
    );
    return wrap(
      <svg viewBox="0 0 260 155" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        {net === 'cubo_cruz' && (
          <g>
            {sq(105, 18)}
            {sq(75, 48)}
            {sq(105, 48)}
            {sq(135, 48)}
            {sq(165, 48)}
            {sq(105, 78)}
          </g>
        )}
        {net === 'cubo_abierto' && (
          <g>
            {sq(115, 22, 30, '#fef3c7', '#d97706')}
            {sq(85, 52, 30, '#fef3c7', '#d97706')}
            {sq(115, 52, 30, '#fde68a', '#b45309')}
            {sq(145, 52, 30, '#fef3c7', '#d97706')}
            {sq(115, 82, 30, '#fef3c7', '#d97706')}
          </g>
        )}
        {net === 'piramide_cuadrada' && (
          <g>
            <rect x="108" y="56" width="44" height="44" fill="#fde68a" stroke="#b45309" strokeWidth="1.8" />
            <polygon points="108,56 152,56 130,16" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
            <polygon points="108,100 152,100 130,140" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
            <polygon points="108,56 108,100 68,78" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
            <polygon points="152,56 152,100 192,78" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
          </g>
        )}
        {net === 'piramide_triangular' && (
          <g>
            <polygon points="130,44 102,94 158,94" fill="#fde68a" stroke="#b45309" strokeWidth="1.8" />
            <polygon points="102,94 158,94 130,142" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
            <polygon points="130,44 102,94 74,44" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
            <polygon points="130,44 158,94 186,44" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
          </g>
        )}
        {net === 'paralelepipedo' && (
          <g>
            <rect x="85" y="18" width="26" height="36" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.8" />
            <rect x="49" y="54" width="36" height="44" fill="#bbf7d0" stroke="#16a34a" strokeWidth="1.8" />
            <rect x="85" y="54" width="26" height="44" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.8" />
            <rect x="111" y="54" width="36" height="44" fill="#bbf7d0" stroke="#16a34a" strokeWidth="1.8" />
            <rect x="147" y="54" width="26" height="44" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.8" />
            <rect x="85" y="98" width="26" height="36" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.8" />
          </g>
        )}
        {net === 'cilindro' && (
          <g>
            <circle cx="130" cy="30" r="20" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.8" />
            <rect x="65" y="52" width="130" height="50" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.8" />
            <circle cx="130" cy="124" r="20" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.8" />
          </g>
        )}
        {net === 'cono' && (
          <g>
            <path d="M 130 92 L 70 42 A 76 76 0 0 1 190 42 Z" fill="#fed7aa" stroke="#ea580c" strokeWidth="1.8" />
            <circle cx="130" cy="118" r="24" fill="#fdba74" stroke="#ea580c" strokeWidth="1.8" />
          </g>
        )}
        {net === 'incompleta_6_linea' && (
          <g>
            {[0, 1, 2, 3, 4, 5].map(i => sq(40 + i * 30, 62, 30, '#fee2e2', '#dc2626'))}
          </g>
        )}
      </svg>,
      'max-w-sm'
    );
  }

  // =========================================================
  // 5. LINES DEMO (1° OA 15, 5° OA 17)
  // =========================================================
  if (kind === 'lines_demo') {
    const {
      mode = 'straight_vs_curved',
      letter = 'A',
      straightCount = 3,
      curvedCount = 3,
    } = visualData;

    const mixedTotal = mode === 'mixed_lines' ? Math.max(2, straightCount + curvedCount) : 0;
    const mixedItems =
      mode === 'mixed_lines'
        ? [
            ...Array.from({ length: straightCount }, (_, i) => ({ kind: 's' as const, idx: i })),
            ...Array.from({ length: curvedCount }, (_, i) => ({ kind: 'c' as const, idx: i })),
          ]
        : [];

    return wrap(
      <svg viewBox="0 0 280 130" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        {mode === 'straight_vs_curved' && (
          <g>
            <line x1="35" y1="65" x2="115" y2="65" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <text x="75" y="102" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0369a1">Línea A</text>
            <path d="M 160 72 Q 190 25 215 65 T 252 55" fill="none" stroke="#db2777" strokeWidth="4" strokeLinecap="round" />
            <text x="206" y="102" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#be185d">Línea B</text>
          </g>
        )}
        {mode === 'posts_rope' && (
          <g>
            {/* Ground */}
            <line x1="20" y1="112" x2="260" y2="112" stroke="#84cc16" strokeWidth="4" strokeLinecap="round" />
            {/* Left & Right wooden posts */}
            <rect x="46" y="28" width="14" height="84" rx="2" fill="#92400e" stroke="#451a03" strokeWidth="1.8" />
            <rect x="220" y="28" width="14" height="84" rx="2" fill="#92400e" stroke="#451a03" strokeWidth="1.8" />
            {/* Taut straight rope between the two posts */}
            <line x1="60" y1="42" x2="220" y2="42" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
            <circle cx="60" cy="42" r="4" fill="#78350f" />
            <circle cx="220" cy="42" r="4" fill="#78350f" />
            <text x="140" y="24" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#dc2626">
              Cuerda tensa entre postes
            </text>
          </g>
        )}
        {mode === 'ruler_trace' && (
          <g>
            {/* Yellow school ruler */}
            <rect x="42" y="68" width="196" height="32" rx="3" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />
            {Array.from({ length: 13 }, (_, i) => (
              <line key={i} x1={54 + i * 14} y1="68" x2={54 + i * 14} y2={i % 2 === 0 ? 80 : 75} stroke="#78350f" strokeWidth="1.4" />
            ))}
            {/* Straight traced line along upper edge */}
            <line x1="46" y1="61" x2="226" y2="61" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            {/* Pencil tip */}
            <polygon points="226,61 236,52 241,57" fill="#f97316" stroke="#9a3412" strokeWidth="1.2" />
            <rect x="236" y="34" width="22" height="8" transform="rotate(-45 236 52)" fill="#ef4444" />
          </g>
        )}
        {mode === 'notebook_edge' && (
          <g>
            <rect x="78" y="18" width="124" height="94" rx="4" fill="#ffffff" stroke="#0284c7" strokeWidth="3.2" />
            <line x1="94" y1="18" x2="94" y2="112" stroke="#fca5a5" strokeWidth="1.5" />
            {[38, 54, 70, 86, 102].map(ly => (
              <line key={ly} x1="98" y1={ly} x2="192" y2={ly} stroke="#cbd5e1" strokeWidth="1.2" />
            ))}
            {[28, 44, 60, 76, 92].map(sy => (
              <circle key={sy} cx="78" cy={sy} r="3" fill="#64748b" />
            ))}
          </g>
        )}
        {mode === 'coin_plate' && (
          <g>
            <circle cx="140" cy="65" r="46" fill="#fef3c7" stroke="#d97706" strokeWidth="3.5" />
            <circle cx="140" cy="65" r="32" fill="none" stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="4,3" />
          </g>
        )}
        {mode === 'waves_s' && (
          <g>
            <path d="M 32 54 Q 62 24 92 54 T 152 54 T 212 54 T 252 54" fill="none" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <path d="M 32 88 Q 62 58 92 88 T 152 88 T 212 88 T 252 88" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
        {mode === 'wheel_hoop' && (
          <g>
            <circle cx="140" cy="65" r="45" fill="none" stroke="#1e293b" strokeWidth="5" />
            <circle cx="140" cy="65" r="37" fill="none" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="140" cy="65" r="5" fill="#dc2626" />
            {[0, 45, 90, 135].map(deg => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={140 - 37 * Math.cos(rad)}
                  y1={65 - 37 * Math.sin(rad)}
                  x2={140 + 37 * Math.cos(rad)}
                  y2={65 + 37 * Math.sin(rad)}
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                />
              );
            })}
          </g>
        )}
        {mode === 'rainbow_smile' && (
          <g>
            <path d="M 55 98 A 85 74 0 0 1 225 98" fill="none" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
            <path d="M 67 98 A 73 62 0 0 1 213 98" fill="none" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
            <path d="M 79 98 A 61 50 0 0 1 201 98" fill="none" stroke="#3b82f6" strokeWidth="6" strokeLinecap="round" />
          </g>
        )}
        {mode === 'mixed_lines' && (
          <g>
            {mixedItems.map((it, idx) => {
              const cols = Math.min(5, Math.ceil(mixedTotal / 2));
              const col = idx % cols;
              const row = Math.floor(idx / cols);
              const cellW = 240 / cols;
              const cx = 20 + col * cellW + cellW / 2;
              const cy = row === 0 ? (mixedTotal <= cols ? 65 : 38) : 92;
              if (it.kind === 's') {
                const horiz = it.idx % 2 === 0;
                return horiz ? (
                  <line key={idx} x1={cx - 18} y1={cy} x2={cx + 18} y2={cy} stroke="#0284c7" strokeWidth="3.6" strokeLinecap="round" />
                ) : (
                  <line key={idx} x1={cx - 14} y1={cy + 14} x2={cx + 14} y2={cy - 14} stroke="#0284c7" strokeWidth="3.6" strokeLinecap="round" />
                );
              }
              return (
                <path
                  key={idx}
                  d={`M ${cx - 18} ${cy + 6} Q ${cx - 6} ${cy - 16} ${cx} ${cy} T ${cx + 18} ${cy - 4}`}
                  fill="none"
                  stroke="#db2777"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}
        {mode === 'open_curve' && (
          <g>
            <path d="M 65 95 C 85 20, 175 20, 215 88" fill="none" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <circle cx="65" cy="95" r="5" fill="#e11d48" />
            <circle cx="215" cy="88" r="5" fill="#e11d48" />
          </g>
        )}
        {mode === 'closed_curve' && (
          <g>
            <path d="M 140 24 C 205 24, 215 106, 140 106 C 65 106, 75 24, 140 24 Z" fill="#dcfce7" fillOpacity="0.45" stroke="#16a34a" strokeWidth="4" />
          </g>
        )}
        {mode === 'letter' && (
          <g>
            <rect x="85" y="15" width="110" height="100" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <text
              x="140"
              y="92"
              textAnchor="middle"
              fontSize="82"
              fontWeight="bold"
              fontFamily="Arial, Helvetica, sans-serif"
              fill="#1e293b"
            >
              {letter}
            </text>
          </g>
        )}
        {mode === 'parallel_pair' && (
          <g>
            <line x1="45" y1="42" x2="235" y2="42" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="45" y1="88" x2="235" y2="88" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
            <text x="242" y="46" fontSize="11" fontWeight="bold" fill="#0369a1">L1</text>
            <text x="242" y="92" fontSize="11" fontWeight="bold" fill="#0369a1">L2</text>
          </g>
        )}
        {mode === 'perpendicular_pair' && (
          <g>
            <line x1="55" y1="68" x2="225" y2="68" stroke="#0f172a" strokeWidth="3" />
            <line x1="140" y1="18" x2="140" y2="116" stroke="#dc2626" strokeWidth="3" />
            <rect x="140" y="54" width="14" height="14" fill="none" stroke="#dc2626" strokeWidth="1.8" />
          </g>
        )}
        {mode === 'ladder' && (
          <g>
            {/* Two vertical rails and three horizontal rungs */}
            <line x1="100" y1="15" x2="100" y2="115" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="180" y1="15" x2="180" y2="115" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="100" y1="36" x2="180" y2="36" stroke="#d97706" strokeWidth="3.5" />
            <line x1="100" y1="65" x2="180" y2="65" stroke="#d97706" strokeWidth="3.5" />
            <line x1="100" y1="94" x2="180" y2="94" stroke="#d97706" strokeWidth="3.5" />
          </g>
        )}
      </svg>,
      'max-w-sm'
    );
  }

  // =========================================================
  // 6. SYMMETRY FIGURE (4° Básico OA 17)
  // =========================================================
  if (kind === 'symmetry_figure') {
    const { figure = 'cuadrado', letter = 'A', showAxis = false, dist = 3 } = visualData;
    return wrap(
      <svg viewBox="0 0 260 135" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        {figure === 'letter' ? (
          <>
            <rect x="82" y="14" width="96" height="106" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="130" y="94" textAnchor="middle" fontSize="82" fontWeight="bold" fontFamily="Arial, sans-serif" fill="#1e293b">
              {letter}
            </text>
          </>
        ) : figure === 'point_mirror' ? (
          <g>
            <line x1="130" y1="14" x2="130" y2="120" stroke="#e11d48" strokeWidth="2.5" strokeDasharray="5,4" />
            <text x="135" y="25" fontSize="11" fontWeight="bold" fill="#e11d48">L</text>
            <circle cx="72" cy="68" r="5" fill="#0284c7" />
            <text x="64" y="60" fontSize="11" fontWeight="bold" fill="#0369a1">P</text>
            <line x1="72" y1="68" x2="130" y2="68" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="3,2" />
            <text x="101" y="84" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0369a1">{dist} cm</text>
            <circle cx="188" cy="68" r="5" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="2,2" />
            <text x="195" y="60" fontSize="11" fontWeight="bold" fill="#64748b">P&apos;</text>
          </g>
        ) : (
          <>
            {drawMini2DShape(figure === 'rectangulo' ? 'rectangulo' : figure === 'triangulo_equilatero' ? 'triangulo' : figure === 'pentagono' ? 'pentagono' : figure === 'hexagono' ? 'hexagono' : figure === 'circulo' ? 'circulo' : 'cuadrado', 130, 68, 1.35)}
            {showAxis && <line x1="130" y1="14" x2="130" y2="122" stroke="#e11d48" strokeWidth="2" strokeDasharray="5,4" />}
          </>
        )}
      </svg>,
      'max-w-xs'
    );
  }

  // =========================================================
  // 7. ISOMETRY & TESSELATIONS (3° OA 17, 4° OA 18, 6° OA 14)
  // =========================================================
  if (kind === 'isometry') {
    const { mode = 'traslacion', angleText = '90°', vertexAngles = [90, 90, 90, 90] } = visualData;
    return wrap(
      <svg viewBox="0 0 280 140" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        {mode === 'traslacion' && (
          <g>
            <polygon points="48,96 74,44 100,96" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.2" />
            <line x1="108" y1="70" x2="168" y2="70" stroke="#dc2626" strokeWidth="2.4" strokeDasharray="4,3" />
            <polygon points="174,70 165,65 165,75" fill="#dc2626" />
            <polygon points="184,96 210,44 236,96" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.2" />
          </g>
        )}
        {mode === 'reflexion' && (
          <g>
            <line x1="140" y1="16" x2="140" y2="124" stroke="#dc2626" strokeWidth="2.5" strokeDasharray="5,4" />
            <polygon points="56,96 106,42 106,96" fill="#fde68a" stroke="#d97706" strokeWidth="2.2" />
            <polygon points="224,96 174,42 174,96" fill="#fcd34d" stroke="#b45309" strokeWidth="2.2" />
          </g>
        )}
        {mode === 'rotacion' && (
          <g>
            <circle cx="140" cy="86" r="4" fill="#dc2626" />
            <rect x="92" y="34" width="42" height="24" rx="2" fill="#e9d5ff" stroke="#7c3aed" strokeWidth="2" />
            <path d="M 136 44 A 42 42 0 0 1 182 86" fill="none" stroke="#dc2626" strokeWidth="2.2" />
            <polygon points="182,91 177,82 187,82" fill="#dc2626" />
            <rect x="160" y="90" width="24" height="42" rx="2" fill="#c4b5fd" stroke="#6d28d9" strokeWidth="2" />
            <text x="172" y="48" fontSize="11" fontWeight="bold" fill="#dc2626">{angleText}</text>
          </g>
        )}
        {mode === 'arrow_rotate' && (
          <g>
            <circle cx="140" cy="70" r="46" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4,3" />
            <circle cx="140" cy="70" r="4" fill="#0f172a" />
            <line x1="140" y1="70" x2="140" y2="30" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="140,22 133,34 147,34" fill="#0284c7" />
            <text x="140" y="130" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#475569">
              Posición inicial (apuntando arriba)
            </text>
          </g>
        )}
        {mode === 'teselado_cuadrado' && (
          <g>
            {[0, 1, 2, 3].map(c =>
              [0, 1, 2].map(r => (
                <rect
                  key={`${c}-${r}`}
                  x={72 + c * 34}
                  y={19 + r * 34}
                  width="34"
                  height="34"
                  fill={(c + r) % 2 === 0 ? '#bae6fd' : '#e0f2fe'}
                  stroke="#0284c7"
                  strokeWidth="1.6"
                />
              ))
            )}
          </g>
        )}
        {mode === 'teselado_triangulo' && (
          <g>
            {[0, 1, 2, 3].map(c =>
              [0, 1].map(r => {
                const x = 68 + c * 36 + (r % 2 === 1 ? 18 : 0);
                const y = 30 + r * 38;
                return (
                  <g key={`${c}-${r}`}>
                    <polygon points={`${x},${y} ${x + 18},${y + 38} ${x - 18},${y + 38}`} fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
                    <polygon points={`${x},${y} ${x + 36},${y} ${x + 18},${y + 38}`} fill="#fde68a" stroke="#d97706" strokeWidth="1.5" />
                  </g>
                );
              })
            )}
          </g>
        )}
        {mode === 'teselado_hexagono' && (
          <g>
            {[
              [105, 48],
              [157, 48],
              [131, 93],
              [183, 93],
            ].map(([cx, cy], idx) => {
              const pts = Array.from({ length: 6 }, (_, i) => {
                const a = ((i * 60 + 30) * Math.PI) / 180;
                return `${(cx + 30 * Math.cos(a)).toFixed(1)},${(cy + 30 * Math.sin(a)).toFixed(1)}`;
              }).join(' ');
              return <polygon key={idx} points={pts} fill={idx % 2 === 0 ? '#dcfce7' : '#bbf7d0'} stroke="#15803d" strokeWidth="1.8" />;
            })}
          </g>
        )}
        {mode === 'teselado_vertice' && (
          <g>
            {/* Central vertex with angle rays */}
            <circle cx="140" cy="70" r="24" fill="#fef08a" fillOpacity="0.65" stroke="#ca8a04" strokeWidth="1.8" strokeDasharray="3,3" />
            <line x1="140" y1="70" x2="215" y2="70" stroke="#334155" strokeWidth="2.2" />
            <line x1="140" y1="70" x2="140" y2="16" stroke="#334155" strokeWidth="2.2" />
            <line x1="140" y1="70" x2="72" y2="42" stroke="#334155" strokeWidth="2.2" />
            <line x1="140" y1="70" x2="88" y2="120" stroke="#334155" strokeWidth="2.2" />
            <circle cx="140" cy="70" r="4" fill="#dc2626" />
            <text x="172" y="45" fontSize="11" fontWeight="bold" fill="#0369a1">{vertexAngles[0]}°</text>
            <text x="108" y="38" fontSize="11" fontWeight="bold" fill="#0369a1">{vertexAngles[1]}°</text>
            <text x="86" y="84" fontSize="11" fontWeight="bold" fill="#0369a1">{vertexAngles[2]}°</text>
            <text x="168" y="102" fontSize="11.5" fontWeight="bold" fill="#dc2626">?</text>
          </g>
        )}
      </svg>,
      'max-w-sm'
    );
  }

  // =========================================================
  // 8. GRID MAP (2° OA 14, 3° OA 14, 4° OA 15)
  // =========================================================
  if (kind === 'grid_map') {
    const cols: string[] = visualData.cols || ['A', 'B', 'C', 'D', 'E', 'F'];
    const rows: number[] = visualData.rows || [1, 2, 3, 4, 5, 6];
    const start: { col: number; row: number; label?: string } | undefined = visualData.start;
    const landmarks: Array<{ col: number; row: number; label: string; color?: string }> = visualData.landmarks || [];
    const cell = 30;
    const ox = 36;
    const oy = 24;
    const w = ox + cols.length * cell + 20;
    const h = oy + rows.length * cell + 20;

    return wrap(
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        {cols.map((c, ci) => (
          <text key={c} x={ox + ci * cell + cell / 2} y="16" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#334155">
            {c}
          </text>
        ))}
        {rows.map((r, ri) => (
          <text key={r} x="22" y={oy + ri * cell + cell / 2 + 4} textAnchor="end" fontSize="11" fontWeight="bold" fill="#334155">
            {r}
          </text>
        ))}
        {rows.map((r, ri) =>
          cols.map((c, ci) => (
            <rect
              key={`${c}-${r}`}
              x={ox + ci * cell}
              y={oy + ri * cell}
              width={cell}
              height={cell}
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="1.2"
            />
          ))
        )}
        {start && (
          <g>
            <circle cx={ox + start.col * cell + cell / 2} cy={oy + start.row * cell + cell / 2} r="9" fill="#0284c7" />
            <text x={ox + start.col * cell + cell / 2} y={oy + start.row * cell + cell / 2 + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#ffffff">
              {start.label || '★'}
            </text>
          </g>
        )}
        {landmarks.map((lm, i) => (
          <g key={i}>
            <circle cx={ox + lm.col * cell + cell / 2} cy={oy + lm.row * cell + cell / 2} r="8.5" fill={lm.color || '#f59e0b'} />
            <text x={ox + lm.col * cell + cell / 2} y={oy + lm.row * cell + cell / 2 + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#ffffff">
              {lm.label}
            </text>
          </g>
        ))}
      </svg>,
      'max-w-xs'
    );
  }

  // =========================================================
  // 9. CARTESIAN PLANE (5° OA 16, 7° OA 14, 8° OA 13, 8° OA 14)
  // =========================================================
  if (kind === 'cartesian_plane') {
    const quadrants: 1 | 4 = visualData.quadrants || 1;
    const maxCoord: number = visualData.maxCoord || (quadrants === 1 ? 8 : 6);
    const points: Array<{ x: number; y: number; label?: string; color?: string }> = visualData.points || [];
    const segments: Array<{ from: [number, number]; to: [number, number]; dashed?: boolean; color?: string }> = visualData.segments || [];
    const polygons: Array<{ pts: [number, number][]; fill?: string; stroke?: string }> = visualData.polygons || [];
    const showQuadrantLabels: boolean = Boolean(visualData.showQuadrantLabels);

    const size = 240;
    const pad = 26;
    const inner = size - pad * 2;
    const toSvg = (x: number, y: number) => {
      if (quadrants === 1) {
        return {
          sx: pad + (x / maxCoord) * inner,
          sy: pad + inner - (y / maxCoord) * inner,
        };
      }
      const half = inner / 2;
      return {
        sx: pad + half + (x / maxCoord) * half,
        sy: pad + half - (y / maxCoord) * half,
      };
    };

    const gridRange = quadrants === 1
      ? Array.from({ length: maxCoord + 1 }, (_, i) => i)
      : Array.from({ length: maxCoord * 2 + 1 }, (_, i) => i - maxCoord);

    const origin = toSvg(0, 0);

    return wrap(
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-auto bg-white rounded-lg border border-slate-200">
        {gridRange.map(val => {
          const v = toSvg(val, 0);
          const h = toSvg(0, val);
          return (
            <g key={val}>
              <line x1={v.sx} y1={pad} x2={v.sx} y2={pad + inner} stroke="#e2e8f0" strokeWidth="1" />
              <line x1={pad} y1={h.sy} x2={pad + inner} y2={h.sy} stroke="#e2e8f0" strokeWidth="1" />
              {(quadrants === 1 || (val !== 0 && Math.abs(val) % 2 === 0)) && (
                <>
                  <text x={v.sx} y={origin.sy + 12} textAnchor="middle" fontSize="8.5" fill="#64748b">{val}</text>
                  {val !== 0 && <text x={origin.sx - 6} y={h.sy + 3} textAnchor="end" fontSize="8.5" fill="#64748b">{val}</text>}
                </>
              )}
            </g>
          );
        })}

        {/* Main Axes */}
        <line x1={pad - 6} y1={origin.sy} x2={pad + inner + 10} y2={origin.sy} stroke="#334155" strokeWidth="2" />
        <line x1={origin.sx} y1={pad + inner + 6} x2={origin.sx} y2={pad - 10} stroke="#334155" strokeWidth="2" />
        <text x={pad + inner + 14} y={origin.sy + 3} fontSize="10" fontWeight="bold" fill="#0f172a">X</text>
        <text x={origin.sx} y={pad - 14} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">Y</text>

        {showQuadrantLabels && quadrants === 4 && (
          <g opacity="0.45">
            <text x={pad + inner * 0.78} y={pad + inner * 0.22} fontSize="13" fontWeight="bold" fill="#64748b">I</text>
            <text x={pad + inner * 0.22} y={pad + inner * 0.22} fontSize="13" fontWeight="bold" fill="#64748b">II</text>
            <text x={pad + inner * 0.22} y={pad + inner * 0.82} fontSize="13" fontWeight="bold" fill="#64748b">III</text>
            <text x={pad + inner * 0.78} y={pad + inner * 0.82} fontSize="13" fontWeight="bold" fill="#64748b">IV</text>
          </g>
        )}

        {polygons.map((poly, idx) => {
          const ptsStr = poly.pts.map(([px, py]) => {
            const p = toSvg(px, py);
            return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={idx}
              points={ptsStr}
              fill={poly.fill || 'rgba(14, 165, 233, 0.25)'}
              stroke={poly.stroke || '#0284c7'}
              strokeWidth="2"
            />
          );
        })}

        {segments.map((seg, idx) => {
          const p1 = toSvg(seg.from[0], seg.from[1]);
          const p2 = toSvg(seg.to[0], seg.to[1]);
          return (
            <line
              key={idx}
              x1={p1.sx}
              y1={p1.sy}
              x2={p2.sx}
              y2={p2.sy}
              stroke={seg.color || '#dc2626'}
              strokeWidth="2"
              strokeDasharray={seg.dashed ? '4,3' : undefined}
            />
          );
        })}

        {points.map((pt, idx) => {
          const p = toSvg(pt.x, pt.y);
          return (
            <g key={idx}>
              <circle cx={p.sx} cy={p.sy} r="4.5" fill={pt.color || '#dc2626'} stroke="#ffffff" strokeWidth="1.2" />
              {pt.label && (
                <text x={p.sx + 7} y={p.sy - 6} fontSize="10.5" fontWeight="bold" fill="#0f172a">
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>,
      'max-w-xs'
    );
  }

  // =========================================================
  // 10. RULER & LENGTH COMPARISON (1° OA 18, 2° OA 19)
  // =========================================================
  if (kind === 'ruler_compare') {
    const {
      mode = 'compare_bars',
      items = [],
      rulerMax = 15,
      startCm = 0,
      endCm = 7,
      objectLabel = 'Lápiz',
      unitTicks = false,
      unitName = '',
    } = visualData;
    if (mode === 'ruler_measure') {
      const w = 320;
      const ox = 20;
      const scale = (w - 40) / rulerMax;
      const objX = ox + startCm * scale;
      const objW = Math.max(8, (endCm - startCm) * scale);
      return wrap(
        <svg viewBox={`0 0 ${w} 115`} className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
          {/* Object aligned with startCm..endCm */}
          <rect x={objX} y="24" width={objW} height="18" rx="3" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.8" />
          <text x={objX + objW / 2} y="16" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0369a1">
            {objectLabel}
          </text>
          {/* Ruler */}
          <rect x={ox - 6} y="54" width={w - 40 + 12} height="38" rx="3" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.8" />
          {Array.from({ length: rulerMax + 1 }, (_, cm) => {
            const tx = ox + cm * scale;
            return (
              <g key={cm}>
                <line x1={tx} y1="54" x2={tx} y2="68" stroke="#1e293b" strokeWidth="1.6" />
                {cm < rulerMax && (
                  <line x1={tx + scale / 2} y1="54" x2={tx + scale / 2} y2="62" stroke="#64748b" strokeWidth="1" />
                )}
                <text x={tx} y="82" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1e293b">
                  {cm}
                </text>
              </g>
            );
          })}
          <text x={w - 14} y="82" textAnchor="end" fontSize="8.5" fontWeight="bold" fill="#78350f">cm</text>
        </svg>
      );
    }

    const barItems: Array<{ label: string; len: number; color?: string }> =
      items.length > 0
        ? items
        : [
            { label: 'Lápiz A', len: 8, color: '#ef4444' },
            { label: 'Lápiz B', len: 5, color: '#3b82f6' },
          ];
    const maxLen = Math.max(...barItems.map(i => i.len), 1);
    const h = (unitTicks ? 32 : 24) + barItems.length * 36;
    return wrap(
      <svg viewBox={`0 0 300 ${h}`} className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        {barItems.map((it, idx) => {
          const barW = (it.len / maxLen) * 175;
          const y = 20 + idx * 36;
          const segW = barW / Math.max(1, it.len);
          return (
            <g key={it.label}>
              <text x="14" y={y + 13} fontSize="10.5" fontWeight="bold" fill="#1e293b">
                {it.label}
              </text>
              <rect x="95" y={y} width={barW} height="18" rx="3" fill={it.color || '#38bdf8'} stroke="#1e293b" strokeWidth="1.4" />
              {unitTicks &&
                it.len > 1 &&
                Array.from({ length: it.len - 1 }, (_, sIdx) => (
                  <line
                    key={sIdx}
                    x1={95 + (sIdx + 1) * segW}
                    y1={y}
                    x2={95 + (sIdx + 1) * segW}
                    y2={y + 18}
                    stroke="#ffffff"
                    strokeOpacity="0.85"
                    strokeWidth="1.2"
                  />
                ))}
            </g>
          );
        })}
        {unitTicks && unitName && (
          <text x="95" y={h - 6} fontSize="9.5" fontWeight="600" fill="#475569">
            Cada bloque representa 1 {unitName}
          </text>
        )}
      </svg>,
      'max-w-sm'
    );
  }

  // =========================================================
  // 11. UNIT GRID / COMPARE RECTS (4° OA 23, 5° OA 21)
  // =========================================================
  if (kind === 'unit_grid') {
    const { mode = 'single', rows = 4, cols = 6, rectB, hideDims = false } = visualData;
    if (mode === 'compare' && rectB) {
      const maxCols = Math.max(cols, rectB.cols, 1);
      const maxRows = Math.max(rows, rectB.rows, 1);
      const scale = Math.max(4, Math.min(13, Math.floor(124 / maxCols), Math.floor(78 / maxRows)));
      const wA = cols * scale;
      const hA = rows * scale;
      const wB = rectB.cols * scale;
      const hB = rectB.rows * scale;
      return wrap(
        <svg viewBox="0 0 320 140" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
          <rect x="28" y="34" width={wA} height={hA} fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
          <text x={28 + wA / 2} y="24" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0369a1">Rectángulo A</text>
          {!hideDims && (
            <text x={28 + wA / 2} y={34 + hA + 15} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#334155">
              {cols} × {rows}
            </text>
          )}
          <rect x="180" y="34" width={wB} height={hB} fill="#fde68a" stroke="#d97706" strokeWidth="2" />
          <text x={180 + wB / 2} y="24" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#b45309">{rectB.label || 'Rectángulo B'}</text>
          {!hideDims && (
            <text x={180 + wB / 2} y={34 + hB + 15} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#334155">
              {rectB.cols} × {rectB.rows}
            </text>
          )}
        </svg>,
        'max-w-sm'
      );
    }

    const cell = Math.min(24, Math.floor(200 / Math.max(cols, rows)));
    const gridW = cols * cell;
    const gridH = rows * cell;
    const ox = (260 - gridW) / 2;
    const oy = (140 - gridH) / 2;
    return wrap(
      <svg viewBox="0 0 260 140" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        {Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => (
            <rect
              key={`${r}-${c}`}
              x={ox + c * cell}
              y={oy + r * cell}
              width={cell}
              height={cell}
              fill="#e0f2fe"
              stroke="#0284c7"
              strokeWidth="1.3"
            />
          ))
        )}
      </svg>,
      'max-w-xs'
    );
  }

  // =========================================================
  // 12. POLYGON DIAGONALS / EXT ANGLES (7° OA 10)
  // =========================================================
  if (kind === 'polygon_diagonals') {
    const { sides = 6, showDiagonals = true, mode = 'diagonals', intLabel = '120°', extLabel = '?' } = visualData;
    if (mode === 'ext_angle') {
      return wrap(
        <svg viewBox="0 0 260 135" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
          <polygon points="48,100 156,100 118,30 48,45" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.4" />
          <line x1="156" y1="100" x2="232" y2="100" stroke="#0284c7" strokeWidth="2.4" />
          <path d="M 134 100 A 22 22 0 0 1 146 80" fill="none" stroke="#0369a1" strokeWidth="2" />
          <text x="122" y="88" fontSize="10.5" fontWeight="bold" fill="#0369a1">{intLabel}</text>
          <path d="M 146 80 A 22 22 0 0 1 178 100" fill="none" stroke="#dc2626" strokeWidth="2" />
          <text x="180" y="88" fontSize="11" fontWeight="bold" fill="#dc2626">{extLabel}</text>
        </svg>,
        'max-w-xs'
      );
    }

    const n = Math.max(4, Math.min(10, sides));
    const pts = Array.from({ length: n }, (_, i) => {
      const a = ((i * (360 / n) - 90) * Math.PI) / 180;
      return [130 + 52 * Math.cos(a), 72 + 52 * Math.sin(a)];
    });
    return wrap(
      <svg viewBox="0 0 260 145" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        <polygon
          points={pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}
          fill="#fef3c7"
          stroke="#d97706"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {showDiagonals &&
          pts.slice(2, n - 1).map(([tx, ty], i) => (
            <line
              key={i}
              x1={pts[0][0]}
              y1={pts[0][1]}
              x2={tx}
              y2={ty}
              stroke="#dc2626"
              strokeWidth="1.8"
              strokeDasharray="4,3"
            />
          ))}
        <circle cx={pts[0][0]} cy={pts[0][1]} r="4" fill="#dc2626" />
      </svg>,
      'max-w-xs'
    );
  }

  // =========================================================
  // 13. TRIANGLE SECONDARY ELEMENTS (7° OA 12)
  // =========================================================
  if (kind === 'triangle_elements') {
    const { elementKind = 'altura' } = visualData;
    return wrap(
      <svg viewBox="0 0 260 140" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        <polygon points="130,20 55,118 205,118" fill="#fef3c7" stroke="#d97706" strokeWidth="2.4" strokeLinejoin="round" />
        {elementKind === 'altura' && (
          <g>
            <line x1="130" y1="20" x2="130" y2="118" stroke="#dc2626" strokeWidth="2.2" />
            <rect x="130" y="106" width="11" height="12" fill="none" stroke="#dc2626" strokeWidth="1.6" />
          </g>
        )}
        {elementKind === 'bisectriz' && (
          <g>
            <line x1="130" y1="20" x2="130" y2="118" stroke="#7c3aed" strokeWidth="2.2" />
            <path d="M 118 36 A 18 18 0 0 0 130 40" fill="none" stroke="#7c3aed" strokeWidth="1.8" />
            <path d="M 130 43 A 21 21 0 0 0 144 38" fill="none" stroke="#7c3aed" strokeWidth="1.8" />
          </g>
        )}
        {elementKind === 'simetral' && (
          <g>
            <line x1="130" y1="12" x2="130" y2="130" stroke="#0284c7" strokeWidth="2.2" />
            <rect x="130" y="106" width="11" height="12" fill="none" stroke="#0284c7" strokeWidth="1.6" />
            <line x1="90" y1="113" x2="90" y2="123" stroke="#0284c7" strokeWidth="2" />
            <line x1="170" y1="113" x2="170" y2="123" stroke="#0284c7" strokeWidth="2" />
          </g>
        )}
        {elementKind === 'mediana' && (
          <g>
            <circle cx="92.5" cy="69" r="3.5" fill="#16a34a" />
            <circle cx="167.5" cy="69" r="3.5" fill="#16a34a" />
            <line x1="92.5" y1="69" x2="167.5" y2="69" stroke="#16a34a" strokeWidth="2.4" />
          </g>
        )}
      </svg>,
      'max-w-xs'
    );
  }

  return null;
};
