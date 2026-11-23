import { GradeLevel, LearningObjective, Question } from '../types';
import {
  CHILEAN_NAMES,
  OAGenFn,
  formatDec,
  randChoice,
  randInt,
  shuffle,
  simplifyFrac,
  uniqueMcOptions,
} from './oaGeneratorHelpers';

const makeKey = (grade: GradeLevel, code: string) => `${grade}::${code}`;

const GENERATORS: Record<string, OAGenFn> = {
  // =========================================================
  // 1° BÁSICO DATOS: OA 19, OA 20
  // =========================================================
  '1_basico::OA 19': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const items = [
      { title: 'Frutas preferidas del 1° Básico', opts: ['Manzana', 'Plátano', 'Naranja'] },
      { title: 'Mascotas de los estudiantes', opts: ['Perro', 'Gato', 'Hámster'] },
      { title: 'Juegos favoritos del recreo', opts: ['La pinta', 'Escondida', 'Fútbol'] },
      { title: 'Colores del curso', opts: ['Rojo', 'Azul', 'Verde'] },
      { title: 'Estaciones del año favoritas', opts: ['Verano', 'Primavera', 'Invierno'] },
      { title: 'Colaciones preferidas', opts: ['Yogur', 'Sándwich', 'Jugo'] },
      { title: 'Transporte para venir al colegio', opts: ['Furgón', 'A pie', 'Micro'] },
      { title: 'Talleres escolares preferidos', opts: ['Música', 'Pintura', 'Deporte'] },
    ];
    const d = items[absV % items.length];
    const c0 = randInt(2, 9);
    const pool1 = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== c0);
    const c1 = pool1[absV % pool1.length];
    const pool2 = pool1.filter(x => x !== c1);
    const c2 = pool2[(absV * 2) % pool2.length];
    const counts = [c0, c1, c2];
    const rows = d.opts.map((o, i) => [o, '| '.repeat(counts[i]).trim(), String(counts[i])]);
    const maxIdx = counts.indexOf(Math.max(...counts));
    const minIdx = counts.indexOf(Math.min(...counts));

    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const idx = absV % 3;
        return {
          id: qId,
          prompt: `Observa la tabla de conteo "${d.title}". ¿Cuántos estudiantes eligieron "${d.opts[idx]}"?`,
          visualType: 'table_data',
          visualData: { title: d.title, headers: ['Opción', 'Marcas de conteo', 'Cantidad'], rows },
          questionType: 'numeric',
          correctAnswer: String(counts[idx]),
          explanation: `En la fila de "${d.opts[idx]}" hay ${counts[idx]} marcas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura en Tabla de Conteo',
        };
      } else if (sub === 1) {
        const askMax = absV % 2 === 0;
        const ansIdx = askMax ? maxIdx : minIdx;
        return {
          id: qId,
          prompt: `Observa la tabla de conteo "${d.title}". ¿Cuál opción tuvo ${askMax ? 'MÁS' : 'MENOS'} votos?`,
          visualType: 'table_data',
          visualData: { title: d.title, headers: ['Opción', 'Marcas de conteo', 'Cantidad'], rows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(d.opts[ansIdx], d.opts.filter((_, i) => i !== ansIdx), ['Todas iguales']),
          correctAnswer: d.opts[ansIdx],
          explanation: `"${d.opts[ansIdx]}" registró ${counts[ansIdx]} marcas, la cantidad ${askMax ? 'mayor' : 'menor'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Máximo y Mínimo en Conteo',
        };
      } else {
        const idx = (absV + 1) % 3;
        return {
          id: qId,
          prompt: `Mira las marcas de conteo en "${d.title}". ¿Qué opción obtuvo exactamente ${counts[idx]} votos?`,
          visualType: 'table_data',
          visualData: { title: d.title, headers: ['Opción', 'Marcas de conteo', 'Cantidad'], rows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(d.opts[idx], d.opts.filter((_, i) => i !== idx), ['Ninguna']),
          correctAnswer: d.opts[idx],
          explanation: `Al revisar las filas, "${d.opts[idx]}" tiene ${counts[idx]} marcas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Asociar Marcas y Categoría',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const sum = counts[0] + counts[1] + counts[2];
        return {
          id: qId,
          prompt: `En la tabla de conteo "${d.title}" (${counts[0]}, ${counts[1]} y ${counts[2]} votos), ¿cuántos votos se registraron EN TOTAL?`,
          visualType: 'table_data',
          visualData: { title: d.title, headers: ['Opción', 'Marcas de conteo', 'Cantidad'], rows },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `${counts[0]} + ${counts[1]} + ${counts[2]} = ${sum} votos en total.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Total en Tabla de Conteo',
        };
      } else if (sub === 1) {
        const iA = absV % 3;
        const iB = (iA + 1) % 3;
        const subSum = counts[iA] + counts[iB];
        return {
          id: qId,
          prompt: `Según la tabla "${d.title}", ¿cuántos votos suman juntos "${d.opts[iA]}" y "${d.opts[iB]}"?`,
          visualType: 'table_data',
          visualData: { title: d.title, headers: ['Opción', 'Marcas de conteo', 'Cantidad'], rows },
          questionType: 'numeric',
          correctAnswer: String(subSum),
          explanation: `${counts[iA]} + ${counts[iB]} = ${subSum} votos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Sumar Dos Categorías',
        };
      } else {
        const idx = absV % 3;
        const noNumRows = d.opts.map((o, i) => [o, '| '.repeat(counts[i]).trim()]);
        return {
          id: qId,
          prompt: `Cuenta con cuidado los palitos (|) en la tabla "${d.title}". ¿Cuántos votos tiene "${d.opts[idx]}"?`,
          visualType: 'table_data',
          visualData: { title: d.title, headers: ['Opción', 'Marcas de conteo'], rows: noNumRows },
          questionType: 'numeric',
          correctAnswer: String(counts[idx]),
          explanation: `Contando una a una las marcas de "${d.opts[idx]}" hay ${counts[idx]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Contar Marcas de Conteo',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const diff = counts[maxIdx] - counts[minIdx];
        return {
          id: qId,
          prompt: `En "${d.title}", ¿cuántos votos más tiene "${d.opts[maxIdx]}" que "${d.opts[minIdx]}"?`,
          visualType: 'table_data',
          visualData: { title: d.title, headers: ['Opción', 'Marcas de conteo', 'Cantidad'], rows },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${counts[maxIdx]} − ${counts[minIdx]} = ${diff} votos de diferencia.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación en Conteo',
        };
      } else if (sub === 1) {
        const meta = counts[minIdx] + randInt(3, 6);
        return {
          id: qId,
          prompt: `En "${d.title}", "${d.opts[minIdx]}" tiene ${counts[minIdx]} votos. Si necesita llegar a ${meta} votos para ganar el premio, ¿cuántos votos le faltan?`,
          visualType: 'table_data',
          visualData: { title: d.title, headers: ['Opción', 'Marcas de conteo', 'Cantidad'], rows },
          questionType: 'numeric',
          correctAnswer: String(meta - counts[minIdx]),
          explanation: `${meta} − ${counts[minIdx]} = ${meta - counts[minIdx]} votos faltantes.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Completar Meta desde Tabla',
        };
      } else {
        const idx = absV % 3;
        const sumTotal = counts[0] + counts[1] + counts[2];
        const hideRows = d.opts.map((o, i) => [o, i === idx ? '?' : '| '.repeat(counts[i]).trim(), i === idx ? '?' : String(counts[i])]);
        return {
          id: qId,
          prompt: `En la encuesta "${d.title}" votaron ${sumTotal} estudiantes en total. ¿Cuántos votos faltan en "?" para "${d.opts[idx]}"?`,
          visualType: 'table_data',
          visualData: { title: `${d.title} (Total = ${sumTotal})`, headers: ['Opción', 'Marcas', 'Cantidad'], rows: hideRows },
          questionType: 'numeric',
          correctAnswer: String(counts[idx]),
          explanation: `Al total ${sumTotal} le restamos los otros votos = ${counts[idx]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Dato Faltante en Tabla',
        };
      }
    }
  },

  '1_basico::OA 20': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const themes = [
      { title: 'Libros leídos', singular: 'libro', unit: 'libros', icon: '⭐', cats: ['Lunes', 'Martes', 'Miércoles'] },
      { title: 'Frutas comidas en colación', singular: 'fruta', unit: 'frutas', icon: '🍎', cats: ['Jueves', 'Viernes', 'Sábado'] },
      { title: 'Dibujos pintados en Artes', singular: 'dibujo', unit: 'dibujos', icon: '🎨', cats: ['1°A', '1°B', '1°C'] },
      { title: 'Árboles plantados en el patio', singular: 'árbol', unit: 'árboles', icon: '🌳', cats: ['Rojo', 'Azul', 'Verde'] },
      { title: 'Goles en el recreo', singular: 'gol', unit: 'goles', icon: '⚽', cats: ['Norte', 'Sur', 'Centro'] },
      { title: 'Flores del huerto escolar', singular: 'flor', unit: 'flores', icon: '🌻', cats: ['Patio 1', 'Patio 2', 'Patio 3'] },
      { title: 'Lápices guardados en caja', singular: 'lápiz', unit: 'lápices', icon: '✏️', cats: ['Mesa 1', 'Mesa 2', 'Mesa 3'] },
      { title: 'Estrellas de buen trabajo', singular: 'estrella', unit: 'estrellas', icon: '🌟', cats: ['Fila A', 'Fila B', 'Fila C'] },
    ];
    const th = themes[absV % themes.length];
    // Generate 3 distinct values in 1..8 so max/min comparisons are always unambiguous
    const c0 = randInt(2, 8);
    const c1 = ((c0 + randInt(1, 3)) % 7) + 2; // different from c0 when bounded, ensure distinct:
    const pool = [1, 2, 3, 4, 5, 6, 7, 8].filter(x => x !== c0);
    const v1 = pool[(absV + randInt(0, pool.length - 1)) % pool.length];
    const pool2 = pool.filter(x => x !== v1);
    const v2 = pool2[(absV * 3 + randInt(0, pool2.length - 1)) % pool2.length];
    const c = [c0, v1, v2];
    void c1;
    const rows = th.cats.map((cat, i) => [cat, `${th.icon} `.repeat(c[i]).trim()]);
    const maxVal = Math.max(...c);
    const minVal = Math.min(...c);
    const maxIdx = c.indexOf(maxVal);
    const minIdx = c.indexOf(minVal);

    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        const idx = absV % 3;
        return {
          id: qId,
          prompt: `En este pictograma cada ${th.icon} representa 1 ${th.singular}. ¿Cuántos(as) ${th.unit} registró "${th.cats[idx]}"?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (${th.icon} = 1)`, headers: ['Categoría', `Pictograma (${th.icon} = 1)`], rows },
          questionType: 'numeric',
          correctAnswer: String(c[idx]),
          explanation: `En "${th.cats[idx]}" hay ${c[idx]} íconos ${th.icon}, y cada uno equivale a 1.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura de Pictogramas 1:1',
        };
      } else if (sub === 1) {
        const askMax = absV % 8 < 4;
        const ansIdx = askMax ? maxIdx : minIdx;
        return {
          id: qId,
          prompt: `Observa el pictograma "${th.title}" (${th.icon} = 1). ¿Qué categoría obtuvo ${askMax ? 'MAYOR' : 'MENOR'} cantidad?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (${th.icon} = 1)`, headers: ['Categoría', `Pictograma (${th.icon} = 1)`], rows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(th.cats[ansIdx], th.cats.filter((_, i) => i !== ansIdx), ['Todas iguales']),
          correctAnswer: th.cats[ansIdx],
          explanation: `"${th.cats[ansIdx]}" tiene ${c[ansIdx]} ${th.icon}, la cantidad ${askMax ? 'más alta' : 'más baja'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Comparación en Pictogramas',
        };
      } else if (sub === 2) {
        const targetIdx = absV % 3;
        const builderRows = th.cats.map((cat, idx) => ({
          label: cat,
          initialCount: idx === targetIdx ? 0 : c[idx],
          targetCount: c[idx],
          locked: idx !== targetIdx,
        }));
        return {
          id: qId,
          prompt: `Ayuda a construir el pictograma "${th.title}": coloca ${c[targetIdx]} ${th.icon} en la fila "${th.cats[targetIdx]}" (cada ${th.icon} = 1 ${th.singular}).`,
          visualType: 'pictogram_builder',
          visualData: {
            title: `${th.title}`,
            icon: th.icon,
            unitValue: 1,
            unitLabel: th.singular,
            maxPerRow: 8,
            rows: builderRows,
          },
          questionType: 'pictogram_builder',
          correctAnswer: `${th.cats[targetIdx]}: ${c[targetIdx]}`,
          explanation: `Para representar ${c[targetIdx]} ${th.unit} en "${th.cats[targetIdx]}" se colocan ${c[targetIdx]} ${th.icon}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Construir Fila en Pictograma',
        };
      } else {
        const idx = absV % 3;
        return {
          id: qId,
          prompt: `Observa el pictograma "${th.title}". ¿Qué categoría muestra exactamente ${c[idx]} ${th.icon}?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (${th.icon} = 1)`, headers: ['Categoría', `Pictograma (${th.icon} = 1)`], rows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(th.cats[idx], th.cats.filter((_, i) => i !== idx), ['Ninguna']),
          correctAnswer: th.cats[idx],
          explanation: `Contando los íconos de cada fila, "${th.cats[idx]}" tiene exactamente ${c[idx]} ${th.icon}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Asociar Dato y Fila',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 5;
      if (sub === 0) {
        const builderRows = th.cats.map((cat, idx) => ({
          label: cat,
          initialCount: 0,
          targetCount: c[idx],
        }));
        const answerStr = th.cats.map((cat, idx) => `${cat}: ${c[idx]}`).join(' · ');
        return {
          id: qId,
          prompt: `Construye el pictograma "${th.title}" (cada ${th.icon} = 1 ${th.singular}) con estos datos: ${th.cats[0]} = ${c[0]}, ${th.cats[1]} = ${c[1]} y ${th.cats[2]} = ${c[2]}.`,
          visualType: 'pictogram_builder',
          visualData: {
            title: th.title,
            icon: th.icon,
            unitValue: 1,
            unitLabel: th.singular,
            maxPerRow: 8,
            rows: builderRows,
          },
          questionType: 'pictogram_builder',
          correctAnswer: answerStr,
          explanation: `Cada categoría debe quedar con: ${answerStr}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Construir Pictograma Completo',
        };
      } else if (sub === 1) {
        const cBig0 = Math.max(3, c[0]);
        const cBig1 = Math.max(3, c[1]);
        const init0 = randInt(1, cBig0 - 1);
        const init1 = randInt(1, cBig1 - 1);
        const builderRows = [
          { label: th.cats[0], initialCount: init0, targetCount: cBig0 },
          { label: th.cats[1], initialCount: init1, targetCount: cBig1 },
          { label: th.cats[2], initialCount: c[2], targetCount: c[2], locked: true },
        ];
        const answerStr = `${th.cats[0]}: ${cBig0} · ${th.cats[1]}: ${cBig1}`;
        return {
          id: qId,
          prompt: `Completa el pictograma "${th.title}" agregando los ${th.icon} que faltan para que "${th.cats[0]}" llegue a ${cBig0} y "${th.cats[1]}" llegue a ${cBig1}:`,
          visualType: 'pictogram_builder',
          visualData: {
            title: th.title,
            icon: th.icon,
            unitValue: 1,
            unitLabel: th.singular,
            maxPerRow: 8,
            rows: builderRows,
          },
          questionType: 'pictogram_builder',
          correctAnswer: answerStr,
          explanation: `Completamos "${th.cats[0]}" hasta ${cBig0} ${th.icon} y "${th.cats[1]}" hasta ${cBig1} ${th.icon}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Completar Pictograma Parcial',
        };
      } else if (sub === 2) {
        const idx = absV % 3;
        const target = Math.max(4, c[idx]);
        const already = randInt(1, target - 1);
        const partialRows = th.cats.map((cat, i) => [
          cat,
          `${th.icon} `.repeat(i === idx ? already : c[i]).trim(),
        ]);
        return {
          id: qId,
          prompt: `La tabla de ${name} indica ${target} ${th.unit} en "${th.cats[idx]}", pero en el pictograma solo dibujó ${already} ${th.icon}. ¿Cuántos ${th.icon} le faltan por dibujar ahí?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (en construcción)`, headers: ['Categoría', `Pictograma (${th.icon} = 1)`], rows: partialRows },
          questionType: 'numeric',
          correctAnswer: String(target - already),
          explanation: `Si necesita ${target} ${th.icon} y ya dibujó ${already}, le faltan ${target} − ${already} = ${target - already} ${th.icon}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Completar Faltantes',
        };
      } else if (sub === 3) {
        const diff = maxVal - minVal;
        return {
          id: qId,
          prompt: `Según el pictograma "${th.title}" (${th.icon} = 1), ¿cuántos(as) ${th.unit} MÁS tiene "${th.cats[maxIdx]}" que "${th.cats[minIdx]}"?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (${th.icon} = 1)`, headers: ['Categoría', `Pictograma (${th.icon} = 1)`], rows },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `"${th.cats[maxIdx]}" tiene ${maxVal} y "${th.cats[minIdx]}" tiene ${minVal}: ${maxVal} − ${minVal} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Diferencias',
        };
      } else {
        const total = c[0] + c[1] + c[2];
        return {
          id: qId,
          prompt: `Cada ${th.icon} del pictograma "${th.title}" vale 1. ¿Cuántos(as) ${th.unit} se registraron EN TOTAL en las tres categorías?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (${th.icon} = 1)`, headers: ['Categoría', `Pictograma (${th.icon} = 1)`], rows },
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `${c[0]} + ${c[1]} + ${c[2]} = ${total} ${th.unit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Totales en Pictograma 1:1',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const builderRows = th.cats.map((cat, idx) => ({
          label: cat,
          initialCount: 0,
          targetCount: c[idx],
        }));
        const answerStr = th.cats.map((cat, idx) => `${cat}: ${c[idx]}`).join(' · ');
        return {
          id: qId,
          prompt: `En el curso de ${name} registraron ${th.title.toLowerCase()}: "${th.cats[0]}" logró ${c[0]}, "${th.cats[1]}" logró ${c[1]} y "${th.cats[2]}" logró ${c[2]}. Construye el pictograma completo (cada ${th.icon} = 1):`,
          visualType: 'pictogram_builder',
          visualData: {
            title: th.title,
            icon: th.icon,
            unitValue: 1,
            unitLabel: th.singular,
            maxPerRow: 8,
            rows: builderRows,
          },
          questionType: 'pictogram_builder',
          correctAnswer: answerStr,
          explanation: `El pictograma correcto queda con ${answerStr}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Construir desde Problema',
        };
      } else if (sub === 1) {
        const total = c[0] + c[1] + c[2];
        const builderRows = [
          { label: th.cats[0], initialCount: c[0], targetCount: c[0], locked: true },
          { label: th.cats[1], initialCount: c[1], targetCount: c[1], locked: true },
          { label: th.cats[2], initialCount: 0, targetCount: c[2] },
        ];
        return {
          id: qId,
          prompt: `Entre las tres categorías hubo ${total} ${th.unit} en total (${th.icon} = 1). Observa cuántas ya hay en "${th.cats[0]}" y "${th.cats[1]}" y construye la fila faltante "${th.cats[2]}":`,
          visualType: 'pictogram_builder',
          visualData: {
            title: `${th.title} (Total: ${total})`,
            icon: th.icon,
            unitValue: 1,
            unitLabel: th.singular,
            maxPerRow: 8,
            rows: builderRows,
          },
          questionType: 'pictogram_builder',
          correctAnswer: `${th.cats[2]}: ${c[2]}`,
          explanation: `${c[0]} + ${c[1]} = ${c[0] + c[1]}. Para completar ${total}, faltan ${total} − ${c[0] + c[1]} = ${c[2]} ${th.icon} en "${th.cats[2]}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Deducir y Construir Fila',
        };
      } else if (sub === 2) {
        const diff = maxVal - minVal;
        return {
          id: qId,
          prompt: `Según el pictograma "${th.title}" (cada ${th.icon} = 1), ¿cuál es la diferencia entre "${th.cats[maxIdx]}" y "${th.cats[minIdx]}"?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (${th.icon} = 1)`, headers: ['Categoría', `Pictograma (${th.icon} = 1)`], rows },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${maxVal} − ${minVal} = ${diff} ${th.unit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diferencia en Pictograma',
        };
      } else {
        const pairSum = c[0] + c[1];
        return {
          id: qId,
          prompt: `En el pictograma "${th.title}" (${th.icon} = 1), ¿cuántos(as) ${th.unit} suman "${th.cats[0]}" y "${th.cats[1]}" juntos?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (${th.icon} = 1)`, headers: ['Categoría', `Pictograma (${th.icon} = 1)`], rows },
          questionType: 'numeric',
          correctAnswer: String(pairSum),
          explanation: `${c[0]} + ${c[1]} = ${pairSum} ${th.unit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Suma Parcial en Pictograma',
        };
      }
    }
  },

  // =========================================================
  // 2° BÁSICO DATOS: OA 21 (Resultados de juegos aleatorios, SIN fracciones)
  // =========================================================
  '2_basico::OA 21': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const sub = absV % 4;
    if (level === 'facil') {
      if (sub === 0) {
        const cara = randInt(4, 15);
        const sello = randInt(3, 14);
        const rows = [['Cara', String(cara)], ['Sello', String(sello)]];
        return {
          id: qId,
          prompt: `${name} lanzó una moneda ${cara + sello} veces y registró los resultados. ¿Cuántas veces salió "Cara"?`,
          visualType: 'table_data',
          visualData: { title: 'Lanzamiento de una moneda', headers: ['Resultado', 'Veces'], rows },
          questionType: 'numeric',
          correctAnswer: String(cara),
          explanation: `En la fila "Cara" de la tabla dice ${cara} veces.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Registro de Moneda',
        };
      } else if (sub === 1) {
        const vals = [randInt(2, 7), randInt(2, 7), randInt(2, 7), randInt(2, 7), randInt(2, 7), randInt(2, 7)];
        const maxIdx = vals.indexOf(Math.max(...vals));
        vals[maxIdx] += 4;
        const rows = vals.map((cnt, i) => [`Cara ${i + 1}`, String(cnt)]);
        return {
          id: qId,
          prompt: `Al lanzar un dado ${vals.reduce((a, b) => a + b, 0)} veces con ${name}, ¿qué número del dado salió MÁS veces?`,
          visualType: 'table_data',
          visualData: { title: 'Resultados al lanzar un dado', headers: ['Número del dado', 'Cantidad'], rows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Cara ${maxIdx + 1}`, ['Cara 1', 'Cara 2', 'Cara 3', 'Cara 4', 'Cara 5', 'Cara 6']),
          correctAnswer: `Cara ${maxIdx + 1}`,
          explanation: `El valor más alto es ${vals[maxIdx]}, que corresponde a la Cara ${maxIdx + 1}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Registro de Dado',
        };
      } else if (sub === 2) {
        const rojo = randInt(4, 12);
        const azul = randInt(4, 12);
        const verde = randInt(4, 12);
        const pick = randChoice([
          { label: 'Rojo', val: rojo },
          { label: 'Azul', val: azul },
          { label: 'Verde', val: verde },
        ]);
        const rows = [['Rojo', String(rojo)], ['Azul', String(azul)], ['Verde', String(verde)]];
        return {
          id: qId,
          prompt: `${name} sacó bolitas de una bolsa y las anotó (total ${rojo + azul + verde}). ¿Cuántas veces salió el color ${pick.label}?`,
          visualType: 'table_data',
          visualData: { title: 'Bolitas sacadas de la bolsa', headers: ['Color', 'Cantidad'], rows },
          questionType: 'numeric',
          correctAnswer: String(pick.val),
          explanation: `La tabla muestra ${pick.val} veces para el color ${pick.label}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Registro con Bolitas',
        };
      } else {
        const a = randInt(3, 12);
        const b = randInt(3, 12);
        const c = randInt(3, 12);
        const rows = [['Estrella', String(a)], ['Luna', String(b)], ['Sol', String(c)]];
        return {
          id: qId,
          prompt: `En una ruleta girada por ${name} (${a} estrellas, ${b} lunas, ${c} soles), ¿cuántos giros registró EN TOTAL?`,
          visualType: 'table_data',
          visualData: { title: 'Giros de ruleta', headers: ['Figura', 'Veces'], rows },
          questionType: 'numeric',
          correctAnswer: String(a + b + c),
          explanation: `${a} + ${b} + ${c} = ${a + b + c} giros en total.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Total de Lanzamientos',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const cara = randInt(6, 18);
        const sello = randInt(5, 17);
        const rows = [['Cara', String(cara)], ['Sello', String(sello)]];
        return {
          id: qId,
          prompt: `${name} lanzó una moneda (${cara} Cara y ${sello} Sello) y registró los datos. ¿Cuántos lanzamientos hizo EN TOTAL?`,
          visualType: 'table_data',
          visualData: { title: 'Lanzamiento de una moneda', headers: ['Resultado', 'Veces'], rows },
          questionType: 'numeric',
          correctAnswer: String(cara + sello),
          explanation: `${cara} + ${sello} = ${cara + sello} lanzamientos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Total en Moneda',
        };
      } else if (sub === 1) {
        const vals = [randInt(2, 8), randInt(2, 8), randInt(2, 8), randInt(2, 8), randInt(2, 8), randInt(2, 8)];
        const minIdx = vals.indexOf(Math.min(...vals));
        for (let i = 0; i < 6; i++) if (i !== minIdx && vals[i] <= vals[minIdx]) vals[i] = vals[minIdx] + 2;
        const rows = vals.map((cnt, i) => [`Cara ${i + 1}`, String(cnt)]);
        return {
          id: qId,
          prompt: `${name} anotó ${vals.reduce((a, b) => a + b, 0)} tiradas de dado en esta tabla. ¿Qué cara salió MENOS veces?`,
          visualType: 'table_data',
          visualData: { title: 'Frecuencia de dado', headers: ['Número', 'Cantidad'], rows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Cara ${minIdx + 1}`, ['Cara 1', 'Cara 2', 'Cara 3', 'Cara 4', 'Cara 5', 'Cara 6']),
          correctAnswer: `Cara ${minIdx + 1}`,
          explanation: `La menor frecuencia es ${vals[minIdx]}, en la Cara ${minIdx + 1}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Mínimo en Dado',
        };
      } else if (sub === 2) {
        const r = randInt(4, 14);
        const a = randInt(4, 14);
        const vCol = randInt(4, 14);
        const rows = [['Rojo', String(r)], ['Amarillo', String(a)], ['Verde', String(vCol)]];
        return {
          id: qId,
          prompt: `Al girar una ruleta de colores (${r} rojos, ${a} amarillos, ${vCol} verdes), ¿cuántas veces en total salió Rojo o Amarillo juntos?`,
          visualType: 'table_data',
          visualData: { title: 'Registro de ruleta', headers: ['Color', 'Cantidad'], rows },
          questionType: 'numeric',
          correctAnswer: String(r + a),
          explanation: `${r} + ${a} = ${r + a} veces.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Suma Parcial en Tabla',
        };
      } else {
        const cara = randInt(8, 22);
        const sello = randInt(4, 16);
        const diff = Math.abs(cara - sello);
        const rows = [['Cara', String(cara)], ['Sello', String(sello)]];
        return {
          id: qId,
          prompt: `Si en la tabla de moneda hubo ${cara} veces Cara y ${sello} veces Sello, ¿cuál es la diferencia entre ambos resultados?`,
          visualType: 'table_data',
          visualData: { title: 'Conteo de moneda', headers: ['Resultado', 'Frecuencia'], rows },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Diferencia: |${cara} − ${sello}| = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Diferencia en Moneda',
        };
      }
    } else {
      if (sub === 0) {
        const cara = randInt(8, 25);
        const sello = randInt(5, 22);
        const diff = Math.abs(cara - sello);
        const rows = [['Cara', String(cara)], ['Sello', String(sello)]];
        return {
          id: qId,
          prompt: `En los ${cara + sello} lanzamientos de ${name} (${cara} Cara, ${sello} Sello), ¿cuántas veces más salió el resultado ganador respecto al otro?`,
          visualType: 'table_data',
          visualData: { title: 'Lanzamiento de moneda', headers: ['Lado', 'Veces'], rows },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `|${cara} − ${sello}| = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diferencia de Resultados',
        };
      } else if (sub === 1) {
        const vals = [randInt(2, 9), randInt(2, 9), randInt(2, 9), randInt(2, 9), randInt(2, 9), randInt(2, 9)];
        const pairs = vals[1] + vals[3] + vals[5];
        const rows = vals.map((cnt, i) => [`Cara ${i + 1}`, String(cnt)]);
        return {
          id: qId,
          prompt: `En el registro del dado de ${name} (${vals.join(', ')}), ¿cuántas veces en total salió un número PAR (2, 4 o 6)?`,
          visualType: 'table_data',
          visualData: { title: 'Lanzamientos de dado', headers: ['Cara', 'Frecuencia'], rows },
          questionType: 'numeric',
          correctAnswer: String(pairs),
          explanation: `Caras pares: ${vals[1]} + ${vals[3]} + ${vals[5]} = ${pairs}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Frecuencia Compuesta',
        };
      } else if (sub === 2) {
        const total = randInt(20, 35);
        const p1 = randInt(5, 10);
        const p2 = randInt(5, 10);
        const missing = total - p1 - p2;
        const rows = [['Azul', String(p1)], ['Rojo', String(p2)], ['Verde', '?']];
        return {
          id: qId,
          prompt: `${name} sacó ${total} fichas en total (Azul: ${p1}, Rojo: ${p2}, Verde: ?). ¿Cuántas veces salió la ficha Verde?`,
          visualType: 'table_data',
          visualData: { title: 'Extracción de fichas', headers: ['Color', 'Cantidad'], rows },
          questionType: 'numeric',
          correctAnswer: String(missing),
          explanation: `${total} − (${p1} + ${p2}) = ${missing} veces.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Dato Faltante en Tabla',
        };
      } else {
        const vals = [randInt(2, 8), randInt(2, 8), randInt(2, 8), randInt(2, 8), randInt(2, 8), randInt(2, 8)];
        const maxV = Math.max(...vals);
        const minV = Math.min(...vals);
        const rows = vals.map((cnt, i) => [`Cara ${i + 1}`, String(cnt)]);
        return {
          id: qId,
          prompt: `Al lanzar un dado con resultados (${vals.join(', ')}), ¿cuál es la diferencia entre la frecuencia del número que más salió y el que menos salió?`,
          visualType: 'table_data',
          visualData: { title: 'Experimento con dado', headers: ['Cara', 'Cantidad'], rows },
          questionType: 'numeric',
          correctAnswer: String(maxV - minV),
          explanation: `Mayor frecuencia (${maxV}) − menor frecuencia (${minV}) = ${maxV - minV}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Amplitud de Frecuencias',
        };
      }
    }
  },

  '2_basico::OA 22': (level, oa, qId, v) => {
    // OA 22 (2° Básico): Construir, leer e interpretar pictogramas con escala y gráficos de barra simple
    const absV = Math.abs(v);
    const scale = randChoice([2, 5, 10]);
    const themes = [
      { title: 'Frutas favoritas del 2° Básico', icon: '🍎', singular: 'estudiante', unit: 'estudiantes', cats: ['Manzana', 'Plátano', 'Naranja'] },
      { title: 'Deportes del curso', icon: '⚽', singular: 'voto', unit: 'votos', cats: ['Fútbol', 'Básquetbol', 'Natación'] },
      { title: 'Lecturas del mes', icon: '📚', singular: 'libro', unit: 'libros', cats: ['Cuentos', 'Cómics', 'Fábulas'] },
      { title: 'Árboles del parque', icon: '🌳', singular: 'árbol', unit: 'árboles', cats: ['Quillay', 'Peumo', 'Palma'] },
      { title: 'Estrellas de participación', icon: '⭐', singular: 'punto', unit: 'puntos', cats: ['Equipo A', 'Equipo B', 'Equipo C'] },
      { title: 'Colaciones saludables', icon: '🥛', singular: 'niño', unit: 'niños', cats: ['Leche', 'Yogur', 'Jugo'] },
    ];
    const th = themes[absV % themes.length];
    const k0 = randInt(2, 6);
    const pool = [1, 2, 3, 4, 5, 6].filter(x => x !== k0);
    const k1 = pool[absV % pool.length];
    const pool2 = pool.filter(x => x !== k1);
    const k2 = pool2[(absV * 3) % pool2.length];
    const iconCounts = [k0, k1, k2];
    const totals = iconCounts.map(k => k * scale);
    const picRows = th.cats.map((cat, i) => [cat, `${th.icon} `.repeat(iconCounts[i]).trim()]);
    const barItems = th.cats.map((cat, i) => ({ label: cat, value: totals[i] }));
    const maxIdx = iconCounts.indexOf(Math.max(...iconCounts));
    const minIdx = iconCounts.indexOf(Math.min(...iconCounts));

    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        const idx = absV % 3;
        return {
          id: qId,
          prompt: `En el pictograma con escala "${th.title}", cada ${th.icon} representa ${scale} ${th.unit}. ¿A cuántos ${th.unit} equivale "${th.cats[idx]}"?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (Cada ${th.icon} = ${scale})`, headers: ['Categoría', `Pictograma (${th.icon} = ${scale})`], rows: picRows },
          questionType: 'numeric',
          correctAnswer: String(totals[idx]),
          explanation: `En "${th.cats[idx]}" hay ${iconCounts[idx]} ${th.icon} y cada uno vale ${scale}: ${iconCounts[idx]} × ${scale} = ${totals[idx]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Leer Pictograma con Escala',
        };
      } else if (sub === 1) {
        const idx = absV % 3;
        return {
          id: qId,
          prompt: `Observa el gráfico de barra simple "${th.title}". ¿Cuántos ${th.unit} registró "${th.cats[idx]}"?`,
          visualType: 'bar_chart',
          visualData: { title: th.title, unit: th.unit, items: barItems },
          questionType: 'numeric',
          correctAnswer: String(totals[idx]),
          explanation: `La barra de "${th.cats[idx]}" llega exactamente hasta ${totals[idx]} ${th.unit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Leer Gráfico de Barra Simple',
        };
      } else if (sub === 2) {
        const askMax = absV % 8 < 4;
        const ansIdx = askMax ? maxIdx : minIdx;
        return {
          id: qId,
          prompt: `Según el pictograma con escala "${th.title}" (${th.icon} = ${scale}), ¿qué categoría tuvo ${askMax ? 'MAYOR' : 'MENOR'} cantidad?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (${th.icon} = ${scale})`, headers: ['Categoría', `Pictograma (${th.icon} = ${scale})`], rows: picRows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(th.cats[ansIdx], th.cats.filter((_, i) => i !== ansIdx), ['Todas iguales']),
          correctAnswer: th.cats[ansIdx],
          explanation: `"${th.cats[ansIdx]}" tiene ${iconCounts[ansIdx]} ${th.icon} (${totals[ansIdx]} ${th.unit}), la cantidad ${askMax ? 'mayor' : 'menor'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Máximo y Mínimo en Escala',
        };
      } else {
        const targetIdx = absV % 3;
        const builderRows = th.cats.map((cat, idx) => ({
          label: cat,
          initialCount: idx === targetIdx ? 0 : iconCounts[idx],
          targetCount: iconCounts[idx],
          locked: idx !== targetIdx,
        }));
        return {
          id: qId,
          prompt: `Si cada ${th.icon} representa ${scale} ${th.unit}, coloca los ${th.icon} necesarios en "${th.cats[targetIdx]}" para representar ${totals[targetIdx]} ${th.unit}:`,
          visualType: 'pictogram_builder',
          visualData: {
            title: th.title,
            icon: th.icon,
            unitValue: scale,
            unitLabel: th.unit,
            maxPerRow: 7,
            rows: builderRows,
          },
          questionType: 'pictogram_builder',
          correctAnswer: `${th.cats[targetIdx]}: ${iconCounts[targetIdx]}`,
          explanation: `${totals[targetIdx]} ÷ ${scale} = ${iconCounts[targetIdx]} íconos ${th.icon}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Construir Fila con Escala',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const builderRows = th.cats.map((cat, idx) => ({
          label: cat,
          initialCount: 0,
          targetCount: iconCounts[idx],
        }));
        const answerStr = th.cats.map((cat, idx) => `${cat}: ${iconCounts[idx]}`).join(' · ');
        return {
          id: qId,
          prompt: `Construye el pictograma "${th.title}" con escala ${th.icon} = ${scale} ${th.unit} usando estos datos: ${th.cats[0]} = ${totals[0]}, ${th.cats[1]} = ${totals[1]} y ${th.cats[2]} = ${totals[2]}.`,
          visualType: 'pictogram_builder',
          visualData: {
            title: th.title,
            icon: th.icon,
            unitValue: scale,
            unitLabel: th.unit,
            maxPerRow: 7,
            rows: builderRows,
          },
          questionType: 'pictogram_builder',
          correctAnswer: answerStr,
          explanation: `Dividiendo cada dato por la escala ${scale} quedan: ${answerStr} íconos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Construir Pictograma con Escala',
        };
      } else if (sub === 1) {
        const diff = totals[maxIdx] - totals[minIdx];
        return {
          id: qId,
          prompt: `Observa el gráfico de barra simple "${th.title}". ¿Por cuántos ${th.unit} supera "${th.cats[maxIdx]}" a "${th.cats[minIdx]}"?`,
          visualType: 'bar_chart',
          visualData: { title: th.title, unit: th.unit, items: barItems },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${totals[maxIdx]} − ${totals[minIdx]} = ${diff} ${th.unit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Barras Simples',
        };
      } else if (sub === 2) {
        const sumTwo = totals[0] + totals[1];
        return {
          id: qId,
          prompt: `En el pictograma "${th.title}" (donde ${th.icon} = ${scale} ${th.unit}), ¿cuántos ${th.unit} suman "${th.cats[0]}" y "${th.cats[1]}" juntos?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (${th.icon} = ${scale})`, headers: ['Categoría', `Pictograma (${th.icon} = ${scale})`], rows: picRows },
          questionType: 'numeric',
          correctAnswer: String(sumTwo),
          explanation: `${iconCounts[0] + iconCounts[1]} íconos × ${scale} = ${sumTwo} ${th.unit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Sumar en Pictograma con Escala',
        };
      } else {
        const idx = absV % 3;
        const initIcons = Math.max(1, iconCounts[idx] - randInt(1, Math.max(1, iconCounts[idx] - 1)));
        const adjustedTarget = Math.max(initIcons + 1, iconCounts[idx]);
        const targetVal = adjustedTarget * scale;
        const builderRows = th.cats.map((cat, i) => ({
          label: cat,
          initialCount: i === idx ? initIcons : iconCounts[i],
          targetCount: i === idx ? adjustedTarget : iconCounts[i],
          locked: i !== idx,
        }));
        return {
          id: qId,
          prompt: `En "${th.title}" (${th.icon} = ${scale}), la fila "${th.cats[idx]}" ya tiene ${initIcons} ${th.icon}. Completa los que faltan para llegar a ${targetVal} ${th.unit}:`,
          visualType: 'pictogram_builder',
          visualData: {
            title: th.title,
            icon: th.icon,
            unitValue: scale,
            unitLabel: th.unit,
            maxPerRow: 7,
            rows: builderRows,
          },
          questionType: 'pictogram_builder',
          correctAnswer: `${th.cats[idx]}: ${adjustedTarget}`,
          explanation: `Para ${targetVal} ${th.unit} con escala ${scale}, deben quedar ${adjustedTarget} ${th.icon}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Completar Pictograma con Escala',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const totalAll = totals[0] + totals[1] + totals[2];
        return {
          id: qId,
          prompt: `En el gráfico de barras "${th.title}", ¿cuántos ${th.unit} se registraron EN TOTAL sumando las tres categorías?`,
          visualType: 'bar_chart',
          visualData: { title: th.title, unit: th.unit, items: barItems },
          questionType: 'numeric',
          correctAnswer: String(totalAll),
          explanation: `${totals[0]} + ${totals[1]} + ${totals[2]} = ${totalAll} ${th.unit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Total en Gráfico de Barra',
        };
      } else if (sub === 1) {
        const totalAll = totals[0] + totals[1] + totals[2];
        const builderRows = [
          { label: th.cats[0], initialCount: iconCounts[0], targetCount: iconCounts[0], locked: true },
          { label: th.cats[1], initialCount: iconCounts[1], targetCount: iconCounts[1], locked: true },
          { label: th.cats[2], initialCount: 0, targetCount: iconCounts[2] },
        ];
        return {
          id: qId,
          prompt: `En total hay ${totalAll} ${th.unit} en "${th.title}" (cada ${th.icon} = ${scale}). Observa cuántas hay en "${th.cats[0]}" y "${th.cats[1]}" y construye "${th.cats[2]}":`,
          visualType: 'pictogram_builder',
          visualData: {
            title: `${th.title} (Total: ${totalAll})`,
            icon: th.icon,
            unitValue: scale,
            unitLabel: th.unit,
            maxPerRow: 7,
            rows: builderRows,
          },
          questionType: 'pictogram_builder',
          correctAnswer: `${th.cats[2]}: ${iconCounts[2]}`,
          explanation: `Faltan ${totalAll} − (${totals[0]} + ${totals[1]}) = ${totals[2]} ${th.unit}, que equivalen a ${iconCounts[2]} ${th.icon}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Deducir y Construir con Escala',
        };
      } else if (sub === 2) {
        const diff = totals[maxIdx] - totals[minIdx];
        return {
          id: qId,
          prompt: `Cada ${th.icon} del pictograma "${th.title}" vale ${scale} ${th.unit}. ¿Cuál es la diferencia en ${th.unit} entre "${th.cats[maxIdx]}" y "${th.cats[minIdx]}"?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (${th.icon} = ${scale})`, headers: ['Categoría', `Pictograma (${th.icon} = ${scale})`], rows: picRows },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `"${th.cats[maxIdx]}" = ${totals[maxIdx]} y "${th.cats[minIdx]}" = ${totals[minIdx]}: diferencia = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diferencia con Escala',
        };
      } else {
        const idx = absV % 3;
        return {
          id: qId,
          prompt: `Si en la categoría "${th.cats[idx]}" del pictograma "${th.title}" se registraron ${totals[idx]} ${th.unit} usando ${iconCounts[idx]} íconos ${th.icon}, ¿cuántos ${th.unit} representa CADA ${th.icon}?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (Descubre la escala)`, headers: ['Categoría', 'Íconos'], rows: picRows },
          questionType: 'numeric',
          correctAnswer: String(scale),
          explanation: `${totals[idx]} ÷ ${iconCounts[idx]} = ${scale} ${th.unit} por cada ${th.icon}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Deducir Escala del Pictograma',
        };
      }
    }
  },

  // =========================================================
  // 3° BÁSICO DATOS: OA 24, OA 26
  // =========================================================
  '3_basico::OA 24': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = randChoice(CHILEAN_NAMES);
    const counts = [randInt(2, 11), randInt(2, 11), randInt(2, 11), randInt(2, 11), randInt(2, 11), randInt(2, 11)];
    const total = counts.reduce((a, b) => a + b, 0);
    const rows = counts.map((c, i) => [String(i + 1), String(c)]);
    const carasSum = counts[0] + counts[2] + counts[4];
    const paresSum = counts[1] + counts[3] + counts[5];
    const gameLabel = randChoice(['Frecuencia de lanzamientos de dado', 'Juego de dado en clases', 'Registro de tablero con dado', 'Experimento aleatorio con dado']);

    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        const f = randInt(1, 6);
        return {
          id: qId,
          prompt: `${name} lanzó un dado varias veces y anotó los resultados en "${gameLabel}". ¿Cuántas veces salió el número ${f}?`,
          visualType: 'table_data',
          visualData: { title: gameLabel, headers: ['Cara del dado', 'Frecuencia'], rows },
          questionType: 'numeric',
          correctAnswer: String(counts[f - 1]),
          explanation: `En la fila del número ${f}, la frecuencia registrada es ${counts[f - 1]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Registro con Dados',
        };
      } else if (sub === 1) {
        const coinC = randInt(5, 22);
        const coinS = randInt(4, 21);
        const askCara = absV % 8 < 4;
        const coinRows = [['Cara', String(coinC)], ['Sello', String(coinS)]];
        return {
          id: qId,
          prompt: `En un juego con moneda (${coinC + coinS} lanzamientos), ¿cuántas veces salió ${askCara ? 'CARA' : 'SELLO'} según la tabla?`,
          visualType: 'table_data',
          visualData: { title: 'Lanzamiento de moneda', headers: ['Resultado', 'Veces'], rows: coinRows },
          questionType: 'numeric',
          correctAnswer: String(askCara ? coinC : coinS),
          explanation: `La tabla registra ${askCara ? coinC : coinS} veces para ${askCara ? 'Cara' : 'Sello'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Registro con Moneda',
        };
      } else if (sub === 2) {
        const maxVal = Math.max(...counts);
        // Ensure unique maximum
        const maxIdx = counts.indexOf(maxVal);
        counts[maxIdx] = maxVal + 4;
        const rowsUniq = counts.map((c, i) => [String(i + 1), String(c)]);
        return {
          id: qId,
          prompt: `Observa la tabla de ${total + 4} lanzamientos de un dado. ¿Qué número del dado (1 al 6) salió MÁS veces?`,
          visualType: 'table_data',
          visualData: { title: gameLabel, headers: ['Número', 'Frecuencia'], rows: rowsUniq },
          questionType: 'numeric',
          correctAnswer: String(maxIdx + 1),
          explanation: `El número ${maxIdx + 1} obtuvo la mayor frecuencia (${counts[maxIdx]} veces).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Mayor Frecuencia',
        };
      } else {
        const minVal = Math.min(...counts);
        const minIdx = counts.indexOf(minVal);
        counts[minIdx] = Math.max(0, minVal - 2);
        for (let k = 0; k < 6; k++) {
          if (k !== minIdx && counts[k] <= counts[minIdx]) counts[k] = counts[minIdx] + 2;
        }
        const rowsMin = counts.map((c, i) => [String(i + 1), String(c)]);
        return {
          id: qId,
          prompt: `En este experimento con dado (${counts.reduce((a, b) => a + b, 0)} tiros), ¿qué cara del dado salió MENOS veces?`,
          visualType: 'table_data',
          visualData: { title: gameLabel, headers: ['Número', 'Frecuencia'], rows: rowsMin },
          questionType: 'numeric',
          correctAnswer: String(minIdx + 1),
          explanation: `La cara ${minIdx + 1} tuvo la frecuencia más baja (${counts[minIdx]}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Menor Frecuencia',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En un experimento con ${total} lanzamientos de dado (${counts.join(', ')} para 1 al 6), ¿cuántas veces salió un número PAR (2, 4 o 6)?`,
          visualType: 'table_data',
          visualData: { title: gameLabel, headers: ['Número', 'Frecuencia'], rows },
          questionType: 'numeric',
          correctAnswer: String(paresSum),
          explanation: `Números pares: ${counts[1]} (del 2) + ${counts[3]} (del 4) + ${counts[5]} (del 6) = ${paresSum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Resultados Pares',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `${name} registró ${total} lanzamientos de dado (${counts.join(', ')}). ¿Cuántas veces salió un número IMPAR (1, 3 o 5)?`,
          visualType: 'table_data',
          visualData: { title: gameLabel, headers: ['Número', 'Frecuencia'], rows },
          questionType: 'numeric',
          correctAnswer: String(carasSum),
          explanation: `Impares (1, 3, 5): ${counts[0]} + ${counts[2]} + ${counts[4]} = ${carasSum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Resultados Impares',
        };
      } else if (sub === 2) {
        const threshold = randChoice([3, 4]);
        const targetSum = threshold === 3 ? counts[3] + counts[4] + counts[5] : counts[4] + counts[5];
        return {
          id: qId,
          prompt: `Según la tabla de ${total} tiros de dado (${counts.join(', ')}), ¿cuántas veces salió un número MAYOR que ${threshold}?`,
          visualType: 'table_data',
          visualData: { title: gameLabel, headers: ['Número', 'Frecuencia'], rows },
          questionType: 'numeric',
          correctAnswer: String(targetSum),
          explanation: `Mayores que ${threshold}: suma las frecuencias desde el ${threshold + 1} al 6 = ${targetSum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación de Resultados',
        };
      } else {
        const a = randInt(1, 3);
        const b = randInt(4, 6);
        const sumAB = counts[a - 1] + counts[b - 1];
        return {
          id: qId,
          prompt: `Si ${name} gana puntos cada vez que sale ${a} o ${b} en estos ${total} lanzamientos (${counts.join(', ')}), ¿cuántas veces ganó?`,
          visualType: 'table_data',
          visualData: { title: gameLabel, headers: ['Número', 'Frecuencia'], rows },
          questionType: 'numeric',
          correctAnswer: String(sumAB),
          explanation: `Sumamos las veces del ${a} (${counts[a - 1]}) y del ${b} (${counts[b - 1]}): ${sumAB}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Eventos Combinados',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En el registro de un dado con frecuencias [${counts.join(', ')}], ¿cuántos lanzamientos se realizaron EN TOTAL?`,
          visualType: 'table_data',
          visualData: { title: gameLabel, headers: ['Número', 'Frecuencia'], rows },
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `Total: ${counts.join(' + ')} = ${total} lanzamientos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Total del Experimento',
        };
      } else if (sub === 1) {
        const missingFace = randInt(1, 6);
        const knownSum = total - counts[missingFace - 1];
        const missRows = counts.map((c, i) => [String(i + 1), i + 1 === missingFace ? '?' : String(c)]);
        return {
          id: qId,
          prompt: `${name} sabe que lanzó el dado ${total} veces en total. Si las demás caras suman ${knownSum}, ¿cuántas veces salió el número ${missingFace}?`,
          visualType: 'table_data',
          visualData: { title: `Total confirmado: ${total} tiros`, headers: ['Número', 'Frecuencia'], rows: missRows },
          questionType: 'numeric',
          correctAnswer: String(counts[missingFace - 1]),
          explanation: `${total} − ${knownSum} = ${counts[missingFace - 1]} veces salió el ${missingFace}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Frecuencia Faltante',
        };
      } else if (sub === 2) {
        const carasC = randInt(10, 28);
        const sellosC = randInt(8, 25);
        const diff = Math.abs(carasC - sellosC);
        const winTxt = carasC >= sellosC ? 'más caras que sellos' : 'más sellos que caras';
        return {
          id: qId,
          prompt: `En ${carasC + sellosC} lanzamientos de moneda salieron ${carasC} caras y ${sellosC} sellos. ¿Cuántas veces salió ${winTxt}?`,
          visualType: 'table_data',
          visualData: { title: 'Juego con Moneda', headers: ['Resultado', 'Frecuencia'], rows: [['Cara', String(carasC)], ['Sello', String(sellosC)]] },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `La diferencia es |${carasC} − ${sellosC}| = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diferencia en Juego',
        };
      } else {
        const diffPair = Math.abs(paresSum - carasSum);
        return {
          id: qId,
          prompt: `En ${total} tiros de dado (${counts.join(', ')}), salieron ${paresSum} números pares y ${carasSum} impares. ¿Cuál es la DIFERENCIA entre ambas cantidades?`,
          visualType: 'table_data',
          visualData: { title: gameLabel, headers: ['Número', 'Frecuencia'], rows },
          questionType: 'numeric',
          correctAnswer: String(diffPair),
          explanation: `Diferencia entre pares (${paresSum}) e impares (${carasSum}): |${paresSum} − ${carasSum}| = ${diffPair}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación Par vs Impar',
        };
      }
    }
  },

  '3_basico::OA 26': (level, oa, qId, v) => {
    // STRICT: Diagramas de Puntos
    const absV = Math.abs(v);
    const dotThemes = [
      { title: 'Cantidad de Hermanos', noun: 'hermanos', labels: ['0 hermanos', '1 hermano', '2 hermanos', '3 hermanos'], atLeast2Txt: '2 O MÁS hermanos' },
      { title: 'Mascotas en Casa', noun: 'mascotas', labels: ['0 mascotas', '1 mascota', '2 mascotas', '3 mascotas'], atLeast2Txt: '2 O MÁS mascotas' },
      { title: 'Libros Leídos este Mes', noun: 'libros', labels: ['0 libros', '1 libro', '2 libros', '3 libros'], atLeast2Txt: '2 O MÁS libros' },
      { title: 'Vasos de Agua al Día', noun: 'vasos', labels: ['1 vaso', '2 vasos', '3 vasos', '4 vasos'], atLeast2Txt: '3 O MÁS vasos' },
      { title: 'Horas de Deporte Semanal', noun: 'horas', labels: ['1 hora', '2 horas', '3 horas', '4 horas'], atLeast2Txt: '3 O MÁS horas' },
    ];
    const dt = dotThemes[absV % dotThemes.length];
    const vals = [randInt(2, 7), randInt(2, 8), randInt(1, 7), randInt(2, 6)];
    const rows = dt.labels.map((lb, i) => [lb, '● '.repeat(vals[i]).trim(), String(vals[i])]);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const idx = randInt(0, 3);
        return {
          id: qId,
          prompt: `Observa el diagrama de puntos "${dt.title}" (cada ● representa 1 estudiante). ¿Cuántos estudiantes corresponden a "${dt.labels[idx]}"?`,
          visualType: 'table_data',
          visualData: { title: `Diagrama de Puntos: ${dt.title}`, headers: ['Valor', 'Puntos (cada ● = 1 alumno)', 'Conteo'], rows },
          questionType: 'numeric',
          correctAnswer: String(vals[idx]),
          explanation: `En "${dt.labels[idx]}" se cuentan ${vals[idx]} puntos (●).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura de Diagrama de Puntos',
        };
      } else if (sub === 1) {
        const uVals = shuffle([2, 4, 6, 8]);
        const uRows = dt.labels.map((lb, i) => [lb, '● '.repeat(uVals[i]).trim(), String(uVals[i])]);
        const askMax = absV % 2 === 0;
        const targetIdx = askMax ? uVals.indexOf(8) : uVals.indexOf(2);
        return {
          id: qId,
          prompt: `En el diagrama de puntos "${dt.title}", ¿qué valor tuvo la ${askMax ? 'MAYOR' : 'MENOR'} frecuencia (más/menos puntos ●)?`,
          visualType: 'table_data',
          visualData: { title: `Diagrama de Puntos: ${dt.title}`, headers: ['Valor', 'Puntos (●)', 'Conteo'], rows: uRows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(dt.labels[targetIdx], dt.labels.filter((_, i) => i !== targetIdx)),
          correctAnswer: dt.labels[targetIdx],
          explanation: `"${dt.labels[targetIdx]}" tiene ${uVals[targetIdx]} puntos ●, la cantidad ${askMax ? 'más alta' : 'más baja'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Máximo y Mínimo en Puntos',
        };
      } else {
        const idx = absV % 4;
        const noCountRows = dt.labels.map((lb, i) => [lb, '● '.repeat(vals[i]).trim()]);
        return {
          id: qId,
          prompt: `Cuenta los puntos (●) en la fila "${dt.labels[idx]}" de "${dt.title}". ¿Cuántos estudiantes son?`,
          visualType: 'table_data',
          visualData: { title: `Diagrama de Puntos: ${dt.title}`, headers: ['Valor', 'Puntos (cada ● = 1 alumno)'], rows: noCountRows },
          questionType: 'numeric',
          correctAnswer: String(vals[idx]),
          explanation: `Al contar los puntos de "${dt.labels[idx]}" obtenemos ${vals[idx]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Conteo de Puntos',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const total = vals.reduce((a, b) => a + b, 0);
        return {
          id: qId,
          prompt: `En el diagrama de puntos "${dt.title}" (cada ● = 1 estudiante), ¿cuántos estudiantes respondieron en total?`,
          visualType: 'table_data',
          visualData: { title: `Diagrama de Puntos: ${dt.title}`, headers: ['Valor', 'Puntos (cada ● = 1 alumno)', 'Conteo'], rows },
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `Total de puntos: ${vals.join(' + ')} = ${total} estudiantes.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Total en Diagrama de Puntos',
        };
      } else if (sub === 1) {
        const firstTwo = vals[0] + vals[1];
        return {
          id: qId,
          prompt: `Según el diagrama de puntos "${dt.title}", ¿cuántos estudiantes se ubican entre las dos primeras categorías ("${dt.labels[0]}" o "${dt.labels[1]}")?`,
          visualType: 'table_data',
          visualData: { title: `Diagrama de Puntos: ${dt.title}`, headers: ['Valor', 'Puntos (cada ● = 1 alumno)', 'Conteo'], rows },
          questionType: 'numeric',
          correctAnswer: String(firstTwo),
          explanation: `${vals[0]} + ${vals[1]} = ${firstTwo} estudiantes.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Agrupación en Diagrama de Puntos',
        };
      } else {
        const diffAdj = Math.abs(vals[1] - vals[2]);
        return {
          id: qId,
          prompt: `Según el diagrama "${dt.title}", ¿cuál es la diferencia entre los estudiantes de "${dt.labels[1]}" y "${dt.labels[2]}"?`,
          visualType: 'table_data',
          visualData: { title: `Diagrama de Puntos: ${dt.title}`, headers: ['Valor', 'Puntos (●)', 'Conteo'], rows },
          questionType: 'numeric',
          correctAnswer: String(diffAdj),
          explanation: `|${vals[1]} − ${vals[2]}| = ${diffAdj} estudiantes.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación en Diagrama de Puntos',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const atLeast2 = vals[2] + vals[3];
        return {
          id: qId,
          prompt: `Según el diagrama de puntos "${dt.title}", ¿cuántos estudiantes registraron ${dt.atLeast2Txt}?`,
          visualType: 'table_data',
          visualData: { title: `Diagrama de Puntos: ${dt.title}`, headers: ['Valor', 'Puntos (cada ● = 1 alumno)', 'Conteo'], rows },
          questionType: 'numeric',
          correctAnswer: String(atLeast2),
          explanation: `Sumamos las dos categorías superiores: ${vals[2]} + ${vals[3]} = ${atLeast2} estudiantes.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Interpretación de Diagrama de Puntos',
        };
      } else if (sub === 1) {
        const diff = Math.abs(vals[1] - vals[3]);
        return {
          id: qId,
          prompt: `En el diagrama de puntos "${dt.title}", ¿cuál es la diferencia entre los estudiantes de "${dt.labels[1]}" y los de "${dt.labels[3]}"?`,
          visualType: 'table_data',
          visualData: { title: `Diagrama de Puntos: ${dt.title}`, headers: ['Valor', 'Puntos (cada ● = 1 alumno)', 'Conteo'], rows },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `|${vals[1]} − ${vals[3]}| = ${diff} estudiantes de diferencia.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diferencia en Diagrama de Puntos',
        };
      } else {
        const total = vals.reduce((a, b) => a + b, 0);
        const hideIdx = absV % 4;
        const hRows = dt.labels.map((lb, i) => [lb, i === hideIdx ? '?' : '● '.repeat(vals[i]).trim(), i === hideIdx ? '?' : String(vals[i])]);
        return {
          id: qId,
          prompt: `Un curso de ${total} estudiantes construyó el diagrama "${dt.title}", pero falta completar "${dt.labels[hideIdx]}". ¿Cuántos puntos (●) deben dibujarse allí?`,
          visualType: 'table_data',
          visualData: { title: `Diagrama de Puntos (N = ${total})`, headers: ['Valor', 'Puntos (●)', 'Conteo'], rows: hRows },
          questionType: 'numeric',
          correctAnswer: String(vals[hideIdx]),
          explanation: `Restamos al total ${total} las otras filas = ${vals[hideIdx]} puntos ●.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Completar Diagrama de Puntos',
        };
      }
    }
  },

  '4_basico::OA 26': (level, oa, qId, v) => {
    // OA 26: Experimentos aleatorios lúdicos, tablas de resultados y clasificación de eventos (más/menos/igualmente probable)
    const absV = Math.abs(v);
    const sub = absV % 3;
    const bagColors = [
      { a: 'rojas', b: 'azules', c: 'verdes' },
      { a: 'amarillas', b: 'negras', c: 'blancas' },
    ][absV % 2];
    if (level === 'facil') {
      if (sub === 0) {
        const cA = randInt(7, 10);
        const cB = randInt(1, 3);
        return {
          id: qId,
          prompt: `En una bolsa cerrada hay ${cA} bolitas ${bagColors.a} y ${cB} bolita(s) ${bagColors.b}. Al sacar una sin mirar, ¿qué color es MÁS PROBABLE obtener?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Color ${bagColors.a.slice(0, -1)}`, [`Color ${bagColors.b.slice(0, -1)}`, 'Son igualmente probables', 'Es imposible sacar bolitas']),
          correctAnswer: `Color ${bagColors.a.slice(0, -1)}`,
          explanation: `Hay más bolitas ${bagColors.a} (${cA}) que ${bagColors.b} (${cB}), por lo que es más probable sacar una del color mayoritario.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Comparar Probabilidades',
        };
      } else if (sub === 1) {
        const n = randInt(4, 8);
        return {
          id: qId,
          prompt: `Una bolsa tiene exactamente ${n} fichas rojas y ${n} fichas azules del mismo tamaño. ¿Cómo son entre sí las posibilidades de sacar roja o azul?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Igualmente probables', ['Es mucho más probable sacar roja', 'Es imposible sacar azul', 'Es seguro que saldrá roja']),
          correctAnswer: 'Igualmente probables',
          explanation: `Al haber la misma cantidad (${n} de cada color), ambos resultados son igualmente probables.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Eventos Igualmente Probables',
        };
      } else {
        const freqs = [randInt(5, 11), randInt(4, 9), randInt(3, 8), randInt(6, 12)];
        const faces = ['Cara 1', 'Cara 2', 'Cara 3', 'Cara 4'];
        const idx = absV % 4;
        return {
          id: qId,
          prompt: `Al lanzar un dado especial de 4 caras varias veces se registraron estos resultados en la tabla. ¿Cuántas veces salió "${faces[idx]}"?`,
          visualType: 'table_data',
          visualData: { title: 'Registro de Lanzamientos', headers: ['Resultado', 'Frecuencia'], rows: faces.map((f, i) => [f, String(freqs[i])]) },
          questionType: 'numeric',
          correctAnswer: String(freqs[idx]),
          explanation: `Según la tabla de registro experimental, "${faces[idx]}" salió ${freqs[idx]} veces.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Tabla de Experimento Aleatorio',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const freqs = [randInt(6, 12), randInt(4, 9), randInt(5, 11), randInt(7, 13)];
        const cols = ['Rojo', 'Azul', 'Verde', 'Amarillo'];
        const total = freqs.reduce((a, b) => a + b, 0);
        return {
          id: qId,
          prompt: `Un curso giró una ruleta y anotó los resultados en la tabla. ¿Cuántas veces giraron la ruleta EN TOTAL?`,
          visualType: 'table_data',
          visualData: { title: 'Registro de Ruleta', headers: ['Color', 'Cantidad de giros'], rows: cols.map((c, i) => [c, String(freqs[i])]) },
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `Sumamos los resultados del experimento: ${freqs.join(' + ')} = ${total} giros.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Total de Ensayos en Tabla',
        };
      } else if (sub === 1) {
        const r = randInt(5, 8);
        const a = randInt(2, 4);
        const vCount = 1;
        return {
          id: qId,
          prompt: `En una caja hay ${r} tarjetas rojas, ${a} azules y ${vCount} verde. Al sacar una al azar, ¿qué resultado es MENOS PROBABLE?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Tarjeta verde', ['Tarjeta roja', 'Tarjeta azul', 'Cualquiera es imposible']),
          correctAnswer: 'Tarjeta verde',
          explanation: `La tarjeta verde solo aparece ${vCount} vez, menos que azul (${a}) y rojo (${r}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Eventos Menos Probables',
        };
      } else {
        const fNums = shuffle([4, 7, 10, 14]);
        const labels = ['Cara (C)', 'Sello (S)', 'Borde', 'Nulo'];
        const barItems = [
          { label: 'Lanzamiento 1', value: fNums[0] },
          { label: 'Lanzamiento 2', value: fNums[1] },
          { label: 'Lanzamiento 3', value: fNums[2] },
          { label: 'Lanzamiento 4', value: fNums[3] },
        ];
        void labels;
        const maxVal = Math.max(...fNums);
        const minVal = Math.min(...fNums);
        return {
          id: qId,
          prompt: `El gráfico muestra las frecuencias de cuatro eventos observados en un juego con dados. ¿Cuál es la diferencia entre el resultado que salió MÁS veces y el que salió MENOS veces?`,
          visualType: 'bar_chart',
          visualData: { title: 'Frecuencia de Resultados', unit: 'veces', items: barItems },
          questionType: 'numeric',
          correctAnswer: String(maxVal - minVal),
          explanation: `${maxVal} − ${minVal} = ${maxVal - minVal} veces de diferencia.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Resultados en Gráfico',
        };
      }
    } else {
      if (sub === 0) {
        const eventType = absV % 2 === 0;
        return {
          id: qId,
          prompt: eventType
            ? 'Al lanzar un dado común de 6 caras (1 al 6), ¿cómo se clasifica el evento "obtener un número menor que 7"?'
            : 'Al lanzar un dado común de 6 caras (1 al 6), ¿cómo se clasifica el evento "obtener un número mayor que 8"?',
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            eventType ? 'Evento seguro (ocurre siempre)' : 'Evento imposible (nunca ocurre)',
            ['Evento poco probable', 'Igualmente probable', eventType ? 'Evento imposible' : 'Evento seguro']
          ),
          correctAnswer: eventType ? 'Evento seguro (ocurre siempre)' : 'Evento imposible (nunca ocurre)',
          explanation: eventType
            ? 'Todas las caras del 1 al 6 son menores que 7, por lo tanto siempre ocurre.'
            : 'Ninguna cara de un dado del 1 al 6 es mayor que 8, por lo que es imposible.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Eventos Seguros e Imposibles',
        };
      } else if (sub === 1) {
        const totalT = randChoice([40, 50, 60]);
        const f1 = randInt(8, 12);
        const f2 = randInt(9, 14);
        const f3 = randInt(7, 11);
        const f4 = totalT - (f1 + f2 + f3);
        const rows = [
          ['Rojo', String(f1)],
          ['Azul', String(f2)],
          ['Verde', String(f3)],
          ['Amarillo', '?'],
        ];
        return {
          id: qId,
          prompt: `Se giró una ruleta ${totalT} veces y los datos quedaron en la tabla. ¿Cuántas veces salió "Amarillo"?`,
          visualType: 'table_data',
          visualData: { title: `Experimento con Ruleta (${totalT} giros)`, headers: ['Color', 'Frecuencia'], rows },
          questionType: 'numeric',
          correctAnswer: String(f4),
          explanation: `${totalT} − (${f1} + ${f2} + ${f3}) = ${f4} veces salió Amarillo.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Dato Faltante en Experimento',
        };
      } else {
        const g1 = randInt(10, 18);
        const g2 = randInt(3, 6);
        const g3 = randInt(2, 5);
        const total = g1 + g2 + g3;
        return {
          id: qId,
          prompt: `Tras repetir ${total} extracciones con reposición de una tómbola, salió bola Dorada ${g1} veces, Plateada ${g2} y Blanca ${g3}. ¿Qué se deduce sobre las bolas dentro de la tómbola?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Es muy probable que haya muchas más bolas doradas que plateadas o blancas', [
            'Seguro no hay ninguna bola blanca',
            'Hay exactamente igual cantidad de los tres colores',
            'Es imposible volver a sacar una bola dorada',
          ]),
          correctAnswer: 'Es muy probable que haya muchas más bolas doradas que plateadas o blancas',
          explanation: `Al salir ${g1} de ${total} veces, la evidencia experimental indica mayor cantidad de bolas doradas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Inferencia desde Tabla',
        };
      }
    }
  },

  // =========================================================
  // 5° BÁSICO DATOS: OA 23 (SOLO promedio), OA 24, OA 25, OA 27
  // =========================================================
  '5_basico::OA 23': (level, oa, qId, v) => {
    // STRICT: SOLO promedio (media aritmética) - sin moda ni mediana
    const absV = Math.abs(v);
    const name = randChoice(CHILEAN_NAMES);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const mean = randInt(5, 18);
        const d1 = randInt(1, 3);
        const d2 = randInt(1, 3);
        const nums = [mean - d1, mean + d2, mean + d1 - d2];
        const topics = ['puntajes obtenidos en 3 juegos', 'goles anotados en 3 partidos', 'páginas leídas en 3 tardes', 'puntos en 3 rondas'];
        return {
          id: qId,
          prompt: `Calcula el PROMEDIO (media aritmética) de los ${topics[absV % topics.length]}: ${nums.join(', ')}.`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(mean),
          explanation: `Suma: ${nums.join(' + ')} = ${mean * 3}. Promedio = ${mean * 3} ÷ 3 = ${mean}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Cálculo de Promedio (3 datos)',
        };
      } else if (sub === 1) {
        const mean = randInt(10, 25);
        const d = randInt(2, 5);
        const nums = [mean - d, mean, mean + d];
        return {
          id: qId,
          prompt: `Tres amigos tienen ${nums[0]}, ${nums[1]} y ${nums[2]} láminas coleccionables. Si se reparten todas en partes iguales, ¿cuántas láminas le corresponden a cada uno (promedio)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(mean),
          explanation: `Total de láminas = ${mean * 3}. Repartidas entre 3: ${mean * 3} ÷ 3 = ${mean} (el promedio).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Promedio como Reparto Equitativo',
        };
      } else {
        const mean = randInt(6, 15);
        const nums = [mean - 2, mean + 2, mean - 1, mean + 1];
        return {
          id: qId,
          prompt: `Calcula el promedio de las temperaturas máximas (en °C) registradas durante 4 días: ${nums.join(', ')}.`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(mean),
          explanation: `(${nums.join(' + ')}) ÷ 4 = ${mean * 4} ÷ 4 = ${mean} °C.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Promedio de 4 Datos',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const mean = randInt(10, 26);
        const a = mean - randInt(3, 5);
        const b = mean + randInt(2, 4);
        const c = mean - randInt(1, 2);
        const d = 4 * mean - (a + b + c);
        const nums = [a, b, c, d];
        const ctxs = ['kg de cartón en 4 días de reciclaje', 'minutos diarios de lectura en 4 jornadas', 'kilómetros recorridos en bicicleta durante 4 días', 'vasos de agua vendidos en 4 tardes'];
        return {
          id: qId,
          prompt: `Se registraron ${nums.join(', ')} ${ctxs[absV % ctxs.length]}. ¿Cuál fue el promedio diario?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(mean),
          explanation: `(${nums.join(' + ')}) ÷ 4 = ${mean * 4} ÷ 4 = ${mean}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Promedio en Contexto',
        };
      } else if (sub === 1) {
        const mean = randInt(12, 24);
        const d1 = randInt(2, 4);
        const d2 = randInt(1, 3);
        const vals = [mean - d1, mean + d2, mean, mean + d1, mean - d2];
        const rows = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'].map((dia, i) => [dia, String(vals[i])]);
        return {
          id: qId,
          prompt: `${name} registró en la tabla la cantidad de ejercicios resueltos de lunes a viernes. ¿Cuál fue su promedio diario?`,
          visualType: 'table_data',
          visualData: { title: 'Registro semanal', headers: ['Día', 'Ejercicios'], rows },
          questionType: 'numeric',
          correctAnswer: String(mean),
          explanation: `Suma de los 5 días = ${mean * 5}. Promedio = ${mean * 5} ÷ 5 = ${mean} ejercicios diarios.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Promedio desde Tabla',
        };
      } else if (sub === 2) {
        const count = randChoice([4, 5, 6]);
        const mean = randInt(12, 22);
        return {
          id: qId,
          prompt: `Un equipo jugó ${count} partidos de básquetbol y obtuvo un promedio exacto de ${mean} puntos por partido. ¿Cuántos puntos anotó EN TOTAL en los ${count} partidos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(count * mean),
          explanation: `Suma total = Promedio × Cantidad de partidos = ${mean} × ${count} = ${count * mean} puntos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Suma Total desde Promedio',
        };
      } else {
        const m1 = randInt(14, 20);
        const m2 = m1 + randInt(2, 4);
        const g1 = [m1 - 2, m1 + 1, m1 + 1];
        const g2 = [m2 - 3, m2 + 2, m2 + 1];
        return {
          id: qId,
          prompt: `El Grupo A tuvo puntajes ${g1.join(', ')} y el Grupo B tuvo ${g2.join(', ')}. ¿En cuántos puntos supera el promedio del Grupo B al del Grupo A?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m2 - m1),
          explanation: `Promedio Grupo A = ${m1}; Promedio Grupo B = ${m2}. Diferencia = ${m2} − ${m1} = ${m2 - m1} puntos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación de Promedios',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const targetMean = randInt(6, 12);
        const a = targetMean - randInt(1, 2);
        const b = targetMean + randInt(1, 2);
        const c = targetMean - randInt(1, 3);
        const needed = targetMean * 4 - (a + b + c);
        return {
          id: qId,
          prompt: `${name} obtuvo puntajes ${a}, ${b} y ${c} en tres controles. ¿Qué puntaje debe sacar en el cuarto control para alcanzar un promedio exacto de ${targetMean}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(needed),
          explanation: `Para promedio ${targetMean} en 4 controles necesita suma ${targetMean * 4}. Lleva ${a + b + c}, le falta ${targetMean * 4} − ${a + b + c} = ${needed}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Valor Faltante para Promedio',
        };
      } else if (sub === 1) {
        const mOld = randInt(10, 18);
        const nOld = 4;
        const mNew = mOld + randChoice([1, 2, 3]);
        const fifth = (nOld + 1) * mNew - nOld * mOld;
        return {
          id: qId,
          prompt: `En 4 pruebas, ${name} tiene un promedio de ${mOld} puntos. Si rinde una quinta prueba y su promedio sube a ${mNew} puntos, ¿qué puntaje obtuvo en esa quinta prueba?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(fifth),
          explanation: `Antes sumaba 4×${mOld} = ${4 * mOld}. Ahora suma 5×${mNew} = ${5 * mNew}. Quinta prueba = ${5 * mNew} − ${4 * mOld} = ${fifth}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Nuevo Dato que Altera el Promedio',
        };
      } else if (sub === 2) {
        const target = randInt(14, 20);
        const v1 = target - 3;
        const v2 = target + 2;
        const v3 = target - 1;
        const v4 = target + 4;
        const needed = 5 * target - (v1 + v2 + v3 + v4);
        return {
          id: qId,
          prompt: `Durante 5 días una biblioteca prestó un promedio de ${target} libros diarios. Si de lunes a jueves prestó ${v1}, ${v2}, ${v3} y ${v4} libros, ¿cuántos prestó el viernes?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(needed),
          explanation: `Total de los 5 días = 5 × ${target} = ${5 * target}. Lunes a jueves = ${v1 + v2 + v3 + v4}. Viernes = ${needed}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Inferencia Semanal con Promedio',
        };
      } else {
        const m1 = randInt(12, 18);
        const extra = randInt(5, 10);
        const vals = [m1 - 2, m1 + 2, m1, m1 + extra];
        const sum = vals.reduce((acc, x) => acc + x, 0);
        const realMean = Math.round((sum / 4) * 100) / 100;
        const canClean = sum % 4 === 0;
        if (canClean) {
          return {
            id: qId,
            prompt: `Un profesor promedió 3 notas (${vals[0]}, ${vals[1]} y ${vals[2]}) obteniendo ${m1}, y luego agregó una cuarta nota (${vals[3]}). ¿Cuál es el nuevo promedio de las 4 notas?`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(sum / 4),
            explanation: `(${vals.join(' + ')}) ÷ 4 = ${sum} ÷ 4 = ${sum / 4}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 3: Recálculo de Promedio',
          };
        }
        return {
          id: qId,
          prompt: `Un entrenador calcula el promedio de 4 marcas (${vals.join(', ')}) obteniendo ${formatDec(realMean)}. Si al sumar los 4 valores un alumno escribió por error ${vals[3] + 4} en vez de ${vals[3]}, ¿en cuánto aumentó el promedio por ese error?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: '1',
          explanation: `Al sumar 4 puntos extra repartidos entre 4 datos, el promedio sube exactamente 4 ÷ 4 = 1 punto.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Análisis de Cambio en el Promedio',
        };
      }
    }
  },

  '5_basico::OA 24': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 5;
    if (sub === 0) {
      const total = randInt(6, 15);
      const colors = ['rojas', 'azules', 'verdes', 'amarillas', 'blancas'];
      const cPick = colors[Math.floor(absV / 5) % colors.length];
      const otherColor = colors[(Math.floor(absV / 5) + 2) % colors.length];
      const askImpossible = (Math.floor(absV / 5) % 2) === 1;
      const ans = askImpossible ? 'Imposible' : 'Seguro';
      return {
        id: qId,
        prompt: askImpossible
          ? `En una bolsa opaca hay SOLO ${total} bolitas ${cPick}. Al sacar una sin mirar, obtener una bolita de color ${otherColor.slice(0, -1)} es un evento:`
          : `En una bolsa opaca hay ÚNICAMENTE ${total} fichas ${cPick}. Si extraes una sin mirar, sacar una ficha de color ${cPick.slice(0, -1)} es un evento:`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(ans, ['Seguro', 'Poco posible', 'Imposible', 'Posible']),
        correctAnswer: ans,
        explanation: askImpossible
          ? `Como en la bolsa solo hay fichas ${cPick}, jamás puede salir ${otherColor.slice(0, -1)}: es Imposible.`
          : `Como todas las fichas de la bolsa son ${cPick}, ocurrirá en el 100% de los casos: es Seguro.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Seguro e Imposible en Urnas',
      };
    } else if (sub === 1) {
      const nMaj = randInt(9, 18);
      const nMin = 1;
      const pairs = [
        ['lápices azules', 'lápiz rojo'],
        ['bolitas verdes', 'bolita morada'],
        ['tarjetas blancas', 'tarjeta dorada'],
        ['fichas amarillas', 'ficha negra'],
      ];
      const [maj, minItem] = pairs[Math.floor(absV / 5) % pairs.length];
      return {
        id: qId,
        prompt: `En una caja cerrada hay ${nMaj} ${maj} y apenas ${nMin} ${minItem}. Si sacas uno al azar, ¿cómo se clasifica el evento "sacar el ${minItem}"?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions('Poco posible', ['Seguro', 'Imposible', 'Muy posible']),
        correctAnswer: 'Poco posible',
        explanation: `Solo hay 1 caso favorable entre ${nMaj + 1} opciones, por lo que puede ocurrir pero es Poco posible.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Eventos Poco Posibles',
      };
    } else if (sub === 2) {
      const nMaj = randInt(10, 20);
      const nMin = randInt(1, 2);
      return {
        id: qId,
        prompt: `Una tómbola contiene ${nMaj} boletos ganadores y solo ${nMin} boleto(s) en blanco. Al extraer uno al azar, ¿qué grado de posibilidad tiene sacar un boleto ganador?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions('Muy posible (bastante probable)', ['Imposible', 'Poco posible', 'Seguro al 100%']),
        correctAnswer: 'Muy posible (bastante probable)',
        explanation: `Casi todos los boletos (${nMaj} de ${nMaj + nMin}) son ganadores, aunque no es Seguro porque hay ${nMin} en blanco.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Eventos Muy Posibles vs Seguros',
      };
    } else if (sub === 3) {
      const diceConds = [
        { desc: `un número MENOR QUE ${randChoice([7, 8, 10])}`, ans: 'Seguro', exp: 'Todos los números del 1 al 6 cumplen esa condición.' },
        { desc: `el número ${randChoice([7, 8, 9, 12])}`, ans: 'Imposible', exp: 'Un dado común solo tiene caras del 1 al 6.' },
        { desc: `un número MAYOR QUE 0`, ans: 'Seguro', exp: 'Cualquier cara (1, 2, 3, 4, 5 o 6) es mayor que cero.' },
        { desc: `un número NEGATIVO`, ans: 'Imposible', exp: 'Ninguna cara del dado común es negativa.' },
        { desc: `el número ${randInt(1, 6)} en un solo lanzamiento`, ans: 'Poco posible', exp: 'Solo 1 de las 6 caras coincide con ese número.' },
      ];
      const dc = diceConds[Math.floor(absV / 5) % diceConds.length];
      return {
        id: qId,
        prompt: `Al lanzar un dado común de 6 caras (numerado del 1 al 6), obtener ${dc.desc} es un evento:`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(dc.ans, ['Seguro', 'Imposible', 'Poco posible', 'Muy posible']),
        correctAnswer: dc.ans,
        explanation: dc.exp,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Posibilidad de Ocurrencia con Dado',
      };
    } else {
      const maxCard = randChoice([8, 10, 12, 15]);
      const pick = randInt(1, maxCard);
      const scenarios = [
        { q: `En un mazo con tarjetas numeradas del 1 al ${maxCard}, sacar la tarjeta con el número ${pick} es un evento:`, ans: 'Posible (poco posible)', opts: ['Seguro', 'Imposible', 'Casi seguro'], exp: `Existe 1 tarjeta entre ${maxCard}, así que es posible (poco posible).` },
        { q: `En un mazo con tarjetas numeradas del 1 al ${maxCard}, sacar un número de tres cifras es un evento:`, ans: 'Imposible', opts: ['Seguro', 'Posible', 'Poco posible'], exp: `Ninguna tarjeta entre 1 y ${maxCard} tiene tres cifras.` },
        { q: `En una ruleta con todos sus ${maxCard} sectores pintados de azul, caer en azul al girar es un evento:`, ans: 'Seguro', opts: ['Imposible', 'Poco posible', 'Medianamente posible'], exp: 'Todos los sectores son azules, por lo que siempre caerá en azul.' },
      ];
      const s = scenarios[Math.floor(absV / 5) % scenarios.length];
      return {
        id: qId,
        prompt: s.q,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(s.ans, s.opts),
        correctAnswer: s.ans,
        explanation: s.exp,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Clasificación de Eventos Aleatorios',
      };
    }
  },

  '5_basico::OA 25': (level, oa, qId, v) => {
    // STRICT: Comparación cualitativa de probabilidades (seguro, posible, imposible, más/menos/igualmente probable)
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const sub = absV % 4;
    if (level === 'facil') {
      if (sub === 0) {
        const r = randInt(6, 15);
        const b = randInt(1, 4);
        const g = randInt(1, 4);
        return {
          id: qId,
          prompt: `En una caja cerrada hay ${r} fichas rojas, ${b} azules y ${g} verdes de igual tamaño. Al sacar una al azar, ¿qué color es MÁS PROBABLE que salga?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Ficha roja', ['Ficha azul', 'Ficha verde', 'Todas tienen la misma posibilidad']),
          correctAnswer: 'Ficha roja',
          explanation: `Hay más fichas rojas (${r}) que azules (${b}) o verdes (${g}), por eso es más probable.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Evento Más Probable',
        };
      } else if (sub === 1) {
        const n1 = randInt(5, 12);
        const n2 = randInt(1, 3);
        const onlyColor = randChoice(['amarillas', 'moradas', 'blancas', 'naranjas']);
        return {
          id: qId,
          prompt: `${name} tiene una bolsa con ${n1} bolitas ${onlyColor} y ${n2} verdes. Si saca una bolita roja de esa bolsa, ese evento es:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Imposible', ['Seguro', 'Muy probable', 'Igualmente probable']),
          correctAnswer: 'Imposible',
          explanation: `No hay ninguna bolita roja en la bolsa, por lo que sacarla es un evento imposible.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Evento Imposible',
        };
      } else if (sub === 2) {
        const k = randInt(5, 20);
        const color = randChoice(['verdes', 'rojas', 'azules', 'celestes']);
        return {
          id: qId,
          prompt: `Una urna contiene ÚNICAMENTE ${k} pelotitas ${color}. Si ${name} saca una sin mirar, ¿cómo se describe el suceso de sacar una pelotita ${color}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Seguro', ['Imposible', 'Poco probable', 'Menos probable']),
          correctAnswer: 'Seguro',
          explanation: `Como todas las ${k} pelotitas son ${color}, siempre saldrá ese color: es un evento seguro.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Evento Seguro',
        };
      } else {
        const a = randInt(6, 14);
        const b = randInt(6, 14);
        const minC = Math.min(a, b);
        return {
          id: qId,
          prompt: `En una tómbola hay ${a} boletos amarillos, ${b} boletos azules y solamente 1 boleto blanco. ¿Cuál color es MENOS PROBABLE de extraer al azar?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Boleto blanco', ['Boleto amarillo', 'Boleto azul', 'Todos son igualmente probables']),
          correctAnswer: 'Boleto blanco',
          explanation: `Solo hay 1 boleto blanco frente a ${a} y ${b} de los otros colores (y ${minC} > 1).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Evento Menos Probable',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const k = randInt(4, 15);
        return {
          id: qId,
          prompt: `Una bolsa tiene exactamente ${k} fichas rojas y ${k} fichas azules idénticas al tacto. Al sacar una ficha al azar, ¿qué ocurre entre ambos colores?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Son igualmente probables', ['Es más probable la roja', 'Es imposible sacar azul', 'Es seguro sacar roja']),
          correctAnswer: 'Son igualmente probables',
          explanation: `Al haber igual cantidad (${k} y ${k}), ambos resultados son igualmente probables.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Igualmente Probable',
        };
      } else if (sub === 1) {
        const sRojo = randInt(4, 7);
        const sAzul = randInt(1, 3);
        const total = sRojo + sAzul;
        return {
          id: qId,
          prompt: `${name} gira una ruleta dividida en ${total} sectores iguales: ${sRojo} rojos y ${sAzul} azules. ¿Cuál afirmación describe correctamente la posibilidad de caer en azul?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Es posible, pero menos probable que caer en rojo', [
            'Es imposible caer en azul',
            'Es seguro que caerá en azul',
            'Es igualmente probable que caer en rojo',
          ]),
          correctAnswer: 'Es posible, pero menos probable que caer en rojo',
          explanation: `Azul tiene ${sAzul} sectores frente a ${sRojo} de rojo: es posible pero menos probable.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación en Ruletas',
        };
      } else if (sub === 2) {
        const caras = randInt(2, 5);
        return {
          id: qId,
          prompt: `En un dado común de 6 caras (1 al 6), al lanzar una vez, ¿qué suceso es MÁS probable: obtener un número menor o igual que ${caras} o sacar exactamente el 6?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Sacar un número entre 1 y ${caras} (${caras} opciones)`, [
            'Sacar solamente el número 6 (1 opción)',
            'Sacar un número mayor que 6 (imposible)',
            'Ambos tienen exactamente la misma posibilidad',
          ]),
          correctAnswer: `Sacar un número entre 1 y ${caras} (${caras} opciones)`,
          explanation: `Tiene ${caras} resultados favorables frente a 1 resultado favorable para sacar 6.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar en Dados',
        };
      } else {
        const a = randInt(3, 8);
        const b = a + randInt(2, 6);
        return {
          id: qId,
          prompt: `Una urna tiene ${a} tarjetas con estrella y ${b} tarjetas con luna. ¿Cuántas tarjetas con estrella debe AGREGAR ${name} para que ambos tipos sean igualmente probables?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(b - a),
          explanation: `Para que haya ${b} de cada una (igualmente probables), faltan ${b} − ${a} = ${b - a} tarjetas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Igualar Posibilidades',
        };
      }
    } else {
      if (sub === 0) {
        const rA = randInt(5, 9);
        const bA = randInt(2, 4);
        const rB = randInt(2, 4);
        const bB = randInt(6, 10);
        return {
          id: qId,
          prompt: `La Caja 1 tiene ${rA} fichas rojas y ${bA} azules. La Caja 2 tiene ${rB} rojas y ${bB} azules. Si ${name} quiere sacar una ficha ROJA al primer intento, ¿qué caja le conviene elegir?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('La Caja 1, porque tiene mayoría de fichas rojas', [
            'La Caja 2, porque tiene más fichas en total',
            'Cualquiera de las dos da la misma ventaja',
            'Ninguna, porque en ambas es imposible',
          ]),
          correctAnswer: 'La Caja 1, porque tiene mayoría de fichas rojas',
          explanation: `En la Caja 1 hay más rojas que azules (${rA} vs ${bA}), a diferencia de la Caja 2 (${rB} vs ${bB}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparar Experimentos',
        };
      } else if (sub === 1) {
        const parCount = 3;
        const limit = randChoice([2, 4, 5]);
        const ans = limit === 2 ? 'Obtener un número mayor que 2 (4 opciones)' : limit === 4 ? 'Obtener un número par (3 opciones: 2, 4 y 6)' : 'Obtener un número menor que 5 (4 opciones: 1, 2, 3 y 4)';
        const opt2 = limit === 2 ? 'Obtener exactamente un 1 (1 opción)' : limit === 4 ? 'Obtener un número mayor que 4 (2 opciones: 5 y 6)' : 'Obtener el número 6 (1 opción)';
        return {
          id: qId,
          prompt: `Al lanzar un dado común de 6 caras (${name}, experimento #${(absV % 15) + 1}), entre estos dos sucesos, ¿cuál tiene MAYOR posibilidad de ocurrir?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [opt2, 'Obtener el número 7 (imposible)', 'Ambos tienen exactamente 1 opción']),
          correctAnswer: ans,
          explanation: `${ans} tiene más casos favorables en un dado de 6 caras.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Casos Favorables',
        };
      } else if (sub === 2) {
        const verdes = randInt(4, 10);
        const amarillas = randInt(2, 6);
        const target = verdes + randInt(1, 5);
        return {
          id: qId,
          prompt: `Una bolsa tiene ${verdes} fichas verdes y ${amarillas} amarillas. ¿Cuántas fichas amarillas hay que agregar como MÍNIMO para que sacar amarilla sea MÁS PROBABLE que sacar verde?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(verdes + 1 - amarillas),
          explanation: `Debe haber al menos ${verdes + 1} amarillas: ${verdes + 1} − ${amarillas} = ${verdes + 1 - amarillas} fichas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Modificar Posibilidad',
        };
      } else {
        const nTotal = randInt(10, 20);
        const nBlack = randInt(2, 6);
        return {
          id: qId,
          prompt: `En una tómbola con ${nTotal} bolitas blancas y ${nBlack} negras, si sacamos una al azar, ¿qué cambio vuelve IMPOSIBLE sacar una bolita negra?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Retirar las ${nBlack} bolitas negras de la tómbola`, [
            `Agregar ${nTotal} bolitas blancas más`,
            `Dejar solo ${nBlack} bolitas blancas`,
            'Agitar la tómbola antes de sacar',
          ]),
          correctAnswer: `Retirar las ${nBlack} bolitas negras de la tómbola`,
          explanation: `Un evento solo es imposible si no queda ningún caso favorable (0 bolitas negras).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Condición de Imposibilidad',
        };
      }
    }
  },

  '5_basico::OA 27': (level, oa, qId, v) => {
    // STRICT: Diagramas de Tallo y Hojas
    const absV = Math.abs(v);
    const stemBase = randChoice([1, 2, 3, 4]);
    const pickLeaves = (minC: number, maxC: number) => {
      const c = randInt(minC, maxC);
      const arr = Array.from({ length: c }, () => randInt(0, 9)).sort((a, b) => a - b);
      return arr;
    };
    const r1 = pickLeaves(2, 4);
    const r2 = pickLeaves(3, 5);
    const r3 = pickLeaves(2, 4);
    const s1 = stemBase;
    const s2 = stemBase + 1;
    const s3 = stemBase + 2;
    const allVals = [
      ...r1.map(x => s1 * 10 + x),
      ...r2.map(x => s2 * 10 + x),
      ...r3.map(x => s3 * 10 + x),
    ];
    const rows = [
      [String(s1), r1.join('  ')],
      [String(s2), r2.join('  ')],
      [String(s3), r3.join('  ')],
    ];
    const ctxTheme = randChoice(['edades de participantes', 'puntajes en una trivia', 'minutos de lectura diaria', 'centímetros de salto']);
    const dataTag = `(${s1}|${r1.join('')}, ${s2}|${r2.join('')}, ${s3}|${r3.join('')})`;

    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        const maxVal = allVals[allVals.length - 1];
        return {
          id: qId,
          prompt: `En el diagrama de tallo y hojas sobre ${ctxTheme} ${dataTag}, ¿cuál es el DATO MAYOR registrado?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo (decenas)', 'Hojas (unidades)'], rows },
          questionType: 'numeric',
          correctAnswer: String(maxVal),
          explanation: `El mayor tallo es ${s3} y su última hoja es ${r3[r3.length - 1]}, formando ${maxVal}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Máximo en Tallo y Hojas',
        };
      } else if (sub === 1) {
        const minVal = allVals[0];
        return {
          id: qId,
          prompt: `Observa el diagrama de tallo y hojas de ${ctxTheme} ${dataTag}. ¿Cuál es el DATO MENOR de la muestra?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo (decenas)', 'Hojas (unidades)'], rows },
          questionType: 'numeric',
          correctAnswer: String(minVal),
          explanation: `El menor tallo es ${s1} y su primera hoja es ${r1[0]}, formando ${minVal}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Mínimo en Tallo y Hojas',
        };
      } else if (sub === 2) {
        const pickRow = randChoice([0, 1, 2]);
        const targetStem = pickRow === 0 ? s1 : pickRow === 1 ? s2 : s3;
        const count = rows[pickRow][1].split(/\s+/).length;
        return {
          id: qId,
          prompt: `En el diagrama de tallo y hojas ${dataTag}, ¿cuántos datos pertenecen al intervalo del TALLO ${targetStem} (decena ${targetStem * 10} a ${targetStem * 10 + 9})?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo', 'Hojas'], rows },
          questionType: 'numeric',
          correctAnswer: String(count),
          explanation: `En la fila del tallo ${targetStem} hay ${count} hojas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura por Tallo',
        };
      } else {
        const chosenLeaf = r2[Math.floor(r2.length / 2)];
        const fullNum = s2 * 10 + chosenLeaf;
        return {
          id: qId,
          prompt: `Si Tallo representa las decenas y Hoja las unidades en ${dataTag}, ¿qué número representa el tallo ${s2} unido a la hoja ${chosenLeaf}?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo', 'Hojas'], rows },
          questionType: 'numeric',
          correctAnswer: String(fullNum),
          explanation: `${s2} decenas y ${chosenLeaf} unidades forman el número ${fullNum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Interpretar Tallo y Hoja',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `¿Cuántos datos EN TOTAL están representados en este diagrama de tallo y hojas ${dataTag}?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo', 'Hojas'], rows },
          questionType: 'numeric',
          correctAnswer: String(allVals.length),
          explanation: `Sumando todas las hojas: ${r1.length} + ${r2.length} + ${r3.length} = ${allVals.length} datos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo Total de Hojas',
        };
      } else if (sub === 1) {
        const range = allVals[allVals.length - 1] - allVals[0];
        return {
          id: qId,
          prompt: `En la muestra de ${ctxTheme} ${dataTag}, ¿cuál es la diferencia (rango) entre el dato mayor y el dato menor?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo', 'Hojas'], rows },
          questionType: 'numeric',
          correctAnswer: String(range),
          explanation: `Dato mayor (${allVals[allVals.length - 1]}) − Dato menor (${allVals[0]}) = ${range}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Amplitud de Datos',
        };
      } else if (sub === 2) {
        const cut = s2 * 10;
        const countAbove = r2.length + r3.length;
        return {
          id: qId,
          prompt: `Según el diagrama de tallo y hojas ${dataTag}, ¿cuántos datos son MAYORES O IGUALES que ${cut}?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo', 'Hojas'], rows },
          questionType: 'numeric',
          correctAnswer: String(countAbove),
          explanation: `Los valores >= ${cut} corresponden a los tallos ${s2} y ${s3}: ${r2.length} + ${r3.length} = ${countAbove} datos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo Acumulado',
        };
      } else {
        const targetS = r2.length >= r1.length && r2.length >= r3.length ? s2 : r1.length >= r3.length ? s1 : s3;
        return {
          id: qId,
          prompt: `En el diagrama ${dataTag} sobre ${ctxTheme}, ¿qué TALLO (decena) concentra una cantidad de ${Math.max(r1.length, r2.length, r3.length)} datos (el grupo más numeroso)?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo', 'Hojas'], rows },
          questionType: 'numeric',
          correctAnswer: String(targetS),
          explanation: `El tallo ${targetS} tiene la mayor cantidad de hojas (${Math.max(r1.length, r2.length, r3.length)}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Concentración de Datos',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const minVal = allVals[0];
        return {
          id: qId,
          prompt: `En este registro de ${ctxTheme} ${dataTag}, ¿cuál es el DATO MENOR de toda la muestra?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo', 'Hojas'], rows },
          questionType: 'numeric',
          correctAnswer: String(minVal),
          explanation: `El tallo menor es ${s1} con primera hoja ${r1[0]} → ${minVal}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Mínimo de la Muestra',
        };
      } else if (sub === 1) {
        const cut = s2 * 10 + 5;
        const below = allVals.filter(x => x < cut).length;
        return {
          id: qId,
          prompt: `Para clasificar en un taller con ${ctxTheme} ${dataTag}, pasan al grupo inicial quienes tienen menos de ${cut}. ¿Cuántos datos son menores que ${cut}?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo', 'Hojas'], rows },
          questionType: 'numeric',
          correctAnswer: String(below),
          explanation: `Contando los valores menores que ${cut} en la lista ordenada [${allVals.join(', ')}], hay ${below}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Filtrado en Tallo y Hojas',
        };
      } else if (sub === 2) {
        const midIdx = Math.floor(allVals.length / 2);
        const targetVal = allVals[midIdx];
        const ordPos = midIdx + 1;
        return {
          id: qId,
          prompt: `Si ordenamos los ${allVals.length} datos de menor a mayor en el diagrama ${dataTag}, ¿qué valor ocupa exactamente el ${ordPos}° lugar?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo', 'Hojas'], rows },
          questionType: 'numeric',
          correctAnswer: String(targetVal),
          explanation: `Datos ordenados: ${allVals.join(', ')}. El ${ordPos}° dato es ${targetVal}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Ordenamiento desde Diagrama',
        };
      } else {
        const twoHighestSum = allVals[allVals.length - 1] + allVals[allVals.length - 2];
        return {
          id: qId,
          prompt: `En los datos de ${ctxTheme} ${dataTag}, ¿cuánto suman los DOS valores más altos registrados en el diagrama?`,
          visualType: 'table_data',
          visualData: { title: `Tallo y Hojas: ${ctxTheme}`, headers: ['Tallo', 'Hojas'], rows },
          questionType: 'numeric',
          correctAnswer: String(twoHighestSum),
          explanation: `Los dos valores mayores son ${allVals[allVals.length - 2]} y ${allVals[allVals.length - 1]}: suman ${twoHighestSum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Suma de Valores Altos',
        };
      }
    }
  },

  // =========================================================
  // 6° BÁSICO DATOS: OA 22, OA 23
  // =========================================================
  '6_basico::OA 22': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const higherB = absV % 2 === 0;
    const mkSet = (lowBase: number) => [
      lowBase + randInt(1, 4),
      lowBase + randInt(5, 9),
      lowBase + 10 + randInt(1, 5),
      lowBase + 10 + randInt(6, 9),
      lowBase + 20 + randInt(0, 6),
    ].sort((a, b) => a - b);
    const gA = higherB ? mkSet(10) : mkSet(20);
    const gB = higherB ? mkSet(20) : mkSet(10);
    const minVal = Math.min(...gA, ...gB);
    const maxVal = Math.max(...gA, ...gB);
    const stems = [1, 2, 3, 4];
    const rows = stems.map(s => [
      String(s),
      gA.filter(x => Math.floor(x / 10) === s).map(x => x % 10).join(' ') || '-',
      gB.filter(x => Math.floor(x / 10) === s).map(x => x % 10).join(' ') || '-',
    ]).filter(r => r[1] !== '-' || r[2] !== '-');
    const tag = `(6°A: ${gA.join(', ')} | 6°B: ${gB.join(', ')})`;

    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        const winCourse = higherB ? '6°B' : '6°A';
        const loseCourse = higherB ? '6°A' : '6°B';
        const ansTxt = `${winCourse} (sus datos se concentran en tallos mayores)`;
        return {
          id: qId,
          prompt: `En el diagrama de tallo y hojas comparativo ${tag}, ¿qué curso obtuvo puntajes MÁS ALTOS en general?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación 6°A vs 6°B (Tallo y Hojas)', headers: ['Tallo', 'Hojas 6°A', 'Hojas 6°B'], rows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ansTxt, [
            `${loseCourse} (sus datos se concentran en tallos mayores)`,
            'Ambos cursos tienen exactamente la misma distribución',
            'No se puede comparar usando tallo y hojas',
          ]),
          correctAnswer: ansTxt,
          explanation: `Al observar los tallos superiores, ${winCourse} concentra valores más altos (${Math.max(...(higherB ? gB : gA))}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Comparar Distribuciones',
        };
      } else if (sub === 1) {
        const askA = absV % 8 < 4;
        const targetArr = askA ? gA : gB;
        const cLabel = askA ? '6°A' : '6°B';
        return {
          id: qId,
          prompt: `Observando el diagrama comparativo ${tag}, ¿cuál es el puntaje MÍNIMO obtenido en el ${cLabel}?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación 6°A vs 6°B (Tallo y Hojas)', headers: ['Tallo', 'Hojas 6°A', 'Hojas 6°B'], rows },
          questionType: 'numeric',
          correctAnswer: String(targetArr[0]),
          explanation: `El primer dato del ${cLabel} (menor tallo y menor hoja) es ${targetArr[0]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Mínimo por Grupo',
        };
      } else if (sub === 2) {
        const targetStem = randChoice([2, 3]);
        const askB = absV % 3 === 0;
        const arr = askB ? gB : gA;
        const cnt = arr.filter(x => Math.floor(x / 10) === targetStem).length;
        return {
          id: qId,
          prompt: `En la comparación ${tag}, ¿cuántos estudiantes del ${askB ? '6°B' : '6°A'} están en el tallo ${targetStem} (${targetStem * 10} a ${targetStem * 10 + 9} puntos)?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación 6°A vs 6°B (Tallo y Hojas)', headers: ['Tallo', 'Hojas 6°A', 'Hojas 6°B'], rows },
          questionType: 'numeric',
          correctAnswer: String(cnt),
          explanation: `Contando las hojas del tallo ${targetStem} para ${askB ? '6°B' : '6°A'} hay ${cnt}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Frecuencia en Tallo',
        };
      } else {
        const dotA = [randInt(1, 4), randInt(2, 5), randInt(1, 3)];
        const dotB = [randInt(2, 5), randInt(1, 4), randInt(2, 5)];
        const sumA = dotA[0] + dotA[1] + dotA[2];
        const sumB = dotB[0] + dotB[1] + dotB[2];
        const askCourse = absV % 5 === 0 ? '6°A' : '6°B';
        return {
          id: qId,
          prompt: `En un diagrama de puntos doble sobre libros leídos ([1, 2, 3 libros]: 6°A tiene ${dotA.join('-')} puntos y 6°B tiene ${dotB.join('-')} puntos), ¿cuántos datos totales hay en el ${askCourse}?`,
          visualType: 'table_data',
          visualData: {
            title: 'Diagrama de Puntos Comparativo',
            headers: ['Libros', '6°A (puntos)', '6°B (puntos)'],
            rows: [
              ['1 libro', '●'.repeat(dotA[0]), '●'.repeat(dotB[0])],
              ['2 libros', '●'.repeat(dotA[1]), '●'.repeat(dotB[1])],
              ['3 libros', '●'.repeat(dotA[2]), '●'.repeat(dotB[2])],
            ],
          },
          questionType: 'numeric',
          correctAnswer: String(askCourse === '6°A' ? sumA : sumB),
          explanation: `Sumando los puntos del ${askCourse}: ${askCourse === '6°A' ? sumA : sumB} datos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Diagrama de Puntos Doble',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const askA = absV % 8 < 4;
        const maxC = Math.max(...(askA ? gA : gB));
        return {
          id: qId,
          prompt: `Observando el diagrama de tallo y hojas comparativo ${tag}, ¿cuál fue el puntaje MÁXIMO alcanzado en el ${askA ? '6°A' : '6°B'}?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación 6°A vs 6°B (Tallo y Hojas)', headers: ['Tallo', 'Hojas 6°A', 'Hojas 6°B'], rows },
          questionType: 'numeric',
          correctAnswer: String(maxC),
          explanation: `En la columna del ${askA ? '6°A' : '6°B'}, el mayor valor es ${maxC}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Extremos en Tallo y Hojas',
        };
      } else if (sub === 1) {
        const diffMax = Math.abs(Math.max(...gA) - Math.max(...gB));
        return {
          id: qId,
          prompt: `En el diagrama comparativo ${tag}, ¿cuál es la DIFERENCIA entre el puntaje máximo del 6°B (${Math.max(...gB)}) y el máximo del 6°A (${Math.max(...gA)})?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación 6°A vs 6°B (Tallo y Hojas)', headers: ['Tallo', 'Hojas 6°A', 'Hojas 6°B'], rows },
          questionType: 'numeric',
          correctAnswer: String(diffMax),
          explanation: `|${Math.max(...gB)} − ${Math.max(...gA)}| = ${diffMax} puntos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Brecha entre Cursos',
        };
      } else if (sub === 2) {
        const cut = 25;
        const cA = gA.filter(x => x >= cut).length;
        const cB = gB.filter(x => x >= cut).length;
        return {
          id: qId,
          prompt: `Considerando ambos cursos juntos en ${tag}, ¿cuántos estudiantes obtuvieron ${cut} puntos O MÁS?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación 6°A vs 6°B (Tallo y Hojas)', headers: ['Tallo', 'Hojas 6°A', 'Hojas 6°B'], rows },
          questionType: 'numeric',
          correctAnswer: String(cA + cB),
          explanation: `En 6°A hay ${cA} y en 6°B hay ${cB} valores >= ${cut}. Total: ${cA + cB}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo Conjunto',
        };
      } else {
        const rangeGlobal = maxVal - minVal;
        return {
          id: qId,
          prompt: `Entre todos los datos de 6°A y 6°B juntos (${tag}), ¿cuál es el rango total (mayor − menor)?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación 6°A vs 6°B (Tallo y Hojas)', headers: ['Tallo', 'Hojas 6°A', 'Hojas 6°B'], rows },
          questionType: 'numeric',
          correctAnswer: String(rangeGlobal),
          explanation: `Máximo global (${maxVal}) − Mínimo global (${minVal}) = ${rangeGlobal}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Dispersión Comparada',
        };
      }
    } else {
      const sub = absV % 4;
      const sumA = gA.reduce((a, b) => a + b, 0);
      const sumB = gB.reduce((a, b) => a + b, 0);
      if (sub === 0) {
        const avgA = Math.round(sumA / gA.length);
        // Make exact average by adjusting last item if needed
        const rem = sumA % gA.length;
        const gAdj = [...gA];
        if (rem !== 0) gAdj[gAdj.length - 1] += (gAdj.length - rem);
        const exactAvgA = gAdj.reduce((a, b) => a + b, 0) / gAdj.length;
        return {
          id: qId,
          prompt: `Los puntajes del 6°A en el diagrama son [${gAdj.join(', ')}] (en comparación con 6°B: [${gB.join(', ')}]). ¿Cuál es el PROMEDIO del 6°A?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación 6°A vs 6°B', headers: ['Tallo', 'Hojas 6°A', 'Hojas 6°B'], rows },
          questionType: 'numeric',
          correctAnswer: String(exactAvgA),
          explanation: `Suma = ${gAdj.reduce((a, b) => a + b, 0)} ÷ ${gAdj.length} = ${exactAvgA}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Promedio en Distribuciones',
        };
      } else if (sub === 1) {
        const medA = gA[2];
        const medB = gB[2];
        const diffMed = Math.abs(medB - medA);
        return {
          id: qId,
          prompt: `Si comparamos la MEDIANA (dato central de 5 valores ordenados) del 6°A [${gA.join(', ')}] y del 6°B [${gB.join(', ')}], ¿cuántos puntos de diferencia hay entre ambas medianas?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación 6°A vs 6°B (Tallo y Hojas)', headers: ['Tallo', 'Hojas 6°A', 'Hojas 6°B'], rows },
          questionType: 'numeric',
          correctAnswer: String(diffMed),
          explanation: `Mediana 6°A = ${medA}; Mediana 6°B = ${medB}. Diferencia: |${medB} − ${medA}| = ${diffMed}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación de Medianas',
        };
      } else if (sub === 2) {
        const rangeA = gA[gA.length - 1] - gA[0];
        const rangeB = gB[gB.length - 1] - gB[0];
        const moreDisp = rangeA > rangeB ? '6°A' : rangeB > rangeA ? '6°B' : 'Ambos igual';
        const ans = moreDisp === 'Ambos igual'
          ? 'Tienen exactamente el mismo rango (dispersión)'
          : `${moreDisp} (tiene mayor diferencia entre su máximo y mínimo)`;
        return {
          id: qId,
          prompt: `Al comparar la dispersión (rango = máximo − mínimo) entre 6°A [${gA.join(', ')}] y 6°B [${gB.join(', ')}], ¿cuál curso presenta mayor dispersión en sus datos?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación 6°A vs 6°B (Tallo y Hojas)', headers: ['Tallo', 'Hojas 6°A', 'Hojas 6°B'], rows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            '6°A (tiene mayor diferencia entre su máximo y mínimo)',
            '6°B (tiene mayor diferencia entre su máximo y mínimo)',
            'Tienen exactamente el mismo rango (dispersión)',
            'No es posible calcular el rango',
          ]),
          correctAnswer: ans,
          explanation: `Rango 6°A = ${rangeA}; Rango 6°B = ${rangeB}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Dispersión Comparativa',
        };
      } else {
        const diffTotals = Math.abs(sumB - sumA);
        return {
          id: qId,
          prompt: `Si sumamos todos los puntajes obtenidos por el 6°A [${gA.join(', ')}] y todos los del 6°B [${gB.join(', ')}], ¿por cuántos puntos totales supera un curso al otro?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación 6°A vs 6°B (Tallo y Hojas)', headers: ['Tallo', 'Hojas 6°A', 'Hojas 6°B'], rows },
          questionType: 'numeric',
          correctAnswer: String(diffTotals),
          explanation: `Suma 6°A = ${sumA}, Suma 6°B = ${sumB}. Diferencia = ${diffTotals} puntos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Suma Comparada',
        };
      }
    }
  },

  '6_basico::OA 23': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        const trialsSmall = randChoice([8, 10, 12, 16]);
        const hitsSmall = randInt(Math.ceil(trialsSmall * 0.6), trialsSmall - 1);
        const targetTrials = randChoice([2000, 3000, 5000]);
        return {
          id: qId,
          prompt: `Si lanzas una moneda equilibrada ${trialsSmall} veces, puede salir cara ${hitsSmall} veces; pero si la lanzas ${targetTrials.toLocaleString('es-CL')} veces, ¿hacia qué proporción se estabiliza el resultado de caras?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Cercana a 1/2 (50%), estabilizándose la tendencia', [
            `Siempre seguirá siendo exactamente ${hitsSmall} de cada ${trialsSmall}`,
            'Bajará progresivamente hasta 0% de caras',
            'Llegará necesariamente al 100% de caras',
          ]),
          correctAnswer: 'Cercana a 1/2 (50%), estabilizándose la tendencia',
          explanation: 'Al repetir muchas veces un experimento aleatorio equilibrado, la proporción tiende a estabilizarse cerca de la mitad (50%).',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Tendencia en Experimentos',
        };
      } else if (sub === 1) {
        const sectores = randChoice([4, 5, 8, 10]);
        const pct = Math.round((1 / sectores) * 1000) / 10;
        const pctTxt = formatDec(pct);
        const turns = randChoice([2000, 4000, 5000]);
        return {
          id: qId,
          prompt: `Una ruleta equilibrada tiene ${sectores} sectores iguales de distintos colores. Si se gira ${turns.toLocaleString('es-CL')} veces, ¿alrededor de qué porcentaje se espera que caiga en uno de los colores?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            `Cerca del ${pctTxt}% (1 de cada ${sectores} giros)`,
            ['Siempre exactamente 0%', 'Cerca del 90% sin importar los sectores', 'El porcentaje cambia al azar entre 1% y 99% cada vez'],
            ['Cerca del 50% en todos los colores a la vez']
          ),
          correctAnswer: `Cerca del ${pctTxt}% (1 de cada ${sectores} giros)`,
          explanation: `Al ser ${sectores} sectores iguales, la tendencia a largo plazo se estabiliza cerca de 1/${sectores} (${pctTxt}%).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Tendencia en Ruletas',
        };
      } else if (sub === 2) {
        const caras = randChoice([4, 6, 8, 12]);
        const expName = `lanzar un dado equilibrado de ${caras} caras`;
        const trials = caras * 1000;
        return {
          id: qId,
          prompt: `Al repetir "${expName}" ${trials.toLocaleString('es-CL')} veces, ¿cómo tienden a repartirse las frecuencias de los números del 1 al ${caras}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Tienden a igualarse cerca de 1/${caras} cada número`, [
            `El número ${caras} siempre sale el doble que el número 1`,
            'Los números pares dejan de salir después de 1.000 ensayos',
            'Solo sale un mismo número en casi todos los ensayos',
          ]),
          correctAnswer: `Tienden a igualarse cerca de 1/${caras} cada número`,
          explanation: `En un experimento justo con ${caras} resultados equiprobables, con muchas repeticiones cada resultado se acerca a 1/${caras} del total.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Equilibrio a Largo Plazo',
        };
      } else {
        const expCases = [
          { n: 1000, hits: randInt(485, 515), item: 'cara en una moneda', theo: '50%' },
          { n: 1200, hits: randInt(585, 615), item: 'número par en un dado común', theo: '50%' },
          { n: 800, hits: randInt(190, 210), item: 'color verde en una ruleta de 4 colores iguales', theo: '25%' },
        ];
        const ec = expCases[Math.floor(absV / 4) % expCases.length];
        return {
          id: qId,
          prompt: `En ${ec.n.toLocaleString('es-CL')} repeticiones se observó "${ec.item}" un total de ${ec.hits} veces. ¿Qué concluyes sobre la tendencia al aumentar las repeticiones?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`La proporción observada se estabiliza muy cerca del ${ec.theo}`, [
            'La proporción varía cada vez más lejos del valor teórico',
            'Siempre da exactamente 100% después de mil ensayos',
            'No hay ninguna regularidad posible en juegos de azar',
          ]),
          correctAnswer: `La proporción observada se estabiliza muy cerca del ${ec.theo}`,
          explanation: `${ec.hits} de ${ec.n} es muy cercano al ${ec.theo}, mostrando estabilización con muchas repeticiones.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Estabilización Observada',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      const pairs: Array<[number, number]> = [
        [20, 35], [25, 28], [40, 45], [50, 36], [50, 62],
        [100, 27], [100, 58], [200, 35], [200, 65],
      ];
      const [n, pct] = pairs[absV % pairs.length];
      const hits = (n * pct) / 100;
      const ctxs = [
        `al girar una ruleta cayó en verde ${hits} veces`,
        `al lanzar un dado equilibrado salió un número par ${hits} veces`,
        `al sacar una bolita con reposición salió roja ${hits} veces`,
        `al lanzar una moneda salió cara ${hits} veces`,
      ];
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En un experimento repetido ${n} veces, ${ctxs[absV % ctxs.length]}. ¿Qué porcentaje de las veces ocurrió ese resultado (sin escribir %)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(pct),
          explanation: `(${hits} ÷ ${n}) × 100 = ${pct}%.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Porcentaje en Experimentos',
        };
      } else if (sub === 1) {
        const fracPairs = [
          { n: 40, hits: 10, f: '1/4' },
          { n: 50, hits: 25, f: '1/2' },
          { n: 60, hits: 20, f: '1/3' },
          { n: 50, hits: 10, f: '1/5' },
          { n: 80, hits: 60, f: '3/4' },
        ];
        const fp = fracPairs[absV % fracPairs.length];
        return {
          id: qId,
          prompt: `Tras repetir ${fp.n} lanzamientos en un juego, se registró el éxito ${fp.hits} veces. ¿Qué fracción simplificada representa esa frecuencia relativa?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(fp.f, ['1/6', '2/5', '3/5', '1/8', '2/3']),
          correctAnswer: fp.f,
          explanation: `La frecuencia relativa es ${fp.hits}/${fp.n}, que simplificada equivale a ${fp.f}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Frecuencia Relativa en Fracción',
        };
      } else {
        const totalEnsayos = randChoice([40, 50, 80, 100, 150, 200]);
        const blueHits = randInt(Math.floor(totalEnsayos * 0.2), Math.floor(totalEnsayos * 0.7));
        const redHits = totalEnsayos - blueHits;
        return {
          id: qId,
          prompt: `En ${totalEnsayos} repeticiones de sacar una ficha con reposición, salió azul ${blueHits} veces y roja el resto. ¿Cuántas veces salió ficha roja?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(redHits),
          explanation: `${totalEnsayos} − ${blueHits} = ${redHits} veces.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Complemento Experimental',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const finalPct = randChoice([49, 50, 51]);
        const c1 = randInt(12, 17);
        const c2 = randInt(44, 56);
        const c3 = finalPct * 10 + randInt(-6, 6);
        const rows = [
          ['20 lanzamientos', String(c1), `${c1 * 5}%`],
          ['100 lanzamientos', String(c2), `${c2}%`],
          ['1.000 lanzamientos', String(c3), `${formatDec(c3 / 10)}%`],
        ];
        return {
          id: qId,
          prompt: 'Observa la tabla de lanzamientos repetidos de una moneda. ¿Qué muestra la tendencia al aumentar el número de repeticiones?',
          visualType: 'table_data',
          visualData: { title: 'Repeticiones acumuladas', headers: ['Cantidad de ensayos', 'Caras obtenidas', '% de Caras'], rows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions('El porcentaje tiende a estabilizarse alrededor del 50%', [
            'El porcentaje aumenta sin límite hasta el 100%',
            'A mayor cantidad de ensayos, menor precisión',
            'Con 1.000 ensayos el resultado se vuelve completamente caótico',
          ]),
          correctAnswer: 'El porcentaje tiende a estabilizarse alrededor del 50%',
          explanation: 'A medida que crece el número de repeticiones, el porcentaje observado se acerca cada vez más al 50%.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Estabilización de Tendencias',
        };
      } else if (sub === 1) {
        const sectores = randChoice([4, 5, 10]);
        const nTotal = randChoice([400, 600, 800, 1000, 1200]);
        const expected = Math.round(nTotal / sectores);
        return {
          id: qId,
          prompt: `Una ruleta tiene ${sectores} sectores iguales de distintos colores. Si se repite el giro ${nTotal} veces, ¿aproximadamente cuántas veces se espera que salga el color rojo?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(expected),
          explanation: `Al haber ${sectores} sectores iguales, cada color tiende a salir 1/${sectores} del total: ${nTotal} ÷ ${sectores} = ${expected} veces.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conjetura en Experimentos',
        };
      } else if (sub === 2) {
        const trials = randChoice([500, 800, 1000, 2000]);
        const redPct = randChoice([60, 75, 80, 85]);
        const hits = (trials * redPct) / 100;
        const blueHits = trials - hits;
        return {
          id: qId,
          prompt: `Una bolsa cerrada tiene fichas rojas y azules. Tras sacar ${trials} veces una ficha con reposición, salió roja ${hits} veces y azul ${blueHits} veces. ¿Qué se puede conjeturar con certeza sobre las fichas de la bolsa?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Hay considerablemente más fichas rojas que azules en la bolsa', [
            'Hay exactamente la misma cantidad de fichas rojas y azules',
            'Solo hay fichas azules en la bolsa',
            'Es imposible que haya fichas rojas',
          ]),
          correctAnswer: 'Hay considerablemente más fichas rojas que azules en la bolsa',
          explanation: `Como el ${redPct}% de las extracciones con reposición resultó roja, hay mayor proporción de fichas rojas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Inferencia Experimental',
        };
      } else {
        const trials = randChoice([600, 1200, 1800, 2400]);
        const expected = Math.round(trials / 6);
        return {
          id: qId,
          prompt: `Si un curso lanza un dado común equilibrado ${trials} veces seguidas en una simulación, ¿alrededor de cuántas veces se espera que salga el número 6?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(expected),
          explanation: `Cada una de las 6 caras tiende a 1/6 del total: ${trials} ÷ 6 = ${expected} veces.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Frecuencia Esperada con Dado',
        };
      }
    }
  },

  // =========================================================
  // 7° BÁSICO DATOS Y PROBABILIDADES: OA 15, OA 16, OA 17, OA 18, OA 19
  // (100% estricto y separado por cada OA!)
  // =========================================================
  '7_basico::OA 15': (level, oa, qId, v) => {
    // OA 15: Población, muestra y muestreo aleatorio (estimación de características poblacionales)
    // 6-8 tipos distintos por nivel para cubrir evaluaciones de hasta 20 preguntas sin monotonía
    const absV = Math.abs(v);
    const name = randChoice(CHILEAN_NAMES);
    const nameB = CHILEAN_NAMES[(CHILEAN_NAMES.indexOf(name) + 3) % CHILEAN_NAMES.length];

    if (level === 'facil') {
      const sub = absV % 6;
      if (sub === 0) {
        const scenarios = [
          { popTxt: `${randChoice([600, 800, 950, 1200])} estudiantes de un liceo`, sampTxt: `${randChoice([60, 80, 100, 120])} estudiantes elegidos por sorteo`, topic: 'su deporte favorito', extra: 'todos los liceos de la región' },
          { popTxt: `${randChoice([8000, 12000, 15000])} habitantes de una comuna`, sampTxt: `${randChoice([250, 300, 400])} vecinos encuestados al azar`, topic: 'el cuidado de las plazas', extra: 'todos los habitantes del país' },
          { popTxt: `${randChoice([400, 500, 750])} árboles de un huerto en Azapa`, sampTxt: `${randChoice([40, 50, 60])} árboles seleccionados aleatoriamente`, topic: 'el calibre de las aceitunas', extra: 'los trabajadores del huerto' },
          { popTxt: `${randChoice([300, 450, 600])} socios de un club deportivo`, sampTxt: `${randChoice([30, 45, 50])} socios elegidos mediante tómbola`, topic: 'los horarios de entrenamiento', extra: 'los entrenadores de otros clubes' },
          { popTxt: `${randChoice([1000, 1500, 2000])} usuarios de una biblioteca pública`, sampTxt: `${randChoice([100, 150, 200])} usuarios encuestados al azar`, topic: 'su género literario preferido', extra: 'las librerías comerciales de la ciudad' },
        ];
        const s = scenarios[Math.floor(absV / 6) % scenarios.length];
        return {
          id: qId,
          prompt: `Para estudiar ${s.topic} entre los ${s.popTxt}, se encuestó a ${s.sampTxt}. ¿Cuál corresponde a la MUESTRA del estudio?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Los ${s.sampTxt}`, [
            `Los ${s.popTxt}`,
            s.extra.charAt(0).toUpperCase() + s.extra.slice(1),
            'Solo la persona que diseñó la encuesta',
          ]),
          correctAnswer: `Los ${s.sampTxt}`,
          explanation: `La población es el grupo completo (${s.popTxt}) y la muestra es el subconjunto observado (${s.sampTxt}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Identificar la Muestra',
        };
      } else if (sub === 1) {
        const scenarios = [
          { popTxt: `${randChoice([900, 1100, 1400])} alumnos de una escuela`, sampTxt: `${randChoice([90, 110, 120])} alumnos elegidos al azar`, topic: 'la calidad de las colaciones', other: 'solo los apoderados de 1° básico' },
          { popTxt: `${randChoice([2000, 3500, 5000])} viviendas de un sector`, sampTxt: `${randChoice([150, 200, 250])} viviendas sorteadas por manzana`, topic: 'el reciclaje semanal', other: 'todos los edificios públicos del país' },
          { popTxt: `${randChoice([600, 720, 840])} paquetes de galletas producidos en un turno`, sampTxt: `${randChoice([30, 40, 60])} paquetes elegidos al azar de la línea`, topic: 'el peso neto del envase', other: 'las máquinas de la fábrica vecina' },
          { popTxt: `${randChoice([480, 640, 800])} bicicletas inscritas en un ciclopaseo`, sampTxt: `${randChoice([48, 64, 80])} participantes sorteados`, topic: 'el uso de casco', other: 'los peatones que miraban el evento' },
          { popTxt: `${randChoice([1200, 1800, 2400])} pacientes atendidos en un consultorio`, sampTxt: `${randChoice([120, 150, 180])} pacientes consultados aleatoriamente`, topic: 'el tiempo de espera', other: 'el personal administrativo del hospital' },
        ];
        const s = scenarios[Math.floor(absV / 6) % scenarios.length];
        return {
          id: qId,
          prompt: `Se quiere conocer ${s.topic} en los ${s.popTxt}, para lo cual se consulta a ${s.sampTxt}. ¿Cuál es la POBLACIÓN de este estudio?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Los ${s.popTxt}`, [
            `Los ${s.sampTxt}`,
            s.other.charAt(0).toUpperCase() + s.other.slice(1),
            'La variable que se está midiendo',
          ]),
          correctAnswer: `Los ${s.popTxt}`,
          explanation: `La población corresponde al total de individuos u objetos de interés: los ${s.popTxt}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Identificar la Población',
        };
      } else if (sub === 2) {
        const cases = [
          {
            q: `Para estimar cuántas horas estudian los estudiantes de un colegio (1° a 8° básico), ${name} encuestó solo a los 15 alumnos del taller de ajedrez. ¿Por qué esta muestra NO es representativa?`,
            ans: 'Está sesgada, porque solo incluye un grupo específico y no fue elegida al azar entre todos los cursos',
            opts: ['Porque 15 es un número impar', 'Porque faltó preguntar el color favorito', 'Porque las muestras siempre deben incluir al 100% de la población'],
            exp: 'Al elegir solo al taller de ajedrez, el resto del colegio no tuvo oportunidad de ser seleccionado (muestra sesgada).',
          },
          {
            q: 'Un municipio necesita saber si los vecinos usan ciclovías. Si sortea aleatoriamente 400 direcciones repartidas por todos los barrios, ¿qué tipo de muestreo aplicó?',
            ans: 'Muestreo aleatorio y representativo de la comuna',
            opts: ['Muestreo sesgado hacia los ciclistas', 'Censo completo de toda la población', 'Muestreo por conveniencia en un solo semáforo'],
            exp: 'Sortear direcciones distribuidas en todos los barrios da probabilidad conocida de selección y evita sesgos territoriales.',
          },
          {
            q: 'Para saber qué sabor de helado prefieren los estudiantes de una escuela, se encuesta únicamente a quienes hacen fila frente al carrito de frutilla. ¿Qué problema tiene esa muestra?',
            ans: 'Presenta sesgo de selección porque ya filtró a quienes prefieren ese producto',
            opts: ['Tiene demasiada aleatoriedad', 'Incluye a toda la población escolar', 'Es imposible calcular porcentajes con encuestas'],
            exp: 'Encuestar solo a quienes están en un lugar específico distorsiona los resultados respecto al total escolar.',
          },
          {
            q: '¿Qué característica fundamental distingue a un muestreo ALEATORIO SIMPLE de una elección a dedo?',
            ans: 'Cada integrante de la población tiene la misma probabilidad de ser elegido mediante azar',
            opts: ['Solo participan los primeros 10 voluntarios que levantan la mano', 'Se descartan las respuestas que no gustan al investigador', 'Se elige únicamente al curso con mejores notas'],
            exp: 'En el muestreo aleatorio simple todos los miembros de la población tienen igual chance de resultar sorteados.',
          },
        ];
        const c = cases[Math.floor(absV / 6) % cases.length];
        return {
          id: qId,
          prompt: c.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(c.ans, c.opts),
          correctAnswer: c.ans,
          explanation: c.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Muestreo Aleatorio vs Sesgo',
        };
      } else if (sub === 3) {
        const pop = randChoice([200, 300, 400, 500, 600, 800, 1000]);
        const pct = randChoice([10, 15, 20, 25]);
        const samp = (pop * pct) / 100;
        const items = ['estudiantes de una escuela', 'viviendas de un sector', 'cajas de fruta en un packing', 'socios de un centro cultural'];
        return {
          id: qId,
          prompt: `En una población de ${pop} ${items[absV % items.length]}, se decide tomar una muestra aleatoria correspondiente exactamente al ${pct}% del total. ¿Cuántos elementos tendrá la muestra?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(samp),
          explanation: `El ${pct}% de ${pop} es (${pop} × ${pct}) ÷ 100 = ${samp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Tamaño de la Muestra',
        };
      } else if (sub === 4) {
        const defs = [
          {
            q: 'Cuando un estudio encuesta al 100% de los habitantes de un país o de todos los alumnos de una escuela sin dejar a nadie fuera, ¿cómo se llama ese procedimiento?',
            ans: 'Censo poblacional',
            opts: ['Muestreo aleatorio simple', 'Muestra sesgada', 'Estudio por conveniencia'],
            exp: 'Un censo abarca a toda la población, a diferencia de una muestra que estudia solo una parte.',
          },
          {
            q: '¿Por qué los investigadores suelen preferir trabajar con una MUESTRA aleatoria en vez de encuestar a toda una población de millones de personas?',
            ans: 'Porque ahorra tiempo y costos permitiendo estimar con buena precisión la población',
            opts: ['Porque una muestra siempre da resultados 100% exactos sin margen alguno', 'Porque es ilegal encuestar a más de 100 personas', 'Porque las muestras no requieren azar ni planificación'],
            exp: 'El muestreo aleatorio permite inferir características poblacionales de forma rápida, económica y confiable.',
          },
          {
            q: `Para estudiar las horas de sueño de todos los jóvenes de ${randChoice(['Arica', 'Valparaíso', 'Concepción', 'Temuco'])}, ¿qué constituye una UNIDAD ESTADÍSTICA o individuo de la población?`,
            ans: 'Cada joven perteneciente a esa ciudad',
            opts: ['El promedio de horas de sueño', 'El gráfico circular final', 'El porcentaje obtenido en la encuesta'],
            exp: 'Cada elemento individual que compone la población y sobre el cual se mide la variable es un individuo o unidad.',
          },
        ];
        const d = defs[Math.floor(absV / 6) % defs.length];
        return {
          id: qId,
          prompt: d.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(d.ans, d.opts),
          correctAnswer: d.ans,
          explanation: d.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Conceptos de Población y Censo',
        };
      } else {
        const samp = randChoice([40, 50, 80, 100, 120]);
        const mult = randChoice([5, 8, 10, 12]);
        const pop = samp * mult;
        const unit = randChoice(['estudiantes', 'vecinos', 'árboles', 'familias']);
        return {
          id: qId,
          prompt: `Si una población total tiene ${pop} ${unit} y se selecciona al azar 1 de cada ${mult} ${unit}, ¿de cuántos ${unit} queda formada la muestra aleatoria?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(samp),
          explanation: `${pop} ÷ ${mult} = ${samp} ${unit} seleccionados en el muestreo sistemático.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Muestreo Sistemático Simple',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 8;
      if (sub === 0) {
        const validPairs: Array<[number, number]> = [
          [20, 15], [20, 25], [20, 35], [20, 45], [20, 65], [20, 80],
          [25, 12], [25, 24], [25, 36], [25, 48], [25, 64], [25, 76],
          [40, 15], [40, 25], [40, 35], [40, 45], [40, 55], [40, 65], [40, 75],
          [50, 14], [50, 22], [50, 34], [50, 42], [50, 58], [50, 68], [50, 84],
          [80, 15], [80, 25], [80, 35], [80, 45], [80, 65], [80, 75],
          [100, 18], [100, 27], [100, 33], [100, 46], [100, 62], [100, 74],
          [200, 17], [200, 28], [200, 39], [200, 54], [200, 67],
        ];
        const [sample, pct] = validPairs[(Math.floor(absV / 8) + randInt(0, 7)) % validPairs.length];
        const fav = Math.round((sample * pct) / 100);
        const contexts = [
          { group: 'estudiantes de un liceo', action: 'declararon venir caminando a clases', popLabel: 'la población estudiantil' },
          { group: 'vecinos de una comuna', action: 'indicaron usar bicicleta al menos 3 veces por semana', popLabel: 'los habitantes de la comuna' },
          { group: 'familias de un sector', action: 'separan sus botellas plásticas para reciclar', popLabel: 'las familias del sector' },
          { group: 'alumnos de enseñanza básica', action: 'prefieren el taller de música por sobre el de teatro', popLabel: 'todo el alumnado' },
          { group: 'usuarios de una biblioteca', action: 'solicitan libros digitales además de papel', popLabel: 'los socios de la biblioteca' },
          { group: 'escolares encuestados', action: 'traen fruta fresca de colación todos los días', popLabel: 'el estudiantado del colegio' },
          { group: 'deportistas de un club', action: 'entrenan en horario de la tarde', popLabel: 'todos los socios del club' },
        ];
        const ctx = contexts[Math.floor(absV / 8) % contexts.length];
        return {
          id: qId,
          prompt: `En una muestra aleatoria de ${sample} ${ctx.group}, ${fav} ${ctx.action}. ¿Qué PORCENTAJE de ${ctx.popLabel} se estima que cumple esta característica? (Ingresa solo el número, sin %)`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(pct),
          explanation: `Proporción muestral = (${fav} ÷ ${sample}) × 100 = ${pct}%.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Estimación de % por Muestreo',
        };
      } else if (sub === 1) {
        const repBank = [
          {
            q: 'Para estimar el porcentaje de estudiantes del colegio que practican natación, ¿cuál método de muestreo es MÁS representativo y menos sesgado?',
            ans: 'Sortear al azar 10 estudiantes de la lista de cada curso del colegio',
            opts: ['Encuestar solamente a quienes están dentro de la piscina municipal', 'Preguntar únicamente al curso de 1° básico', 'Encuestar solo a los primeros 5 amigos que lleguen al kiosco'],
            exp: 'El sorteo aleatorio distribuido en todos los cursos da igual oportunidad de selección y evita sesgos.',
          },
          {
            q: 'Un centro de alumnos quiere conocer la opinión de los 900 estudiantes sobre el menú del casino. ¿Qué muestreo evita MEJOR el sesgo?',
            ans: 'Elegir por sorteo aleatorio a 90 estudiantes considerando todos los niveles de la escuela',
            opts: ['Preguntar solo a quienes se sientan en la primera mesa del comedor', 'Encuestar únicamente a los estudiantes que traen almuerzo desde su casa', 'Dejar una encuesta voluntaria solo para el equipo de fútbol'],
            exp: 'Un muestreo aleatorio por todos los niveles incluye tanto a quienes comen en el casino como a quienes no.',
          },
          {
            q: 'Una municipalidad quiere estimar qué medio de transporte usan los trabajadores de la ciudad. ¿Cuál muestra es MÁS representativa?',
            ans: 'Seleccionar al azar hogares de todos los sectores urbanos y rurales de la ciudad',
            opts: ['Entrevistar solamente a conductores detenidos en una bencinera', 'Preguntar solo a personas que esperan en una estación de tren', 'Encuestar únicamente a los vendedores de una feria de bicicletas'],
            exp: 'Sortear hogares en todos los sectores evita concentrarse en un único modo de transporte.',
          },
          {
            q: 'Para estimar las horas semanales de lectura de los jóvenes de un liceo, ¿qué procedimiento garantiza un muestreo aleatorio?',
            ans: 'Asignar un número a cada estudiante matriculado y sortear al azar 60 números',
            opts: ['Encuestar solo a los 30 estudiantes que entran a la biblioteca el lunes', 'Preguntar únicamente a quienes obtuvieron nota 7,0 en Lenguaje', 'Elegir a los estudiantes que se sientan en la primera fila de dos salas'],
            exp: 'Numerar a toda la población y sortear al azar asegura equiprobabilidad.',
          },
          {
            q: 'Una radio quiere saber qué música prefieren los habitantes de la región. ¿Cuál estrategia entrega la muestra MENOS sesgada?',
            ans: 'Realizar encuestas aleatorias en distintas comunas y rangos de edad',
            opts: ['Preguntar solo a los asistentes a un concierto de rock', 'Contar únicamente los mensajes enviados durante el programa juvenil nocturno', 'Encuestar solo a estudiantes a la salida de una facultad universitaria'],
            exp: 'Incluir distintas comunas y edades mediante azar representa a la población general.',
          },
          {
            q: 'Una biblioteca escolar desea estimar si los alumnos prefieren cómics o novelas. ¿Qué muestra resulta MÁS representativa?',
            ans: 'Elegir aleatoriamente 5 alumnos de cada curso entre 1° y 8° básico usando la lista oficial',
            opts: ['Preguntar solo a los niños que están leyendo cómics en el recreo', 'Encuestar únicamente a los alumnos de 8° básico A', 'Preguntar a 6 amigos que viven en la misma cuadra'],
            exp: 'Incluir todos los cursos mediante azar representa las preferencias de toda la escuela.',
          },
        ];
        const r = repBank[Math.floor(absV / 8) % repBank.length];
        return {
          id: qId,
          prompt: r.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(r.ans, r.opts),
          correctAnswer: r.ans,
          explanation: r.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Muestreo Representativo vs Sesgo',
        };
      } else if (sub === 2) {
        const themes = [
          { title: 'Muestra aleatoria: Medio de transporte al liceo', cats: ['Bus / Micro', 'Caminando', 'Bicicleta', 'Auto'] },
          { title: 'Muestra aleatoria: Colación preferida', cats: ['Fruta fresca', 'Yogurt', 'Sándwich', 'Frutos secos'] },
          { title: 'Muestra aleatoria: Taller extraprogramático', cats: ['Deportes', 'Música', 'Robótica', 'Artes'] },
          { title: 'Muestra aleatoria: Actividad de fin de semana', cats: ['Leer', 'Hacer deporte', 'Juegos de mesa', 'Cine / Series'] },
          { title: 'Muestra aleatoria: Fruta favorita del casino', cats: ['Manzana', 'Plátano', 'Naranja', 'Pera'] },
        ];
        const th = themes[Math.floor(absV / 8) % themes.length];
        const sample = randChoice([40, 50, 100]);
        const pctSplits = sample === 40
          ? [[10, 14, 10, 6], [8, 12, 14, 6], [6, 16, 10, 8]]
          : sample === 50
            ? [[15, 12, 13, 10], [10, 18, 12, 10], [14, 16, 11, 9]]
            : [[25, 32, 23, 20], [18, 35, 27, 20], [22, 28, 30, 20]];
        const counts = randChoice(pctSplits);
        const askIdx = randInt(0, 3);
        const pct = Math.round((counts[askIdx] / sample) * 100);
        const rows = th.cats.map((c, i) => [c, String(counts[i])]);
        return {
          id: qId,
          prompt: `En una muestra aleatoria de ${sample} personas se registraron sus preferencias en la tabla. ¿Qué PORCENTAJE de la población se estima que prefiere "${th.cats[askIdx]}"? (Sin escribir %)`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (n = ${sample})`, headers: ['Preferencia', 'Cantidad en la muestra'], rows },
          questionType: 'numeric',
          correctAnswer: String(pct),
          explanation: `En la muestra, "${th.cats[askIdx]}" tuvo ${counts[askIdx]} de ${sample} respuestas: (${counts[askIdx]} ÷ ${sample}) × 100 = ${pct}%.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Estimación desde Muestra en Tabla',
        };
      } else if (sub === 3) {
        const pairs: Array<[number, number]> = [
          [40, 25], [40, 35], [40, 65], [50, 24], [50, 42], [50, 68],
          [60, 15], [60, 35], [80, 25], [80, 45], [120, 25], [150, 20],
        ];
        const [sample, pct] = randChoice(pairs);
        const fav = Math.round((sample * pct) / 100);
        const ctxs = [
          { group: 'estudiantes encuestados al azar', trait: 'lleva botella reutilizable de agua' },
          { group: 'vecinos seleccionados aleatoriamente', trait: 'participa en juntas vecinales' },
          { group: 'hogares del sector consultados al azar', trait: 'separa residuos orgánicos para compostaje' },
          { group: 'jóvenes consultados al azar', trait: 'practica actividad física al aire libre' },
        ];
        const c = ctxs[absV % ctxs.length];
        return {
          id: qId,
          prompt: `En una muestra aleatoria de ${sample} ${c.group}, se estimó que el ${pct}% ${c.trait}. ¿Cuántas personas u hogares de esa muestra corresponden exactamente a ese ${pct}%?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(fav),
          explanation: `${pct}% de ${sample} = (${sample} × ${pct}) ÷ 100 = ${fav}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Cantidad Favorable en la Muestra',
        };
      } else if (sub === 4) {
        const pop = randChoice([600, 800, 1000, 1200]);
        const sA = randChoice([60, 80, 100]);
        const sB = randChoice([10, 12, 15]);
        const scenarios = [
          { topic: 'el porcentaje de estudiantes que lee diariamente', good: `${name} sorteó al azar ${sA} estudiantes repartidos en todos los cursos`, bad: `${nameB} encuestó solo a ${sB} amigos en la biblioteca` },
          { topic: 'el porcentaje de estudiantes que viene en bicicleta', good: `${name} seleccionó aleatoriamente ${sA} números de matrícula de todo el liceo`, bad: `${nameB} preguntó solo a ${sB} alumnos en el bicicletero` },
          { topic: 'la preferencia de talleres artísticos', good: `${name} eligió al azar ${sA} estudiantes de 1° a 8° básico mediante tómbola`, bad: `${nameB} consultó únicamente a ${sB} compañeros de su propio curso` },
        ];
        const sc = scenarios[Math.floor(absV / 8) % scenarios.length];
        return {
          id: qId,
          prompt: `Para estimar ${sc.topic} en un colegio de ${pop} alumnos: ${sc.good}, mientras que ${sc.bad}. ¿Qué estimación es MÁS confiable y por qué?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`La de ${name}, porque su muestra es aleatoria, mayor y abarca toda la población`, [
            `La de ${nameB}, porque preguntar en un lugar específico es más rápido`,
            'Ambas son exactamente igual de confiables porque son muestras',
            `Ninguna sirve si no se encuesta a los ${pop} alumnos`,
          ]),
          correctAnswer: `La de ${name}, porque su muestra es aleatoria, mayor y abarca toda la población`,
          explanation: `El muestreo aleatorio distribuido en toda la población (n = ${sA}) reduce el sesgo frente a una muestra pequeña y sesgada (n = ${sB}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación de Confiabilidad Muestral',
        };
      } else if (sub === 5) {
        const ratio = randChoice([5, 10]);
        const g1 = randChoice([20, 30, 40]) * ratio;
        const g2 = randChoice([30, 50, 60]) * ratio;
        const nTotal = (g1 + g2) / ratio;
        const nG1 = g1 / ratio;
        return {
          id: qId,
          prompt: `En un liceo hay ${g1} estudiantes en 7° básico y ${g2} estudiantes en 8° básico. Se quiere tomar una muestra aleatoria proporcional de ${nTotal} estudiantes entre ambos niveles. ¿Cuántos estudiantes deben sortearse de 7° básico?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(nG1),
          explanation: `Total = ${g1 + g2}. Se selecciona 1 de cada ${ratio} estudiantes (${Math.round(100 / ratio)}%). En 7° básico: ${g1} ÷ ${ratio} = ${nG1} estudiantes.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Muestreo Aleatorio Proporcional',
        };
      } else if (sub === 6) {
        const samp = randChoice([50, 80, 100]);
        const pct = randChoice([60, 65, 70, 75]);
        const topicList = ['aprueban instalar más áreas verdes', 'prefieren tener taller de robótica', 'desean horario extendido de biblioteca'];
        const tPick = topicList[Math.floor(absV / 8) % topicList.length];
        return {
          id: qId,
          prompt: `En una encuesta con muestreo aleatorio a ${samp} personas de una comunidad de 1.500 habitantes, el ${pct}% indicó que ${tPick.replace('prefieren', 'prefiere').replace('desean', 'desea').replace('aprueban', 'aprueba')}. ¿Cuál conclusión es estadísticamente adecuada?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Se estima que aproximadamente el ${pct}% de toda la comunidad tiene esa preferencia`, [
            `Exactamente el ${pct}% de los 1.500 habitantes, sin ningún margen de variación`,
            `Solo ${samp} personas en toda la comunidad tienen opinión al respecto`,
            'Como no se preguntó a los 1.500 habitantes, el dato no sirve para estimar nada',
          ]),
          correctAnswer: `Se estima que aproximadamente el ${pct}% de toda la comunidad tiene esa preferencia`,
          explanation: 'Una muestra aleatoria permite estimar de manera aproximada la proporción poblacional, reconociendo variabilidad muestral.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Interpretación de Estimaciones',
        };
      } else {
        const sample = randChoice([40, 50, 80, 100]);
        const p1 = randChoice([40, 50, 60]);
        const fav1 = (sample * p1) / 100;
        const p2 = p1 + randChoice([10, 15, 20]);
        const fav2 = Math.round((sample * p2) / 100);
        const validDiff = Math.abs(Math.round((fav2 / sample) * 100) - p1);
        const rows = [
          ['Muestra aleatoria 1', String(sample), String(fav1)],
          ['Muestra aleatoria 2', String(sample), String(fav2)],
        ];
        return {
          id: qId,
          prompt: `Dos grupos tomaron muestras aleatorias independientes de ${sample} alumnos en la misma escuela para medir cuántos usan mochila con ruedas. Según la tabla, ¿de cuántos puntos porcentuales es la diferencia entre ambas estimaciones (sin escribir %)?`,
          visualType: 'table_data',
          visualData: { title: 'Comparación de dos muestras', headers: ['Muestra', 'Tamaño (n)', 'Usan mochila con ruedas'], rows },
          questionType: 'numeric',
          correctAnswer: String(validDiff),
          explanation: `Muestra 1: ${Math.round((fav1 / sample) * 100)}%. Muestra 2: ${Math.round((fav2 / sample) * 100)}%. Diferencia entre muestras: ${validDiff} puntos porcentuales.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Variabilidad entre Muestras Aleatorias',
        };
      }
    } else {
      const sub = absV % 6;
      if (sub === 0) {
        const sample = randChoice([40, 50, 100]);
        const fav = sample === 40 ? randChoice([10, 14, 18, 22]) : sample === 50 ? randChoice([15, 20, 30, 35]) : randChoice([28, 35, 42, 65]);
        const pop = sample === 40 ? randChoice([400, 800, 1200]) : sample === 50 ? randChoice([500, 1000, 1500]) : randChoice([1200, 1500, 2000]);
        const est = Math.round((fav / sample) * pop);
        const ctxs = [
          { unit: 'alumnos', popNoun: 'Un colegio', trait: 'prefieren usar la biblioteca digital' },
          { unit: 'vecinos', popNoun: 'Una localidad', trait: 'apoyan ampliar las áreas verdes' },
          { unit: 'estudiantes', popNoun: 'Un liceo', trait: 'participan en algún taller deportivo' },
          { unit: 'familias', popNoun: 'Una junta vecinal', trait: 'separan sus residuos reciclables' },
        ];
        const ctx = ctxs[Math.floor(absV / 6) % ctxs.length];
        return {
          id: qId,
          prompt: `${ctx.popNoun} tiene una población total de ${pop} ${ctx.unit}. En una muestra aleatoria de ${sample} ${ctx.unit}, ${fav} ${ctx.trait}. ¿Cuántos ${ctx.unit} en TODA la población se estima que ${ctx.trait}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(est),
          explanation: `Proporción muestral = ${fav}/${sample} = ${formatDec(fav / sample)}. En ${pop}: (${fav} ÷ ${sample}) × ${pop} = ${est}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Inferencia Poblacional',
        };
      } else if (sub === 1) {
        const pop = randChoice([500, 800, 1000, 1200]);
        const sample = 50;
        const splits = [[15, 20, 15], [12, 23, 15], [18, 22, 10], [14, 16, 20]];
        const counts = randChoice(splits);
        const cats = ['Lectura en papel', 'Lectura digital', 'Audiolibros'];
        const askIdx = randInt(0, 2);
        const est = Math.round((counts[askIdx] / sample) * pop);
        const rows = cats.map((c, i) => [c, String(counts[i])]);
        return {
          id: qId,
          prompt: `Una red escolar tiene una población de ${pop} lectores. La tabla muestra una muestra aleatoria de ${sample} lectores. ¿Cuántos lectores del TOTAL de ${pop} se estima que prefieren "${cats[askIdx]}"?`,
          visualType: 'table_data',
          visualData: { title: `Muestra Aleatoria (n = ${sample} de N = ${pop})`, headers: ['Formato', 'Lectores en la muestra'], rows },
          questionType: 'numeric',
          correctAnswer: String(est),
          explanation: `En la muestra: ${counts[askIdx]} de ${sample}. Estimación en ${pop}: (${counts[askIdx]} ÷ ${sample}) × ${pop} = ${est} lectores.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Inferencia con Tabla Muestral',
        };
      } else if (sub === 2) {
        const pop = randChoice([400, 500, 600, 800, 1000]);
        const sample = randChoice([40, 50]);
        const pct = randChoice([10, 20, 25, 30]);
        const sampleFav = Math.round((sample * pct) / 100);
        const popFav = Math.round((pop * pct) / 100);
        return {
          id: qId,
          prompt: `En una muestra aleatoria de ${sample} cajas de manzanas de un huerto, ${sampleFav} resultaron de exportación (${pct}%). Si en toda la cosecha del día se estima que hay ${popFav} cajas de exportación, ¿cuántas cajas forman la POBLACIÓN total estimada?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(pop),
          explanation: `Como el ${pct}% de la muestra es de exportación, ${popFav} corresponde al ${pct}% de la población: (${popFav} × 100) ÷ ${pct} = ${pop} cajas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Estimación del Tamaño Poblacional',
        };
      } else if (sub === 3) {
        const popA = randChoice([600, 800]);
        const sA = 50;
        const fA = randChoice([20, 25, 30]);
        const estA = (fA / sA) * popA;
        const popB = randChoice([1000, 1200]);
        const sB = 50;
        const fB = randChoice([15, 20]);
        const estB = (fB / sB) * popB;
        const diff = Math.abs(estA - estB);
        return {
          id: qId,
          prompt: `En el Liceo A (${popA} alumnos), una muestra aleatoria de ${sA} mostró que ${fA} practican fútbol. En el Liceo B (${popB} alumnos), una muestra aleatoria de ${sB} mostró que ${fB} practican fútbol. ¿Cuál es la DIFERENCIA estimada en cantidad total de futbolistas entre ambos liceos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Liceo A: (${fA}/${sA}) × ${popA} = ${estA}. Liceo B: (${fB}/${sB}) × ${popB} = ${estB}. Diferencia: |${estA} − ${estB}| = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación de Estimaciones Poblacionales',
        };
      } else if (sub === 4) {
        const pop = randChoice([600, 900, 1200]);
        const sample = 60;
        const defectSample = randChoice([3, 6, 9]);
        const defectPop = Math.round((defectSample / sample) * pop);
        const goodPop = pop - defectPop;
        return {
          id: qId,
          prompt: `Una fábrica produce ${pop} ampolletas en un día. Al revisar una muestra aleatoria de ${sample} ampolletas, ${defectSample} salieron con falla. ¿Cuántas ampolletas EN BUEN ESTADO se estima que hubo en toda la producción del día?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(goodPop),
          explanation: `En la muestra fallaron ${defectSample}/${sample} (${Math.round((defectSample / sample) * 100)}%). En buen estado: ${sample - defectSample}/${sample} → (${sample - defectSample} ÷ ${sample}) × ${pop} = ${goodPop}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Inferencia Complementaria en Muestra',
        };
      } else {
        const cases = [
          {
            q: `Para estimar cuántas familias tienen internet en una ciudad de 10.000 hogares, ${name} realizó una encuesta solo enviando un formulario por correo electrónico y concluyó que el 99% tiene internet. ¿Cuál es la falla crítica del método?`,
            ans: 'El medio de recolección excluye automáticamente a los hogares sin internet (sesgo de cobertura)',
            opts: ['La ciudad de 10.000 hogares es demasiado pequeña para estudiarla', 'Faltó calcular la mediana del precio del plan', 'Solo se puede estimar usando una moneda'],
            exp: 'Encuestar por internet sobre acceso a internet garantiza sesgo extremo porque quienes no tienen conexión no pueden responder.',
          },
          {
            q: 'Una muestra aleatoria de 100 árboles de un parque encontró 18 enfermos, y otra muestra aleatoria independiente de 100 árboles encontró 22 enfermos. Si el parque tiene 2.000 árboles, ¿cuál es la estimación combinada promedio de árboles enfermos?',
            ans: '400 árboles (20% promedio entre 18% y 22%)',
            opts: ['40 árboles en total', '2.000 árboles', '40% = 800 árboles'],
            exp: 'El promedio de ambas muestras da 40 de 200 (20%). El 20% de 2.000 es 400 árboles.',
          },
          {
            q: `En un colegio de 800 alumnos, una muestra aleatoria de 80 encontró que 60 almuerzan en el casino. Al día siguiente la directora necesita comprar bandejas para todo el colegio. ¿Cuántas bandejas conviene estimar?`,
            ans: 'Alrededor de 600 bandejas (75% de 800)',
            opts: ['Exactamente 60 bandejas', 'Solo 200 bandejas (25% de 800)', '8.000 bandejas'],
            exp: '60 de 80 equivale al 75%; 75% de 800 = 600 estudiantes.',
          },
        ];
        const c = cases[Math.floor(absV / 6) % cases.length];
        return {
          id: qId,
          prompt: c.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(c.ans, c.opts),
          correctAnswer: c.ans,
          explanation: c.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Toma de Decisiones con Muestras',
        };
      }
    }
  },

  '7_basico::OA 16': (level, oa, qId, v) => {
    // OA 16: Tablas de frecuencias absolutas (f, F) y relativas (fr, %) y gráficos apropiados
    const absV = Math.abs(v);
    const tablePresets: Array<{ total: number; freqs: number[] }> = [
      { total: 20, freqs: [4, 8, 5, 3] },
      { total: 20, freqs: [3, 7, 6, 4] },
      { total: 25, freqs: [5, 8, 7, 5] },
      { total: 25, freqs: [3, 9, 7, 6] },
      { total: 40, freqs: [8, 14, 10, 8] },
      { total: 40, freqs: [6, 12, 14, 8] },
      { total: 50, freqs: [10, 18, 12, 10] },
      { total: 50, freqs: [7, 16, 15, 12] },
      { total: 100, freqs: [18, 34, 28, 20] },
    ];
    const preset = tablePresets[(absV + randInt(0, 4)) % tablePresets.length];
    const total = preset.total;
    const freqs = preset.freqs;
    const [f1, f2, f3] = freqs;
    const catThemes = [
      { title: 'Deportes Preferidos', cats: ['Fútbol', 'Básquetbol', 'Vóleibol', 'Atletismo'] },
      { title: 'Talleres Escolares', cats: ['Música', 'Robótica', 'Pintura', 'Teatro'] },
      { title: 'Colaciones Saludables', cats: ['Manzana', 'Plátano', 'Yogurt', 'Frutos secos'] },
      { title: 'Transporte al Colegio', cats: ['Caminando', 'Micro / Bus', 'Auto', 'Bicicleta'] },
      { title: 'Género de Lectura', cats: ['Aventura', 'Ciencia ficción', 'Cómic', 'Misterio'] },
      { title: 'Mascotas del Curso', cats: ['Perro', 'Gato', 'Ave', 'Ninguna'] },
      { title: 'Estación Favorita', cats: ['Verano', 'Otoño', 'Invierno', 'Primavera'] },
    ];
    const th = catThemes[absV % catThemes.length];
    const cats = th.cats;
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const idx = randInt(0, 3);
        const pct = Math.round((freqs[idx] / total) * 100);
        const rows = cats.map((c, i) => [
          c,
          String(freqs[i]),
          i === idx ? '?' : `${Math.round((freqs[i] / total) * 100)}%`,
        ]);
        return {
          id: qId,
          prompt: `Completa la tabla de frecuencias de ${total} estudiantes encuestados. ¿Qué FRECUENCIA RELATIVA PORCENTUAL (%) corresponde a "${cats[idx]}" (sin escribir el símbolo %)?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (Total = ${total})`, headers: ['Categoría', 'Frec. Absoluta (f)', 'Frec. Relativa (%)'], rows },
          questionType: 'numeric',
          correctAnswer: String(pct),
          explanation: `fr(%) = (${freqs[idx]} ÷ ${total}) × 100 = ${pct}%.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Frecuencia Relativa Porcentual',
        };
      } else if (sub === 1) {
        const missIdx = randInt(0, 3);
        const rows = cats.map((c, i) => [
          c,
          i === missIdx ? '?' : String(freqs[i]),
        ]);
        return {
          id: qId,
          prompt: `En la tabla de "${th.title}" se encuestó a un TOTAL de ${total} estudiantes. ¿Cuál es la frecuencia absoluta (f) faltante en "?" para "${cats[missIdx]}"?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (N = ${total})`, headers: ['Categoría', 'Frecuencia Absoluta (f)'], rows },
          questionType: 'numeric',
          correctAnswer: String(freqs[missIdx]),
          explanation: `Restamos al total ${total} las otras tres frecuencias: ${total} − (${freqs.filter((_, i) => i !== missIdx).join(' + ')}) = ${freqs[missIdx]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Frecuencia Absoluta Faltante',
        };
      } else {
        const rows = cats.map((c, i) => [c, String(freqs[i])]);
        return {
          id: qId,
          prompt: `Observa las frecuencias absolutas (f) registradas en la tabla "${th.title}". ¿Cuál fue el tamaño TOTAL de la muestra (N)?`,
          visualType: 'table_data',
          visualData: { title: th.title, headers: ['Categoría', 'Frecuencia Absoluta (f)'], rows },
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `N = ${freqs.join(' + ')} = ${total}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Total de la Muestra (N)',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const idx = randInt(1, 3);
        const fAcums = [f1, f1 + f2, f1 + f2 + f3, total];
        const rows = cats.map((c, i) => [
          c,
          String(freqs[i]),
          i === idx ? '?' : String(fAcums[i]),
        ]);
        return {
          id: qId,
          prompt: `Observa la tabla de frecuencias de "${th.title}". ¿Cuál es el valor faltante "?" en la columna de FRECUENCIA ABSOLUTA ACUMULADA (F) para "${cats[idx]}"?`,
          visualType: 'table_data',
          visualData: { title: `${th.title}: Frecuencia Acumulada`, headers: ['Categoría', 'Frec. Absoluta (f)', 'Frec. Acumulada (F)'], rows },
          questionType: 'numeric',
          correctAnswer: String(fAcums[idx]),
          explanation: `La frecuencia acumulada F suma todas las frecuencias absolutas hasta esa fila: ${freqs.slice(0, idx + 1).join(' + ')} = ${fAcums[idx]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Frecuencia Absoluta Acumulada (F)',
        };
      } else if (sub === 1) {
        const idx = randInt(0, 3);
        const frDec = Math.round((freqs[idx] / total) * 1000) / 1000;
        const rows = cats.map((c, i) => [
          c,
          String(freqs[i]),
          i === idx ? '?' : formatDec(Math.round((freqs[i] / total) * 1000) / 1000),
        ]);
        return {
          id: qId,
          prompt: `En la tabla de frecuencias "${th.title}" (N = ${total}), ¿cuál es la FRECUENCIA RELATIVA DECIMAL (fr) de "${cats[idx]}"? (Usa coma decimal)`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (N = ${total})`, headers: ['Categoría', 'f', 'fr (decimal)'], rows },
          questionType: 'numeric',
          correctAnswer: formatDec(frDec),
          explanation: `fr = f ÷ N = ${freqs[idx]} ÷ ${total} = ${formatDec(frDec)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Frecuencia Relativa Decimal (fr)',
        };
      } else {
        const i1 = absV % 2;
        const i2 = i1 + 2;
        const combinedPct = Math.round(((freqs[i1] + freqs[i2]) / total) * 100);
        const rows = cats.map((c, i) => [c, String(freqs[i]), `${Math.round((freqs[i] / total) * 100)}%`]);
        return {
          id: qId,
          prompt: `En la tabla "${th.title}" (N = ${total}), ¿qué PORCENTAJE reúnen entre "${cats[i1]}" y "${cats[i2]}" juntos (sin escribir %)?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (N = ${total})`, headers: ['Categoría', 'f', '%'], rows },
          questionType: 'numeric',
          correctAnswer: String(combinedPct),
          explanation: `(${freqs[i1]} + ${freqs[i2]}) ÷ ${total} × 100 = ${combinedPct}%.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Suma de Frecuencias Relativas',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const missIdx = randInt(0, 3);
        const rows = cats.map((c, i) => [
          c,
          i === missIdx ? '?' : String(freqs[i]),
          `${Math.round((freqs[i] / total) * 100)}%`,
        ]);
        return {
          id: qId,
          prompt: `En esta tabla completa de ${total} personas, ¿cuál es la FRECUENCIA ABSOLUTA (f) que falta en "?" para "${cats[missIdx]}"?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (Total N = ${total})`, headers: ['Categoría', 'f', '%'], rows },
          questionType: 'numeric',
          correctAnswer: String(freqs[missIdx]),
          explanation: `${Math.round((freqs[missIdx] / total) * 100)}% de ${total} = ${freqs[missIdx]} (también ${total} − suma de las otras = ${freqs[missIdx]}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Completar Tabla de Frecuencias',
        };
      } else if (sub === 1) {
        const chartCases = [
          {
            q: 'Si necesitas representar cómo cambia la temperatura o la cantidad de lluvia mes a mes durante todo un año, ¿qué gráfico es el MÁS apropiado?',
            ans: 'Gráfico de línea (muestra evolución temporal)',
            opts: ['Gráfico circular (solo para proporciones de un total)', 'Diagrama de tallo y hojas', 'Pictograma sin escala'],
            exp: 'El gráfico de línea permite visualizar claramente tendencias y cambios a lo largo del tiempo.',
          },
          {
            q: 'Si deseas mostrar qué porcentaje del presupuesto mensual de una escuela se destina a materiales, mantención, talleres y alimentación (sumando 100%), ¿qué gráfico es ideal?',
            ans: 'Gráfico circular o de torta (muestra partes de un todo en %)',
            opts: ['Gráfico de línea temporal', 'Diagrama de dispersión', 'Mapa de coordenadas'],
            exp: 'El gráfico circular está diseñado para visualizar proporciones o porcentajes que componen un 100%.',
          },
          {
            q: 'Si quieres comparar fácilmente las frecuencias de 6 talleres escolares distintos (Fútbol, Robótica, Coro, Teatro, Ajedrez y Pintura) entre 7°A y 7°B, ¿qué gráfico conviene?',
            ans: 'Gráfico de barras dobles (compara categorías entre dos grupos)',
            opts: ['Un único gráfico circular', 'Un gráfico de línea continua entre talleres', 'Una recta numérica'],
            exp: 'Las barras dobles comparan frecuencias categóricas entre dos cursos lado a lado.',
          },
          {
            q: '¿Por qué NO conviene usar un gráfico circular cuando tienes 15 categorías con frecuencias muy parecidas (por ejemplo 6% y 7%)?',
            ans: 'Porque cuesta distinguir visualmente ángulos tan similares; conviene un gráfico de barras',
            opts: ['Porque los círculos solo admiten exactamente 2 categorías', 'Porque un gráfico circular nunca puede mostrar porcentajes', 'Porque los porcentajes sumarían más de 200%'],
            exp: 'En barras es mucho más sencillo comparar alturas con precisión cuando hay muchas categorías similares.',
          },
        ];
        const ch = chartCases[Math.floor(absV / 3) % chartCases.length];
        return {
          id: qId,
          prompt: ch.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ch.ans, ch.opts),
          correctAnswer: ch.ans,
          explanation: ch.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Elección del Gráfico Apropiado',
        };
      } else {
        const missIdx = randInt(0, 3);
        const pct = Math.round((freqs[missIdx] / total) * 100);
        const rows = cats.map((c, i) => [
          c,
          String(freqs[i]),
          i === missIdx ? '?' : `${Math.round((freqs[i] / total) * 100)}%`,
        ]);
        return {
          id: qId,
          prompt: `Si las frecuencias relativas porcentuales de una tabla completa suman 100%, ¿qué PORCENTAJE falta en "?" para "${cats[missIdx]}" (sin escribir %)?`,
          visualType: 'table_data',
          visualData: { title: `${th.title} (Total N = ${total})`, headers: ['Categoría', 'f', 'Frec. Relativa (%)'], rows },
          questionType: 'numeric',
          correctAnswer: String(pct),
          explanation: `100% menos la suma de los otros porcentajes = ${pct}% (también ${freqs[missIdx]} ÷ ${total} × 100 = ${pct}%).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Completar Porcentaje en Tabla',
        };
      }
    }
  },

  '7_basico::OA 17': (level, oa, qId, v) => {
    // OA 17: Medidas de tendencia central (media, mediana, moda) y rango + valor atípico
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        const m = randInt(8, 25);
        const d1 = randInt(2, 5);
        const d2 = randInt(1, 2);
        const data = [m - d1, m - d2, m, m + d2, m + d1];
        const ctxs = ['puntajes', 'minutos de lectura', 'goles por partido', 'kilómetros recorridos', 'ejercicios diarios'];
        return {
          id: qId,
          prompt: `Calcula la MEDIA ARITMÉTICA (promedio) del siguiente conjunto de ${ctxs[absV % ctxs.length]}: ${data.join(', ')}.`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m),
          explanation: `Suma = ${m * 5}. Media = ${m * 5} ÷ 5 = ${m}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Media Aritmética',
        };
      } else if (sub === 1) {
        const base = randInt(10, 26);
        const moda = base + randChoice([2, 3, 4, 5]);
        const data = [base, moda, base + 6, moda, base - 2, moda];
        return {
          id: qId,
          prompt: `Determina la MODA (dato con mayor frecuencia) del siguiente conjunto: ${data.join(', ')}.`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(moda),
          explanation: `El número ${moda} aparece 3 veces, más que cualquier otro valor.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Moda',
        };
      } else if (sub === 2) {
        const med = randInt(10, 30);
        const data = [med - 4, med - 1, med, med + 2, med + 6];
        return {
          id: qId,
          prompt: `En la siguiente lista ya ordenada de menor a mayor: ${data.join(', ')}, ¿cuál es la MEDIANA (dato que queda justo al centro)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(med),
          explanation: `Al haber 5 datos ordenados, la mediana es el tercer dato: ${med}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Mediana Ordenada',
        };
      } else {
        const lo = randInt(5, 18);
        const hi = lo + randInt(9, 25);
        const data = [lo, lo + 3, lo + 6, hi];
        return {
          id: qId,
          prompt: `¿Cuál es el RANGO (diferencia entre el dato mayor y el dato menor) en: ${data.join(', ')}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(hi - lo),
          explanation: `Rango = Máximo (${hi}) − Mínimo (${lo}) = ${hi - lo}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Rango Simple',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 5;
      if (sub === 0) {
        const med = randInt(12, 28);
        const vals = [med + 6, med - 5, med, med + 2, med - 2];
        return {
          id: qId,
          prompt: `Calcula la MEDIANA de los siguientes puntajes (recuerda ordenarlos primero): ${vals.join(', ')}.`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(med),
          explanation: `Ordenados de menor a mayor: ${[...vals].sort((a, b) => a - b).join(', ')}. El dato central es ${med}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Mediana (n impar)',
        };
      } else if (sub === 1) {
        const lo = randInt(4, 15);
        const hi = lo + randInt(11, 28);
        const vals = [lo + 5, hi, lo, lo + 8, hi - 3];
        return {
          id: qId,
          prompt: `Calcula el RANGO de los siguientes datos: ${vals.join(', ')}.`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(hi - lo),
          explanation: `Rango = Máximo − Mínimo = ${hi} − ${lo} = ${hi - lo}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Rango de Datos',
        };
      } else if (sub === 2) {
        const a = randInt(10, 22);
        const b = a + randChoice([2, 4, 6]);
        const med = (a + b) / 2;
        const vals = [a - 3, b + 5, b, a - 1, a, b + 2];
        return {
          id: qId,
          prompt: `Calcula la MEDIANA de estos 6 datos (al haber cantidad par, promedia los dos centrales tras ordenar): ${vals.join(', ')}.`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(med),
          explanation: `Ordenados: ${[...vals].sort((x, y) => x - y).join(', ')}. Los centrales son ${a} y ${b}: (${a} + ${b}) ÷ 2 = ${med}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Mediana (n par)',
        };
      } else if (sub === 3) {
        const f1 = randInt(3, 6);
        const f2 = f1 + randInt(3, 6);
        const f3 = randInt(2, 5);
        const ages = [11, 12, 13];
        const rows = ages.map((ag, i) => [`${ag} años`, String([f1, f2, f3][i])]);
        return {
          id: qId,
          prompt: `La tabla registra las edades de un taller escolar. ¿Cuál es la MODA de las edades (en años)?`,
          visualType: 'table_data',
          visualData: { title: 'Edades del taller escolar', headers: ['Edad', 'Cantidad de estudiantes (f)'], rows },
          questionType: 'numeric',
          correctAnswer: '12',
          explanation: `La edad de 12 años tiene la mayor frecuencia (${f2} estudiantes), por lo tanto es la moda.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Moda desde Tabla de Frecuencia',
        };
      } else {
        const v1 = randInt(2, 5);
        const v2 = v1 + randInt(2, 4);
        const v3 = v2 + randInt(2, 4);
        const f = 4;
        const rows = [[String(v1), String(f)], [String(v2), String(f)], [String(v3), String(f)]];
        return {
          id: qId,
          prompt: `En la tabla hay ${f} estudiantes con puntaje ${v1}, ${f} con ${v2} y ${f} con ${v3}. ¿Cuál es la MEDIA ARITMÉTICA de los puntajes?`,
          visualType: 'table_data',
          visualData: { title: 'Puntajes por grupo', headers: ['Puntaje', 'Frecuencia'], rows },
          questionType: 'numeric',
          correctAnswer: String(v2),
          explanation: `Como todos tienen igual frecuencia (${f}), la media es (${v1} + ${v2} + ${v3}) ÷ 3 = ${v2}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Media desde Tabla de Frecuencia',
        };
      }
    } else {
      const sub = absV % 5;
      if (sub === 0) {
        const base = randInt(400, 600);
        const outlier = base * 5;
        const arr = [base, base + 20, base + 40, base + 50, outlier];
        return {
          id: qId,
          prompt: `Los gastos diarios de 5 locales (en $) son: ${arr.join(', ')}. ¿Qué medida representa MEJOR el gasto típico sin distorsionarse por el valor extremo ${outlier}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`La mediana (${base + 40}), porque no se ve afectada por el valor atípico ${outlier}`, [
            `La media aritmética, porque incluye el valor extremo`,
            `El rango (${outlier - base}), porque indica el centro de los datos`,
            `El máximo (${outlier}), porque es el valor más grande`,
          ]),
          correctAnswer: `La mediana (${base + 40}), porque no se ve afectada por el valor atípico ${outlier}`,
          explanation: 'Cuando existen valores atípicos muy alejados, la media se distorsiona y la mediana resulta más representativa.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Representatividad y Valores Atípicos',
        };
      } else if (sub === 1) {
        const targetMean = randInt(12, 24);
        const v1 = targetMean - 2;
        const v2 = targetMean + 3;
        const v3 = targetMean - 4;
        const missing = 4 * targetMean - (v1 + v2 + v3);
        return {
          id: qId,
          prompt: `Cuatro mediciones tienen una media aritmética de ${targetMean}. Si tres de ellas son ${v1}, ${v2} y ${v3}, ¿cuál es la cuarta medición?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(missing),
          explanation: `Suma total = 4 × ${targetMean} = ${4 * targetMean}. Faltante = ${4 * targetMean} − (${v1} + ${v2} + ${v3}) = ${missing}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Inferencia con la Media',
        };
      } else if (sub === 2) {
        const n1 = randChoice([4, 6]);
        const m1 = randInt(10, 18);
        const n2 = randChoice([4, 6]);
        const m2 = m1 + randChoice([2, 4]);
        const totalN = n1 + n2;
        const totalSum = n1 * m1 + n2 * m2;
        const combined = Math.round((totalSum / totalN) * 10) / 10;
        return {
          id: qId,
          prompt: `El Grupo A (${n1} estudiantes) obtuvo un promedio de ${m1} puntos, y el Grupo B (${n2} estudiantes) obtuvo un promedio de ${m2} puntos. ¿Cuál es el promedio general de los ${totalN} estudiantes juntos? (Usa coma si tiene decimal)`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(combined),
          explanation: `Suma total = (${n1}×${m1}) + (${n2}×${m2}) = ${totalSum}. Promedio general = ${totalSum} ÷ ${totalN} = ${formatDec(combined)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Media Ponderada de Grupos',
        };
      } else if (sub === 3) {
        const avgA = randInt(15, 25);
        const rangeA = randInt(4, 7);
        const rangeB = randInt(18, 30);
        return {
          id: qId,
          prompt: `Dos cursos tienen exactamente la misma media de puntaje (${avgA} pts). El 7°A tiene rango ${rangeA} y el 7°B tiene rango ${rangeB}. ¿Qué curso presenta resultados MÁS homogéneos (parejos)?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`El 7°A, porque su menor rango (${rangeA}) indica menor dispersión`, [
            `El 7°B, porque su mayor rango (${rangeB}) indica mayor estabilidad`,
            'Ambos son igual de parejos porque tienen la misma media',
            'No se puede comparar sin conocer la moda',
          ]),
          correctAnswer: `El 7°A, porque su menor rango (${rangeA}) indica menor dispersión`,
          explanation: `A igual media, un rango más pequeño indica que los datos están menos dispersos y son más parejos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Media vs Rango en Comparación',
        };
      } else {
        const k = randInt(4, 8);
        const avg = randInt(12, 22);
        const extra = k * 2;
        const newAvg = avg + 2;
        return {
          id: qId,
          prompt: `El promedio de tiempo de ${k} corredores es de ${avg} minutos. Si cada corredor logra mejorar aumentando su marca en exactamente 2 minutos por un tramo extra, ¿cuál es el NUEVO promedio del grupo?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(newAvg),
          explanation: `Si cada uno de los ${k} datos aumenta en 2 (suma total +${extra}), el promedio también aumenta en 2: ${avg} + 2 = ${newAvg}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Propiedad de la Media',
        };
      }
    }
  },

  '7_basico::OA 18': (level, oa, qId, v) => {
    // OA 18: Regla de Laplace — fracción simplificada, decimal, porcentaje y complemento
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        const diceConds = [
          { desc: 'un número MENOR QUE 3', fav: 2, list: '1 y 2' },
          { desc: 'un número MAYOR QUE 4', fav: 2, list: '5 y 6' },
          { desc: 'un número PAR', fav: 3, list: '2, 4 y 6' },
          { desc: 'un número MENOR O IGUAL A 4', fav: 4, list: '1, 2, 3 y 4' },
          { desc: 'un número DISTINTO DE 6', fav: 5, list: '1, 2, 3, 4 y 5' },
          { desc: 'exactamente el número 5', fav: 1, list: '5' },
        ];
        const dc = diceConds[Math.floor(absV / 4) % diceConds.length];
        const simp = simplifyFrac(dc.fav, 6).str;
        return {
          id: qId,
          prompt: `Al lanzar un dado común de 6 caras (1 al 6), ¿cuál es la probabilidad (como fracción simplificada) de obtener ${dc.desc}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(simp, ['1/6', '1/3', '1/2', '2/3', '5/6']),
          correctAnswer: simp,
          explanation: `Casos favorables (${dc.list}) = ${dc.fav} de 6: ${dc.fav}/6 = ${simp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Regla de Laplace (Dado)',
        };
      } else if (sub === 1) {
        const red = randInt(2, 6);
        const blue = randInt(2, 6);
        const green = randInt(1, 5);
        const tot = red + blue + green;
        const askColors = [
          { name: 'ROJA', count: red },
          { name: 'AZUL', count: blue },
          { name: 'VERDE', count: green },
        ];
        const pick = askColors[Math.floor(absV / 4) % askColors.length];
        const simp = simplifyFrac(pick.count, tot).str;
        return {
          id: qId,
          prompt: `En una bolsa hay ${red} bolitas rojas, ${blue} azules y ${green} verdes. ¿Cuál es la probabilidad de sacar una bolita ${pick.name} (como fracción simplificada)?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(simp, [simplifyFrac(tot - pick.count, tot).str, `1/${tot}`, `${pick.count}/${tot + 1}`], ['1/2', '1/3', '1/4', '2/5', '3/8']),
          correctAnswer: simp,
          explanation: `Total de bolitas = ${tot}. Favorables (${pick.name}) = ${pick.count} → ${pick.count}/${tot} = ${simp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Regla de Laplace (Urna)',
        };
      } else if (sub === 2) {
        const sectors = randChoice([8, 10, 12]);
        const mult = sectors === 8 ? randChoice([2, 4]) : sectors === 10 ? randChoice([2, 5]) : randChoice([3, 4]);
        const fav = Math.floor(sectors / mult);
        const simp = simplifyFrac(fav, sectors).str;
        return {
          id: qId,
          prompt: `En una ruleta numerada del 1 al ${sectors}, ¿cuál es la probabilidad (fracción simplificada) de obtener un múltiplo de ${mult}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(simp, [`1/${sectors}`, simplifyFrac(fav + 1, sectors).str, simplifyFrac(sectors - fav, sectors).str], ['1/2', '1/3', '1/4', '1/5']),
          correctAnswer: simp,
          explanation: `Entre 1 y ${sectors} hay ${fav} múltiplos de ${mult}. P = ${fav}/${sectors} = ${simp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Regla de Laplace (Ruleta)',
        };
      } else {
        const negras = randInt(3, 8);
        const rojas = randInt(3, 8);
        const tot = negras + rojas;
        const askNegra = (Math.floor(absV / 4) % 2) === 0;
        const fav = askNegra ? negras : rojas;
        const simp = simplifyFrac(fav, tot).str;
        return {
          id: qId,
          prompt: `Una caja contiene ${negras} lápices negros y ${rojas} lápices rojos. ¿Cuál es la probabilidad de elegir un lápiz ${askNegra ? 'NEGRO' : 'ROJO'} al azar (fracción simplificada)?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(simp, [simplifyFrac(tot - fav, tot).str, `1/${tot}`, `${fav}/${tot + 2}`], ['1/2', '1/3', '2/5', '3/7']),
          correctAnswer: simp,
          explanation: `Casos favorables = ${fav} de ${tot} totales → ${fav}/${tot} = ${simp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Regla de Laplace (Fracción)',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const tot = randChoice([20, 25, 40, 50]);
        const fav = tot === 20 ? randChoice([3, 7, 9, 13]) : tot === 25 ? randChoice([4, 6, 8, 12]) : tot === 40 ? randChoice([10, 14, 18, 22]) : randChoice([11, 17, 23, 31]);
        const pct = Math.round((fav / tot) * 100);
        const buyer = randChoice(CHILEAN_NAMES);
        return {
          id: qId,
          prompt: `En una rifa escolar de ${tot} números en total, ${buyer} compró ${fav} números. ¿Cuál es su probabilidad de ganar expresada en PORCENTAJE (sin escribir %)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(pct),
          explanation: `P = (${fav} ÷ ${tot}) × 100 = ${pct}%.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Probabilidad en Porcentaje',
        };
      } else if (sub === 1) {
        const tot = randChoice([10, 20, 25]);
        const fav = randInt(2, tot - 2);
        const dec = Math.round((fav / tot) * 100) / 100;
        return {
          id: qId,
          prompt: `Una tómbola contiene ${tot} boletos numerados y ${fav} de ellos tienen premio. ¿Cuál es la probabilidad de sacar premio expresada como NÚMERO DECIMAL (usa coma)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(dec),
          explanation: `P = ${fav} ÷ ${tot} = ${formatDec(dec)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Probabilidad en Decimal',
        };
      } else if (sub === 2) {
        const tot = randChoice([20, 40, 50]);
        const pct = tot === 20 ? randChoice([15, 25, 35, 45]) : tot === 40 ? randChoice([20, 30, 60, 75]) : randChoice([12, 24, 36, 48]);
        const fav = Math.round((tot * pct) / 100);
        return {
          id: qId,
          prompt: `En una bolsa hay ${tot} fichas de colores. Si la probabilidad de sacar una ficha dorada es del ${pct}%, ¿cuántas fichas doradas hay en la bolsa?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(fav),
          explanation: `${pct}% de ${tot} = (${pct} ÷ 100) × ${tot} = ${fav} fichas doradas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Casos Favorables desde Probabilidad',
        };
      } else {
        const r = randInt(2, 6);
        const b = randInt(3, 7);
        const vC = randInt(1, 5);
        const tot = r + b + vC;
        const rows = [['Rojo', String(r)], ['Azul', String(b)], ['Verde', String(vC)]];
        const askR = (absV % 8) < 4;
        const fav = askR ? r : b;
        const simp = simplifyFrac(fav, tot).str;
        return {
          id: qId,
          prompt: `La tabla indica las bolitas de una urna. Si se extrae una al azar, ¿cuál es la probabilidad (fracción simplificada) de sacar color ${askR ? 'ROJO' : 'AZUL'}?`,
          visualType: 'table_data',
          visualData: { title: `Contenido de la Urna (Total = ${tot})`, headers: ['Color', 'Cantidad'], rows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(simp, [simplifyFrac(tot - fav, tot).str, `1/${tot}`, simplifyFrac(vC, tot).str], ['1/2', '1/3', '2/5', '3/8']),
          correctAnswer: simp,
          explanation: `Total = ${tot}. Favorables = ${fav} → ${fav}/${tot} = ${simp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Laplace desde Tabla',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const pEvent = randChoice([12, 18, 25, 35, 42, 65, 72, 84]);
        const pComp = 100 - pEvent;
        const events = [
          { ev: `que llueva mañana es del ${pEvent}%`, comp: 'NO llueva' },
          { ev: `que un estudiante gane un sorteo es del ${pEvent}%`, comp: 'NO gane el sorteo' },
          { ev: `que un bus llegue puntual es del ${pEvent}%`, comp: 'NO llegue puntual' },
          { ev: `que una semilla germine es del ${pEvent}%`, comp: 'NO germine' },
        ];
        const e = events[Math.floor(absV / 4) % events.length];
        return {
          id: qId,
          prompt: `Según los registros, la probabilidad de ${e.ev}. ¿Cuál es la probabilidad (en %, sin el símbolo) de que ${e.comp} (evento complementario)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(pComp),
          explanation: `El evento complementario suma 100%: 100% − ${pEvent}% = ${pComp}%.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Probabilidad Complementaria',
        };
      } else if (sub === 1) {
        const tot = randChoice([12, 15, 20, 24]);
        const mult = tot === 12 ? randChoice([3, 4, 6]) : tot === 15 ? randChoice([3, 5]) : tot === 20 ? randChoice([4, 5]) : randChoice([4, 6, 8]);
        const fav = Math.floor(tot / mult);
        const comp = simplifyFrac(tot - fav, tot).str;
        return {
          id: qId,
          prompt: `En una caja hay ${tot} tarjetas numeradas del 1 al ${tot}. Si sacas una al azar, ¿cuál es la probabilidad (fracción simplificada) de que NO salga un múltiplo de ${mult}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(comp, [simplifyFrac(fav, tot).str, `${fav}/${tot}`, `1/${tot}`], ['1/2', '2/3', '3/4', '5/6', '4/5']),
          correctAnswer: comp,
          explanation: `Hay ${fav} múltiplos de ${mult} (P = ${simplifyFrac(fav, tot).str}). El complemento (no múltiplo) es (${tot} − ${fav})/${tot} = ${comp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Laplace y Complemento',
        };
      } else if (sub === 2) {
        const aTot = randChoice([8, 10]);
        const aFav = randInt(2, 4);
        const bTot = randChoice([12, 16]);
        const bFav = randInt(5, 9);
        const pA = aFav / aTot;
        const pB = bFav / bTot;
        const ans = pA > pB ? `La Urna A (${simplifyFrac(aFav, aTot).str})` : pB > pA ? `La Urna B (${simplifyFrac(bFav, bTot).str})` : 'Ambas tienen exactamente la misma probabilidad';
        return {
          id: qId,
          prompt: `La Urna A tiene ${aFav} fichas premiadas de un total de ${aTot}. La Urna B tiene ${bFav} premiadas de un total de ${bTot}. ¿En cuál urna es MÁS probable sacar una ficha premiada?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            `La Urna A (${simplifyFrac(aFav, aTot).str})`,
            `La Urna B (${simplifyFrac(bFav, bTot).str})`,
            'Ambas tienen exactamente la misma probabilidad',
            'En la Urna B siempre, porque tiene más fichas en total',
          ]),
          correctAnswer: ans,
          explanation: `Comparamos las razones: Urna A = ${aFav}/${aTot} (${Math.round(pA * 100)}%) y Urna B = ${bFav}/${bTot} (${Math.round(pB * 100)}%).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación de Probabilidades',
        };
      } else {
        const pDec = randChoice([0.15, 0.25, 0.35, 0.45, 0.65, 0.75]);
        const pCompDec = Math.round((1 - pDec) * 100) / 100;
        return {
          id: qId,
          prompt: `La probabilidad de extraer un boleto ganador en una tómbola es ${formatDec(pDec)}. ¿Cuál es la probabilidad (en DECIMAL con coma) de extraer un boleto NO ganador?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(pCompDec),
          explanation: `P(no ganador) = 1 − ${formatDec(pDec)} = ${formatDec(pCompDec)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Complemento Decimal',
        };
      }
    }
  },

  '7_basico::OA 19': (level, oa, qId, v) => {
    // OA 19: Frecuencia relativa experimental vs probabilidad teórica + espacio muestral (tablas / árbol)
    const absV = Math.abs(v);
    const name = randChoice(CHILEAN_NAMES);
    if (level === 'facil') {
      const sub = absV % 3;
      const trials = randChoice([20, 40, 50, 100]);
      const ratio = randChoice([0.15, 0.25, 0.3, 0.35, 0.45, 0.55, 0.6, 0.75]);
      const hits = Math.round(trials * ratio);
      const fr = Math.round((hits / trials) * 100) / 100;
      if (sub === 0) {
        const exps = [
          `lanzar un dado ${trials} veces en un experimento manual, salió el número 6 en ${hits} ocasiones`,
          `lanzar una moneda ${trials} veces en clase, salió sello en ${hits} ocasiones`,
          `girar una ruleta ${trials} veces, cayó en el sector azul en ${hits} ocasiones`,
        ];
        return {
          id: qId,
          prompt: `Al ${exps[Math.floor(absV / 3) % exps.length]}. ¿Cuál fue la FRECUENCIA RELATIVA EXPERIMENTAL de ese resultado (en decimal con coma)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(fr),
          explanation: `Frecuencia relativa experimental = ${hits} ÷ ${trials} = ${formatDec(fr)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Frecuencia Relativa Experimental',
        };
      } else if (sub === 1) {
        const pct = Math.round((hits / trials) * 100);
        return {
          id: qId,
          prompt: `${name} extrajo con reposición una bolita de una bolsa ${trials} veces y anotó que salió verde en ${hits} oportunidades. ¿Cuál fue su frecuencia relativa porcentual (%) (sin escribir el símbolo %)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(pct),
          explanation: `(${hits} ÷ ${trials}) × 100 = ${pct}%.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Frecuencia Relativa Porcentual',
        };
      } else {
        const a = randInt(8, 22);
        const b = randInt(8, 22);
        const c = randInt(8, 22);
        const tot = a + b + c;
        const rows = [['Rojo', String(a)], ['Azul', String(b)], ['Amarillo', String(c)]];
        return {
          id: qId,
          prompt: `La tabla registra los giros realizados en un experimento con una ruleta. ¿Cuántos ensayos se hicieron EN TOTAL en el experimento?`,
          visualType: 'table_data',
          visualData: { title: 'Registro experimental de ruleta', headers: ['Color obtenido', 'Veces'], rows },
          questionType: 'numeric',
          correctAnswer: String(tot),
          explanation: `Total de ensayos = ${a} + ${b} + ${c} = ${tot}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Conteo Experimental en Tabla',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const convCases = [
          {
            trials: randChoice([80, 100, 120]),
            hits: randChoice([46, 54, 62]),
            qStart: 'lanzó una moneda equilibrada',
            outcome: 'caras',
            theo: '0,5',
            big: '10.000 lanzamientos',
          },
          {
            trials: randChoice([60, 120]),
            hits: randChoice([11, 22]),
            qStart: 'lanzó un dado común',
            outcome: 'el número 6',
            theo: '1/6 (≈ 0,17)',
            big: '12.000 lanzamientos',
          },
          {
            trials: randChoice([80, 100]),
            hits: randChoice([23, 28]),
            qStart: 'giró una ruleta de 4 colores iguales',
            outcome: 'color rojo',
            theo: '0,25',
            big: '8.000 giros',
          },
        ];
        const cc = convCases[Math.floor(absV / 4) % convCases.length];
        const obsFr = formatDec(Math.round((cc.hits / cc.trials) * 100) / 100);
        return {
          id: qId,
          prompt: `${name} ${cc.qStart} ${cc.trials} veces y obtuvo ${cc.outcome} en ${cc.hits} ocasiones (fr = ${obsFr}). Si la probabilidad teórica es ${cc.theo}, ¿qué ocurre al aumentar a ${cc.big}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`La frecuencia relativa experimental se acerca cada vez más a la probabilidad teórica (${cc.theo})`, [
            `La frecuencia relativa experimental se queda congelada exactamente en ${obsFr}`,
            'La probabilidad teórica cambia dependiendo del ensayo anterior',
            `Mientras más se repite el experimento, más se aleja de ${cc.theo}`,
          ]),
          correctAnswer: `La frecuencia relativa experimental se acerca cada vez más a la probabilidad teórica (${cc.theo})`,
          explanation: 'Al repetir un experimento muchas veces, la frecuencia relativa experimental tiende a estabilizarse cerca de la probabilidad teórica.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Experimental vs Teórica',
        };
      } else if (sub === 1) {
        const tableSpaces = [
          {
            title: 'Espacio muestral: 2 monedas',
            headers: ['Moneda 1 \\ Moneda 2', 'Cara (C)', 'Sello (S)'],
            rows: [['Cara (C)', '(C, C)', '(C, S)'], ['Sello (S)', '(S, C)', '(S, S)']],
            q: 'La tabla de doble entrada muestra los resultados posibles al lanzar DOS monedas. ¿Cuál es la probabilidad teórica de obtener DOS CARAS (C, C)?',
            ans: '1/4 (25%)',
            opts: ['1/2 (50%)', '1/3 (33%)', '3/4 (75%)'],
            exp: 'De los 4 resultados equiprobables, solo 1 es (C, C): P = 1/4 = 25%.',
          },
          {
            title: 'Espacio muestral: 2 monedas',
            headers: ['Moneda 1 \\ Moneda 2', 'Cara (C)', 'Sello (S)'],
            rows: [['Cara (C)', '(C, C)', '(C, S)'], ['Sello (S)', '(S, C)', '(S, S)']],
            q: 'Según la tabla de doble entrada al lanzar DOS monedas, ¿cuál es la probabilidad teórica de obtener AL MENOS UNA CARA?',
            ans: '3/4 (75%)',
            opts: ['1/4 (25%)', '1/2 (50%)', '2/3 (67%)'],
            exp: 'Los casos {(C,C), (C,S), (S,C)} tienen al menos una cara: 3 de 4 = 3/4 (75%).',
          },
          {
            title: 'Espacio muestral: Moneda y Dado de 4 caras',
            headers: ['Moneda \\ Dado', '1', '2', '3', '4'],
            rows: [['Cara (C)', '(C,1)', '(C,2)', '(C,3)', '(C,4)'], ['Sello (S)', '(S,1)', '(S,2)', '(S,3)', '(S,4)']],
            q: 'La tabla muestra el espacio muestral de lanzar 1 moneda y 1 dado tetraédrico (1 al 4). ¿Cuál es la probabilidad teórica de obtener CARA y NÚMERO PAR?',
            ans: '2/8 = 1/4 (25%)',
            opts: ['1/8 (12,5%)', '4/8 = 1/2 (50%)', '3/8 (37,5%)'],
            exp: 'Hay 8 pares posibles en total y 2 favorables: (C, 2) y (C, 4). P = 2/8 = 1/4.',
          },
          {
            title: 'Espacio muestral: Dos ruletas de 3 colores',
            headers: ['Ruleta 1 \\ Ruleta 2', 'Rojo (R)', 'Azul (A)', 'Verde (V)'],
            rows: [
              ['Rojo (R)', '(R,R)', '(R,A)', '(R,V)'],
              ['Azul (A)', '(A,R)', '(A,A)', '(A,V)'],
              ['Verde (V)', '(V,R)', '(V,A)', '(V,V)'],
            ],
            q: 'La tabla muestra las combinaciones al girar dos ruletas iguales (R, A, V). ¿Cuál es la probabilidad teórica de obtener el MISMO COLOR en ambas?',
            ans: '3/9 = 1/3',
            opts: ['1/9', '6/9 = 2/3', '1/2'],
            exp: 'Los pares del mismo color son (R,R), (A,A) y (V,V): 3 de 9 casos = 1/3.',
          },
        ];
        const ts = tableSpaces[Math.floor(absV / 4) % tableSpaces.length];
        return {
          id: qId,
          prompt: ts.q,
          visualType: 'table_data',
          visualData: { title: ts.title, headers: ts.headers, rows: ts.rows },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ts.ans, ts.opts),
          correctAnswer: ts.ans,
          explanation: ts.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Espacio Muestral en Tabla',
        };
      } else if (sub === 2) {
        const expCases = [
          { n: 200, hits: randChoice([30, 32, 34, 36, 38]), label: 'salir el número 6 en un dado común (P teórica = 1/6 ≈ 16,7%)' },
          { n: 200, hits: randChoice([46, 48, 52, 54]), label: 'caer en amarillo en una ruleta de 4 sectores iguales (P teórica = 25%)' },
          { n: 100, hits: randChoice([46, 47, 52, 54, 56]), label: 'obtener cara al lanzar una moneda (P teórica = 50%)' },
        ];
        const ec = expCases[Math.floor(absV / 4) % expCases.length];
        const obsPct = formatDec(Math.round((ec.hits / ec.n) * 1000) / 10);
        return {
          id: qId,
          prompt: `En un experimento se repitió ${ec.n} veces un ensayo para observar "${ec.label}", registrándose ${ec.hits} aciertos. ¿Cuál fue la frecuencia relativa experimental en PORCENTAJE (sin escribir %)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: obsPct,
          explanation: `Frecuencia relativa experimental = (${ec.hits} ÷ ${ec.n}) × 100 = ${obsPct}%, cercana a la teórica.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Porcentaje Experimental vs Teórico',
        };
      } else {
        const nTrials = randChoice([120, 240, 300, 600]);
        const fracDen = randChoice([2, 3, 4, 6]);
        const expected = nTrials / fracDen;
        return {
          id: qId,
          prompt: `Un evento tiene probabilidad teórica 1/${fracDen}. Si se realiza el experimento ${nTrials} veces, ¿aproximadamente cuántas veces se espera que ocurra este resultado?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(expected),
          explanation: `Frecuencia esperada ≈ ${nTrials} × (1/${fracDen}) = ${expected} veces.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Frecuencia Esperada desde Probabilidad',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const a = randChoice([2, 3, 4, 5, 6, 8]);
        const b = randChoice([2, 3, 4, 6]);
        const tot = a * b;
        return {
          id: qId,
          prompt: `Si realizas un experimento compuesto de dos etapas independientes: la etapa 1 tiene ${a} resultados posibles y la etapa 2 tiene ${b} resultados posibles, ¿cuántos resultados tiene el espacio muestral en su diagrama de árbol?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(tot),
          explanation: `Cada rama de la primera etapa se combina con la segunda: ${a} × ${b} = ${tot} resultados posibles.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conteo de Espacio Muestral',
        };
      } else if (sub === 1) {
        const bagSpecs = [
          { total: 4, red: 3, trials: 200, hits: randChoice([146, 150, 154]) },
          { total: 4, red: 1, trials: 200, hits: randChoice([46, 50, 54]) },
          { total: 5, red: 2, trials: 200, hits: randChoice([76, 80, 84]) },
          { total: 5, red: 3, trials: 200, hits: randChoice([116, 120, 124]) },
          { total: 6, red: 3, trials: 300, hits: randChoice([145, 150, 155]) },
          { total: 8, red: 5, trials: 400, hits: randChoice([244, 250, 256]) },
        ];
        const bs = bagSpecs[Math.floor(absV / 4) % bagSpecs.length];
        const obsPctNum = Math.round((bs.hits / bs.trials) * 100);
        return {
          id: qId,
          prompt: `Una bolsa opaca tiene ${bs.total} fichas (entre rojas y azules). Tras sacar una ficha con reposición ${bs.trials} veces, salió roja ${bs.hits} veces (~${obsPctNum}%). ¿Cuántas fichas ROJAS es más probable que contenga la bolsa?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(bs.red),
          explanation: `La frecuencia relativa experimental es ~${obsPctNum}% ≈ ${bs.red}/${bs.total}, por lo que lo más probable es que haya ${bs.red} fichas rojas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Inferencia desde Frecuencias',
        };
      } else if (sub === 2) {
        const trials = randChoice([100, 200, 500]);
        const pTheoPct = randChoice([25, 50]);
        const obsHits = pTheoPct === 25 ? Math.round(trials * randChoice([0.52, 0.56])) : Math.round(trials * randChoice([0.82, 0.86]));
        const obsPct = Math.round((obsHits / trials) * 100);
        return {
          id: qId,
          prompt: `Un dado especial debería marcar cara ganadora el ${pTheoPct}% de las veces si fuera justo. Sin embargo, al lanzarlo ${trials} veces salió ganadora ${obsHits} veces (${obsPct}%). ¿Qué conclusión estadística es la más razonable?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`El dado probablemente está cargado/desbalanceado, pues ${obsPct}% se aleja mucho del ${pTheoPct}% esperado en ${trials} ensayos`, [
            'El dado es perfectamente justo porque cualquier número puede salir siempre',
            'La probabilidad teórica cambió de golpe durante el experimento',
            `Faltaron 2 lanzamientos para que llegara exactamente al ${pTheoPct}%`,
          ]),
          correctAnswer: `El dado probablemente está cargado/desbalanceado, pues ${obsPct}% se aleja mucho del ${pTheoPct}% esperado en ${trials} ensayos`,
          explanation: `Con una muestra grande (${trials} ensayos), una diferencia tan amplia (${obsPct}% vs ${pTheoPct}%) sugiere que el experimento no es equiprobable.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Detección de Sesgo Experimental',
        };
      } else {
        const s1 = randInt(2, 4);
        const s2 = randInt(2, 4);
        const s3 = randInt(2, 3);
        const totalTree = s1 * s2 * s3;
        return {
          id: qId,
          prompt: `En un diagrama de árbol de 3 etapas sucesivas (ruleta de ${s1} colores, luego una urna de ${s2} letras y al final ${s3} monedas/opciones), ¿cuántas ramas finales distintas tiene el espacio muestral?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(totalTree),
          explanation: `Cantidad total de ramas = ${s1} × ${s2} × ${s3} = ${totalTree}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diagrama de Árbol Compuesto',
        };
      }
    }
  },

  // =========================================================
  // 8° BÁSICO DATOS Y PROBABILIDADES: OA 15, OA 16, OA 17
  // =========================================================
  '8_basico::OA 15': (level, oa, qId, v) => {
    // OA 15: Medidas de posición — percentiles, cuartiles y diagramas de cajón
    const absV = Math.abs(v);
    const min = randInt(10, 22);
    const q1 = min + randInt(6, 12);
    const q2 = q1 + randInt(5, 11);
    const q3 = q2 + randInt(6, 12);
    const max = q3 + randInt(8, 15);
    const rows = [[String(min), String(q1), String(q2), String(q3), String(max)]];
    const themes = [
      'los puntajes de un ensayo',
      'los tiempos de lectura (min)',
      'las notas de un curso (escala 10-70)',
      'la cantidad de ejercicios resueltos',
      'la estatura en centímetros de un grupo',
      'las horas de estudio semanal',
    ];
    const th = themes[absV % themes.length];
    if (level === 'facil') {
      const ask = absV % 5;
      const labels = ['Valor Mínimo', 'Primer Cuartil (Q1, 25%)', 'Mediana o Segundo Cuartil (Q2, 50%)', 'Tercer Cuartil (Q3, 75%)', 'Valor Máximo'];
      const vals = [min, q1, q2, q3, max];
      const cats = [
        'Nivel 1: Extremo Mínimo en Cajón',
        'Nivel 1: Primer Cuartil (Q1)',
        'Nivel 1: Mediana (Q2) en Cajón',
        'Nivel 1: Tercer Cuartil (Q3)',
        'Nivel 1: Extremo Máximo en Cajón',
      ];
      const stems = [
        `La tabla resume el diagrama de cajón de ${th} (entre ${min} y ${max}). ¿Cuál es el ${labels[ask]}?`,
        `En el gráfico de caja y bigotes sobre ${th} (mediana ${q2}), identifica el valor de ${labels[ask]}:`,
        `Observa el resumen estadístico de ${th} (Q1 = ${q1}, Q3 = ${q3}). ¿Cuánto vale ${labels[ask]}?`,
        `Analizando las medidas de posición de ${th} (Q1=${q1}, Q2=${q2}, Q3=${q3}), ¿qué valor corresponde a ${labels[ask]}?`,
        `De acuerdo con el diagrama de cajón para ${th} [${min} .. ${max}], indica cuál es el ${labels[ask]}:`,
      ];
      return {
        id: qId,
        prompt: stems[(absV + ask) % stems.length],
        visualType: 'table_data',
        visualData: { title: 'Resumen de 5 números (Diagrama de Cajón)', headers: ['Mínimo', 'Q1 (25%)', 'Q2 / Mediana (50%)', 'Q3 (75%)', 'Máximo'], rows },
        questionType: 'numeric',
        correctAnswer: String(vals[ask]),
        explanation: `En la tabla del diagrama de cajón, ${labels[ask]} = ${vals[ask]}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: cats[ask],
      };
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const ric = q3 - q1;
        return {
          id: qId,
          prompt: `Observa el diagrama de cajón de ${th} (Q1 = ${q1}, Q3 = ${q3}). ¿Cuánto mide el RANGO INTERCUARTÍLICO (RIC = Q3 − Q1)?`,
          visualType: 'table_data',
          visualData: { title: 'Resumen del Diagrama de Cajón', headers: ['Mínimo', 'Q1', 'Q2', 'Q3', 'Máximo'], rows },
          questionType: 'numeric',
          correctAnswer: String(ric),
          explanation: `RIC = Q3 − Q1 = ${q3} − ${q1} = ${ric}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Rango Intercuartílico',
        };
      } else if (sub === 1) {
        const p = randChoice([25, 50, 75]);
        const ans = p === 25 ? q1 : p === 50 ? q2 : q3;
        return {
          id: qId,
          prompt: `Según el resumen de ${th} (Q1=${q1}, Q2=${q2}, Q3=${q3}), ¿qué valor corresponde al PERCENTIL ${p} (P${p})?`,
          visualType: 'table_data',
          visualData: { title: 'Medidas de Posición', headers: ['Mínimo', 'Q1', 'Q2', 'Q3', 'Máximo'], rows },
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `P25 = Q1 (${q1}), P50 = Q2 (${q2}) y P75 = Q3 (${q3}). Luego P${p} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Equivalencia Percentiles y Cuartiles',
        };
      } else {
        const range = max - min;
        return {
          id: qId,
          prompt: `Con los datos de ${th} (Mín = ${min}, Máx = ${max}), ¿cuál es el RANGO TOTAL (Máximo − Mínimo)?`,
          visualType: 'table_data',
          visualData: { title: 'Resumen de 5 números', headers: ['Mínimo', 'Q1', 'Q2', 'Q3', 'Máximo'], rows },
          questionType: 'numeric',
          correctAnswer: String(range),
          explanation: `Rango total = Máximo − Mínimo = ${max} − ${min} = ${range}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Dispersión Total en Cajón',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const arr = [12, 16, 20, 24, 28, 32, 36, 40].map(x => x + (absV % 7));
        const q1Val = (arr[1] + arr[2]) / 2;
        const q3Val = (arr[5] + arr[6]) / 2;
        const askQ3 = absV % 6 >= 3;
        return {
          id: qId,
          prompt: `Considera la lista ordenada de 8 tiempos (en min): ${arr.join(', ')}. ¿Cuál es el valor del ${askQ3 ? 'Tercer Cuartil (Q3)' : 'Primer Cuartil (Q1)'}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(askQ3 ? q3Val : q1Val),
          explanation: askQ3
            ? `La mitad superior es [${arr.slice(4).join(', ')}]; su mediana es (${arr[5]} + ${arr[6]}) ÷ 2 = ${q3Val}.`
            : `La mitad inferior es [${arr.slice(0, 4).join(', ')}]; su mediana es (${arr[1]} + ${arr[2]}) ÷ 2 = ${q1Val}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Cálculo de Cuartiles',
        };
      } else if (sub === 1) {
        const pK = randChoice([65, 75, 80, 85, 90]);
        return {
          id: qId,
          prompt: `Si un postulante obtuvo un puntaje ubicado en el PERCENTIL ${pK} (P${pK}) en una prueba comunal, ¿qué significa correctamente este resultado?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Superó o igualó al ${pK}% de los participantes, y solo el ${100 - pK}% obtuvo más puntaje`, [
            `Respondió exactamente el ${pK}% de las preguntas de la prueba`,
            `Quedó en el puesto número ${pK} de la lista`,
            `El ${pK}% de los participantes obtuvo más puntaje que él`,
          ]),
          correctAnswer: `Superó o igualó al ${pK}% de los participantes, y solo el ${100 - pK}% obtuvo más puntaje`,
          explanation: `El percentil ${pK} indica el valor bajo el cual se ubica aproximadamente el ${pK}% de los datos ordenados.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Interpretación de Percentiles',
        };
      } else {
        const ricA = randInt(8, 12);
        const ricB = ricA + randInt(10, 18);
        return {
          id: qId,
          prompt: `Al comparar dos diagramas de cajón: el Curso A tiene Q1 = 40 y Q3 = ${40 + ricA}; el Curso B tiene Q1 = 35 y Q3 = ${35 + ricB}. ¿Qué curso presenta MAYOR dispersión en su 50% central de puntajes?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`El Curso B (su RIC mide ${ricB}, mayor que ${ricA} en el Curso A)`, [
            `El Curso A (su Q1 es mayor que el del Curso B)`,
            'Ambos tienen exactamente la misma dispersión central',
            'No se puede saber usando Q1 y Q3',
          ]),
          correctAnswer: `El Curso B (su RIC mide ${ricB}, mayor que ${ricA} en el Curso A)`,
          explanation: `El rango intercuartílico RIC = Q3 − Q1 mide la dispersión del 50% central: Curso B (${ricB}) > Curso A (${ricA}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación de Diagramas de Cajón',
        };
      }
    }
  },

  '8_basico::OA 16': (level, oa, qId, v) => {
    // OA 16: Evaluación de sesgos en medios y encuestas, escalas engañosas (100% único en los 3 niveles)
    const absV = Math.abs(v);
    const pA = randChoice([51, 52, 53, 54]);
    const pB = 50;
    const radioPct = randChoice([91, 93, 95, 97]);
    const baseSmall = randChoice([1, 2, 3]);
    const scaleTop = randChoice([40, 50, 80, 100, 120]);
    const nSmall = randChoice([8, 10, 12, 15]);
    const prod = randChoice(['jugo natural', 'cereal integral', 'yogurt', 'detergente', 'jabón']);
    const cityArea = randChoice(['la plaza central', 'el centro comercial', 'un estadio', 'una cafetería']);
    const itemsEasy = [
      {
        q: `Un aviso muestra un gráfico de barras donde el ${prod} A mide ${pA}% y el B mide ${pB}%, pero el eje vertical empieza en ${pB - 1}% en lugar de 0%, haciendo ver la barra A mucho más alta. ¿Qué engaño estadístico usa?`,
        ans: 'Eje vertical truncado (no parte en cero) que exagera una diferencia mínima',
        opts: ['Muestra aleatoria demasiado grande', 'Uso correcto de regla de Laplace', 'Frecuencia acumulada invertida'],
        exp: 'Cortar el eje Y (no iniciar en 0) en gráficos de barras distorsiona visualmente las proporciones reales.',
        cat: 'Nivel 1: Eje Truncado',
      },
      {
        q: `Un comercial afirma: "¡9 de cada ${nSmall} personas prefieren nuestro ${prod}!", pero en letra chica dice "encuesta a ${nSmall} trabajadores dentro de la propia fábrica". ¿Por qué es engañosa?`,
        ans: `La muestra es muy pequeña (n = ${nSmall}) y está sesgada (no es aleatoria ni independiente)`,
        opts: ['Porque no usó un gráfico circular', 'Porque debía usar un diagrama de cajón', 'Porque no calculó el rango intercuartílico'],
        exp: `Una muestra de ${nSmall} empleados de la misma empresa no representa a la población general.`,
        cat: 'Nivel 1: Muestra Pequeña y Sesgada',
      },
      {
        q: `Un pictograma muestra que las ventas de la tienda A (${randInt(20, 40)} mil) duplicaron a las de B usando un ícono el doble de ancho Y el doble de alto (4 veces más área). ¿Qué efecto visual engañoso produce?`,
        ans: 'El área crece al cuadrado (4 veces más grande) exagerando el doble real',
        opts: ['Muestra un crecimiento negativo', 'Elimina las categorías del eje horizontal', 'Reduce el tamaño de la muestra'],
        exp: 'Duplicar tanto ancho como alto cuadruplica el área de la figura, engañando al lector respecto a la proporción real (2:1).',
        cat: 'Nivel 1: Área Engañosa en Pictogramas',
      },
      {
        q: `En un noticiero muestran un gráfico circular donde tres porcentajes de categorías excluyentes suman ${randChoice([115, 120, 125, 130])}% (${randChoice([45, 50])}%, 40% y 35%). ¿Cuál es el error evidente?`,
        ans: 'Las partes de un gráfico circular de categorías excluyentes siempre deben sumar 100%',
        opts: ['El eje vertical debía empezar en cero', 'Faltó calcular la desviación estándar', 'Los ángulos deben medir todos 90°'],
        exp: 'Un gráfico circular representa la totalidad (100%); una suma distinta indica datos inconsistentes o categorías traslapadas.',
        cat: 'Nivel 1: Suma Incorrecta en Gráfico Circular',
      },
      {
        q: `Una infografía sobre ${prod} compara dos marcas en un gráfico de barras sin números ni marcas de escala en el eje vertical. ¿Por qué dificulta una lectura honesta?`,
        ans: 'Sin escala numérica clara en el eje vertical no se puede verificar si las alturas son proporcionales',
        opts: ['Porque los gráficos de barras solo permiten dos colores iguales', 'Porque debería usar únicamente números negativos', 'Porque elimina la muestra aleatoria'],
        exp: 'Omitir la escala o unidades del eje impide comprobar las magnitudes reales detrás del dibujo.',
        cat: 'Nivel 1: Falta de Escala Numérica',
      },
      {
        q: `Un folleto muestra barras de ventas con el eje vertical invertido (el 0 arriba y el ${scaleTop} abajo), haciendo ver una caída como si fuera subida. ¿Qué falla presenta?`,
        ans: 'Invertir la dirección natural del eje vertical induce una lectura opuesta a la tendencia real',
        opts: ['Calcula mal el percentil 25', 'Excede el 100% del gráfico circular', 'Usa demasiadas categorías en el eje X'],
        exp: 'Invertir el eje Y confunde visualmente incrementos con descensos.',
        cat: 'Nivel 1: Eje Invertido',
      },
      {
        q: `En una tabla de un diario sobre tiempos de traslado, se mezclan ${randInt(10, 20)} minutos con horas sin unificar la unidad de medida en el gráfico. ¿Qué problema genera?`,
        ans: 'Las alturas del gráfico no son comparables al usar unidades distintas en un mismo eje',
        opts: ['Convierte el gráfico en un pictograma', 'Garantiza una muestra representativa', 'Elimina los valores atípicos'],
        exp: 'Todo eje cuantitativo debe usar una única unidad homogénea para que la comparación visual sea válida.',
        cat: 'Nivel 1: Unidades Inconsistentes',
      },
    ];
    const itemsMed = [
      {
        q: `Una radio pregunta en su sitio web: "¿Cree usted que el hermoso proyecto de ${cityArea} debe aprobarse?", y concluye que "el ${radioPct}% apoya la medida". ¿Qué sesgo presenta la encuesta?`,
        ans: 'Pregunta tendenciosa (inductiva) y muestra autoseleccionada solo de oyentes',
        opts: ['Eje horizontal sin unidades', 'Error al calcular la mediana', 'Muestra demasiado equilibrada'],
        exp: 'Usar adjetivos como "hermoso" induce la respuesta, y votar por web autoselecciona solo a ciertos oyentes.',
        cat: 'Nivel 2: Pregunta Tendenciosa',
      },
      {
        q: `En un gráfico de líneas sobre gastos de ${randInt(2020, 2023)}–2025, los años del eje horizontal están espaciados irregularmente (1 año, luego 4 años, luego 1 mes a igual distancia). ¿Cómo distorsiona esto?`,
        ans: 'Altera la pendiente y hace ver cambios graduales como si fueran saltos bruscos',
        opts: ['Convierte el gráfico en uno circular', 'Elimina la necesidad de usar unidades', 'Asegura que el eje vertical parta en cero'],
        exp: 'Una escala temporal no uniforme deforma visualmente la rapidez real con que ocurren los cambios.',
        cat: 'Nivel 2: Escala Temporal Irregular',
      },
      {
        q: `Una encuesta sobre "calidad del transporte en hora punta laboral" se aplica únicamente el domingo a las ${randInt(9, 11)}:00 AM en ${cityArea}. ¿Qué problema metodológico tiene?`,
        ans: 'Sesgo de horario y lugar: no recoge la experiencia real de quienes viajan en hora punta',
        opts: ['Es un muestreo aleatorio estratificado perfecto', 'El eje vertical está invertido', 'Calculó la moda en vez de la mediana'],
        exp: 'El momento y lugar de recolección excluyen precisamente a la población afectada en horario laboral/escolar.',
        cat: 'Nivel 2: Sesgo de Recolección',
      },
      {
        q: `Un informe sobre ${prod} muestra solo las ventas de los últimos ${randInt(2, 4)} meses (al alza) y oculta que en los últimos 3 años cayeron a la mitad. ¿Qué recurso engañoso usa?`,
        ans: 'Selección conveniente de la ventana temporal ("cherry-picking") para ocultar la tendencia real',
        opts: ['Uso de eje vertical desde cero', 'Cálculo de percentiles exactos', 'Redondeo de frecuencias relativas'],
        exp: 'Recortar arbitrariamente el período temporal permite presentar una caída general como si fuera un alza sostenida.',
        cat: 'Nivel 2: Recorte Temporal',
      },
      {
        q: `Un gráfico 3D inclinado muestra la porción verde (${randChoice([22, 24, 26])}%) adelante y más grande visualmente que la azul (${randChoice([28, 30, 32])}%) ubicada atrás. ¿Por qué es engañoso el efecto 3D?`,
        ans: 'La perspectiva 3D distorsiona los ángulos y áreas haciendo parecer mayor una categoría menor',
        opts: ['Porque los porcentajes no pueden ser múltiplos de 5', 'Porque todo gráfico circular debe ir en barra', 'Porque cambia la frecuencia absoluta'],
        exp: 'La inclinación en perspectiva agranda las secciones del frente y achica las del fondo.',
        cat: 'Nivel 2: Perspectiva 3D Distorsionada',
      },
      {
        q: `Un estudio sobre consumo digital en toda la región entrevista únicamente a asistentes de una feria tecnológica. ¿Por qué el resultado tiene sesgo de selección?`,
        ans: 'El grupo entrevistado en la feria tiene mucho mayor interés tecnológico que el promedio regional',
        opts: ['Porque las ferias no tienen internet', 'Porque faltó truncar el eje vertical', 'Porque la muestra aleatoria siempre falla'],
        exp: 'Seleccionar participantes en un lugar afín al tema sobreestima el fenómeno respecto a la población total.',
        cat: 'Nivel 2: Sesgo de Selección',
      },
    ];
    const itemsHard = [
      {
        q: `Un titular dice: "Aumentaron un 100% los incidentes de tránsito en el pasaje", cuando en realidad pasaron de ${baseSmall} caso el año pasado a ${baseSmall * 2} este año. ¿Qué falla comunicativa busca exagerar el titular?`,
        ans: 'Usar porcentajes sobre un número base diminuto sin informar las cifras absolutas',
        opts: ['Redondear decimales a la centésima', 'Elegir una escala temporal anual', 'Usar gráfico de barras en vez de tabla'],
        exp: `En bases muy pequeñas (${baseSmall} a ${baseSmall * 2}), un cambio mínimo produce variaciones porcentuales enormes (100%).`,
        cat: 'Nivel 3: Porcentajes sin Base',
      },
      {
        q: `Un estudio observa que en verano suben tanto las ventas de ${prod} frío como los rescates en playas, y un blog concluye que "comprar ${prod} causa accidentes". ¿Qué error comete?`,
        ans: 'Confundir correlación con causalidad: el calor de verano es la variable oculta que explica ambos aumentos',
        opts: ['Usar una muestra demasiado grande', 'Aplicar el principio multiplicativo al revés', 'Truncar el eje horizontal del gráfico'],
        exp: 'Que dos variables varíen juntas no implica que una cause la otra; puede existir un factor común (la temporada estival).',
        cat: 'Nivel 3: Correlación vs Causalidad',
      },
      {
        q: `Una encuesta telefónica voluntaria recibe ${randChoice([1600, 2000, 2400])} llamadas respondiendo "Sí" y ${randChoice([400, 500, 600])} respondiendo "No", concluyendo que "el 80% del país está a favor". ¿Por qué no es válida esta inferencia?`,
        ans: 'Es una muestra autoseleccionada (sesgo de respuesta voluntaria), no una muestra aleatoria representativa',
        opts: ['Porque no se calculó el porcentaje exacto', 'Porque una muestra grande nunca sirve', 'Porque debía calcularse el cuartil 3 primero'],
        exp: 'Las encuestas voluntarias atraen sobre todo a personas con posturas extremas y carecen de selección aleatoria.',
        cat: 'Nivel 3: Respuesta Voluntaria',
      },
      {
        q: `Un gráfico compara ingresos de 2022 vs 2024 usando barras donde el eje vertical salta de $0 a $${scaleTop} millones y luego avanza de $1 millón en $1 millón (${scaleTop}, ${scaleTop + 1}, ${scaleTop + 2}). ¿Qué ocurre con la lectura?`,
        ans: 'La escala discontinua distorsiona las alturas haciendo que pequeñas diferencias parezcan gigantes',
        opts: ['Hace que todas las barras tengan exactamente altura cero', 'Elimina la posibilidad de leer el valor exacto', 'Convierte los porcentajes en frecuencias acumuladas'],
        exp: 'Romper la escala lineal del eje Y engaña al ojo humano, que interpreta el largo de las barras como proporcional al valor.',
        cat: 'Nivel 3: Escala Discontinua',
      },
      {
        q: `Una empresa publica que "ningún usuario reclamó en nuestra encuesta", pero el formulario se envió en un enlace complejo solo en horario laboral a clientes del plan VIP. ¿Qué sesgo explica la ausencia de reclamos?`,
        ans: 'Sesgo de cobertura y no respuesta: el diseño excluyó a la mayoría de los usuarios afectados',
        opts: ['Uso de eje vertical en cero', 'Cálculo exacto de la mediana', 'Exceso de aleatoriedad en el sorteo'],
        exp: 'Limitar el acceso a un grupo privilegiado y un horario restringido sesga completamente la conclusión.',
        cat: 'Nivel 3: Sesgo de Cobertura',
      },
      {
        q: `Una nota afirma que "el ${randChoice([70, 75, 80])}% de quienes terminaron el curso aprobó con excelencia", pero oculta que el 60% abandonó antes del examen final. ¿Qué sesgo ocurre?`,
        ans: 'Sesgo de supervivencia: analiza solo a quienes completaron el proceso e ignora a quienes desertaron',
        opts: ['Uso de eje Y partido en cero', 'Exceso de aleatorización estratificada', 'Error de redondeo decimal'],
        exp: 'Evaluar únicamente a los "sobrevivientes" de un proceso sobreestima artificialmente la tasa de éxito real.',
        cat: 'Nivel 3: Sesgo de Supervivencia',
      },
      {
        q: `En un debate se comparan dos ciudades usando la cantidad total de robos (${randInt(200, 400)} vs ${randInt(800, 1200)}) sin dividir por el número de habitantes. ¿Por qué es engañosa la comparación directa de cifras absolutas?`,
        ans: 'Una ciudad mucho más poblada puede tener más casos totales pero menor tasa por habitante (frecuencia relativa)',
        opts: ['Porque los datos deben ordenarse alfabéticamente', 'Porque nunca se pueden comparar dos ciudades en tablas', 'Porque falta un gráfico 3D'],
        exp: 'Para comparar poblaciones de distinto tamaño de manera justa se deben usar tasas o frecuencias relativas, no solo totales brutos.',
        cat: 'Nivel 3: Cifras Absolutas vs Tasas',
      },
    ];
    const allPools = level === 'facil' ? [...itemsEasy, ...itemsMed] : level === 'medio' ? [...itemsMed, ...itemsEasy, ...itemsHard] : [...itemsHard, ...itemsMed];
    const primaryPool = level === 'facil' ? itemsEasy : level === 'medio' ? itemsMed : itemsHard;
    const it = absV < primaryPool.length ? primaryPool[absV % primaryPool.length] : allPools[absV % allPools.length];
    return {
      id: qId,
      prompt: it.q,
      visualType: 'none',
      questionType: 'multiple_choice',
      options: uniqueMcOptions(it.ans, it.opts),
      correctAnswer: it.ans,
      explanation: it.exp,
      oaCode: oa.code,
      difficulty: level,
      categoryLabel: it.cat,
    };
  },

  '8_basico::OA 17': (level, oa, qId, v) => {
    // OA 17: Principio combinatorio multiplicativo, tablas/árboles y probabilidad compuesta
    const absV = Math.abs(v);
    if (level === 'facil') {
      const a = randInt(3, 8);
      const b = randInt(2, 7);
      const sub = absV % 4;
      const prompts = [
        { p: `Para armar una colación puedes elegir entre ${a} tipos de sándwich y ${b} sabores de jugo. Aplicando el principio multiplicativo, ¿cuántas combinaciones distintas de 1 sándwich y 1 jugo existen?`, c: 'Nivel 1: Combinaciones de Menú' },
        { p: `Para viajar de la ciudad A a la B hay ${a} caminos, y de la B a la C hay ${b} caminos. ¿De cuántas maneras distintas puedes ir de A hasta C pasando por B?`, c: 'Nivel 1: Conteo de Rutas' },
        { p: `Un uniforme escolar ofrece ${a} modelos de polera y ${b} tipos de pantalón o buzo. ¿Cuántas tenidas distintas se pueden armar?`, c: 'Nivel 1: Combinaciones de Vestuario' },
        { p: `Una heladería vende ${a} sabores de helado y ${b} tipos de salsa. ¿Cuántas combinaciones de 1 helado con 1 salsa puedes pedir?`, c: 'Nivel 1: Principio Multiplicativo (2 etapas)' },
      ];
      return {
        id: qId,
        prompt: prompts[sub].p,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(a * b),
        explanation: `Por principio multiplicativo: ${a} × ${b} = ${a * b} combinaciones posibles.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: prompts[sub].c,
      };
    } else if (level === 'medio') {
      const a = randInt(2, 6);
      const b = randInt(2, 6);
      const c = randInt(2, 5);
      const sub = absV % 4;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En un menú escolar hay ${a} entradas, ${b} platos de fondo y ${c} postres. ¿Cuántos menús completos diferentes (1 entrada, 1 fondo y 1 postre) se pueden formar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(a * b * c),
          explanation: `Principio multiplicativo en diagrama de árbol de 3 niveles: ${a} × ${b} × ${c} = ${a * b * c} opciones.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Árbol de 3 Etapas',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Un estudiante diseña su clave con ${a} letras iniciales posibles, seguidas de ${b} dígitos y ${c} símbolos especiales. ¿Cuántas claves distintas de 3 caracteres puede crear?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(a * b * c),
          explanation: `Por principio multiplicativo: ${a} × ${b} × ${c} = ${a * b * c} claves distintas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo de Claves',
        };
      } else if (sub === 2) {
        const total = a * b;
        return {
          id: qId,
          prompt: `Para armar un kit deportivo hay ${a} poleras y algunos shorts. Si en total se pueden formar ${total} conjuntos distintos de polera y short, ¿cuántos modelos de short hay?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(b),
          explanation: `${a} × shorts = ${total} → shorts = ${total} ÷ ${a} = ${b}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Factor Faltante en Conteo',
        };
      } else {
        return {
          id: qId,
          prompt: `Para armar una bicicleta puedes escoger ${a} colores de cuadro, ${b} tamaños de aro y ${c} tipos de asiento. ¿Cuántas configuraciones distintas existen?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(a * b * c),
          explanation: `${a} × ${b} × ${c} = ${a * b * c} configuraciones posibles.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Combinatoria en Árbol',
        };
      }
    } else {
      const sub = absV % 5;
      if (sub === 0) {
        const digits = randChoice([2, 3, 4]);
        const choices = randChoice([3, 4, 5, 6, 7]);
        const total = Math.pow(choices, digits);
        return {
          id: qId,
          prompt: `Un candado de ${digits} dígitos permite usar cualquiera de los números del 1 al ${choices} en cada casilla (pudiendo repetirse). ¿Cuántas claves distintas existen en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `Cada una de las ${digits} posiciones tiene ${choices} opciones: ${Array(digits).fill(choices).join(' × ')} = ${total} claves.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conteo con Repetición',
        };
      } else if (sub === 1) {
        const choices = randChoice([4, 5, 6, 7, 8]);
        const total = choices * (choices - 1) * (choices - 2);
        return {
          id: qId,
          prompt: `Con los dígitos del 1 al ${choices}, ¿cuántos números de 3 cifras DISTINTAS (sin repetir dígitos) se pueden formar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `La primera cifra tiene ${choices} opciones, la segunda ${choices - 1} y la tercera ${choices - 2}: ${choices} × ${choices - 1} × ${choices - 2} = ${total}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conteo Sin Repetición',
        };
      } else if (sub === 2) {
        const nLetters = randChoice([2, 3, 4, 5]);
        const nDigits = randChoice([3, 4, 5, 6]);
        const totalCodes = nLetters * nDigits;
        const target = `${String.fromCharCode(65 + randInt(0, nLetters - 1))}-${randInt(1, nDigits)}`;
        return {
          id: qId,
          prompt: `Una clave de 2 símbolos elige primero una de ${nLetters} letras y luego un número del 1 al ${nDigits}. Si alguien prueba una clave al azar (por ejemplo ${target}), ¿cuál es la probabilidad de acertar al primer intento?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`1/${totalCodes}`, [`1/${nLetters + nDigits}`, `1/${nLetters}`, `1/${nDigits}`, `2/${totalCodes}`]),
          correctAnswer: `1/${totalCodes}`,
          explanation: `Por principio multiplicativo hay ${nLetters} × ${nDigits} = ${totalCodes} claves posibles; acertar 1 de ellas tiene probabilidad 1/${totalCodes}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Probabilidad con Conteo Multiplicativo',
        };
      } else if (sub === 3) {
        const r = randChoice([3, 4, 5]);
        const dFaces = randChoice([4, 6, 8]);
        const tot = r * dFaces;
        const targetColor = randChoice(['ROJO', 'AZUL', 'VERDE']);
        const targetNum = randInt(1, dFaces);
        return {
          id: qId,
          prompt: `Se gira una ruleta de ${r} colores iguales y se lanza un dado de ${dFaces} caras (1 al ${dFaces}). ¿Cuál es la probabilidad en el árbol de obtener ${targetColor} y el número ${targetNum}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`1/${tot}`, [`1/${r + dFaces}`, `1/${dFaces}`, `2/${tot}`, `1/${r}`]),
          correctAnswer: `1/${tot}`,
          explanation: `El árbol tiene ${r} × ${dFaces} = ${tot} ramas equiprobables, y solo 1 corresponde a (${targetColor}, ${targetNum}) → P = 1/${tot}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Probabilidad en Árbol Compuesto',
        };
      } else {
        const nCoins = randChoice([3, 4]);
        const branches = Math.pow(2, nCoins);
        const fav = nCoins === 3 ? 3 : 4;
        const favDesc = nCoins === 3 ? 'EXACTAMENTE 2 CARAS y 1 SELLO' : 'EXACTAMENTE 3 CARAS y 1 SELLO';
        const simp = simplifyFrac(fav, branches).str;
        return {
          id: qId,
          prompt: `Al lanzar ${nCoins} monedas al aire (diagrama de árbol con ${branches} ramas equiprobables), ¿cuál es la probabilidad teórica (fracción simplificada) de obtener ${favDesc}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(simp, [`1/${branches}`, `1/${nCoins}`, simplifyFrac(branches - 1, branches).str, '1/2'], ['1/8', '3/8', '1/4']),
          correctAnswer: simp,
          explanation: `De las ${branches} ramas del árbol, ${fav} cumplen con ${favDesc}: P = ${fav}/${branches} = ${simp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Árbol de Monedas',
        };
      }
    }
  },
};

export function generateSpecializedDataProbQuestion(
  level: 'facil' | 'medio' | 'dificil',
  grade: GradeLevel,
  oa: LearningObjective,
  qId: string,
  variant: number
): Question | null {
  const fn = GENERATORS[makeKey(grade, oa.code)];
  return fn ? fn(level, oa, qId, variant) : null;
}
