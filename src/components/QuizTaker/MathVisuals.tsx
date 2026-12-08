import React, { useState, useRef, useEffect } from 'react';
import { VisualType } from '../../types';
import { ObjectCollectionVisual } from './visuals/ObjectCollectionVisual';
import { ClockVisual } from './visuals/ClockVisual';
import { GeometryDiagramVisual } from './visuals/GeometryDiagramVisual';
import { BaseTenBlocksVisual } from './visuals/BaseTenBlocksVisual';
import { TensGroupingBuilderVisual } from './visuals/TensGroupingBuilderVisual';
import { FractionVisual } from './visuals/FractionVisual';
import { VerticalOperationVisual } from './visuals/VerticalOperationVisual';
import {
  TallyTableBuilderVisual,
  LineSelectBuilderVisual,
  ClassifyBuilderVisual,
  BalanceDotsBuilderVisual,
  renderPanBallsSvg,
} from './visuals/InteractiveBuildersVisual';
import { renderEverydayObjectGlyph } from './visuals/EverydayObjectsGlyphs';

interface MathVisualsProps {
  visualType: VisualType;
  visualData?: any;
  interactiveValue?: string;
  onInteractiveChange?: (value: string) => void;
  printMode?: boolean;
}

type TransversalSlot =
  | 'p1_tl'
  | 'p1_tr'
  | 'p1_bl'
  | 'p1_br'
  | 'p2_tl'
  | 'p2_tr'
  | 'p2_bl'
  | 'p2_br';

interface AngleSlotMark {
  slot: TransversalSlot | 'tl' | 'tr' | 'bl' | 'br';
  label: string;
  color?: 'blue' | 'red' | 'emerald';
}

const ANGLE_COLOR_MAP = {
  blue: { fill: 'rgba(14, 165, 233, 0.22)', stroke: '#0284c7', text: '#0369a1' },
  red: { fill: 'rgba(239, 68, 68, 0.22)', stroke: '#dc2626', text: '#b91c1c' },
  emerald: { fill: 'rgba(16, 185, 129, 0.22)', stroke: '#059669', text: '#047857' },
};

const AngleFigureVisual: React.FC<{ visualData: any; printMode?: boolean }> = ({
  visualData,
  printMode = false,
}) => {
  const {
    kind,
    degrees = 143,
    label,
    baseAngle = 0,
    showProtractor = false,
    a = 52,
    b = 68,
    acute = 65,
    marks,
    givenAngle,
    givenSlot,
    unknownSlot,
    note,
    l1Label = 'L1',
    l2Label = 'L2',
    tLabel = 'T',
  } = visualData as {
    kind: string;
    degrees?: number;
    label?: string;
    baseAngle?: number;
    showProtractor?: boolean;
    a?: number;
    b?: number;
    acute?: number;
    marks?: AngleSlotMark[];
    givenAngle?: number;
    givenSlot?: string;
    unknownSlot?: string;
    note?: string;
    l1Label?: string;
    l2Label?: string;
    tLabel?: string;
  };

  const useInteractiveProtractor = Boolean(showProtractor && kind === 'angle_arc' && !printMode);

  // Protractor position and rotation state (starts offset from vertex so student drags it onto vertex)
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [protPos, setProtPos] = useState<{ x: number; y: number }>({ x: 96, y: 184 });
  const [protRot, setProtRot] = useState<number>(0);
  const dragModeRef = useRef<'none' | 'move' | 'rotate'>('none');
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  useEffect(() => {
    setProtPos({ x: 96, y: 184 });
    setProtRot(0);
  }, [kind, degrees, baseAngle, showProtractor]);

  const clientToSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 190, y: 152 };
    const rect = svg.getBoundingClientRect();
    const scaleX = 380 / Math.max(1, rect.width);
    const scaleY = 230 / Math.max(1, rect.height);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const handleProtractorPointerDown = (e: React.PointerEvent<SVGGElement>, mode: 'move' | 'rotate') => {
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const pt = clientToSvg(e.clientX, e.clientY);
    dragModeRef.current = mode;
    if (mode === 'move') {
      dragOffsetRef.current = { dx: pt.x - protPos.x, dy: pt.y - protPos.y };
    }
  };

  const handleProtractorPointerMove = (e: React.PointerEvent<SVGGElement>) => {
    if (dragModeRef.current === 'none') return;
    const pt = clientToSvg(e.clientX, e.clientY);
    if (dragModeRef.current === 'move') {
      const nextX = Math.max(40, Math.min(340, pt.x - dragOffsetRef.current.dx));
      const nextY = Math.max(40, Math.min(216, pt.y - dragOffsetRef.current.dy));
      setProtPos({ x: nextX, y: nextY });
    } else if (dragModeRef.current === 'rotate') {
      const angleDeg = (Math.atan2(pt.y - protPos.y, pt.x - protPos.x) * 180) / Math.PI;
      const snapped = Math.round(angleDeg);
      setProtRot(snapped);
    }
  };

  const handleProtractorPointerUp = (e: React.PointerEvent<SVGGElement>) => {
    if (dragModeRef.current !== 'none') {
      dragModeRef.current = 'none';
      try {
        (e.currentTarget as Element).releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    }
  };

  const renderSector = (
    cx: number,
    cy: number,
    startScreenDeg: number,
    endScreenDeg: number,
    r: number,
    colorKey: 'blue' | 'red' | 'emerald',
    text: string,
    labelRadiusOffset = 13
  ) => {
    const palette = ANGLE_COLOR_MAP[colorKey];
    let sweep = endScreenDeg - startScreenDeg;
    while (sweep < 0) sweep += 360;
    while (sweep >= 360) sweep -= 360;
    const sRad = (startScreenDeg * Math.PI) / 180;
    const eRad = ((startScreenDeg + sweep) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(sRad);
    const y1 = cy + r * Math.sin(sRad);
    const x2 = cx + r * Math.cos(eRad);
    const y2 = cy + r * Math.sin(eRad);
    const largeArc = sweep > 180 ? 1 : 0;
    const midRad = ((startScreenDeg + sweep / 2) * Math.PI) / 180;
    const lr = r + labelRadiusOffset;
    const lx = Math.max(16, Math.min(264, cx + lr * Math.cos(midRad)));
    const ly = Math.max(13, Math.min(132, cy + lr * Math.sin(midRad) + 4));

    return (
      <g>
        <path
          d={`M ${cx.toFixed(1)} ${cy.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`}
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="1.6"
        />
        <text
          x={lx.toFixed(1)}
          y={ly.toFixed(1)}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="bold"
          fill={palette.text}
        >
          {text}
        </text>
      </g>
    );
  };

  // Interactive protractor workspace for 4° Básico OA 19
  if (useInteractiveProtractor) {
    const clamped = Math.min(Math.max(degrees, 10), 180);
    const cx = 200;
    const cy = 152;
    const rayLen = 118;
    const arcR = 26;
    const baseRad = (baseAngle * Math.PI) / 180;
    const secondRad = ((baseAngle + clamped) * Math.PI) / 180;
    const x1 = cx + rayLen * Math.cos(baseRad);
    const y1 = cy - rayLen * Math.sin(baseRad);
    const x2 = cx + rayLen * Math.cos(secondRad);
    const y2 = cy - rayLen * Math.sin(secondRad);
    const ax1 = cx + arcR * Math.cos(baseRad);
    const ay1 = cy - arcR * Math.sin(baseRad);
    const ax2 = cx + arcR * Math.cos(secondRad);
    const ay2 = cy - arcR * Math.sin(secondRad);
    const midRad = ((baseAngle + clamped / 2) * Math.PI) / 180;
    const lx = cx + (arcR + 14) * Math.cos(midRad);
    const ly = cy - (arcR + 14) * Math.sin(midRad);

    const R = 88;
    const ticks = Array.from({ length: 181 }, (_, deg) => deg);

    return (
      <div className="my-2 flex flex-col items-center w-full gap-2">
        <div className="bg-white border-2 border-slate-300/90 rounded-xl p-2 sm:p-2.5 shadow-xs w-full max-w-[460px]">
          <svg
            ref={svgRef}
            viewBox="0 0 380 230"
            className="w-full h-auto aspect-[380/230] bg-slate-50/70 border border-slate-200 rounded-lg select-none touch-none"
          >
            {/* Subtle dot reference background */}
            <defs>
              <pattern id="protGridDots" width="16" height="16" patternUnits="userSpaceOnUse">
                <circle cx="8" cy="8" r="0.8" fill="#cbd5e1" />
              </pattern>
            </defs>
            <rect width="380" height="230" fill="url(#protGridDots)" />

            {/* Target angle to measure */}
            <g className="pointer-events-none">
              <line
                x1={cx}
                y1={cy}
                x2={x1.toFixed(1)}
                y2={y1.toFixed(1)}
                stroke="#0f172a"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <line
                x1={cx}
                y1={cy}
                x2={x2.toFixed(1)}
                y2={y2.toFixed(1)}
                stroke="#0f172a"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              {/* Arrowheads on rays */}
              {[baseRad, secondRad].map((rAngle, i) => {
                const tipX = cx + rayLen * Math.cos(rAngle);
                const tipY = cy - rayLen * Math.sin(rAngle);
                const back1X = tipX - 8 * Math.cos(rAngle - 0.35);
                const back1Y = tipY + 8 * Math.sin(rAngle - 0.35);
                const back2X = tipX - 8 * Math.cos(rAngle + 0.35);
                const back2Y = tipY + 8 * Math.sin(rAngle + 0.35);
                return (
                  <polyline
                    key={i}
                    points={`${back1X.toFixed(1)},${back1Y.toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} ${back2X.toFixed(1)},${back2Y.toFixed(1)}`}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              })}

              {clamped === 90 ? (
                <path
                  d={`M ${(cx + 14 * Math.cos(baseRad)).toFixed(1)} ${(cy - 14 * Math.sin(baseRad)).toFixed(1)} L ${(cx + 14 * Math.cos(baseRad) + 14 * Math.cos(secondRad)).toFixed(1)} ${(cy - 14 * Math.sin(baseRad) - 14 * Math.sin(secondRad)).toFixed(1)} L ${(cx + 14 * Math.cos(secondRad)).toFixed(1)} ${(cy - 14 * Math.sin(secondRad)).toFixed(1)}`}
                  fill="rgba(79, 70, 229, 0.14)"
                  stroke="#4f46e5"
                  strokeWidth="1.8"
                />
              ) : (
                <path
                  d={`M ${cx} ${cy} L ${ax1.toFixed(1)} ${ay1.toFixed(1)} A ${arcR} ${arcR} 0 0 0 ${ax2.toFixed(1)} ${ay2.toFixed(1)} Z`}
                  fill="rgba(79, 70, 229, 0.14)"
                  stroke="#4f46e5"
                  strokeWidth="1.8"
                />
              )}

              <circle cx={cx} cy={cy} r="4" fill="#dc2626" />
              {label && label !== '?' ? (
                <text
                  x={lx.toFixed(1)}
                  y={(ly + 4).toFixed(1)}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="bold"
                  fill="#4338ca"
                >
                  {label}
                </text>
              ) : (
                <text
                  x={lx.toFixed(1)}
                  y={(ly + 4).toFixed(1)}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="bold"
                  fill="#4338ca"
                >
                  ?
                </text>
              )}
            </g>

            {/* Draggable & Rotatable Translucent Protractor */}
            <g
              transform={`translate(${protPos.x.toFixed(1)}, ${protPos.y.toFixed(1)}) rotate(${protRot})`}
              className="cursor-grab active:cursor-grabbing"
            >
              {/* Main protractor body (drag to move) */}
              <g
                onPointerDown={e => handleProtractorPointerDown(e, 'move')}
                onPointerMove={handleProtractorPointerMove}
                onPointerUp={handleProtractorPointerUp}
                onPointerCancel={handleProtractorPointerUp}
              >
                {/* Translucent semicircular plate */}
                <path
                  d={`M ${-R - 6} 10 L ${-R - 6} 0 A ${R + 6} ${R + 6} 0 0 1 ${R + 6} 0 L ${R + 6} 10 Z`}
                  fill="rgba(186, 230, 253, 0.48)"
                  stroke="#0284c7"
                  strokeWidth="1.5"
                />
                {/* Inner transparent window cut feel */}
                <path
                  d="M -52 0 A 52 52 0 0 1 52 0 Z"
                  fill="rgba(255, 255, 255, 0.25)"
                  stroke="#38bdf8"
                  strokeWidth="0.9"
                  strokeDasharray="3,2"
                />
                {/* 0°-180° baseline */}
                <line x1={-R} y1="0" x2={R} y2="0" stroke="#0369a1" strokeWidth="1.3" />
                {/* 90° vertical guide */}
                <line x1="0" y1="0" x2="0" y2={-R + 12} stroke="#0369a1" strokeWidth="0.9" strokeDasharray="3,2" />

                {/* Degree ticks (0° right -> 180° left) */}
                {ticks.map(deg => {
                  const isMajor = deg % 10 === 0;
                  const isFive = deg % 5 === 0 && !isMajor;
                  const tickLen = isMajor ? 10 : isFive ? 6.5 : 3.2;
                  const rad = (deg * Math.PI) / 180;
                  const outerX = R * Math.cos(rad);
                  const outerY = -R * Math.sin(rad);
                  const innerX = (R - tickLen) * Math.cos(rad);
                  const innerY = -(R - tickLen) * Math.sin(rad);
                  const textR = R - 18;
                  const tx = textR * Math.cos(rad);
                  const ty = -textR * Math.sin(rad);

                  return (
                    <g key={deg}>
                      <line
                        x1={innerX.toFixed(2)}
                        y1={innerY.toFixed(2)}
                        x2={outerX.toFixed(2)}
                        y2={outerY.toFixed(2)}
                        stroke={isMajor ? '#0f172a' : isFive ? '#334155' : '#64748b'}
                        strokeWidth={isMajor ? 1.2 : isFive ? 0.85 : 0.5}
                      />
                      {isMajor && (
                        <text
                          x={tx.toFixed(1)}
                          y={ty.toFixed(1)}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="6.6"
                          fontWeight="bold"
                          fill="#0f172a"
                          transform={`rotate(${90 - deg}, ${tx.toFixed(1)}, ${ty.toFixed(1)})`}
                        >
                          {deg}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Center vertex alignment crosshair */}
                <circle cx="0" cy="0" r="6" fill="rgba(255,255,255,0.7)" stroke="#0284c7" strokeWidth="1.3" />
                <line x1="-5" y1="0" x2="5" y2="0" stroke="#dc2626" strokeWidth="1.2" />
                <line x1="0" y1="-5" x2="0" y2="5" stroke="#dc2626" strokeWidth="1.2" />
              </g>

              {/* Rotate knob on right edge */}
              <g
                transform={`translate(${R + 16}, 0)`}
                className="cursor-crosshair"
                onPointerDown={e => handleProtractorPointerDown(e, 'rotate')}
                onPointerMove={handleProtractorPointerMove}
                onPointerUp={handleProtractorPointerUp}
                onPointerCancel={handleProtractorPointerUp}
              >
                <line x1="-10" y1="0" x2="0" y2="0" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="2,2" />
                <circle cx="0" cy="0" r="8" fill="#4f46e5" stroke="#ffffff" strokeWidth="1.5" />
                <text x="0" y="3" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#ffffff">
                  ↻
                </text>
              </g>
            </g>
          </svg>

          {/* Compact tactile & precision controls */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
            <span className="font-medium">
              Arrastra el transportador al vértice rojo y usa el botón morado (↻) para girar.
            </span>
            <div className="flex items-center gap-1 font-mono">
              <button
                type="button"
                onClick={() => setProtRot(r => r - 5)}
                className="px-2 py-0.5 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold cursor-pointer"
                title="Girar 5° a la izquierda"
              >
                ↺ 5°
              </button>
              <button
                type="button"
                onClick={() => setProtRot(r => r - 1)}
                className="px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold cursor-pointer"
                title="Girar 1° a la izquierda"
              >
                -1°
              </button>
              <button
                type="button"
                onClick={() => setProtRot(r => r + 1)}
                className="px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold cursor-pointer"
                title="Girar 1° a la derecha"
              >
                +1°
              </button>
              <button
                type="button"
                onClick={() => setProtRot(r => r + 5)}
                className="px-2 py-0.5 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold cursor-pointer"
                title="Girar 5° a la derecha"
              >
                ↻ 5°
              </button>
              <button
                type="button"
                onClick={() => {
                  setProtPos({ x: 96, y: 184 });
                  setProtRot(0);
                }}
                className="px-2 py-0.5 rounded border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-sans font-semibold cursor-pointer"
              >
                Reiniciar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-2 flex flex-col items-center">
      <svg viewBox="0 0 280 140" className="w-72 h-36 bg-white border border-slate-300 rounded-xl shadow-xs">
        {kind === 'angle_arc' && (() => {
          const clamped = Math.min(Math.max(degrees, 10), 355);
          const isReflex = clamped > 180;
          const cy = isReflex ? 72 : baseAngle < 0 ? 86 : 106;
          const cx = 140;
          const rayLen = isReflex ? 54 : 84;
          const arcR = isReflex ? 22 : 28;
          const r1 = (baseAngle * Math.PI) / 180;
          const r2 = ((baseAngle + clamped) * Math.PI) / 180;
          const x1 = cx + rayLen * Math.cos(r1);
          const y1 = cy - rayLen * Math.sin(r1);
          const x2 = cx + rayLen * Math.cos(r2);
          const y2 = cy - rayLen * Math.sin(r2);
          const ax1 = cx + arcR * Math.cos(r1);
          const ay1 = cy - arcR * Math.sin(r1);
          const ax2 = cx + arcR * Math.cos(r2);
          const ay2 = cy - arcR * Math.sin(r2);
          const largeArc = isReflex ? 1 : 0;
          const midRad = ((baseAngle + clamped / 2) * Math.PI) / 180;
          const lx = cx + (arcR + 17) * Math.cos(midRad);
          const ly = cy - (arcR + 17) * Math.sin(midRad);
          return (
            <g>
              <line x1={cx} y1={cy} x2={x1.toFixed(1)} y2={y1.toFixed(1)} stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
              <line x1={cx} y1={cy} x2={x2.toFixed(1)} y2={y2.toFixed(1)} stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
              {clamped === 90 ? (
                <path
                  d={`M ${(cx + 14 * Math.cos(r1)).toFixed(1)} ${(cy - 14 * Math.sin(r1)).toFixed(1)} L ${(cx + 14 * Math.cos(r1) + 14 * Math.cos(r2)).toFixed(1)} ${(cy - 14 * Math.sin(r1) - 14 * Math.sin(r2)).toFixed(1)} L ${(cx + 14 * Math.cos(r2)).toFixed(1)} ${(cy - 14 * Math.sin(r2)).toFixed(1)}`}
                  fill="#e0e7ff"
                  fillOpacity="0.65"
                  stroke="#4f46e5"
                  strokeWidth="2"
                />
              ) : (
                <path
                  d={`M ${ax1.toFixed(1)} ${ay1.toFixed(1)} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax2.toFixed(1)} ${ay2.toFixed(1)}`}
                  fill="#e0e7ff"
                  fillOpacity="0.65"
                  stroke="#4f46e5"
                  strokeWidth="2"
                />
              )}
              <circle cx={cx} cy={cy} r="3.5" fill="#0f172a" />
              <text x={Math.max(18, Math.min(262, lx))} y={Math.max(16, Math.min(130, ly + 4))} textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#4338ca">
                {label || `${degrees}°`}
              </text>
            </g>
          );
        })()}

        {kind === 'triangle_angles' && (
          <g>
            <polygon points="45,112 235,112 155,28" fill="#f0f9ff" stroke="#0284c7" strokeWidth="2.5" />
            <text x="36" y="124" fontSize="11" fontWeight="bold" fill="#334155">A</text>
            <text x="238" y="124" fontSize="11" fontWeight="bold" fill="#334155">B</text>
            <text x="155" y="20" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#334155">C</text>
            <text x="76" y="103" fontSize="11" fontWeight="bold" fill="#0369a1">{a}°</text>
            <text x="195" y="103" fontSize="11" fontWeight="bold" fill="#0369a1">{b}°</text>
            <text x="155" y="54" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#dc2626">x</text>
          </g>
        )}

        {kind === 'complementary' && (() => {
          const cx = 92;
          const cy = 114;
          const clampedA = Math.min(Math.max(Number(a) || 40, 15), 75);
          const rad = (clampedA * Math.PI) / 180;
          const rx = cx + 88 * Math.cos(rad);
          const ry = cy - 88 * Math.sin(rad);
          return (
            <g>
              <line x1={cx} y1={cy} x2={cx + 96} y2={cy} stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
              <line x1={cx} y1={cy} x2={cx} y2={22} stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
              <line x1={cx} y1={cy} x2={rx.toFixed(1)} y2={ry.toFixed(1)} stroke="#4f46e5" strokeWidth="2.2" strokeLinecap="round" />
              <rect x={cx} y={cy - 13} width="13" height="13" fill="none" stroke="#64748b" strokeWidth="1.4" />
              {renderSector(cx, cy, -clampedA, 0, 26, 'blue', `${a}°`, 15)}
              {renderSector(cx, cy, -90, -clampedA, 22, 'red', 'x', 16)}
              <circle cx={cx} cy={cy} r="3" fill="#0f172a" />
            </g>
          );
        })()}

        {kind === 'supplementary' && (() => {
          const cx = 140;
          const cy = 104;
          const clampedA = Math.min(Math.max(Number(a) || 60, 22), 158);
          const rad = (clampedA * Math.PI) / 180;
          const rx = cx + 86 * Math.cos(rad);
          const ry = cy - 86 * Math.sin(rad);
          return (
            <g>
              <line x1="36" y1={cy} x2="244" y2={cy} stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
              <line x1={cx} y1={cy} x2={rx.toFixed(1)} y2={ry.toFixed(1)} stroke="#4f46e5" strokeWidth="2.2" strokeLinecap="round" />
              {renderSector(cx, cy, -clampedA, 0, 26, 'blue', `${a}°`, 15)}
              {renderSector(cx, cy, -180, -clampedA, 24, 'red', 'x', 15)}
              <circle cx={cx} cy={cy} r="3" fill="#0f172a" />
            </g>
          );
        })()}

        {kind === 'intersecting' && (() => {
          const cx = 140;
          const cy = 70;
          const slopeDeg = 48;
          const dx = 72 * Math.cos((slopeDeg * Math.PI) / 180);
          const dy = 72 * Math.sin((slopeDeg * Math.PI) / 180);
          const activeMarks: AngleSlotMark[] =
            marks && marks.length > 0
              ? marks
              : [
                  { slot: (givenSlot as any) || 'tl', label: `${givenAngle ?? acute}°`, color: 'blue' },
                  { slot: (unknownSlot as any) || 'br', label: 'x', color: 'red' },
                ];
          const slotAngles: Record<'tl' | 'tr' | 'bl' | 'br', [number, number, number]> = {
            br: [0, slopeDeg, 16],
            tl: [180, 180 + slopeDeg, 16],
            tr: [180 + slopeDeg, 360, 13],
            bl: [slopeDeg, 180, 13],
          };
          return (
            <g>
              <line x1="36" y1={cy} x2="244" y2={cy} stroke="#0f172a" strokeWidth="2.3" strokeLinecap="round" />
              <line x1={(cx - dx).toFixed(1)} y1={(cy - dy).toFixed(1)} x2={(cx + dx).toFixed(1)} y2={(cy + dy).toFixed(1)} stroke="#4f46e5" strokeWidth="2.3" strokeLinecap="round" />
              {activeMarks.map((m, idx) => {
                const sKey = (m.slot.replace('p1_', '').replace('p2_', '') as 'tl' | 'tr' | 'bl' | 'br');
                const [sa, ea, loff] = slotAngles[sKey] || slotAngles.br;
                return <g key={idx}>{renderSector(cx, cy, sa, ea, 21, m.color || (idx === 0 ? 'blue' : 'red'), m.label, loff)}</g>;
              })}
              <circle cx={cx} cy={cy} r="3" fill="#0f172a" />
            </g>
          );
        })()}

        {kind === 'transversal' && (() => {
          // Parallel horizontal lines L1 (y=46) and L2 (y=98) cut by transversal T from (92, 16) to (188, 128)
          const y1 = 46;
          const y2 = 98;
          const tx1 = 92;
          const ty1 = 16;
          const tx2 = 188;
          const ty2 = 128;
          const slopeDeg = (Math.atan2(ty2 - ty1, tx2 - tx1) * 180) / Math.PI; // ~49.4 deg
          const p1x = tx1 + ((y1 - ty1) * (tx2 - tx1)) / (ty2 - ty1); // ~117.7
          const p2x = tx1 + ((y2 - ty1) * (tx2 - tx1)) / (ty2 - ty1); // ~162.3

          const slotConfig: Record<TransversalSlot, { cx: number; cy: number; sa: number; ea: number; loff: number }> = {
            p1_br: { cx: p1x, cy: y1, sa: 0, ea: slopeDeg, loff: 16 },
            p1_tl: { cx: p1x, cy: y1, sa: 180, ea: 180 + slopeDeg, loff: 16 },
            p1_tr: { cx: p1x, cy: y1, sa: 180 + slopeDeg, ea: 360, loff: 12 },
            p1_bl: { cx: p1x, cy: y1, sa: slopeDeg, ea: 180, loff: 12 },
            p2_br: { cx: p2x, cy: y2, sa: 0, ea: slopeDeg, loff: 16 },
            p2_tl: { cx: p2x, cy: y2, sa: 180, ea: 180 + slopeDeg, loff: 16 },
            p2_tr: { cx: p2x, cy: y2, sa: 180 + slopeDeg, ea: 360, loff: 12 },
            p2_bl: { cx: p2x, cy: y2, sa: slopeDeg, ea: 180, loff: 12 },
          };

          const activeMarks: AngleSlotMark[] =
            marks && marks.length > 0
              ? marks
              : [
                  { slot: 'p1_tr', label: `${acute}°`, color: 'blue' },
                  { slot: 'p2_tl', label: '?', color: 'red' },
                ];

          return (
            <g>
              {/* Parallel lines L1 and L2 */}
              <line x1="28" y1={y1} x2="246" y2={y1} stroke="#0f172a" strokeWidth="2.2" />
              <line x1="28" y1={y2} x2="246" y2={y2} stroke="#0f172a" strokeWidth="2.2" />
              {/* Parallel chevron markers */}
              <polyline points={`48,${y1 - 4} 55,${y1} 48,${y1 + 4}`} fill="none" stroke="#0284c7" strokeWidth="1.6" />
              <polyline points={`48,${y2 - 4} 55,${y2} 48,${y2 + 4}`} fill="none" stroke="#0284c7" strokeWidth="1.6" />
              <text x="252" y={y1 + 3} fontSize="10" fontWeight="bold" fill="#334155">{l1Label}</text>
              <text x="252" y={y2 + 3} fontSize="10" fontWeight="bold" fill="#334155">{l2Label}</text>

              {/* Transversal T */}
              <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="#4f46e5" strokeWidth="2.2" />
              <text x={tx2 + 6} y={ty2 + 3} fontSize="10" fontWeight="bold" fill="#4f46e5">{tLabel}</text>

              {/* Highlighted angles */}
              {activeMarks.map((m, idx) => {
                const cfg = slotConfig[m.slot as TransversalSlot];
                if (!cfg) return null;
                return (
                  <g key={idx}>
                    {renderSector(cfg.cx, cfg.cy, cfg.sa, cfg.ea, 20, m.color || (idx === 0 ? 'blue' : 'red'), m.label, cfg.loff)}
                  </g>
                );
              })}

              <circle cx={p1x} cy={y1} r="2.6" fill="#0f172a" />
              <circle cx={p2x} cy={y2} r="2.6" fill="#0f172a" />
              <text x="28" y="132" fontSize="9.5" fontWeight="600" fill="#64748b">
                {note || `${l1Label} // ${l2Label}`}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
};

export const MathVisuals: React.FC<MathVisualsProps> = ({
  visualType,
  visualData,
  interactiveValue,
  onInteractiveChange,
  printMode = false,
}) => {
  if (visualType === 'none' || !visualData) return null;

  if (visualType === 'fraction_circle') {
    return <FractionVisual visualData={visualData} defaultVariant="circle" />;
  }

  if (visualType === 'fraction_model') {
    return <FractionVisual visualData={visualData} defaultVariant="grid" />;
  }

  if (visualType === 'fraction_bar') {
    if (visualData.variant && visualData.variant !== 'bar') {
      return <FractionVisual visualData={visualData} defaultVariant={visualData.variant} />;
    }
    const { numerator = 1, denominator = 4 } = visualData;
    const items = Array.from({ length: denominator }, (_, i) => i < numerator);

    return (
      <div className="my-2 flex flex-col items-center">
        <div className="flex border-2 border-slate-700 bg-white rounded overflow-hidden max-w-sm w-full h-12 shadow-sm">
          {items.map((isFilled, idx) => (
            <div
              key={idx}
              className={`flex-1 border-r border-slate-400 last:border-r-0 flex items-center justify-center font-mono text-xs font-semibold ${
                isFilled ? 'bg-sky-500 text-white' : 'bg-slate-50 text-slate-400'
              }`}
            >
              {isFilled ? '1' : ''}
            </div>
          ))}
        </div>
        <span className="text-xs tq-text-muted mt-2">
          {denominator} partes iguales, {numerator} sombreadas
        </span>
      </div>
    );
  }

  if (visualType === 'grid_multiplication') {
    const { rows = 3, cols = 4 } = visualData;
    const displayRows = Math.min(rows, 8);
    const displayCols = Math.min(cols, 10);

    return (
      <div className="my-2 flex flex-col items-center">
        <div className="inline-block p-3 bg-slate-50 dark:bg-slate-100 border tq-border rounded-lg">
          <div
            className="grid gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${displayCols}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: displayRows * displayCols }).map((_, i) => (
              <div
                key={i}
                className="w-5 h-5 rounded-full bg-indigo-500/80 border border-indigo-600 shadow-xs flex items-center justify-center"
              />
            ))}
          </div>
        </div>
        <span className="text-xs tq-text-muted mt-2">
          Arreglo de {rows} filas por {cols} columnas
        </span>
      </div>
    );
  }

  if (visualType === 'geometry_shape') {
    const { shape, width, height, radius, legA, legB, unit = 'cm' } = visualData;

    return (
      <div className="my-2 flex flex-col items-center">
        <svg
          viewBox="0 0 240 140"
          className="w-56 sm:w-64 h-28 sm:h-32 border border-slate-200 bg-slate-50 rounded-lg shadow-xs"
        >
          {shape === 'cuadrado' && (
            <g>
              <rect x="75" y="25" width="90" height="90" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" rx="3" />
              <text x="120" y="20" textAnchor="middle" fontSize="12" fill="#0369a1" fontWeight="bold">{width} {unit}</text>
              <text x="65" y="75" textAnchor="end" fontSize="12" fill="#0369a1" fontWeight="bold">{height} {unit}</text>
            </g>
          )}

          {shape === 'rectangulo' && (
            <g>
              <rect x="40" y="35" width="160" height="70" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" rx="3" />
              <text x="120" y="28" textAnchor="middle" fontSize="12" fill="#0369a1" fontWeight="bold">{width} {unit}</text>
              <text x="30" y="75" textAnchor="end" fontSize="12" fill="#0369a1" fontWeight="bold">{height} {unit}</text>
            </g>
          )}

          {shape === 'triangulo_rectangulo' && (
            <g>
              <polygon points="50,110 190,110 50,30" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
              {/* Right angle marker */}
              <rect x="50" y="96" width="14" height="14" fill="none" stroke="#b45309" strokeWidth="1.5" />
              <text x="120" y="126" textAnchor="middle" fontSize="12" fill="#b45309" fontWeight="bold">cateto b = {legB || 4} {unit}</text>
              <text x="40" y="70" textAnchor="end" fontSize="12" fill="#b45309" fontWeight="bold">cateto a = {legA || 3} {unit}</text>
              <text x="135" y="65" textAnchor="middle" fontSize="12" fill="#dc2626" fontWeight="bold">c = ?</text>
            </g>
          )}

          {shape === 'circulo' && (
            <g>
              <circle cx="120" cy="70" r="50" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.5" />
              <line x1="120" y1="70" x2="170" y2="70" stroke="#6d28d9" strokeWidth="2" strokeDasharray="3,3" />
              <circle cx="120" cy="70" r="3" fill="#6d28d9" />
              <text x="145" y="64" textAnchor="middle" fontSize="11" fill="#6d28d9" fontWeight="bold">r = {radius} {unit}</text>
            </g>
          )}

          {shape === 'pentagono' && (
            <g>
              <polygon points="120,25 185,60 160,115 80,115 55,60" fill="#f0fdf4" stroke="#16a34a" strokeWidth="2.5" />
              <text x="120" y="75" textAnchor="middle" fontSize="12" fill="#15803d" fontWeight="bold">5 lados</text>
            </g>
          )}
        </svg>
      </div>
    );
  }

  if (visualType === 'number_line') {
    const { start = 0, end = 20, numbers, missing } = visualData;
    return (
      <div className="my-2 flex flex-col items-center w-full max-w-md">
        <svg viewBox="0 0 320 60" className="w-full h-16 bg-slate-50 border border-slate-200 rounded-lg p-2">
          {/* Main axis line with arrows */}
          <line x1="20" y1="35" x2="300" y2="35" stroke="#334155" strokeWidth="2.5" />
          <polygon points="15,35 25,30 25,40" fill="#334155" />
          <polygon points="305,35 295,30 295,40" fill="#334155" />

          {numbers ? (
            numbers.map((num: number, idx: number) => {
              const xPos = 40 + idx * 75;
              const isMissing = num === missing;
              return (
                <g key={idx}>
                  <line x1={xPos} y1="28" x2={xPos} y2="42" stroke="#475569" strokeWidth="2" />
                  <circle cx={xPos} cy="35" r="4" fill={isMissing ? '#e11d48' : '#0284c7'} />
                  <text
                    x={xPos}
                    y="20"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="bold"
                    fill={isMissing ? '#e11d48' : '#1e293b'}
                  >
                    {isMissing ? '?' : num}
                  </text>
                </g>
              );
            })
          ) : (
            <>
              <line x1="60" y1="28" x2="60" y2="42" stroke="#475569" strokeWidth="2" />
              <text x="60" y="22" textAnchor="middle" fontSize="10" fill="#475569">{start}</text>
              <line x1="160" y1="28" x2="160" y2="42" stroke="#e11d48" strokeWidth="3" />
              <text x="160" y="22" textAnchor="middle" fontSize="12" fill="#e11d48" fontWeight="bold">?</text>
              <line x1="260" y1="28" x2="260" y2="42" stroke="#475569" strokeWidth="2" />
              <text x="260" y="22" textAnchor="middle" fontSize="10" fill="#475569">{end}</text>
            </>
          )}
        </svg>
      </div>
    );
  }

  if (visualType === 'balance_equation') {
    const {
      left = 'x + 5',
      right = '12',
      operator = '=',
      mode = 'text',
      leftDots = 0,
      rightDots = 0,
      leftGroups,
      rightGroups,
      hideSymbol = false,
      hideCaption = false,
      caption: customCaption,
      itemGlyph = 'tomate',
      itemLabel,
      unitCount = 5,
      unitGlyph = 'cubo_unidad',
      leftItem = 'manzana',
      rightItem = 'manzana',
      leftCount = 0,
      rightCount = 0,
      showBoxes = false,
      leftBoxLabel,
      centerBoxLabel,
      rightBoxLabel,
      scales = [],
    } = visualData as {
      left?: string;
      right?: string;
      operator?: '=' | '<' | '>';
      mode?: 'text' | 'dots' | 'unit_equivalence' | 'concrete_compare' | 'multi_equivalence';
      leftDots?: number;
      rightDots?: number;
      leftGroups?: number[];
      rightGroups?: number[];
      hideSymbol?: boolean;
      hideCaption?: boolean;
      caption?: string;
      itemGlyph?: string;
      itemLabel?: string;
      unitCount?: number;
      unitGlyph?: string;
      leftItem?: string;
      rightItem?: string;
      leftCount?: number;
      rightCount?: number;
      showBoxes?: boolean;
      leftBoxLabel?: string;
      centerBoxLabel?: string;
      rightBoxLabel?: string;
      scales?: Array<{
        itemGlyph: string;
        itemLabel: string;
        ballCount: number;
        ballColor?: string;
      }>;
    };

    const renderStackedUnitsSvg = (cx: number, panY: number, count: number, glyph: string) => {
      const clamped = Math.max(1, Math.min(15, count));
      const perRow = clamped <= 4 ? clamped : clamped <= 8 ? 4 : 5;
      const scale = clamped <= 6 ? 0.38 : 0.32;
      const dx = clamped <= 8 ? 14.5 : 12.5;
      const dy = 13;
      const nodes: React.ReactNode[] = [];
      for (let i = 0; i < clamped; i++) {
        const row = Math.floor(i / perRow);
        const col = i % perRow;
        const rowCount = Math.min(perRow, clamped - row * perRow);
        const startX = cx - ((rowCount - 1) * dx) / 2;
        const x = startX + col * dx;
        const y = panY - 7 - row * dy;
        nodes.push(<g key={i}>{renderEverydayObjectGlyph(glyph, x, y, scale)}</g>);
      }
      return nodes;
    };

    const renderPanConcreteSvg = (cx: number, panY: number, glyph: string, count: number, isLeft: boolean) => {
      if (count <= 0) {
        return null;
      }
      if (glyph === 'dots') {
        return renderPanBallsSvg(
          cx,
          panY,
          count,
          isLeft ? '#0284c7' : '#f59e0b',
          isLeft ? '#0369a1' : '#b45309',
          0
        );
      }
      if (count === 1) {
        return renderEverydayObjectGlyph(glyph, cx, panY - 12, 0.72);
      }
      const wide = glyph === 'zanahoria' || glyph === 'platano';
      const perRow = wide ? (count <= 3 ? count : 3) : count <= 4 ? count : 4;
      const scale = count <= 3 ? 0.42 : count <= 6 ? 0.35 : 0.29;
      const dx = wide ? 17.5 : 14;
      const dy = 14;
      const nodes: React.ReactNode[] = [];
      for (let i = 0; i < Math.min(12, count); i++) {
        const row = Math.floor(i / perRow);
        const col = i % perRow;
        const rowCount = Math.min(perRow, count - row * perRow);
        const startX = cx - ((rowCount - 1) * dx) / 2;
        nodes.push(
          <g key={i}>
            {renderEverydayObjectGlyph(glyph, startX + col * dx, panY - 8 - row * dy, scale)}
          </g>
        );
      }
      return nodes;
    };

    if (mode === 'unit_equivalence') {
      return (
        <div className="my-2 flex flex-col items-center w-full">
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-2.5 sm:p-3 w-full max-w-sm shadow-xs flex flex-col items-center gap-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
              <svg width="20" height="20" viewBox="-22 -22 44 44" aria-hidden="true">
                {renderEverydayObjectGlyph(unitGlyph, 0, 2, 0.72)}
              </svg>
              <span>= 1 unidad</span>
            </div>
            <svg viewBox="0 0 280 128" className="w-full h-32 bg-slate-50 border border-slate-200 rounded-xl">
              <polygon points="140,86 118,118 162,118" fill="#0284c7" />
              <line x1="140" y1="46" x2="140" y2="88" stroke="#0284c7" strokeWidth="4" />
              <line x1="50" y1="46" x2="230" y2="46" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
              <circle cx="140" cy="46" r="4.5" fill="#0369a1" />

              {/* Left pan with object */}
              <line x1="60" y1="46" x2="60" y2="78" stroke="#475569" strokeWidth="1.4" />
              <line x1="60" y1="46" x2="34" y2="78" stroke="#475569" strokeWidth="1.1" />
              <line x1="60" y1="46" x2="86" y2="78" stroke="#475569" strokeWidth="1.1" />
              <path d="M 30 78 Q 60 95 90 78 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
              {renderEverydayObjectGlyph(itemGlyph, 60, 62, 0.78)}

              {/* Right pan with stacked unit cubes */}
              <line x1="220" y1="46" x2="220" y2="78" stroke="#475569" strokeWidth="1.4" />
              <line x1="220" y1="46" x2="192" y2="78" stroke="#475569" strokeWidth="1.1" />
              <line x1="220" y1="46" x2="248" y2="78" stroke="#475569" strokeWidth="1.1" />
              <path d="M 188 78 Q 220 95 252 78 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
              {renderStackedUnitsSvg(220, 78, unitCount, unitGlyph)}

              <text x="140" y="30" textAnchor="middle" fontSize="15" fontWeight="bold" fill="#059669">=</text>
            </svg>
            {itemLabel && (
              <span className="text-xs font-bold text-slate-700">{itemLabel}</span>
            )}
          </div>
        </div>
      );
    }

    if (mode === 'concrete_compare') {
      const isLt = operator === '<';
      const isGt = operator === '>';
      const yL = isLt ? 48 : isGt ? 66 : 57;
      const yR = isLt ? 66 : isGt ? 48 : 57;
      const pivotY = 57;
      const symColor = operator === '=' ? '#059669' : '#d97706';

      return (
        <div className="my-2 flex flex-col items-center w-full">
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-2.5 w-full max-w-sm shadow-xs flex flex-col items-center">
            <svg viewBox="0 0 290 152" className="w-full h-36 sm:h-40 bg-slate-50 border border-slate-200 rounded-xl">
              {showBoxes && (
                <g>
                  <rect x="38" y="6" width="48" height="24" rx="5" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.6" />
                  {leftBoxLabel !== undefined && leftBoxLabel !== '' && (
                    <text x="62" y="22" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#0f172a">{leftBoxLabel}</text>
                  )}

                  <rect x="121" y="6" width="48" height="24" rx="5" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.8" />
                  <text x="145" y="23" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#4338ca">
                    {centerBoxLabel ?? (hideSymbol ? '?' : operator)}
                  </text>

                  <rect x="204" y="6" width="48" height="24" rx="5" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.6" />
                  {rightBoxLabel !== undefined && rightBoxLabel !== '' && (
                    <text x="228" y="22" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#0f172a">{rightBoxLabel}</text>
                  )}
                </g>
              )}

              {/* Stand & Beam */}
              <polygon points="145,100 123,136 167,136" fill="#0284c7" />
              <line x1="145" y1={pivotY} x2="145" y2="102" stroke="#0284c7" strokeWidth="4" />
              <line x1="52" y1={yL} x2="238" y2={yR} stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
              <circle cx="145" cy={pivotY} r="4.5" fill="#0369a1" />

              {/* Left Pan */}
              <line x1="62" y1={yL} x2="62" y2={yL + 34} stroke="#475569" strokeWidth="1.4" />
              <line x1="62" y1={yL} x2="34" y2={yL + 34} stroke="#475569" strokeWidth="1.1" />
              <line x1="62" y1={yL} x2="90" y2={yL + 34} stroke="#475569" strokeWidth="1.1" />
              <path d={`M 30 ${yL + 34} Q 62 ${yL + 50} 94 ${yL + 34} Z`} fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
              {renderPanConcreteSvg(62, yL + 34, leftItem, leftCount, true)}

              {/* Right Pan */}
              <line x1="228" y1={yR} x2="228" y2={yR + 34} stroke="#475569" strokeWidth="1.4" />
              <line x1="228" y1={yR} x2="200" y2={yR + 34} stroke="#475569" strokeWidth="1.1" />
              <line x1="228" y1={yR} x2="256" y2={yR + 34} stroke="#475569" strokeWidth="1.1" />
              <path d={`M 196 ${yR + 34} Q 228 ${yR + 50} 260 ${yR + 34} Z`} fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
              {renderPanConcreteSvg(228, yR + 34, rightItem, rightCount, false)}

              {!hideSymbol && !showBoxes && (
                <text x="145" y="42" textAnchor="middle" fontSize="15" fontWeight="bold" fill={symColor}>{operator}</text>
              )}
            </svg>
            {!hideCaption && customCaption && (
              <span className="text-xs tq-text-muted mt-1 text-center">{customCaption}</span>
            )}
          </div>
        </div>
      );
    }

    if (mode === 'multi_equivalence') {
      return (
        <div className="my-2 flex flex-col items-center w-full">
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-2.5 sm:p-3 w-full max-w-xl shadow-xs">
            <div className={`grid gap-2.5 ${scales.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'}`}>
              {scales.map((sc, idx) => (
                <div
                  key={`${sc.itemGlyph}-${idx}`}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-2 flex flex-col items-center"
                >
                  <svg viewBox="0 0 180 112" className="w-full h-28">
                    <polygon points="90,74 74,102 106,102" fill="#0284c7" />
                    <line x1="90" y1="36" x2="90" y2="76" stroke="#0284c7" strokeWidth="3.2" />
                    <line x1="34" y1="36" x2="146" y2="36" stroke="#0369a1" strokeWidth="3.2" strokeLinecap="round" />
                    <circle cx="90" cy="36" r="3.5" fill="#0369a1" />

                    {/* Left pan: 1 object */}
                    <line x1="42" y1="36" x2="24" y2="66" stroke="#475569" strokeWidth="1" />
                    <line x1="42" y1="36" x2="60" y2="66" stroke="#475569" strokeWidth="1" />
                    <path d="M 22 66 Q 42 79 62 66 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.3" />
                    {renderEverydayObjectGlyph(sc.itemGlyph, 42, 52, 0.64)}

                    {/* Right pan: countable balls */}
                    <line x1="138" y1="36" x2="116" y2="66" stroke="#475569" strokeWidth="1" />
                    <line x1="138" y1="36" x2="160" y2="66" stroke="#475569" strokeWidth="1" />
                    <path d="M 114 66 Q 138 79 162 66 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.3" />
                    {renderPanBallsSvg(138, 66, sc.ballCount, sc.ballColor || '#ec4899', '#9d174d', 0)}

                    <text x="90" y="25" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#059669">=</text>
                  </svg>
                  <span className="text-xs font-bold text-slate-800 mt-0.5">{sc.itemLabel}</span>
                </div>
              ))}
            </div>
            {!hideCaption && customCaption && (
              <div className="text-xs tq-text-muted mt-1.5 text-center">{customCaption}</div>
            )}
          </div>
        </div>
      );
    }

    const isLt = operator === '<';
    const isGt = operator === '>';
    const yLeft = isLt ? 35 : isGt ? 55 : 45;
    const yRight = isLt ? 55 : isGt ? 35 : 45;
    const symbolColor = operator === '=' ? '#059669' : '#d97706';
    const caption =
      customCaption ??
      (operator === '<'
        ? 'Balanza en desequilibrio · el platillo izquierdo pesa menos'
        : operator === '>'
          ? 'Balanza en desequilibrio · el platillo izquierdo pesa más'
          : 'Balanza en equilibrio (=)');

    const renderGroupOrDots = (cx: number, panY: number, dots: number, groups: number[] | undefined, isLeft: boolean) => {
      if (groups && groups.length >= 2) {
        const g1 = groups[0] ?? 0;
        const g2 = groups[1] ?? 0;
        return renderPanBallsSvg(
          cx,
          panY,
          g1,
          isLeft ? '#0284c7' : '#f59e0b',
          isLeft ? '#0369a1' : '#b45309',
          g2
        );
      }
      return renderPanBallsSvg(
        cx,
        panY,
        dots,
        isLeft ? '#0284c7' : '#f59e0b',
        isLeft ? '#0369a1' : '#b45309',
        0
      );
    };

    return (
      <div className="my-2 flex flex-col items-center">
        <svg viewBox="0 0 280 128" className="w-64 sm:w-72 h-32 bg-slate-50 border border-slate-200 rounded-lg">
          {/* Base & Pivot Stand */}
          <polygon points="140,84 120,116 160,116" fill="#64748b" />
          <line x1="140" y1="45" x2="140" y2="86" stroke="#64748b" strokeWidth="3.5" />
          <line x1="50" y1={yLeft} x2="230" y2={yRight} stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <circle cx="140" cy="45" r="4" fill="#334155" />

          {/* Left Pan */}
          <line x1="60" y1={yLeft} x2="60" y2={yLeft + 28} stroke="#475569" strokeWidth="1.5" />
          {mode === 'dots' && (
            <>
              <line x1="60" y1={yLeft} x2="36" y2={yLeft + 28} stroke="#475569" strokeWidth="1.1" />
              <line x1="60" y1={yLeft} x2="84" y2={yLeft + 28} stroke="#475569" strokeWidth="1.1" />
            </>
          )}
          <path d={`M 32 ${yLeft + 28} Q 60 ${yLeft + 44} 88 ${yLeft + 28} Z`} fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          {mode === 'dots' ? (
            renderGroupOrDots(60, yLeft + 28, leftDots, leftGroups, true)
          ) : (
            <>
              <rect x="40" y={yLeft + 10} width="40" height="20" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.5" rx="3" />
              <text x="60" y={yLeft + 24} textAnchor="middle" fontSize="10" fill="#0369a1" fontWeight="bold">{left}</text>
            </>
          )}

          {/* Right Pan */}
          <line x1="220" y1={yRight} x2="220" y2={yRight + 28} stroke="#475569" strokeWidth="1.5" />
          {mode === 'dots' && (
            <>
              <line x1="220" y1={yRight} x2="196" y2={yRight + 28} stroke="#475569" strokeWidth="1.1" />
              <line x1="220" y1={yRight} x2="244" y2={yRight + 28} stroke="#475569" strokeWidth="1.1" />
            </>
          )}
          <path d={`M 192 ${yRight + 28} Q 220 ${yRight + 44} 248 ${yRight + 28} Z`} fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          {mode === 'dots' ? (
            renderGroupOrDots(220, yRight + 28, rightDots, rightGroups, false)
          ) : (
            <>
              <rect x="200" y={yRight + 10} width="40" height="20" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" rx="3" />
              <text x="220" y={yRight + 24} textAnchor="middle" fontSize="11" fill="#854d0e" fontWeight="bold">{right}</text>
            </>
          )}

          {!hideSymbol && (
            <text x="140" y="30" textAnchor="middle" fontSize="14" fill={symbolColor} fontWeight="bold">{operator}</text>
          )}
        </svg>
        {!hideCaption && caption && <span className="text-xs tq-text-muted mt-1 text-center">{caption}</span>}
      </div>
    );
  }

  if (visualType === 'bar_chart') {
    const { title = 'Gráfico', unit = '', items = [] } = visualData as {
      title?: string;
      unit?: string;
      items: { label: string; value: number }[];
    };
    const maxVal = Math.max(10, ...items.map(i => i.value));
    const ceilMax = Math.ceil(maxVal / 5) * 5;
    const barColors = ['#0284c7', '#4f46e5', '#0d9488', '#d97706', '#e11d48'];

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 sm:p-3 w-full max-w-md shadow-xs text-slate-900">
          <div className="text-xs font-bold text-center text-slate-800 mb-1.5">
            {title} {unit ? `(${unit})` : ''}
          </div>
          <svg viewBox="0 0 320 155" className="w-full h-32 sm:h-36">
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const y = 120 - ratio * 95;
              const tickVal = Math.round(ceilMax * ratio);
              return (
                <g key={idx}>
                  <line x1="36" y1={y} x2="305" y2={y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray={idx === 0 ? undefined : '2,2'} />
                  <text x="30" y={y + 3} textAnchor="end" fontSize="9" fill="#475569" fontWeight="600">
                    {tickVal}
                  </text>
                </g>
              );
            })}
            {/* Y axis */}
            <line x1="36" y1="20" x2="36" y2="120" stroke="#334155" strokeWidth="1.5" />
            {/* X axis */}
            <line x1="36" y1="120" x2="305" y2="120" stroke="#334155" strokeWidth="1.5" />

            {items.map((item, idx) => {
              const slotWidth = 260 / Math.max(1, items.length);
              const barWidth = Math.min(38, slotWidth * 0.56);
              const x = 42 + idx * slotWidth + (slotWidth - barWidth) / 2;
              const barH = (item.value / ceilMax) * 95;
              const y = 120 - barH;
              return (
                <g key={idx}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={Math.max(2, barH)}
                    fill={barColors[idx % barColors.length]}
                    rx="3"
                  />
                  <text
                    x={x + barWidth / 2}
                    y={y - 4}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="bold"
                    fill="#0f172a"
                  >
                    {item.value}
                  </text>
                  <text
                    x={x + barWidth / 2}
                    y="136"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#334155"
                  >
                    {item.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  if (visualType === 'double_bar_chart') {
    const {
      title = 'Gráfico de Barra Doble',
      unit = '',
      seriesA = 'Grupo A',
      seriesB = 'Grupo B',
      items: rawItems = [],
    } = visualData as {
      title?: string;
      unit?: string;
      seriesA?: string;
      seriesB?: string;
      items: { label: string; valueA?: number; valueB?: number; a?: number; b?: number }[];
    };
    const items = rawItems.map(i => ({
      label: i.label,
      valueA: i.valueA ?? i.a ?? 0,
      valueB: i.valueB ?? i.b ?? 0,
    }));
    const allVals = items.flatMap(i => [i.valueA, i.valueB]);
    const maxVal = Math.max(10, ...allVals);
    const ceilMax = Math.ceil(maxVal / 5) * 5;
    const colorA = '#0284c7';
    const colorB = '#f59e0b';

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 sm:p-3 w-full max-w-md shadow-xs text-slate-900">
          <div className="text-xs font-bold text-center text-slate-800 mb-1">
            {title} {unit ? `(${unit})` : ''}
          </div>
          {/* Series Legend */}
          <div className="flex items-center justify-center gap-4 text-[11px] font-semibold text-slate-700 mb-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs inline-block" style={{ backgroundColor: colorA }} />
              {seriesA}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs inline-block" style={{ backgroundColor: colorB }} />
              {seriesB}
            </span>
          </div>
          <svg viewBox="0 0 330 158" className="w-full h-36 sm:h-40">
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const y = 122 - ratio * 95;
              const tickVal = Math.round(ceilMax * ratio);
              return (
                <g key={idx}>
                  <line
                    x1="36"
                    y1={y}
                    x2="316"
                    y2={y}
                    stroke="#cbd5e1"
                    strokeWidth="1"
                    strokeDasharray={idx === 0 ? undefined : '2,2'}
                  />
                  <text x="30" y={y + 3} textAnchor="end" fontSize="9" fill="#475569" fontWeight="600">
                    {tickVal}
                  </text>
                </g>
              );
            })}
            <line x1="36" y1="20" x2="36" y2="122" stroke="#334155" strokeWidth="1.5" />
            <line x1="36" y1="122" x2="316" y2="122" stroke="#334155" strokeWidth="1.5" />

            {items.map((item, idx) => {
              const slotWidth = 270 / Math.max(1, items.length);
              const barWidth = Math.min(22, slotWidth * 0.34);
              const groupCenter = 42 + idx * slotWidth + slotWidth / 2;
              const xA = groupCenter - barWidth - 1.5;
              const xB = groupCenter + 1.5;
              const hA = (item.valueA / ceilMax) * 95;
              const hB = (item.valueB / ceilMax) * 95;
              const yA = 122 - hA;
              const yB = 122 - hB;
              return (
                <g key={idx}>
                  <rect x={xA} y={yA} width={barWidth} height={Math.max(2, hA)} fill={colorA} rx="2.5" />
                  <text x={xA + barWidth / 2} y={yA - 4} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0369a1">
                    {item.valueA}
                  </text>
                  <rect x={xB} y={yB} width={barWidth} height={Math.max(2, hB)} fill={colorB} rx="2.5" />
                  <text x={xB + barWidth / 2} y={yB - 4} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#b45309">
                    {item.valueB}
                  </text>
                  <text x={groupCenter} y="138" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#334155">
                    {item.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  if (visualType === 'pie_chart') {
    const {
      title = 'Gráfico Circular',
      subtitle = '',
      displayMode = 'percent',
      items: rawPieItems,
      slices: rawPieSlices,
    } = visualData as {
      title?: string;
      subtitle?: string;
      displayMode?: 'percent' | 'degrees' | 'count';
      items?: { label: string; value: number; isUnknown?: boolean; color?: string }[];
      slices?: { label: string; value: number; isUnknown?: boolean; color?: string }[];
    };
    const items = rawPieItems || rawPieSlices || [];

    const palette = ['#0284c7', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#0d9488'];
    const total = Math.max(1, items.reduce((acc, it) => acc + Math.max(0, it.value), 0));
    const cx = 70;
    const cy = 70;
    const r = 56;

    let currentAngle = -Math.PI / 2;
    const slices = items.map((item, idx) => {
      const fraction = Math.max(0, item.value) / total;
      const sweep = fraction * Math.PI * 2;
      const startAngle = currentAngle;
      const endAngle = currentAngle + sweep;
      currentAngle = endAngle;

      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = sweep > Math.PI ? 1 : 0;

      const midAngle = startAngle + sweep / 2;
      const lx = cx + r * 0.62 * Math.cos(midAngle);
      const ly = cy + r * 0.62 * Math.sin(midAngle);

      const unitSuffix = displayMode === 'percent' ? '%' : displayMode === 'degrees' ? '°' : '';
      const displayLabel = item.isUnknown ? `?${unitSuffix}` : `${item.value}${unitSuffix}`;

      const pathData =
        fraction >= 0.999
          ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`
          : `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;

      return {
        ...item,
        color: item.color || palette[idx % palette.length],
        pathData,
        lx,
        ly,
        showInside: fraction >= 0.11,
        displayLabel,
      };
    });

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 sm:p-3 w-full max-w-md shadow-xs text-slate-900">
          <div className="text-xs font-bold text-center text-slate-800">{title}</div>
          {subtitle && (
            <div className="text-[11px] text-center text-slate-500 mb-1">{subtitle}</div>
          )}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-1.5">
            <svg viewBox="0 0 140 140" className="w-32 h-32 sm:w-36 sm:h-36 shrink-0">
              {slices.map((s, idx) => (
                <g key={idx}>
                  <path d={s.pathData} fill={s.color} stroke="#ffffff" strokeWidth="1.8" />
                  {s.showInside && (
                    <text
                      x={s.lx}
                      y={s.ly + 3.5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="bold"
                      fill="#ffffff"
                    >
                      {s.displayLabel}
                    </text>
                  )}
                </g>
              ))}
            </svg>
            <div className="w-full sm:w-auto flex-1 space-y-1.5 text-xs">
              {slices.map((s, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 px-2 py-1 rounded-md bg-white border border-slate-200"
                >
                  <span className="flex items-center gap-1.5 font-semibold text-slate-700 truncate">
                    <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: s.color }} />
                    <span className="truncate">{s.label}</span>
                  </span>
                  <span
                    className={`font-mono font-bold tabular-nums shrink-0 ${
                      s.isUnknown ? 'text-rose-600' : 'text-slate-900'
                    }`}
                  >
                    {s.displayLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'line_chart') {
    const { title = 'Gráfico de Línea', unit = '', items: rawLineItems, points: rawLinePoints } = visualData as {
      title?: string;
      unit?: string;
      items?: { label: string; value: number }[];
      points?: { label: string; value: number }[];
    };
    const items = rawLineItems || rawLinePoints || [];
    const vals = items.map(i => i.value);
    const maxVal = Math.max(10, ...vals);
    const ceilMax = Math.ceil(maxVal / 5) * 5;
    const slotW = 260 / Math.max(1, items.length - 1);
    const coords = items.map((item, idx) => ({
      x: items.length === 1 ? 170 : 48 + idx * slotW,
      y: 120 - (item.value / ceilMax) * 95,
      ...item,
    }));
    const polyPoints = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 sm:p-3 w-full max-w-md shadow-xs text-slate-900">
          <div className="text-xs font-bold text-center text-slate-800 mb-1.5">
            {title} {unit ? `(${unit})` : ''}
          </div>
          <svg viewBox="0 0 330 155" className="w-full h-32 sm:h-36">
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const y = 120 - ratio * 95;
              const tickVal = Math.round(ceilMax * ratio);
              return (
                <g key={idx}>
                  <line x1="36" y1={y} x2="315" y2={y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray={idx === 0 ? undefined : '2,2'} />
                  <text x="30" y={y + 3} textAnchor="end" fontSize="9" fill="#475569" fontWeight="600">
                    {tickVal}
                  </text>
                </g>
              );
            })}
            <line x1="36" y1="20" x2="36" y2="120" stroke="#334155" strokeWidth="1.5" />
            <line x1="36" y1="120" x2="315" y2="120" stroke="#334155" strokeWidth="1.5" />
            {coords.length > 1 && (
              <polyline fill="none" stroke="#0284c7" strokeWidth="2.5" points={polyPoints} />
            )}
            {coords.map((c, idx) => (
              <g key={idx}>
                <circle cx={c.x} cy={c.y} r="4" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
                <text x={c.x} y={c.y - 8} textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#0f172a">
                  {c.value}
                </text>
                <text x={c.x} y="136" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#334155">
                  {c.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    );
  }

  if (visualType === 'table_data') {
    const { title, headers = [], rows = [] } = visualData as {
      title?: string;
      headers: string[];
      rows: string[][];
    };
    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-xs max-w-md w-full text-slate-900">
          {title && (
            <div className="bg-slate-200/70 px-3 py-1.5 text-xs font-bold text-slate-800 text-center border-b border-slate-200">
              {title}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-center border-collapse tabular-nums">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300">
                  {headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-bold text-slate-700 border-r last:border-r-0 border-slate-200">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className="bg-white border-b last:border-b-0 border-slate-200">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3 py-2 border-r last:border-r-0 border-slate-200 ${
                          cell === '?' ? 'font-black text-rose-600 bg-rose-50' : cIdx === 0 ? 'font-bold text-slate-800 bg-slate-50/60' : 'font-mono font-semibold text-slate-900'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'angle_figure') {
    return <AngleFigureVisual visualData={visualData} printMode={printMode} />;
  }

  if (visualType === 'cube_prism') {
    const { kind = 'prism', length = 5, width = 4, height = 3, radius = 3, unit = 'cm' } = visualData;
    return (
      <div className="my-2 flex flex-col items-center">
        <svg viewBox="0 0 260 140" className="w-64 h-36 bg-slate-50 border border-slate-200 rounded-xl shadow-xs">
          {kind === 'cylinder' ? (
            <g>
              <ellipse cx="130" cy="36" rx="46" ry="13" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.2" />
              <path d="M 84 36 L 84 102 A 46 13 0 0 0 176 102 L 176 36" fill="#bae6fd" fillOpacity="0.45" stroke="#0284c7" strokeWidth="2.2" />
              <ellipse cx="130" cy="102" rx="46" ry="13" fill="none" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="3,3" />
              {/* Radius line */}
              <line x1="130" y1="36" x2="176" y2="36" stroke="#dc2626" strokeWidth="2" />
              <circle cx="130" cy="36" r="2.5" fill="#dc2626" />
              <text x="153" y="31" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#dc2626">
                r = {radius} {unit}
              </text>
              {/* Height label */}
              <text x="184" y="72" fontSize="11" fontWeight="bold" fill="#0369a1">
                h = {height} {unit}
              </text>
            </g>
          ) : (
            <g>
              {/* Front face */}
              <rect x="65" y="52" width="95" height="62" fill="#e0e7ff" stroke="#4338ca" strokeWidth="2.2" />
              {/* Top face */}
              <polygon points="65,52 100,26 195,26 160,52" fill="#c7d2fe" stroke="#4338ca" strokeWidth="2.2" />
              {/* Right side face */}
              <polygon points="160,52 195,26 195,88 160,114" fill="#a5b4fc" stroke="#4338ca" strokeWidth="2.2" />
              {/* Hidden edges */}
              <line x1="65" y1="114" x2="100" y2="88" stroke="#6366f1" strokeWidth="1.2" strokeDasharray="3,3" />
              <line x1="100" y1="26" x2="100" y2="88" stroke="#6366f1" strokeWidth="1.2" strokeDasharray="3,3" />
              <line x1="100" y1="88" x2="195" y2="88" stroke="#6366f1" strokeWidth="1.2" strokeDasharray="3,3" />
              {/* Dimension labels */}
              <text x="112" y="130" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e293b">
                {length} {unit}
              </text>
              <text x="190" y="110" fontSize="11" fontWeight="bold" fill="#1e293b">
                {width} {unit}
              </text>
              <text x="56" y="86" textAnchor="end" fontSize="11" fontWeight="bold" fill="#1e293b">
                {height} {unit}
              </text>
            </g>
          )}
        </svg>
      </div>
    );
  }

  if (visualType === 'pictogram_builder') {
    const {
      title = 'Pictograma',
      icon = '⭐',
      unitValue = 1,
      unitLabel = 'elemento',
      maxPerRow = 10,
      rows = [],
    } = visualData as {
      title?: string;
      icon?: string;
      unitValue?: number;
      unitLabel?: string;
      maxPerRow?: number;
      rows: {
        label: string;
        initialCount: number;
        targetCount: number;
        locked?: boolean;
      }[];
    };

    const isInteractive = typeof onInteractiveChange === 'function';
    const editableRows = rows.filter(r => !r.locked);

    const parsedMap: Record<string, number> = {};
    if (interactiveValue) {
      interactiveValue.split('·').forEach(part => {
        const idx = part.lastIndexOf(':');
        if (idx > -1) {
          const k = part.slice(0, idx).trim();
          const num = parseInt(part.slice(idx + 1).trim(), 10);
          if (!Number.isNaN(num)) parsedMap[k] = num;
        }
      });
    }

    const currentCounts = rows.map(r => {
      if (r.locked) return r.targetCount;
      if (isInteractive && parsedMap[r.label] !== undefined) return parsedMap[r.label];
      return r.initialCount;
    });

    const emitChange = (nextCounts: number[]) => {
      if (!onInteractiveChange) return;
      const serialized = rows
        .map((r, idx) => ({ r, count: nextCounts[idx] }))
        .filter(({ r }) => !r.locked)
        .map(({ r, count }) => `${r.label}: ${count}`)
        .join(' · ');
      onInteractiveChange(serialized);
    };

    const updateRowCount = (rowIdx: number, nextCount: number) => {
      const clamped = Math.max(0, Math.min(maxPerRow, nextCount));
      const next = [...currentCounts];
      next[rowIdx] = clamped;
      emitChange(next);
    };

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="tq-card border tq-border rounded-xl p-3 sm:p-4 w-full max-w-xl shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b tq-border">
            <span className="text-xs sm:text-sm font-bold tq-text">{title}</span>
            <span className="text-xs font-medium tq-text-muted tabular-nums">
              Clave: {icon} = {unitValue} {unitLabel}
            </span>
          </div>

          <div className="space-y-2.5">
            {rows.map((row, rowIdx) => {
              const count = currentCounts[rowIdx];
              const isRowLocked = Boolean(row.locked);
              return (
                <div
                  key={`${row.label}-${rowIdx}`}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg border ${
                    isRowLocked ? 'tq-subtle border-[var(--tq-border)]' : 'tq-card border-[var(--tq-border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between sm:w-32 shrink-0 gap-2">
                    <span className="text-xs sm:text-sm font-bold tq-text truncate">{row.label}</span>
                    {isRowLocked ? (
                      <span className="text-[11px] font-mono font-semibold tq-text-muted tabular-nums">
                        {row.targetCount} {icon}
                      </span>
                    ) : !isInteractive ? (
                      printMode ? (
                        <span className="text-[11px] font-mono font-semibold text-slate-500 tabular-nums">
                          {count > 0 ? `${count} ${icon}` : '____'}
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono font-semibold tq-text-accent tabular-nums">
                          Meta: {row.targetCount}
                        </span>
                      )
                    ) : (
                      <span className="text-xs font-mono font-bold tq-text-accent tabular-nums">
                        {count} {icon}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 flex-wrap flex-1">
                    {Array.from({ length: maxPerRow }, (_, slotIdx) => {
                      const slotNum = slotIdx + 1;
                      const filled = slotNum <= count;
                      const showTargetOutline = !isInteractive && !isRowLocked && !printMode && slotNum <= row.targetCount;
                      if (!isInteractive) {
                        if (printMode && !isRowLocked) {
                          if (filled) {
                            return (
                              <span
                                key={slotIdx}
                                className="w-7 h-7 rounded-md flex items-center justify-center text-sm select-none bg-slate-100 border border-slate-400"
                              >
                                {icon}
                              </span>
                            );
                          }
                          if (slotIdx === count) {
                            return (
                              <span
                                key="print-blank"
                                className="inline-block min-w-[140px] border-b border-dashed border-slate-400 text-[11px] text-slate-400 px-1 py-1"
                              >
                                &nbsp;
                              </span>
                            );
                          }
                          return null;
                        }
                        if (!filled && !showTargetOutline) return null;
                        return (
                          <span
                            key={slotIdx}
                            className={`w-7 h-7 rounded-md flex items-center justify-center text-sm select-none ${
                              filled
                                ? 'tq-tint border border-[var(--tq-accent)]'
                                : 'border border-dashed border-[var(--tq-border-strong)] opacity-55'
                            }`}
                          >
                            {icon}
                          </span>
                        );
                      }
                      if (isRowLocked) {
                        if (!filled) return null;
                        return (
                          <span
                            key={slotIdx}
                            className="w-8 h-8 rounded-lg tq-muted flex items-center justify-center text-base select-none"
                          >
                            {icon}
                          </span>
                        );
                      }
                      return (
                        <button
                          key={slotIdx}
                          type="button"
                          onClick={() => updateRowCount(rowIdx, count === slotNum ? slotNum - 1 : slotNum)}
                          aria-label={`${row.label}: poner ${slotNum} ${unitLabel}`}
                          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg border text-base flex items-center justify-center transition-all cursor-pointer select-none ${
                            filled
                              ? 'tq-tint border-[var(--tq-accent)] shadow-2xs scale-100'
                              : 'tq-subtle border-dashed border-[var(--tq-border-strong)] opacity-45 hover:opacity-90'
                          }`}
                        >
                          <span className={filled ? '' : 'grayscale opacity-40'}>{icon}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isInteractive && !isRowLocked && (
                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => updateRowCount(rowIdx, count - 1)}
                        disabled={count <= 0}
                        aria-label={`Quitar un ícono de ${row.label}`}
                        className="w-10 h-10 rounded-lg border tq-border tq-subtle hover:bg-[var(--tq-muted-bg)] disabled:opacity-35 font-mono font-bold text-base tq-text cursor-pointer"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => updateRowCount(rowIdx, count + 1)}
                        disabled={count >= maxPerRow}
                        aria-label={`Agregar un ícono a ${row.label}`}
                        className="w-10 h-10 rounded-lg border border-[var(--tq-accent)] tq-accent-soft hover:opacity-90 disabled:opacity-35 font-mono font-bold text-base cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {isInteractive && editableRows.length > 0 && (
            <p className="text-[11px] tq-text-muted text-center mt-2.5">
              Toca los recuadros o usa los botones − / + para colocar los íconos según los datos.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (visualType === 'dot_plot') {
    const {
      title = 'Diagrama de Puntos',
      axisLabel = '',
      keyLabel,
      marker = 'dot',
      min: rawMin,
      max: rawMax,
      step = 1,
      points = [],
      groups: rawGroups,
    } = visualData as {
      title?: string;
      axisLabel?: string;
      keyLabel?: string;
      marker?: 'cross' | 'dot';
      min?: number;
      max?: number;
      step?: number;
      points?: { value: number; count: number }[];
      groups?: { name: string; color?: string; points: { value: number; count: number }[] }[];
    };

    const groups =
      rawGroups && rawGroups.length > 0
        ? rawGroups
        : [{ name: '', color: marker === 'cross' ? '#475569' : '#0ea5e9', points }];

    const allPointValues = groups.flatMap(g => g.points.map(p => p.value));
    const minVal = rawMin !== undefined ? rawMin : allPointValues.length ? Math.min(...allPointValues) : 0;
    const maxVal = rawMax !== undefined ? rawMax : allPointValues.length ? Math.max(...allPointValues) : 10;

    const safeStep = step > 0 ? step : 1;
    const ticks: number[] = [];
    for (let v = minVal; v <= maxVal + safeStep * 0.001; v += safeStep) {
      ticks.push(Math.round(v * 1000) / 1000);
    }

    const numTicks = Math.max(1, ticks.length);
    const padX = 30;
    const slotW = numTicks <= 7 ? 36 : numTicks <= 10 ? 29 : 25;
    const usableW = numTicks * slotW;
    const svgW = usableW + padX * 2;
    const defaultPalette = marker === 'cross' ? ['#475569', '#0f766e'] : ['#0284c7', '#d97706'];
    const dy = 12.5;
    const isMulti = groups.length > 1;
    const effectiveKey = keyLabel ?? (marker === 'cross' ? '× = 1 dato' : '● = 1 dato');

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-white border-2 border-slate-300/90 rounded-xl p-3 sm:p-4 w-full max-w-lg shadow-xs text-slate-900">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
            <span className="text-xs sm:text-sm font-bold text-slate-800">{title}</span>
            {effectiveKey && (
              <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                {effectiveKey}
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            {groups.map((grp, gIdx) => {
              const countMap = new Map<number, number>();
              grp.points.forEach(p => {
                countMap.set(p.value, (countMap.get(p.value) || 0) + Math.max(0, p.count));
              });
              const maxStack = Math.max(1, ...Array.from(countMap.values()));
              const topPad = isMulti ? 20 : 10;
              const axisY = topPad + maxStack * dy + 6;
              const svgH = axisY + (gIdx === groups.length - 1 && axisLabel ? 34 : 22);
              const lineX1 = padX - 10;
              const lineX2 = padX + usableW + 10;
              const grpColor = grp.color || defaultPalette[gIdx % defaultPalette.length];

              return (
                <div key={`${grp.name}-${gIdx}`} className="w-full">
                  <svg
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    className="w-full h-auto max-h-52 select-none"
                    role="img"
                    aria-label={grp.name ? `${title} - ${grp.name}` : title}
                  >
                    {isMulti && grp.name && (
                      <text
                        x={lineX1}
                        y="13"
                        fontSize="10.5"
                        fontWeight="bold"
                        fill={grpColor}
                      >
                        {grp.name}
                      </text>
                    )}

                    {/* Number line with arrowheads */}
                    <line x1={lineX1} y1={axisY} x2={lineX2} y2={axisY} stroke="#475569" strokeWidth="1.7" />
                    <polyline
                      points={`${lineX1 + 6},${axisY - 3.5} ${lineX1},${axisY} ${lineX1 + 6},${axisY + 3.5}`}
                      fill="none"
                      stroke="#475569"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <polyline
                      points={`${lineX2 - 6},${axisY - 3.5} ${lineX2},${axisY} ${lineX2 - 6},${axisY + 3.5}`}
                      fill="none"
                      stroke="#475569"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {ticks.map((tickVal, tIdx) => {
                      const cx = padX + (tIdx + 0.5) * slotW;
                      const cnt = countMap.get(tickVal) || 0;
                      return (
                        <g key={tickVal}>
                          <line x1={cx} y1={axisY - 3} x2={cx} y2={axisY + 3.5} stroke="#475569" strokeWidth="1.5" />
                          <text
                            x={cx}
                            y={axisY + 15}
                            textAnchor="middle"
                            fontSize="10.5"
                            fontWeight="600"
                            fill="#334155"
                          >
                            {tickVal}
                          </text>
                          {Array.from({ length: cnt }).map((_, k) => {
                            const cy = axisY - 10 - k * dy;
                            if (marker === 'cross') {
                              const r = 3.7;
                              return (
                                <g key={k}>
                                  <line
                                    x1={cx - r}
                                    y1={cy - r}
                                    x2={cx + r}
                                    y2={cy + r}
                                    stroke={grpColor}
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                  />
                                  <line
                                    x1={cx - r}
                                    y1={cy + r}
                                    x2={cx + r}
                                    y2={cy - r}
                                    stroke={grpColor}
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                  />
                                </g>
                              );
                            }
                            return (
                              <circle
                                key={k}
                                cx={cx}
                                cy={cy}
                                r="4.3"
                                fill={grpColor}
                              />
                            );
                          })}
                        </g>
                      );
                    })}

                    {gIdx === groups.length - 1 && axisLabel && (
                      <text
                        x={svgW / 2}
                        y={axisY + 30}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="600"
                        fill="#475569"
                      >
                        {axisLabel}
                      </text>
                    )}
                  </svg>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'stem_leaf') {
    const {
      mode: explicitMode,
      title = 'Diagrama de Tallo y Hojas',
      keyLabel,
      leftLabel,
      rightLabel,
      stemHeader,
      leafHeader,
      rows = [],
    } = visualData as {
      mode?: 'single' | 'double';
      title?: string;
      keyLabel?: string;
      leftLabel?: string;
      rightLabel?: string;
      stemHeader?: string;
      leafHeader?: string;
      rows: Array<{
        stem: string | number;
        leaves?: (string | number)[];
        leftLeaves?: (string | number)[];
        rightLeaves?: (string | number)[];
      }>;
    };

    const isDouble =
      explicitMode === 'double' ||
      rows.some(r => Array.isArray(r.leftLeaves) || Array.isArray(r.rightLeaves));

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-white border-2 border-slate-300/90 rounded-xl p-3 sm:p-4 w-full max-w-lg shadow-xs text-slate-900">
          {title && (
            <div className="text-xs sm:text-sm font-bold text-slate-800 text-center mb-2.5">
              {title}
            </div>
          )}

          {isDouble ? (
            <div className="overflow-x-auto flex justify-center">
              <table className="border-collapse text-xs sm:text-sm tabular-nums">
                <thead>
                  {(leftLabel || rightLabel) && (
                    <tr>
                      <th className="text-right pr-3 pb-1 text-xs font-bold text-sky-700">
                        {leftLabel || ''}
                      </th>
                      <th className="px-3 pb-1" />
                      <th className="text-left pl-3 pb-1 text-xs font-bold text-teal-700">
                        {rightLabel || ''}
                      </th>
                    </tr>
                  )}
                  <tr className="border-b border-slate-300">
                    <th className="text-right pr-3 pb-1.5 font-bold text-slate-700 border-r-2 border-slate-700">
                      {leafHeader || 'Hoja'}
                    </th>
                    <th className="text-center px-3 pb-1.5 font-bold text-emerald-700 border-r-2 border-slate-700">
                      {stemHeader || 'Tallo'}
                    </th>
                    <th className="text-left pl-3 pb-1.5 font-bold text-slate-700">
                      {leafHeader || 'Hoja'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rIdx) => {
                    const left = row.leftLeaves || [];
                    const right = row.rightLeaves || [];
                    return (
                      <tr key={rIdx} className="leading-snug">
                        <td className="text-right pr-3 py-0.5 font-mono font-medium text-slate-800 border-r-2 border-slate-700 whitespace-nowrap">
                          {left.length > 0 ? (
                            <span className="inline-flex justify-end gap-x-1.5 sm:gap-x-2">
                              {left.map((lf, idx) => (
                                <span key={idx}>{lf}</span>
                              ))}
                            </span>
                          ) : (
                            <span className="text-slate-300 select-none">—</span>
                          )}
                        </td>
                        <td className="text-center px-3 py-0.5 font-mono font-bold text-emerald-700 border-r-2 border-slate-700">
                          {row.stem}
                        </td>
                        <td className="text-left pl-3 py-0.5 font-mono font-medium text-slate-800 whitespace-nowrap">
                          {right.length > 0 ? (
                            <span className="inline-flex justify-start gap-x-1.5 sm:gap-x-2">
                              {right.map((lf, idx) => (
                                <span key={idx}>{lf}</span>
                              ))}
                            </span>
                          ) : (
                            <span className="text-slate-300 select-none">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto flex justify-center">
              <table className="border-collapse text-xs sm:text-sm tabular-nums">
                <thead>
                  <tr className="border-b-2 border-slate-600">
                    <th className="text-right pr-3 pb-1.5 font-bold text-slate-800 border-r-2 border-slate-600">
                      {stemHeader || 'Tallos'}
                    </th>
                    <th className="text-left pl-3 pb-1.5 font-bold text-slate-800">
                      {leafHeader || 'Hojas'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rIdx) => {
                    const leaves = row.leaves || [];
                    return (
                      <tr key={rIdx} className="leading-snug">
                        <td className="text-right pr-3 py-0.5 font-mono font-bold text-slate-800 border-r-2 border-slate-600">
                          {row.stem}
                        </td>
                        <td className="text-left pl-3 py-0.5 font-mono font-medium text-slate-900 whitespace-nowrap">
                          {leaves.length > 0 ? (
                            <span className="inline-flex gap-x-2">
                              {leaves.map((lf, idx) => (
                                <span key={idx}>{lf}</span>
                              ))}
                            </span>
                          ) : (
                            <span className="text-slate-300 select-none">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {keyLabel && (
            <div className="text-[11px] font-medium text-slate-500 text-center mt-2.5 pt-1.5 border-t border-slate-100">
              {keyLabel}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (visualType === 'stem_leaf_builder') {
    const {
      title = 'Construir Diagrama de Tallo y Hojas',
      keyLabel,
      dataset = [],
      stemHeader = 'Tallos',
      leafHeader = 'Hojas',
      rows = [],
    } = visualData as {
      title?: string;
      keyLabel?: string;
      dataset?: number[];
      stemHeader?: string;
      leafHeader?: string;
      rows: {
        stem: number | string;
        initialLeaves?: number[];
        targetLeaves: number[];
        locked?: boolean;
      }[];
    };

    const isInteractive = typeof onInteractiveChange === 'function';

    const parsedMap: Record<string, number[]> = {};
    if (interactiveValue) {
      interactiveValue.split('·').forEach(part => {
        const idx = part.indexOf(':');
        if (idx > -1) {
          const stemKey = part.slice(0, idx).trim();
          const rawLeaves = part.slice(idx + 1).trim();
          if (rawLeaves === '—' || rawLeaves === '-' || rawLeaves === '') {
            parsedMap[stemKey] = [];
          } else {
            const digits = rawLeaves
              .replace(/\D/g, '')
              .split('')
              .map(n => parseInt(n, 10))
              .filter(n => !Number.isNaN(n));
            parsedMap[stemKey] = digits;
          }
        }
      });
    }

    const currentRowLeaves: number[][] = rows.map(r => {
      if (r.locked) return r.targetLeaves;
      const sKey = String(r.stem);
      if (isInteractive && parsedMap[sKey] !== undefined) return parsedMap[sKey];
      return r.initialLeaves || [];
    });

    const emitChange = (nextAllLeaves: number[][]) => {
      if (!onInteractiveChange) return;
      const hasAnyEditableLeaf = rows.some((r, idx) => !r.locked && nextAllLeaves[idx].length > 0);
      if (!hasAnyEditableLeaf) {
        onInteractiveChange('');
        return;
      }
      const serialized = rows
        .map((r, idx) => ({ r, leaves: nextAllLeaves[idx] }))
        .filter(({ r }) => !r.locked)
        .map(({ r, leaves }) => `${r.stem}: ${leaves.length > 0 ? leaves.join(' ') : '—'}`)
        .join(' · ');
      onInteractiveChange(serialized);
    };

    const updateRowFromInput = (rowIdx: number, rawInput: string) => {
      const digits = rawInput
        .replace(/\D/g, '')
        .split('')
        .map(n => parseInt(n, 10))
        .filter(n => !Number.isNaN(n));
      const next = currentRowLeaves.map((arr, idx) => (idx === rowIdx ? digits : arr));
      emitChange(next);
    };

    // Track multiset of placed numbers so dataset chips subtly show checkmarks as student pairs stem+leaf
    const remainingPlaced = new Map<number, number>();
    rows.forEach((row, rIdx) => {
      const stemNum = Number(row.stem);
      if (Number.isNaN(stemNum)) return;
      (currentRowLeaves[rIdx] || []).forEach(lf => {
        const val = stemNum * 10 + lf;
        remainingPlaced.set(val, (remainingPlaced.get(val) || 0) + 1);
      });
    });

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-white border-2 border-slate-300/90 rounded-xl p-3 sm:p-4 w-full max-w-lg shadow-xs text-slate-900 space-y-3">
          {title && (
            <div className="text-xs sm:text-sm font-bold text-slate-800 text-center">
              {title}
            </div>
          )}

          {dataset.length > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1.5 text-center">
                Datos por organizar ({dataset.length})
              </div>
              <div className="flex flex-wrap justify-center gap-1.5">
                {dataset.map((val, idx) => {
                  const avail = remainingPlaced.get(val) || 0;
                  const isPlaced = avail > 0;
                  if (isPlaced) {
                    remainingPlaced.set(val, avail - 1);
                  }
                  return (
                    <span
                      key={`${val}-${idx}`}
                      className={`px-2 py-0.5 rounded-md border font-mono text-xs font-bold tabular-nums transition-colors ${
                        isPlaced
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700 line-through decoration-emerald-500/70 opacity-75'
                          : 'bg-white border-slate-300 text-slate-800 shadow-2xs'
                      }`}
                    >
                      {val}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <div className="overflow-x-auto flex justify-center">
            <table className="border-collapse text-xs sm:text-sm tabular-nums w-full max-w-sm">
              <thead>
                <tr className="border-b-2 border-slate-600">
                  <th className="text-right pr-3 pb-1.5 font-bold text-slate-800 border-r-2 border-slate-600 w-20">
                    {stemHeader}
                  </th>
                  <th className="text-left pl-3 pb-1.5 font-bold text-slate-800">
                    {leafHeader}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => {
                  const isLocked = Boolean(row.locked);
                  const leaves = currentRowLeaves[rIdx] || [];
                  return (
                    <tr key={`${row.stem}-${rIdx}`} className="border-b border-slate-100 last:border-b-0">
                      <td className="text-right pr-3 py-2 font-mono font-bold text-slate-800 border-r-2 border-slate-600 align-middle">
                        {row.stem}
                      </td>
                      <td className="text-left pl-3 py-1.5 font-mono align-middle">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-x-2 px-2 py-1 rounded bg-slate-100 text-slate-700 font-medium">
                            {row.targetLeaves.length > 0 ? row.targetLeaves.join(' ') : '—'}
                          </span>
                        ) : !isInteractive ? (
                          printMode ? (
                            <span className="inline-block min-w-[150px] border-b border-slate-400 py-1 text-xs text-slate-400">
                              &nbsp;
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-x-2 px-2.5 py-1 rounded border border-dashed border-indigo-300 bg-indigo-50/70 text-indigo-800 font-bold text-xs">
                              Meta: {row.targetLeaves.length > 0 ? row.targetLeaves.join(' ') : '—'}
                            </span>
                          )
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              inputMode="numeric"
                              value={leaves.join(' ')}
                              onChange={e => updateRowFromInput(rIdx, e.target.value)}
                              placeholder="ej: 2 5 8"
                              aria-label={`Hojas para el tallo ${row.stem}`}
                              className="w-full min-w-[130px] px-2.5 py-1.5 rounded-lg border-2 border-slate-300 focus:border-indigo-500 focus:outline-hidden bg-white text-slate-900 font-mono font-bold text-sm tracking-wide placeholder:text-slate-300 placeholder:font-normal"
                            />
                            {leaves.length > 0 && (
                              <button
                                type="button"
                                onClick={() => updateRowFromInput(rIdx, '')}
                                aria-label={`Limpiar hojas del tallo ${row.stem}`}
                                className="px-2 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold cursor-pointer shrink-0"
                                title="Limpiar esta fila"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="text-[11px] text-slate-500 text-center space-y-0.5 pt-1 border-t border-slate-100">
            {isInteractive && (
              <div className="font-semibold text-indigo-700">
                Escribe las hojas ordenadas de menor a mayor (ej: 2 5 8)
              </div>
            )}
            {keyLabel && <div className="font-medium text-slate-500">{keyLabel}</div>}
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'object_collection') {
    return <ObjectCollectionVisual visualData={visualData} />;
  }

  if (visualType === 'base_ten_blocks') {
    return <BaseTenBlocksVisual visualData={visualData} />;
  }

  if (visualType === 'clock') {
    return <ClockVisual visualData={visualData} />;
  }

  if (visualType === 'geometry_diagram') {
    return <GeometryDiagramVisual visualData={visualData} />;
  }

  if (visualType === 'tens_grouping_builder') {
    return (
      <TensGroupingBuilderVisual
        visualData={visualData}
        interactiveValue={interactiveValue}
        onInteractiveChange={onInteractiveChange}
        printMode={printMode}
      />
    );
  }

  if (visualType === 'vertical_operation') {
    return <VerticalOperationVisual visualData={visualData} printMode={printMode} />;
  }

  if (visualType === 'tally_table_builder') {
    return (
      <TallyTableBuilderVisual
        visualData={visualData}
        interactiveValue={interactiveValue}
        onInteractiveChange={onInteractiveChange}
        printMode={printMode}
      />
    );
  }

  if (visualType === 'line_select_builder') {
    return (
      <LineSelectBuilderVisual
        visualData={visualData}
        interactiveValue={interactiveValue}
        onInteractiveChange={onInteractiveChange}
        printMode={printMode}
      />
    );
  }

  if (visualType === 'classify_builder') {
    return (
      <ClassifyBuilderVisual
        visualData={visualData}
        interactiveValue={interactiveValue}
        onInteractiveChange={onInteractiveChange}
        printMode={printMode}
      />
    );
  }

  if (visualType === 'balance_dots_builder') {
    return (
      <BalanceDotsBuilderVisual
        visualData={visualData}
        interactiveValue={interactiveValue}
        onInteractiveChange={onInteractiveChange}
        printMode={printMode}
      />
    );
  }

  return null;
};
