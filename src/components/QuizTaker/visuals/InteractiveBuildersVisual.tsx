import React, { useEffect, useRef, useState } from 'react';
import { Check, Minus, Plus, RotateCcw } from 'lucide-react';
import { EverydayObjectId, renderEverydayObjectGlyph } from './EverydayObjectsGlyphs';

// =========================================================================
// 1. TALLY TABLE BUILDER (1° Básico OA 19: Organizar datos y completar tabla)
// =========================================================================
export interface TallyTableBuilderData {
  title: string;
  items: Array<{ label: string; emoji: string; count: number; color?: string }>;
  surveyTokens: Array<{ label: string; emoji: string; color?: string }>;
  editableIndices: number[];
}

export const TallyTableBuilderVisual: React.FC<{
  visualData: TallyTableBuilderData;
  interactiveValue?: string;
  onInteractiveChange?: (value: string) => void;
  printMode?: boolean;
}> = ({ visualData, interactiveValue, onInteractiveChange, printMode = false }) => {
  const { title = 'Organizar Datos', items = [], surveyTokens = [], editableIndices = [] } =
    visualData || ({} as TallyTableBuilderData);
  const isInteractive = typeof onInteractiveChange === 'function' && !printMode;

  const parseValueMap = (val?: string): Record<string, number> => {
    const map: Record<string, number> = {};
    if (!val) return map;
    val.split('·').forEach(part => {
      const idx = part.indexOf(':');
      if (idx > -1) {
        const k = part.slice(0, idx).trim();
        const num = parseInt(part.slice(idx + 1).trim(), 10);
        if (!Number.isNaN(num)) map[k] = num;
      }
    });
    return map;
  };

  const [countsMap, setCountsMap] = useState<Record<string, number>>(() => parseValueMap(interactiveValue));
  const prevRef = useRef<string | undefined>(interactiveValue);

  useEffect(() => {
    if (prevRef.current && !interactiveValue) {
      setCountsMap({});
    }
    prevRef.current = interactiveValue;
  }, [interactiveValue]);

  const editableSet = new Set(editableIndices);

  const handleAdjust = (label: string, delta: number) => {
    if (!isInteractive || !onInteractiveChange) return;
    const current = countsMap[label] ?? 0;
    const nextVal = Math.max(0, Math.min(15, current + delta));
    const nextMap = { ...countsMap, [label]: nextVal };
    setCountsMap(nextMap);

    const anyPositive = editableIndices.some(i => (nextMap[items[i]?.label] ?? 0) > 0);
    if (!anyPositive) {
      onInteractiveChange('');
      return;
    }
    const serialized = editableIndices
      .map(i => items[i])
      .filter(Boolean)
      .map(it => `${it.label}:${nextMap[it.label] ?? 0}`)
      .join(' · ');
    onInteractiveChange(serialized);
  };

  const renderTallyStrokes = (n: number) => {
    if (n <= 0) return <span className="text-slate-300 font-mono text-xs">—</span>;
    return (
      <span className="inline-flex flex-wrap items-center gap-1 font-mono font-black text-indigo-700 text-sm tracking-widest">
        {Array.from({ length: n }, (_, i) => (
          <span key={i} className={i > 0 && i % 5 === 0 ? 'ml-1.5' : ''}>
            |
          </span>
        ))}
      </span>
    );
  };

  return (
    <div className="my-2 flex flex-col items-center w-full">
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-3 sm:p-4 w-full max-w-lg shadow-xs text-slate-900 space-y-3">
        <div className="text-xs sm:text-sm font-bold text-slate-800 text-center">{title}</div>

        {/* Collected raw items */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-2 text-center">
            Datos recolectados ({surveyTokens.length})
          </div>
          <div className="flex flex-wrap justify-center gap-1.5">
            {surveyTokens.map((tok, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-800 shadow-2xs"
              >
                <span className="text-sm leading-none">{tok.emoji}</span>
                <span>{tok.label}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Organization Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse border border-slate-200 rounded-xl overflow-hidden">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-700">
                <th className="px-3 py-2 text-left font-bold">Elemento</th>
                <th className="px-3 py-2 text-center font-bold">Marcas (Conteo)</th>
                <th className="px-3 py-2 text-center font-bold">Cantidad</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, idx) => {
                const isEditable = editableSet.has(idx);
                const val = isEditable ? countsMap[it.label] ?? 0 : it.count;
                return (
                  <tr key={it.label} className="border-b last:border-b-0 border-slate-200 bg-white">
                    <td className="px-3 py-2 font-bold text-slate-800">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="text-base leading-none">{it.emoji}</span>
                        <span>{it.label}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center">
                      {!isEditable ? (
                        renderTallyStrokes(it.count)
                      ) : isInteractive ? (
                        renderTallyStrokes(val)
                      ) : printMode ? (
                        <span className="inline-block min-w-[70px] border-b border-slate-400">&nbsp;</span>
                      ) : (
                        <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-dashed border-indigo-300">
                          {renderTallyStrokes(it.count)}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {!isEditable ? (
                        <span className="font-mono font-black text-slate-800">{it.count}</span>
                      ) : isInteractive ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAdjust(it.label, -1)}
                            disabled={val <= 0}
                            aria-label={`Restar ${it.label}`}
                            className="w-7 h-7 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center text-slate-700 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono font-black text-base text-indigo-800 tabular-nums">
                            {val}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdjust(it.label, 1)}
                            disabled={val >= 15}
                            aria-label={`Sumar ${it.label}`}
                            className="w-7 h-7 rounded-lg border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-40 flex items-center justify-center text-indigo-800 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : printMode ? (
                        <span className="inline-block min-w-[36px] border-b border-slate-400">&nbsp;</span>
                      ) : (
                        <span className="font-mono font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded border border-dashed border-indigo-300">
                          Meta: {it.count}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 2. LINE SELECT BUILDER (1° Básico OA 15: Pinchar líneas rectas o curvas)
// =========================================================================
export interface LineSelectBuilderData {
  targetType: 'straight' | 'curved';
  items: Array<{
    id: string;
    label: string;
    kind: 'straight' | 'curved';
    variant: number;
    color: string;
  }>;
}

const renderLineSampleSvg = (kind: 'straight' | 'curved', variant: number, color: string) => {
  if (kind === 'straight') {
    const coords = [
      [16, 40, 104, 40],
      [20, 62, 100, 18],
      [20, 18, 100, 62],
      [60, 12, 60, 68],
      [16, 26, 104, 52],
    ][variant % 5];
    return (
      <svg viewBox="0 0 120 80" className="w-full h-16">
        <line
          x1={coords[0]}
          y1={coords[1]}
          x2={coords[2]}
          y2={coords[3]}
          stroke={color}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx={coords[0]} cy={coords[1]} r="3.5" fill={color} />
        <circle cx={coords[2]} cy={coords[3]} r="3.5" fill={color} />
      </svg>
    );
  }
  const paths = [
    'M 14 54 Q 40 14 64 42 T 106 30',
    'M 18 58 Q 60 6 102 58',
    'M 18 22 Q 60 72 102 22',
    'M 22 60 C 20 14, 98 14, 94 56',
    'M 60 14 C 95 14, 98 66, 60 66 C 22 66, 25 14, 60 14',
  ];
  return (
    <svg viewBox="0 0 120 80" className="w-full h-16">
      <path
        d={paths[variant % paths.length]}
        fill="none"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const LineSelectBuilderVisual: React.FC<{
  visualData: LineSelectBuilderData;
  interactiveValue?: string;
  onInteractiveChange?: (value: string) => void;
  printMode?: boolean;
}> = ({ visualData, interactiveValue, onInteractiveChange, printMode = false }) => {
  const { items = [] } = visualData || ({} as LineSelectBuilderData);
  const isInteractive = typeof onInteractiveChange === 'function' && !printMode;

  const [selectedLabels, setSelectedLabels] = useState<string[]>(() =>
    interactiveValue
      ? interactiveValue.split(',').map(s => s.trim()).filter(Boolean)
      : []
  );
  const prevRef = useRef<string | undefined>(interactiveValue);

  useEffect(() => {
    if (prevRef.current && !interactiveValue) {
      setSelectedLabels([]);
    }
    prevRef.current = interactiveValue;
  }, [interactiveValue]);

  const toggleLine = (label: string) => {
    if (!isInteractive || !onInteractiveChange) return;
    const exists = selectedLabels.includes(label);
    const next = exists ? selectedLabels.filter(l => l !== label) : [...selectedLabels, label];
    // Preserve deterministic item order
    const ordered = items.map(it => it.label).filter(lbl => next.includes(lbl));
    setSelectedLabels(ordered);
    onInteractiveChange(ordered.join(', '));
  };

  return (
    <div className="my-2 flex flex-col items-center w-full">
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-3 sm:p-4 w-full max-w-lg shadow-xs text-slate-900 space-y-2.5">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {items.map(it => {
            const isSelected = selectedLabels.includes(it.label);
            if (!isInteractive) {
              return (
                <div
                  key={it.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-2 flex flex-col items-center"
                >
                  {renderLineSampleSvg(it.kind, it.variant, it.color)}
                  <span className="text-[11px] font-bold text-slate-700 mt-0.5">{it.label}</span>
                </div>
              );
            }
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => toggleLine(it.label)}
                className={`relative rounded-xl border-2 p-2 flex flex-col items-center transition-all cursor-pointer ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-300 shadow-xs'
                    : 'border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-white'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-2xs">
                    <Check className="w-3 h-3" />
                  </span>
                )}
                {renderLineSampleSvg(it.kind, it.variant, it.color)}
                <span className="text-[11px] font-bold text-slate-800 mt-0.5">{it.label}</span>
              </button>
            );
          })}
        </div>
        {isInteractive && (
          <div className="text-[11px] text-center font-semibold text-indigo-700">
            Pincha las tarjetas que correspondan y vuelve a tocar para desmarcar.
          </div>
        )}
      </div>
    </div>
  );
};

// =========================================================================
// 3. CLASSIFY BUILDER (1° Básico OA 14: Clasificar objetos 3D o figuras 2D)
// =========================================================================
export interface ClassifyBuilderData {
  title?: string;
  categories: Array<{ id: string; label: string; color?: string }>;
  items: Array<{
    id: string;
    label: string;
    visualKind: 'everyday_3d' | 'shape_2d';
    glyph: string;
    targetCategory: string;
  }>;
}

const render2DGlyphMini = (shape: string) => {
  switch (shape) {
    case 'triangulo':
      return (
        <polygon points="0,-18 -20,16 20,16" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.4" strokeLinejoin="round" />
      );
    case 'cuadrado':
      return <rect x="-17" y="-17" width="34" height="34" rx="2" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.4" />;
    case 'rectangulo':
      return <rect x="-23" y="-13" width="46" height="26" rx="2" fill="#bbf7d0" stroke="#16a34a" strokeWidth="2.4" />;
    case 'circulo':
    default:
      return <circle cx="0" cy="0" r="18" fill="#fbcfe8" stroke="#db2777" strokeWidth="2.4" />;
  }
};

export const ClassifyBuilderVisual: React.FC<{
  visualData: ClassifyBuilderData;
  interactiveValue?: string;
  onInteractiveChange?: (value: string) => void;
  printMode?: boolean;
}> = ({ visualData, interactiveValue, onInteractiveChange, printMode = false }) => {
  const { title = 'Clasifica los elementos', categories = [], items = [] } =
    visualData || ({} as ClassifyBuilderData);
  const isInteractive = typeof onInteractiveChange === 'function' && !printMode;

  const parseMapping = (val?: string): Record<string, string> => {
    const map: Record<string, string> = {};
    if (!val) return map;
    val.split('|').forEach(part => {
      const idx = part.indexOf('→');
      if (idx > -1) {
        const lbl = part.slice(0, idx).trim();
        const cat = part.slice(idx + 1).trim();
        if (lbl && cat) map[lbl] = cat;
      }
    });
    return map;
  };

  const [assignments, setAssignments] = useState<Record<string, string>>(() =>
    parseMapping(interactiveValue)
  );
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const prevRef = useRef<string | undefined>(interactiveValue);

  useEffect(() => {
    if (prevRef.current && !interactiveValue) {
      setAssignments({});
      setActiveItemId(null);
    }
    prevRef.current = interactiveValue;
  }, [interactiveValue]);

  const emitAssignments = (nextMap: Record<string, string>) => {
    setAssignments(nextMap);
    if (!onInteractiveChange) return;
    const placed = items
      .filter(it => nextMap[it.label])
      .map(it => `${it.label}→${nextMap[it.label]}`);
    onInteractiveChange(placed.join(' | '));
  };

  const assignItemToCategory = (itemId: string, catLabel: string) => {
    if (!isInteractive) return;
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    const next = { ...assignments, [item.label]: catLabel };
    emitAssignments(next);
    setActiveItemId(null);
  };

  const unassignItem = (itemLabel: string) => {
    if (!isInteractive) return;
    const next = { ...assignments };
    delete next[itemLabel];
    emitAssignments(next);
  };

  const renderGlyphBox = (it: ClassifyBuilderData['items'][number], compact = false) => (
    <svg viewBox="-28 -28 56 56" className={compact ? 'w-10 h-10' : 'w-12 h-12'}>
      {it.visualKind === 'everyday_3d'
        ? renderEverydayObjectGlyph(it.glyph as EverydayObjectId, 0, 0, 0.92)
        : render2DGlyphMini(it.glyph)}
    </svg>
  );

  // Static / printable card view (mirrors Image 4 worksheet layout!)
  if (!isInteractive) {
    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-white border-2 border-slate-200 rounded-2xl p-3 sm:p-4 w-full max-w-xl shadow-xs text-slate-900 space-y-3">
          {title && <div className="text-xs font-bold text-slate-800 text-center">{title}</div>}
          <div className={`grid gap-2 ${categories.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : categories.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {categories.map(cat => (
              <div key={cat.id} className="rounded-xl border-2 border-slate-300 bg-slate-50/50 min-h-[76px] p-2 flex flex-col items-center">
                <div className="text-[11px] font-black uppercase tracking-wide text-slate-800 border-b border-dashed border-slate-300 w-full text-center pb-1">
                  {cat.label}
                </div>
                {!printMode && (
                  <div className="flex flex-wrap justify-center gap-1 mt-1.5">
                    {items
                      .filter(i => i.targetCategory === cat.label)
                      .map(i => (
                        <div key={i.id} className="flex flex-col items-center">
                          {renderGlyphBox(i, true)}
                        </div>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2.5">
            <div className="text-[10px] font-bold uppercase text-slate-500 text-center mb-2">
              Elementos para clasificar
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {items.map(it => (
                <div
                  key={it.id}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col items-center min-w-[78px]"
                >
                  {renderGlyphBox(it, true)}
                  <span className="text-[10px] font-bold text-slate-700 mt-0.5 text-center leading-tight">
                    {it.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const unassignedItems = items.filter(it => !assignments[it.label]);
  const colGridClass =
    categories.length === 4
      ? 'grid-cols-2 sm:grid-cols-4'
      : categories.length === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : 'grid-cols-2';

  return (
    <div className="my-2 flex flex-col items-center w-full select-none">
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-3 sm:p-4 w-full max-w-xl shadow-xs text-slate-900 space-y-3">
        {title && <div className="text-xs sm:text-sm font-bold text-slate-800 text-center">{title}</div>}

        <div className="text-[11px] bg-indigo-50/70 border border-indigo-200 rounded-xl px-3 py-1.5 text-center font-semibold text-indigo-800">
          {activeItemId
            ? 'Ahora toca el grupo donde corresponde el elemento seleccionado.'
            : 'Toca o arrastra cada elemento al grupo que le corresponde.'}
        </div>

        {/* Category Columns */}
        <div className={`grid ${colGridClass} gap-2`}>
          {categories.map(cat => {
            const assignedHere = items.filter(it => assignments[it.label] === cat.label);
            return (
              <div
                key={cat.id}
                onDragOver={e => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                }}
                onDrop={e => {
                  e.preventDefault();
                  const droppedId = e.dataTransfer.getData('text/plain') || draggingId;
                  if (droppedId) assignItemToCategory(droppedId, cat.label);
                  setDraggingId(null);
                }}
                onClick={() => {
                  if (activeItemId) assignItemToCategory(activeItemId, cat.label);
                }}
                className={`rounded-xl border-2 p-2 min-h-[110px] flex flex-col items-center transition-all ${
                  activeItemId
                    ? 'border-indigo-400 bg-indigo-50/40 hover:bg-indigo-50 cursor-pointer ring-1 ring-indigo-300'
                    : 'border-slate-300 bg-slate-50/50'
                }`}
              >
                <div className="text-[11px] font-black uppercase tracking-wide text-slate-800 border-b-2 border-slate-200 w-full text-center pb-1 mb-2">
                  {cat.label}
                </div>
                <div className="flex flex-wrap justify-center gap-1.5 w-full">
                  {assignedHere.map(it => (
                    <button
                      key={it.id}
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        unassignItem(it.label);
                      }}
                      title="Toca para sacar de este grupo"
                      className="px-2 py-1 rounded-lg bg-white border border-indigo-300 hover:border-rose-400 shadow-2xs flex flex-col items-center cursor-pointer"
                    >
                      {renderGlyphBox(it, true)}
                      <span className="text-[10px] font-bold text-slate-700 leading-tight">{it.label}</span>
                    </button>
                  ))}
                  {assignedHere.length === 0 && (
                    <span className="text-[10px] text-slate-400 py-4 text-center">
                      {activeItemId ? 'Toca aquí' : 'Vacío'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Unassigned tray */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-2.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-amber-900">
              Elementos sin clasificar ({unassignedItems.length})
            </span>
            {Object.keys(assignments).length > 0 && (
              <button
                type="button"
                onClick={() => emitAssignments({})}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-300 text-[10px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reiniciar</span>
              </button>
            )}
          </div>
          {unassignedItems.length === 0 ? (
            <div className="text-xs text-emerald-700 font-semibold text-center py-2">
              Todos los elementos fueron clasificados. Toca alguno arriba si quieres cambiarlo.
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-2">
              {unassignedItems.map(it => {
                const isSelected = activeItemId === it.id;
                return (
                  <button
                    key={it.id}
                    type="button"
                    draggable
                    onDragStart={e => {
                      e.dataTransfer.setData('text/plain', it.id);
                      setDraggingId(it.id);
                    }}
                    onDragEnd={() => setDraggingId(null)}
                    onClick={() => setActiveItemId(prev => (prev === it.id ? null : it.id))}
                    className={`px-2.5 py-1.5 rounded-xl border-2 flex flex-col items-center transition-all cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-300 scale-105'
                        : 'border-amber-200 bg-white hover:border-indigo-400'
                    }`}
                  >
                    {renderGlyphBox(it)}
                    <span className="text-[10px] font-bold text-slate-800 mt-0.5 text-center leading-tight">
                      {it.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 4. BALANCE DOTS BUILDER (1° Básico OA 12: Completar bolitas para equilibrar)
// =========================================================================
export interface BalanceDotsBuilderData {
  fixedSide: 'left' | 'right';
  fixedCount: number;
  initialOtherCount: number;
  itemName?: string;
}

export const renderPanBallsSvg = (
  cx: number,
  panY: number,
  count: number,
  color = '#0284c7',
  stroke = '#0369a1',
  addedCount = 0
) => {
  const total = Math.max(0, Math.min(20, count + addedCount));
  const coords: Array<{ x: number; y: number; isAdded: boolean }> = [];
  const perRow = 5;
  for (let i = 0; i < total; i++) {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const itemsInThisRow = Math.min(perRow, total - row * perRow);
    const startX = cx - ((itemsInThisRow - 1) * 9.5) / 2;
    coords.push({
      x: startX + col * 9.5,
      y: panY - 6 - row * 9,
      isAdded: i >= count,
    });
  }
  return coords.map((pt, idx) => (
    <circle
      key={idx}
      cx={pt.x}
      cy={pt.y}
      r="4.3"
      fill={pt.isAdded ? '#22c55e' : color}
      stroke={pt.isAdded ? '#15803d' : stroke}
      strokeWidth="1.2"
    />
  ));
};

export const BalanceDotsBuilderVisual: React.FC<{
  visualData: BalanceDotsBuilderData;
  interactiveValue?: string;
  onInteractiveChange?: (value: string) => void;
  printMode?: boolean;
}> = ({ visualData, interactiveValue, onInteractiveChange, printMode = false }) => {
  const { fixedSide = 'left', fixedCount = 8, initialOtherCount = 3 } =
    visualData || ({} as BalanceDotsBuilderData);
  const isInteractive = typeof onInteractiveChange === 'function' && !printMode;

  const [addedCount, setAddedCount] = useState<number>(() => {
    const parsed = parseInt(interactiveValue || '0', 10);
    return Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
  });
  const prevRef = useRef<string | undefined>(interactiveValue);

  useEffect(() => {
    if (prevRef.current && !interactiveValue) {
      setAddedCount(0);
    }
    prevRef.current = interactiveValue;
  }, [interactiveValue]);

  const handleAdjust = (delta: number) => {
    if (!isInteractive || !onInteractiveChange) return;
    const next = Math.max(0, Math.min(20 - initialOtherCount, addedCount + delta));
    setAddedCount(next);
    onInteractiveChange(next > 0 ? String(next) : '');
  };

  // Fixed side is initially heavier -> tilted down toward fixedSide
  const yLeft = fixedSide === 'left' ? 58 : 34;
  const yRight = fixedSide === 'left' ? 34 : 58;
  const leftFixed = fixedSide === 'left' ? fixedCount : initialOtherCount;
  const rightFixed = fixedSide === 'right' ? fixedCount : initialOtherCount;
  const leftAdded = fixedSide === 'left' ? 0 : addedCount;
  const rightAdded = fixedSide === 'right' ? 0 : addedCount;

  return (
    <div className="my-2 flex flex-col items-center w-full">
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-3 sm:p-4 w-full max-w-md shadow-xs text-slate-900 space-y-2.5">
        <svg viewBox="0 0 280 132" className="w-full h-36 bg-slate-50 rounded-xl border border-slate-200">
          {/* Pivot Stand */}
          <polygon points="140,86 118,120 162,120" fill="#64748b" />
          <line x1="140" y1="46" x2="140" y2="88" stroke="#64748b" strokeWidth="4" />
          <line x1="48" y1={yLeft} x2="232" y2={yRight} stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <circle cx="140" cy="46" r="4.5" fill="#1e293b" />

          {/* Left Pan */}
          <line x1="60" y1={yLeft} x2="60" y2={yLeft + 34} stroke="#475569" strokeWidth="1.5" />
          <line x1="60" y1={yLeft} x2="36" y2={yLeft + 34} stroke="#475569" strokeWidth="1.2" />
          <line x1="60" y1={yLeft} x2="84" y2={yLeft + 34} stroke="#475569" strokeWidth="1.2" />
          <path d={`M 30 ${yLeft + 34} Q 60 ${yLeft + 50} 90 ${yLeft + 34} Z`} fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          {renderPanBallsSvg(60, yLeft + 34, leftFixed, '#0284c7', '#0369a1', isInteractive ? leftAdded : 0)}

          {/* Right Pan */}
          <line x1="220" y1={yRight} x2="220" y2={yRight + 34} stroke="#475569" strokeWidth="1.5" />
          <line x1="220" y1={yRight} x2="196" y2={yRight + 34} stroke="#475569" strokeWidth="1.2" />
          <line x1="220" y1={yRight} x2="244" y2={yRight + 34} stroke="#475569" strokeWidth="1.2" />
          <path d={`M 190 ${yRight + 34} Q 220 ${yRight + 50} 250 ${yRight + 34} Z`} fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          {renderPanBallsSvg(220, yRight + 34, rightFixed, '#f59e0b', '#b45309', isInteractive ? rightAdded : 0)}
        </svg>

        {isInteractive ? (
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleAdjust(-1)}
                disabled={addedCount <= 0}
                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
                <span>Quitar bolita</span>
              </button>
              <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-mono font-black text-sm text-emerald-800 tabular-nums">
                +{addedCount}
              </span>
              <button
                type="button"
                onClick={() => handleAdjust(1)}
                disabled={initialOtherCount + addedCount >= 20}
                className="px-3 py-1.5 rounded-xl border border-emerald-400 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-40 text-xs font-bold text-emerald-800 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar bolita</span>
              </button>
            </div>
            <span className="text-[11px] text-slate-500">
              Agrega las bolitas que faltan en el platillo {fixedSide === 'left' ? 'derecho' : 'izquierdo'}
            </span>
          </div>
        ) : (
          !printMode && (
            <div className="text-[11px] text-center font-bold text-indigo-700 bg-indigo-50 rounded-lg py-1 border border-dashed border-indigo-200">
              Actividad interactiva · Faltan {fixedCount - initialOtherCount} bolitas para equilibrar
            </div>
          )
        )}
      </div>
    </div>
  );
};
