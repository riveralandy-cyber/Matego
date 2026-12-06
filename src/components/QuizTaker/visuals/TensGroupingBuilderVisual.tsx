import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ConcreteItemKind, renderItemGlyph } from './ObjectCollectionVisual';

export interface TensGroupingBuilderData {
  item: ConcreteItemKind;
  totalCount: number;
  itemPlural?: string;
  itemSingular?: string;
  title?: string;
}

interface TensGroupingBuilderVisualProps {
  visualData: TensGroupingBuilderData;
  interactiveValue?: string;
  onInteractiveChange?: (value: string) => void;
  printMode?: boolean;
}

const parseInitialCount = (value?: string, maxCount = 20): number[] => {
  if (!value) return [];
  const match = value.match(/^(\d+)\s+en decena/i);
  if (!match) return [];
  const count = Math.max(0, Math.min(maxCount, parseInt(match[1], 10)));
  return Array.from({ length: count }, (_, i) => i);
};

export const TensGroupingBuilderVisual: React.FC<TensGroupingBuilderVisualProps> = ({
  visualData,
  interactiveValue,
  onInteractiveChange,
  printMode = false,
}) => {
  const {
    item = 'apple',
    totalCount: rawTotal = 14,
    itemPlural = 'objetos',
    itemSingular = 'objeto',
    title,
  } = visualData || ({} as TensGroupingBuilderData);

  const totalCount = Math.max(10, Math.min(20, Number(rawTotal) || 14));
  const isInteractive = typeof onInteractiveChange === 'function' && !printMode;

  const [selectedIds, setSelectedIds] = useState<number[]>(() =>
    parseInitialCount(interactiveValue, totalCount)
  );
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragOverZone, setDragOverZone] = useState<'decena' | 'loose' | null>(null);
  const prevInteractiveRef = useRef<string | undefined>(interactiveValue);

  useEffect(() => {
    if (prevInteractiveRef.current && !interactiveValue) {
      setSelectedIds([]);
    }
    prevInteractiveRef.current = interactiveValue;
  }, [interactiveValue]);

  const emitSelection = (nextSelected: number[]) => {
    setSelectedIds(nextSelected);
    if (!onInteractiveChange) return;
    if (nextSelected.length === 0) {
      onInteractiveChange('');
      return;
    }
    const looseCount = totalCount - nextSelected.length;
    onInteractiveChange(`${nextSelected.length} en decena · ${looseCount} sueltos`);
  };

  const addToDecena = (id: number) => {
    if (!isInteractive) return;
    if (selectedIds.includes(id)) return;
    emitSelection([...selectedIds, id]);
  };

  const removeFromDecena = (id: number) => {
    if (!isInteractive) return;
    if (!selectedIds.includes(id)) return;
    emitSelection(selectedIds.filter(x => x !== id));
  };

  const handleClearGroup = () => {
    if (!isInteractive || selectedIds.length === 0) return;
    emitSelection([]);
  };

  // Static / Printable SVG (used in PrintableQuizModal PDF/Word export and QuizCreator card preview)
  if (!isInteractive) {
    const cols = 5;
    const rows = Math.ceil(totalCount / cols);
    const cellW = 38;
    const cellH = 36;
    const leftBoxW = cols * cellW + 24;
    const rightBoxX = leftBoxW + 24;
    const rightBoxW = 166;
    const width = rightBoxX + rightBoxW + 14;
    const contentH = Math.max(rows * cellH + 34, 152);
    const height = contentH + 22;

    return (
      <div className="my-2 flex flex-col items-center w-full">
        <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 sm:p-3 shadow-xs w-full max-w-lg">
          {title && (
            <div className="text-xs font-bold text-slate-700 text-center mb-1.5">
              {title}
            </div>
          )}
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto bg-slate-50/70 rounded-lg border border-slate-200"
          >
            {/* Total concrete objects on the left */}
            <rect
              x="10"
              y="10"
              width={leftBoxW}
              height={height - 20}
              rx="10"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="1.5"
            />
            <text
              x={10 + leftBoxW / 2}
              y="26"
              textAnchor="middle"
              fontSize="11"
              fontWeight="bold"
              fill="#334155"
            >
              {totalCount} {itemPlural}
            </text>
            {Array.from({ length: totalCount }, (_, i) => {
              const col = i % cols;
              const row = Math.floor(i / cols);
              const cx = 10 + 12 + col * cellW + cellW / 2;
              const cy = 46 + row * cellH;
              return renderItemGlyph(item, cx, cy, `static-${i}`);
            })}

            {/* Empty 1 Decena frame on the right for paper worksheets */}
            <rect
              x={rightBoxX}
              y="10"
              width={rightBoxW}
              height={height - 20}
              rx="10"
              fill="#eef2ff"
              fillOpacity="0.45"
              stroke="#6366f1"
              strokeWidth="1.8"
              strokeDasharray="5,4"
            />
            <text
              x={rightBoxX + rightBoxW / 2}
              y="26"
              textAnchor="middle"
              fontSize="11"
              fontWeight="bold"
              fill="#3730a3"
            >
              Grupo de 1 Decena (10)
            </text>
            {Array.from({ length: 10 }, (_, idx) => {
              const col = idx % 5;
              const row = Math.floor(idx / 5);
              const slotSize = 26;
              const sx = rightBoxX + 13 + col * (slotSize + 3);
              const sy = 40 + row * (slotSize + 6);
              return (
                <rect
                  key={`slot-${idx}`}
                  x={sx}
                  y={sy}
                  width={slotSize}
                  height={slotSize}
                  rx="6"
                  fill="#ffffff"
                  stroke="#a5b4fc"
                  strokeWidth="1.2"
                  strokeDasharray="3,2"
                />
              );
            })}
            <text
              x={rightBoxX + rightBoxW / 2}
              y={height - 26}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#475569"
            >
              Encierra 10 · Sueltos: ___
            </text>
          </svg>
          {!printMode && (
            <div className="mt-2 flex justify-center">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded border border-dashed border-indigo-300 bg-indigo-50/70 text-indigo-800 font-bold text-[11px]">
                Actividad interactiva (tocar o arrastrar) · Meta: 10 en decena · {totalCount - 10} sueltos
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  const selectedSet = new Set(selectedIds);
  const looseIds = Array.from({ length: totalCount }, (_, i) => i).filter(i => !selectedSet.has(i));
  const overflowIds = selectedIds.slice(10);

  const renderObjectToken = (id: number, location: 'decena' | 'loose', slotNumber?: number) => {
    const isDragging = draggingId === id;
    const actionLabel =
      location === 'loose'
        ? `Mover ${itemSingular} ${id + 1} a la caja de decena`
        : `Devolver ${itemSingular} ${id + 1} a objetos sueltos`;

    return (
      <button
        key={`token-${location}-${id}`}
        type="button"
        draggable
        onDragStart={e => {
          e.dataTransfer.setData('text/plain', String(id));
          e.dataTransfer.effectAllowed = 'move';
          setDraggingId(id);
        }}
        onDragEnd={() => {
          setDraggingId(null);
          setDragOverZone(null);
        }}
        onClick={() => {
          if (location === 'loose') {
            addToDecena(id);
          } else {
            removeFromDecena(id);
          }
        }}
        aria-label={actionLabel}
        title={actionLabel}
        className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center transition-all select-none cursor-grab active:cursor-grabbing ${
          isDragging
            ? 'opacity-45 scale-95 border-indigo-400 bg-indigo-50'
            : location === 'decena'
            ? 'bg-white border-indigo-300 hover:border-rose-400 hover:bg-rose-50/40 shadow-xs hover:scale-105 active:scale-95'
            : 'bg-white border-amber-200 hover:border-indigo-400 hover:bg-indigo-50/50 shadow-xs hover:scale-105 active:scale-95'
        }`}
      >
        <svg viewBox="-16 -16 32 32" className="w-8 h-8 pointer-events-none">
          {renderItemGlyph(item, 0, 0, `tok-${id}`)}
        </svg>
        {slotNumber !== undefined && (
          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-indigo-600 text-white text-[9px] font-mono font-bold flex items-center justify-center shadow-2xs pointer-events-none">
            {slotNumber}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="my-2 flex flex-col items-center w-full select-none">
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-3 sm:p-4 w-full max-w-xl shadow-xs text-slate-900 space-y-3">
        {title && (
          <div className="text-xs sm:text-sm font-bold text-slate-800 text-center">
            {title}
          </div>
        )}

        {/* Instruction & live counts */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
          <span className="font-semibold text-indigo-800">
            Toca o arrastra objetos a la caja para formar 1 decena
          </span>
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold">
            <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 border border-indigo-200 tabular-nums">
              En caja: {selectedIds.length}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200 tabular-nums">
              Sueltos: {looseIds.length}
            </span>
          </div>
        </div>

        {/* Zone 1: Decena Drop Zone (2x5 Ten-Frame grid + overflow) */}
        <div
          onDragOver={e => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (dragOverZone !== 'decena') setDragOverZone('decena');
          }}
          onDragLeave={() => {
            setDragOverZone(prev => (prev === 'decena' ? null : prev));
          }}
          onDrop={e => {
            e.preventDefault();
            setDragOverZone(null);
            const raw = e.dataTransfer.getData('text/plain');
            const parsed = parseInt(raw, 10);
            if (!Number.isNaN(parsed) && parsed >= 0 && parsed < totalCount) {
              addToDecena(parsed);
            }
            setDraggingId(null);
          }}
          className={`rounded-xl border-2 border-dashed p-3 transition-colors ${
            dragOverZone === 'decena'
              ? 'border-indigo-500 bg-indigo-50/90 ring-2 ring-indigo-300/60'
              : 'border-indigo-300 bg-indigo-50/45'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-extrabold text-indigo-900">
              Caja de 1 Decena
            </span>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleClearGroup}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-300 text-[11px] font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Sacar todo</span>
              </button>
            )}
          </div>

          {/* 10-frame grid (2 rows x 5 columns) */}
          <div className="grid grid-cols-5 gap-2 max-w-[280px] sm:max-w-[300px] mx-auto justify-items-center">
            {Array.from({ length: 10 }, (_, slotIdx) => {
              const placedId = selectedIds[slotIdx];
              if (placedId !== undefined) {
                return (
                  <div key={`slot-filled-${slotIdx}`}>
                    {renderObjectToken(placedId, 'decena', slotIdx + 1)}
                  </div>
                );
              }
              return (
                <div
                  key={`slot-empty-${slotIdx}`}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 border-dashed border-indigo-200 bg-white/75 flex items-center justify-center text-[11px] font-mono font-bold text-indigo-300"
                  aria-hidden="true"
                >
                  {slotIdx + 1}
                </div>
              );
            })}
          </div>

          {/* Extra items if student places more than 10 */}
          {overflowIds.length > 0 && (
            <div className="mt-2.5 pt-2 border-t border-indigo-200/80">
              <div className="text-[11px] font-semibold text-amber-800 text-center mb-1.5">
                Objetos extra dentro de la caja ({overflowIds.length} sobre 10):
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {overflowIds.map((id, idx) =>
                  renderObjectToken(id, 'decena', 11 + idx)
                )}
              </div>
            </div>
          )}
        </div>

        {/* Zone 2: Loose Objects Tray */}
        <div
          onDragOver={e => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (dragOverZone !== 'loose') setDragOverZone('loose');
          }}
          onDragLeave={() => {
            setDragOverZone(prev => (prev === 'loose' ? null : prev));
          }}
          onDrop={e => {
            e.preventDefault();
            setDragOverZone(null);
            const raw = e.dataTransfer.getData('text/plain');
            const parsed = parseInt(raw, 10);
            if (!Number.isNaN(parsed) && parsed >= 0 && parsed < totalCount) {
              removeFromDecena(parsed);
            }
            setDraggingId(null);
          }}
          className={`rounded-xl border p-3 transition-colors ${
            dragOverZone === 'loose'
              ? 'border-amber-400 bg-amber-50 ring-2 ring-amber-200/70'
              : 'border-amber-200 bg-amber-50/40'
          }`}
        >
          <div className="text-[11px] font-bold text-amber-900 text-center mb-2">
            Objetos sueltos ({looseIds.length} {looseIds.length === 1 ? itemSingular : itemPlural})
          </div>
          {looseIds.length === 0 ? (
            <div className="py-3 text-center text-xs font-medium text-slate-400">
              Todos los objetos están dentro de la caja. Toca cualquiera en la caja para sacarlo.
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-2">
              {looseIds.map(id => renderObjectToken(id, 'loose'))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
