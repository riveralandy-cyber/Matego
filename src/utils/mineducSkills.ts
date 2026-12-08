import { Question, SimceSkill, ThematicAxis } from '../types';

export type MineducSkill = SimceSkill;

export const MINEDUC_SKILLS: MineducSkill[] = [
  'Resolver problemas',
  'Representar',
  'Modelar',
  'Argumentar y comunicar',
];

export const MINEDUC_SKILL_META: Record<
  MineducSkill,
  {
    shortLabel: string;
    description: string;
    badgeClass: string;
  }
> = {
  'Resolver problemas': {
    shortLabel: 'Resolver problemas',
    description:
      'Emplear diversas estrategias para solucionar situaciones cotidianas o matemáticas con los datos del enunciado.',
    badgeClass:
      'bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 border-sky-200 dark:border-sky-800',
  },
  Representar: {
    shortLabel: 'Representar',
    description:
      'Usar y transitar entre representaciones concretas, pictóricas, gráficas, tabulares y simbólicas (COPISI).',
    badgeClass:
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800',
  },
  Modelar: {
    shortLabel: 'Modelar',
    description:
      'Traducir situaciones, regularidades o relaciones a patrones, ecuaciones, inecuaciones, razones o expresiones matemáticas.',
    badgeClass:
      'bg-violet-50 dark:bg-violet-950/60 text-violet-900 dark:text-violet-200 border-violet-200 dark:border-violet-800',
  },
  'Argumentar y comunicar': {
    shortLabel: 'Argumentar y comunicar',
    description:
      'Evaluar afirmaciones, detectar errores o sesgos, comparar procedimientos y justificar respuestas matemáticas.',
    badgeClass:
      'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800',
  },
};

function hasAny(text: string, keywords: string[]): boolean {
  return keywords.some(k => text.includes(k));
}

/**
 * Determines the MINEDUC mathematical skill ("Habilidad" from Bases Curriculares 1°-8° Básico)
 * exercised by a generated or stored question.
 */
export function inferMineducSkill(
  question: Pick<
    Question,
    | 'categoryLabel'
    | 'prompt'
    | 'context'
    | 'visualType'
    | 'questionType'
    | 'difficulty'
    | 'simceSkill'
    | 'axis'
  >,
  fallbackAxis?: ThematicAxis
): MineducSkill {
  if (question.simceSkill && MINEDUC_SKILLS.includes(question.simceSkill)) {
    return question.simceSkill;
  }

  const label = (question.categoryLabel || '').toLowerCase();
  const prompt = (question.prompt || '').toLowerCase();
  const ctx = (question.context || '').toLowerCase();
  const combined = `${label} ${prompt} ${ctx}`;
  const axis = question.axis || fallbackAxis;

  // 1. Argumentar y comunicar: error detection, bias, justification, properties, comparisons
  if (
    hasAny(label, [
      'error',
      'sesgo',
      'no equivalente',
      'afirmaci',
      'propiedad',
      'representatividad',
      'confiabilidad',
      'igualmente probables',
      'seguros e imposibles',
      'eventos menos probables',
      'comparar',
      'comparaci',
      'elección del gráfico',
      'eleccion del grafico',
      'interpretaci',
      'toma de decisiones',
      'mayor o menor',
      'detectar',
      'validez',
      'justific',
    ]) ||
    hasAny(prompt, [
      'quién tiene la razón',
      'quien tiene la razon',
      'afirmación es correcta',
      'afirmacion es correcta',
      'afirmación es verdadera',
      'afirmacion es verdadera',
      '¿qué error',
      'que error',
      '¿cuál es el error',
      'cual es el error',
      '¿por qué',
      'por qué es',
      'es correcto afirmar',
      'qué propiedad',
      'que propiedad',
      'no es equivalente',
      'sesgo',
      'más probable',
      'menos probable',
      'igualmente probable',
    ])
  ) {
    return 'Argumentar y comunicar';
  }

  // 2. Modelar: patterns, equations, inequalities, balances, algebra, functions, proportional rules
  const isWordProblem = hasAny(label, [
    'problema',
    'mezclas',
    'reparto',
    'compras',
    'edad',
    'descuento',
    'iva',
  ]);
  if (
    hasAny(label, [
      'modelar',
      'ecuaci',
      'inecuaci',
      'balanza',
      'lenguaje algebraico',
      'expresi',
      'algebraic',
      'funci',
      'afín',
      'afin',
      'pendiente',
      'regla',
      'patrón',
      'patron',
      'patrones',
      'secuencia',
      'término faltante',
      'termino faltante',
      'antecedente faltante',
      'dato faltante',
      'factor faltante',
      'razón constante',
      'razon constante',
      'tablas de razones',
      'árbol',
      'arbol',
      'fórmula',
      'formula',
      'proporcionalidad',
    ]) ||
    (!isWordProblem &&
      hasAny(prompt, [
        'qué ecuación',
        'que ecuacion',
        'qué expresión',
        'que expresion',
        'qué inecuación',
        'que inecuacion',
        'regla de formación',
        'regla de formacion',
        'patrón de la secuencia',
        'patron de la secuencia',
        'modela la situación',
        'modela esta situación',
      ]))
  ) {
    return 'Modelar';
  }

  // 3. Representar: COPISI pictorial/graphic/tabular/number-line/coordinates/notation conversions
  if (
    question.questionType === 'pictogram_builder' ||
    question.questionType === 'stem_leaf_builder' ||
    question.questionType === 'tens_grouping_builder' ||
    question.questionType === 'tally_table_builder' ||
    question.questionType === 'line_select_builder' ||
    question.questionType === 'classify_builder' ||
    question.questionType === 'balance_dots_builder' ||
    hasAny(label, [
      'representa',
      'pictóric',
      'pictoric',
      'pictograma',
      'construir',
      'completar fila',
      'completar pictograma',
      'completar tabla',
      'completar diagrama',
      'lectura',
      'leer ',
      'escritura',
      'en palabras',
      'recta numérica',
      'recta numerica',
      'plano cartesiano',
      'coordenada',
      'ubicación',
      'ubicacion',
      'gráfico',
      'grafico',
      'diagrama de puntos',
      'diagrama de cajón',
      'diagrama de cajon',
      'tabla de conteo',
      'tabla de frecuencias',
      'registro de',
      'registro con',
      'fracción a decimal',
      'fraccion a decimal',
      'decimal a fracción',
      'decimal a fraccion',
      'porcentaje a fracción',
      'equivalencia',
      'equivalentes',
      'amplificaci',
      'simplificaci',
      'razón pictórica',
      'razon pictorica',
      'razón parte-todo',
      'parte-todo',
      'asociar',
      'descomposici',
      'valor posicional',
      'unidades y decenas',
      'reloj',
      'hora',
      'figuras 2d',
      'figuras 3d',
      'redes',
      'ángulo',
      'angulo',
      'partes de la fracción',
      'notación',
      'notacion',
      'contar marcas',
    ])
  ) {
    return 'Representar';
  }

  if (
    question.visualType &&
    question.visualType !== 'none' &&
    !isWordProblem &&
    !hasAny(combined, ['calcula', 'cuánto', 'cuanto', 'total', 'promedio', 'media', 'área', 'area', 'perímetro', 'perimetro', 'volumen'])
  ) {
    return 'Representar';
  }

  // 4. Axis / difficulty nuances before final fallback
  if (axis === 'patrones_algebra' && !isWordProblem && !hasAny(prompt, ['calcula', 'resuelve'])) {
    return 'Modelar';
  }

  // Default: Resolver problemas
  return 'Resolver problemas';
}

export function getQuestionMineducSkill(
  question: Question,
  fallbackAxis?: ThematicAxis
): MineducSkill {
  return inferMineducSkill(question, fallbackAxis);
}

export function summarizeMineducSkills(
  questions: Question[],
  fallbackAxis?: ThematicAxis
): Array<{ skill: MineducSkill; count: number }> {
  const counts = new Map<MineducSkill, number>();
  MINEDUC_SKILLS.forEach(s => counts.set(s, 0));

  questions.forEach(q => {
    const skill = getQuestionMineducSkill(q, fallbackAxis);
    counts.set(skill, (counts.get(skill) ?? 0) + 1);
  });

  return MINEDUC_SKILLS.map(skill => ({
    skill,
    count: counts.get(skill) ?? 0,
  })).filter(item => item.count > 0);
}
