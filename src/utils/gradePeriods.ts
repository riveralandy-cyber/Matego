export type GradePeriodPreset =
  | 'today'
  | 'yesterday'
  | '7d'
  | '1m'
  | '3m'
  | 'all'
  | 'all_deleted'
  | 'custom';

export interface GradePeriodOption {
  id: GradePeriodPreset;
  label: string;
  shortLabel: string;
}

export const GRADE_PERIOD_OPTIONS: GradePeriodOption[] = [
  { id: 'today', label: 'Hoy', shortLabel: 'Hoy' },
  { id: 'yesterday', label: 'Ayer', shortLabel: 'Ayer' },
  { id: '7d', label: '7 días', shortLabel: '7 días' },
  { id: '1m', label: '1 mes', shortLabel: '1 mes' },
  { id: '3m', label: '3 meses', shortLabel: '3 meses' },
  { id: 'all', label: 'Todo tiempo', shortLabel: 'Todo tiempo' },
  { id: 'all_deleted', label: 'Todo tiempo + Eliminado', shortLabel: 'Todo + Elim.' },
  { id: 'custom', label: 'Otro período', shortLabel: 'Otro período' },
];

// Quick tabs displayed directly in the Notas period bar
export const GRADE_PERIOD_TABS: GradePeriodOption[] = [
  { id: 'today', label: 'Hoy', shortLabel: 'Hoy' },
  { id: 'yesterday', label: 'Ayer', shortLabel: 'Ayer' },
  { id: '7d', label: '7 días', shortLabel: '7 días' },
  { id: '1m', label: '1 mes', shortLabel: '1 mes' },
  { id: '3m', label: '3 meses', shortLabel: '3 meses' },
  { id: 'all', label: 'Todo tiempo', shortLabel: 'Todo tiempo' },
  { id: 'custom', label: 'Otro período', shortLabel: 'Otro período' },
];

export function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addLocalDays(d: Date, days: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

export function subtractLocalMonths(d: Date, months: number): Date {
  const targetMonth = d.getMonth() - months;
  const candidate = new Date(d.getFullYear(), targetMonth, 1);
  const lastDayOfTargetMonth = new Date(
    candidate.getFullYear(),
    candidate.getMonth() + 1,
    0
  ).getDate();
  const clampedDay = Math.min(d.getDate(), lastDayOfTargetMonth);
  return new Date(candidate.getFullYear(), candidate.getMonth(), clampedDay);
}

export function formatLocalIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatShortDateEs(date: Date): string {
  const months = [
    'ene',
    'feb',
    'mar',
    'abr',
    'may',
    'jun',
    'jul',
    'ago',
    'sep',
    'oct',
    'nov',
    'dic',
  ];
  return `${date.getDate()} ${months[date.getMonth()]}`;
}

export function formatCompactNumericDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

/**
 * Parses YYYY-MM-DD, YYYY.MM.DD, ISO timestamps, or es-CL strings (DD-MM-YYYY / DD/MM/YYYY)
 * into a local-midnight Date object.
 */
export function parseFlexibleDateToLocalDay(raw?: string | null): Date | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Bare YYYY-MM-DD or YYYY.MM.DD (treat as local calendar date)
  const bareIsoMatch = trimmed.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})$/);
  if (bareIsoMatch) {
    const year = Number(bareIsoMatch[1]);
    const month = Number(bareIsoMatch[2]);
    const day = Number(bareIsoMatch[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return new Date(year, month - 1, day);
    }
  }

  // Full ISO datetime string with time component
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    const parsedIso = new Date(trimmed);
    if (!Number.isNaN(parsedIso.getTime())) {
      return startOfLocalDay(parsedIso);
    }
  }

  // DD-MM-YYYY or DD/MM/YYYY (e.g. "27-11-2026, 04:00:00" or "27/11/2026")
  const dmyMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:\D.*)?$/);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return new Date(year, month - 1, day);
    }
  }

  // Fallback YYYY-MM-DD prefix with trailing chars
  const ymdPrefix = trimmed.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})\D/);
  if (ymdPrefix) {
    const year = Number(ymdPrefix[1]);
    const month = Number(ymdPrefix[2]);
    const day = Number(ymdPrefix[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return new Date(year, month - 1, day);
    }
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return startOfLocalDay(parsed);
  }
  return null;
}

export interface PeriodBounds {
  start: Date | null;
  end: Date | null;
  includesToday: boolean;
}

export function getGradePeriodBounds(
  preset: GradePeriodPreset,
  customStart?: string,
  customEnd?: string,
  now: Date = new Date()
): PeriodBounds {
  const today = startOfLocalDay(now);

  switch (preset) {
    case 'today':
      return { start: today, end: today, includesToday: true };
    case 'yesterday': {
      const yest = addLocalDays(today, -1);
      return { start: yest, end: yest, includesToday: false };
    }
    case '7d':
      return { start: addLocalDays(today, -6), end: today, includesToday: true };
    case '1m':
      return { start: subtractLocalMonths(today, 1), end: today, includesToday: true };
    case '3m':
      return { start: subtractLocalMonths(today, 3), end: today, includesToday: true };
    case 'custom': {
      const parsedStart = parseFlexibleDateToLocalDay(customStart);
      const parsedEnd = parseFlexibleDateToLocalDay(customEnd);
      if (parsedStart && parsedEnd && parsedStart.getTime() > parsedEnd.getTime()) {
        return {
          start: parsedEnd,
          end: parsedStart,
          includesToday:
            parsedStart.getTime() >= today.getTime() &&
            parsedEnd.getTime() <= today.getTime(),
        };
      }
      return {
        start: parsedStart,
        end: parsedEnd,
        includesToday:
          (!parsedStart || parsedStart.getTime() <= today.getTime()) &&
          (!parsedEnd || parsedEnd.getTime() >= today.getTime()),
      };
    }
    case 'all':
    case 'all_deleted':
    default:
      return { start: null, end: null, includesToday: true };
  }
}

export function isDateInGradePeriod(
  rawDate: string | undefined | null,
  preset: GradePeriodPreset,
  customStart?: string,
  customEnd?: string,
  now: Date = new Date()
): boolean {
  if (preset === 'all' || preset === 'all_deleted') return true;

  const target = parseFlexibleDateToLocalDay(rawDate);
  if (!target) return false;

  const bounds = getGradePeriodBounds(preset, customStart, customEnd, now);
  const targetMs = target.getTime();

  // QuizCreator stores createdAt with UTC toISOString().split('T')[0], which in evening Chile time
  // can equal UTC today (local tomorrow). Treat exact UTC-today as still matching upper bound "today".
  const utcTodayStr = now.toISOString().split('T')[0];
  const utcToday = parseFlexibleDateToLocalDay(utcTodayStr);
  const isUtcTodayEdge =
    bounds.includesToday && utcToday !== null && targetMs === utcToday.getTime();

  if (bounds.start && targetMs < bounds.start.getTime()) {
    return false;
  }
  if (bounds.end && targetMs > bounds.end.getTime() && !isUtcTodayEdge) {
    return false;
  }
  return true;
}

export function getGradePeriodSummaryLabel(
  preset: GradePeriodPreset,
  customStart?: string,
  customEnd?: string,
  now: Date = new Date()
): string {
  const option = GRADE_PERIOD_OPTIONS.find(o => o.id === preset);
  if (preset === 'all') return 'Todo tiempo';
  if (preset === 'all_deleted') return 'Todo tiempo + Eliminado';

  const bounds = getGradePeriodBounds(preset, customStart, customEnd, now);
  if (preset === 'today' || preset === 'yesterday') {
    return `${option?.label || ''} (${bounds.start ? formatShortDateEs(bounds.start) : ''})`;
  }
  if (bounds.start && bounds.end) {
    return `${formatShortDateEs(bounds.start)} – ${formatShortDateEs(bounds.end)}`;
  }
  if (bounds.start) {
    return `Desde ${formatShortDateEs(bounds.start)}`;
  }
  if (bounds.end) {
    return `Hasta ${formatShortDateEs(bounds.end)}`;
  }
  return option?.label || 'Período';
}
