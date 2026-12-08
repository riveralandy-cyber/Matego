import React from 'react';

export type EverydayObjectId =
  | 'dado'
  | 'cubo_rubik'
  | 'caja_regalo'
  | 'pelota_playa'
  | 'pelota_futbol'
  | 'naranja'
  | 'esfera_navidad'
  | 'tarro_leche'
  | 'pila_aa'
  | 'rollo_papel'
  | 'lata_bebida'
  | 'cono_helado'
  | 'gorro_fiesta'
  | 'cono_transito'
  | 'caja_zapatos'
  | 'caja_leche'
  | 'libro_caja'
  | 'reloj_pared'
  | 'moneda'
  | 'senal_triangulo'
  | 'banderin'
  | 'ventana_cuadrada'
  | 'cuadro_cuadrado'
  | 'pizarra'
  | 'puerta'
  | 'tomate'
  | 'zanahoria'
  | 'manzana'
  | 'platano'
  | 'cubo_unidad'
  | 'cubo_morado';

export const renderEverydayObjectGlyph = (
  obj: EverydayObjectId | string,
  cx: number,
  cy: number,
  scale = 1
): React.ReactNode => {
  const tr = `translate(${cx}, ${cy}) scale(${scale})`;

  switch (obj) {
    case 'dado':
      return (
        <g transform={tr}>
          <rect x="-18" y="-12" width="30" height="30" rx="4" fill="#ffffff" stroke="#334155" strokeWidth="2" />
          <polygon points="-18,-12 -6,-22 24,-22 12,-12" fill="#f1f5f9" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="12,-12 24,-22 24,8 12,18" fill="#cbd5e1" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="-9" cy="-3" r="2.6" fill="#dc2626" />
          <circle cx="3" cy="-3" r="2.6" fill="#dc2626" />
          <circle cx="-3" cy="3" r="2.6" fill="#dc2626" />
          <circle cx="-9" cy="9" r="2.6" fill="#dc2626" />
          <circle cx="3" cy="9" r="2.6" fill="#dc2626" />
          <circle cx="18" cy="-8" r="2" fill="#1e293b" />
          <circle cx="18" cy="-1" r="2" fill="#1e293b" />
        </g>
      );

    case 'cubo_rubik':
      return (
        <g transform={tr}>
          <rect x="-18" y="-12" width="30" height="30" rx="2" fill="#1e293b" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="-18,-12 -6,-22 24,-22 12,-12" fill="#0f172a" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="12,-12 24,-22 24,8 12,18" fill="#334155" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Front 3x3 colored tiles */}
          {[0, 1, 2].map(r =>
            [0, 1, 2].map(c => {
              const cols = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#f97316', '#ffffff'];
              return (
                <rect
                  key={`f-${r}-${c}`}
                  x={-16 + c * 9.5}
                  y={-10 + r * 9.5}
                  width="7.5"
                  height="7.5"
                  rx="1"
                  fill={cols[(r * 3 + c) % cols.length]}
                />
              );
            })
          )}
        </g>
      );

    case 'caja_regalo':
      return (
        <g transform={tr}>
          <rect x="-18" y="-10" width="30" height="28" rx="2" fill="#fecdd3" stroke="#be123c" strokeWidth="2" />
          <polygon points="-18,-10 -7,-20 23,-20 12,-10" fill="#fda4af" stroke="#be123c" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="12,-10 23,-20 23,8 12,18" fill="#fb7185" stroke="#be123c" strokeWidth="2" strokeLinejoin="round" />
          <rect x="-6" y="-10" width="6" height="28" fill="#e11d48" />
          <path d="M -2 -16 C -10 -26, -2 -26, 2 -16 C 6 -26, 14 -26, 4 -16 Z" fill="#e11d48" />
        </g>
      );

    case 'pelota_playa':
      return (
        <g transform={tr}>
          <circle cx="0" cy="0" r="22" fill="#ffffff" stroke="#334155" strokeWidth="2" />
          <path d="M 0 -22 A 22 22 0 0 1 20 -9 L 0 0 Z" fill="#ef4444" />
          <path d="M 20 -9 A 22 22 0 0 1 12 18 L 0 0 Z" fill="#facc15" />
          <path d="M -20 -9 A 22 22 0 0 1 0 -22 L 0 0 Z" fill="#3b82f6" />
          <path d="M -12 18 A 22 22 0 0 1 -20 -9 L 0 0 Z" fill="#22c55e" />
          <circle cx="0" cy="0" r="22" fill="none" stroke="#1e293b" strokeWidth="2" />
          <circle cx="0" cy="0" r="5" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
        </g>
      );

    case 'pelota_futbol':
      return (
        <g transform={tr}>
          <circle cx="0" cy="0" r="22" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
          <polygon points="0,-9 8,-3 5,7 -5,7 -8,-3" fill="#1e293b" />
          <polygon points="-14,-16 -6,-19 -4,-13 -12,-10" fill="#1e293b" />
          <polygon points="14,-16 6,-19 4,-13 12,-10" fill="#1e293b" />
          <polygon points="-19,6 -13,2 -11,11 -18,12" fill="#1e293b" />
          <polygon points="19,6 13,2 11,11 18,12" fill="#1e293b" />
          <line x1="0" y1="-9" x2="0" y2="-21" stroke="#334155" strokeWidth="1.3" />
          <line x1="-8" y1="-3" x2="-20" y2="-6" stroke="#334155" strokeWidth="1.3" />
          <line x1="8" y1="-3" x2="20" y2="-6" stroke="#334155" strokeWidth="1.3" />
        </g>
      );

    case 'naranja':
      return (
        <g transform={tr}>
          <circle cx="0" cy="2" r="20" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
          <ellipse cx="-6" cy="-5" rx="4" ry="7" fill="#fdba74" opacity="0.6" />
          <path d="M 0 -18 L 2 -24" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="7" cy="-20" rx="7" ry="3.5" transform="rotate(-18 7 -20)" fill="#22c55e" stroke="#15803d" strokeWidth="1.3" />
        </g>
      );

    case 'esfera_navidad':
      return (
        <g transform={tr}>
          <rect x="-4" y="-25" width="8" height="6" rx="1" fill="#eab308" stroke="#854d0e" strokeWidth="1.4" />
          <circle cx="0" cy="-27" r="3" fill="none" stroke="#854d0e" strokeWidth="1.5" />
          <circle cx="0" cy="2" r="20" fill="#16a34a" stroke="#14532d" strokeWidth="2" />
          <path d="M -17 -2 Q 0 6 17 -2" fill="none" stroke="#bbf7d0" strokeWidth="2.2" />
          <path d="M -18 8 Q 0 15 18 8" fill="none" stroke="#fde047" strokeWidth="2" />
        </g>
      );

    case 'tarro_leche':
    case 'lata_bebida': {
      const bodyCol = obj === 'lata_bebida' ? '#ef4444' : '#fbbf24';
      const darkCol = obj === 'lata_bebida' ? '#991b1b' : '#b45309';
      const bandCol = obj === 'lata_bebida' ? '#ffffff' : '#fef3c7';
      return (
        <g transform={tr}>
          <path d="M -15 -16 L -15 16 A 15 5 0 0 0 15 16 L 15 -16 Z" fill={bodyCol} stroke={darkCol} strokeWidth="2" />
          <ellipse cx="0" cy="-16" rx="15" ry="5" fill="#e2e8f0" stroke={darkCol} strokeWidth="2" />
          <rect x="-14" y="-6" width="28" height="14" fill={bandCol} opacity="0.88" />
          <line x1="-15" y1="-2" x2="15" y2="-2" stroke={darkCol} strokeWidth="0.9" opacity="0.5" />
          <line x1="-15" y1="6" x2="15" y2="6" stroke={darkCol} strokeWidth="0.9" opacity="0.5" />
        </g>
      );
    }

    case 'pila_aa':
      return (
        <g transform={tr}>
          <rect x="-4" y="-24" width="8" height="4" rx="1" fill="#94a3b8" stroke="#334155" strokeWidth="1.4" />
          <path d="M -10 -20 L -10 18 A 10 3.5 0 0 0 10 18 L 10 -20 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="1.8" />
          <path d="M -10 -20 L -10 -6 L 10 -6 L 10 -20 Z" fill="#ea580c" stroke="#0f172a" strokeWidth="1.8" />
          <ellipse cx="0" cy="-20" rx="10" ry="3.5" fill="#fdba74" stroke="#0f172a" strokeWidth="1.6" />
          <text x="0" y="-10" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#ffffff">+</text>
        </g>
      );

    case 'rollo_papel':
      return (
        <g transform={tr}>
          <path d="M -16 -14 L -16 14 A 16 6 0 0 0 16 14 L 16 -14 Z" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
          <ellipse cx="0" cy="-14" rx="16" ry="6" fill="#ffffff" stroke="#475569" strokeWidth="2" />
          <ellipse cx="0" cy="-14" rx="6" ry="2.4" fill="#94a3b8" stroke="#475569" strokeWidth="1.3" />
          <path d="M 16 -4 L 22 4 L 22 18 L 12 16" fill="#f1f5f9" stroke="#475569" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      );

    case 'cono_helado':
      return (
        <g transform={tr}>
          {/* Waffle cone pointing down */}
          <path d="M -15 -8 L 0 25 L 15 -8 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2" strokeLinejoin="round" />
          <line x1="-10" y1="0" x2="8" y2="10" stroke="#b45309" strokeWidth="1.2" />
          <line x1="10" y1="0" x2="-8" y2="10" stroke="#b45309" strokeWidth="1.2" />
          {/* Ice cream scoop on top */}
          <circle cx="0" cy="-12" r="13" fill="#fbcfe8" stroke="#db2777" strokeWidth="1.8" />
          <ellipse cx="-12" cy="-7" rx="4" ry="3" fill="#fbcfe8" />
          <ellipse cx="12" cy="-7" rx="4" ry="3" fill="#fbcfe8" />
        </g>
      );

    case 'gorro_fiesta':
      return (
        <g transform={tr}>
          <path d="M 0 -20 L -17 17 A 17 5.5 0 0 0 17 17 Z" fill="#a855f7" stroke="#6b21a8" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="-5" cy="4" r="2.8" fill="#fde047" />
          <circle cx="5" cy="9" r="2.8" fill="#38bdf8" />
          <circle cx="1" cy="-3" r="2.4" fill="#f472b6" />
          <circle cx="0" cy="-22" r="4.5" fill="#fde047" stroke="#ca8a04" strokeWidth="1.4" />
        </g>
      );

    case 'cono_transito':
      return (
        <g transform={tr}>
          <rect x="-20" y="14" width="40" height="7" rx="2" fill="#ea580c" stroke="#9a3412" strokeWidth="1.8" />
          <polygon points="-5,-20 5,-20 14,14 -14,14" fill="#f97316" stroke="#9a3412" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="-8,-6 8,-6 10,3 -10,3" fill="#ffffff" />
        </g>
      );

    case 'caja_zapatos':
    case 'caja_leche':
    case 'libro_caja': {
      const fillF = obj === 'caja_leche' ? '#e0f2fe' : obj === 'libro_caja' ? '#bfdbfe' : '#fed7aa';
      const fillT = obj === 'caja_leche' ? '#bae6fd' : obj === 'libro_caja' ? '#93c5fd' : '#fdba74';
      const strk = obj === 'caja_zapatos' ? '#9a3412' : '#1d4ed8';
      return (
        <g transform={tr}>
          <rect x="-22" y="-8" width="34" height="22" rx="1.5" fill={fillF} stroke={strk} strokeWidth="2" />
          <polygon points="-22,-8 -10,-19 24,-19 12,-8" fill={fillT} stroke={strk} strokeWidth="2" strokeLinejoin="round" />
          <polygon points="12,-8 24,-19 24,3 12,14" fill={fillT} stroke={strk} strokeWidth="2" strokeLinejoin="round" />
          {obj === 'caja_leche' && <text x="-5" y="6" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#0369a1">LECHE</text>}
        </g>
      );
    }

    case 'reloj_pared':
    case 'moneda':
      return (
        <g transform={tr}>
          <circle cx="0" cy="0" r="21" fill={obj === 'moneda' ? '#fde047' : '#ffffff'} stroke={obj === 'moneda' ? '#a16207' : '#0284c7'} strokeWidth="2.5" />
          {obj === 'reloj_pared' ? (
            <>
              <circle cx="0" cy="0" r="2" fill="#0f172a" />
              <line x1="0" y1="0" x2="0" y2="-12" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="0" y1="0" x2="9" y2="3" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
            </>
          ) : (
            <text x="0" y="5" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#854d0e">$100</text>
          )}
        </g>
      );

    case 'senal_triangulo':
    case 'banderin':
      return (
        <g transform={tr}>
          <polygon points="0,-21 -21,17 21,17" fill={obj === 'banderin' ? '#fef08a' : '#fee2e2'} stroke="#dc2626" strokeWidth="3" strokeLinejoin="round" />
        </g>
      );

    case 'ventana_cuadrada':
    case 'cuadro_cuadrado':
      return (
        <g transform={tr}>
          <rect x="-19" y="-19" width="38" height="38" rx="2" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
          <line x1="0" y1="-19" x2="0" y2="19" stroke="#0284c7" strokeWidth="1.6" />
          <line x1="-19" y1="0" x2="19" y2="0" stroke="#0284c7" strokeWidth="1.6" />
        </g>
      );

    case 'pizarra':
    case 'puerta':
      return (
        <g transform={tr}>
          {obj === 'pizarra' ? (
            <>
              <rect x="-26" y="-15" width="52" height="30" rx="2" fill="#166534" stroke="#92400e" strokeWidth="3" />
              <line x1="-14" y1="0" x2="12" y2="0" stroke="#bbf7d0" strokeWidth="1.8" strokeDasharray="3,2" />
            </>
          ) : (
            <>
              <rect x="-14" y="-22" width="28" height="44" rx="2" fill="#fdba74" stroke="#9a3412" strokeWidth="2.4" />
              <circle cx="8" cy="2" r="2.2" fill="#78350f" />
            </>
          )}
        </g>
      );

    case 'tomate':
      return (
        <g transform={tr}>
          <circle cx="0" cy="4" r="19" fill="#ef4444" stroke="#b91c1c" strokeWidth="2" />
          <ellipse cx="-6" cy="-3" rx="4" ry="6.5" fill="#fca5a5" opacity="0.6" />
          <path
            d="M 0 -13 L -7 -18 L -3 -12 L -10 -10 L -2 -9 L 0 -16 L 2 -9 L 10 -10 L 3 -12 L 7 -18 Z"
            fill="#16a34a"
            stroke="#14532d"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M 0 -14 L 0 -22" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );

    case 'zanahoria':
      return (
        <g transform={tr}>
          <path d="M -20 4 Q -6 -10 18 -3 Q 22 0 18 4 Q -6 11 -20 4 Z" fill="#f97316" stroke="#c2410c" strokeWidth="1.9" strokeLinejoin="round" />
          <line x1="2" y1="-4" x2="2" y2="2" stroke="#9a3412" strokeWidth="1.2" />
          <line x1="9" y1="-3" x2="9" y2="3" stroke="#9a3412" strokeWidth="1.2" />
          <line x1="-6" y1="-2" x2="-6" y2="3" stroke="#9a3412" strokeWidth="1.2" />
          <path d="M 18 -1 C 24 -9, 29 -7, 25 0 C 31 -3, 31 4, 24 3 C 28 8, 22 10, 18 3 Z" fill="#22c55e" stroke="#15803d" strokeWidth="1.3" strokeLinejoin="round" />
        </g>
      );

    case 'manzana':
      return (
        <g transform={tr}>
          <path
            d="M 0 -12 C -10 -18, -21 -8, -19 5 C -17 17, -6 21, 0 18 C 6 21, 17 17, 19 5 C 21 -8, 10 -18, 0 -12 Z"
            fill="#dc2626"
            stroke="#991b1b"
            strokeWidth="2"
          />
          <ellipse cx="-7" cy="-3" rx="3.2" ry="6" fill="#fca5a5" opacity="0.55" />
          <path d="M 0 -12 L 2 -21" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="7" cy="-17" rx="6.5" ry="3.2" transform="rotate(-18 7 -17)" fill="#22c55e" stroke="#15803d" strokeWidth="1.2" />
        </g>
      );

    case 'platano':
      return (
        <g transform={tr}>
          <path
            d="M -18 8 C -8 18, 12 12, 19 -10 C 16 -14, 13 -14, 12 -9 C 5 4, -7 8, -16 3 C -19 2, -21 5, -18 8 Z"
            fill="#fde047"
            stroke="#ca8a04"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="16.5" cy="-12" r="2.2" fill="#78350f" />
          <circle cx="-18" cy="5.5" r="1.8" fill="#78350f" />
        </g>
      );

    case 'cubo_unidad':
    case 'cubo_morado': {
      const front = obj === 'cubo_morado' ? '#d946ef' : '#f59e0b';
      const top = obj === 'cubo_morado' ? '#f5d0fe' : '#fde68a';
      const side = obj === 'cubo_morado' ? '#a21caf' : '#d97706';
      const strk = obj === 'cubo_morado' ? '#701a75' : '#92400e';
      return (
        <g transform={tr}>
          <rect x="-15" y="-10" width="24" height="24" rx="1.5" fill={front} stroke={strk} strokeWidth="2" />
          <polygon points="-15,-10 -5,-19 19,-19 9,-10" fill={top} stroke={strk} strokeWidth="2" strokeLinejoin="round" />
          <polygon points="9,-10 19,-19 19,5 9,14" fill={side} stroke={strk} strokeWidth="2" strokeLinejoin="round" />
        </g>
      );
    }

    default:
      return (
        <g transform={tr}>
          <circle cx="0" cy="0" r="18" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
        </g>
      );
  }
};
