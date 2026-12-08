import { GradeLevel, LearningObjective, Question } from '../types';
import {
  CHILEAN_NAMES,
  OAGenFn,
  formatDec,
  randChoice,
  randInt,
  uniqueMcOptions,
} from './oaGeneratorHelpers';

const makeKey = (grade: GradeLevel, code: string) => `${grade}::${code}`;

const GENERATORS: Record<string, OAGenFn> = {
  // =========================================================
  // 1° BÁSICO MEDICIÓN: OA 16, OA 17, OA 18
  // =========================================================
  '1_basico::OA 16': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name1 = randChoice(CHILEAN_NAMES);
    const name2 = randChoice(CHILEAN_NAMES.filter(n => n !== name1));
    if (sub === 0) {
      const a = randInt(3, 9);
      const b = a + randInt(5, 15);
      const unit = randChoice(['aplausos', 'pasos', 'cuentas hasta diez', 'palmas']);
      const acts = [
        ['guardar los lápices', 'ordenar la mochila'],
        ['amarrar un zapato', 'pintar un dibujo completo'],
        ['tomar un vaso de agua', 'almorzar todo el plato'],
        ['ponerse la chaqueta', 'leer un cuento largo'],
        ['lavarse las manos', 'recorrer el patio'],
      ];
      const [actShort, actLong] = acts[absV % acts.length];
      const askShort = absV % 6 >= 3;
      return {
        id: qId,
        prompt: `${name1} tardó ${a} ${unit} en ${actShort} y ${name2} tardó ${b} ${unit} en ${actLong}. ¿Qué actividad duró ${askShort ? 'MENOS' : 'MÁS'} tiempo?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(askShort ? actShort : actLong, [askShort ? actLong : actShort, 'Duraron exactamente lo mismo', 'No se puede saber']),
        correctAnswer: askShort ? actShort : actLong,
        explanation: `${a} ${unit} es menor duración que ${b} ${unit}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Duración con Unidades No Estandarizadas',
      };
    } else if (sub === 1) {
      const p1 = randInt(4, 10);
      const p2 = p1 + randInt(4, 12);
      const diff = p2 - p1;
      return {
        id: qId,
        prompt: `Una canción infantil dura ${p2} palmas y un saludo dura ${p1} palmas. ¿Cuántas palmas MÁS dura la canción que el saludo?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(diff),
        explanation: `${p2} − ${p1} = ${diff} palmas de diferencia.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Comparación de Duraciones',
      };
    } else {
      const scenarios = [
        { q: '¿Qué actividad dura MENOS tiempo en tu día escolar?', ans: 'Lavarse las manos antes de colación', opts: ['Toda la jornada de clases', 'El recreo completo de fútbol', 'Dormir toda la noche'] },
        { q: '¿Qué acción dura MÁS tiempo?', ans: 'Cocinar un pan amasado completo', opts: ['Dar un aplauso', 'Pestañear una vez', 'Decir "¡hola!"'] },
        { q: '¿Cuál actividad toma MENOS tiempo?', ans: 'Cerrar una puerta', opts: ['Ver una película', 'Dormir la siesta', 'Caminar 10 cuadras'] },
        { q: '¿Qué suceso dura MÁS tiempo?', ans: 'Las vacaciones de verano', opts: ['Un recreo escolar', 'Tomar desayuno', 'Subir una escalera'] },
        { q: '¿Cuál tarea toma MENOS tiempo?', ans: 'Escribir tu nombre', opts: ['Leer un libro de cuentos', 'Pintar toda una pared', 'Limpiar todo el patio'] },
        { q: '¿Qué actividad es MÁS LARGA?', ans: 'Un viaje en bus a otra ciudad', opts: ['Bostezar', 'Atarse un cordón', 'Guardar un cuaderno'] },
      ];
      const sc = scenarios[Math.floor(absV / 3) % scenarios.length];
      return {
        id: qId,
        prompt: `${sc.q} (${name1} te pregunta)`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(sc.ans, sc.opts),
        correctAnswer: sc.ans,
        explanation: `Comparando las duraciones cotidianas, la respuesta correcta es "${sc.ans}".`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Duración Cotidiana',
      };
    }
  },

  '1_basico::OA 17': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    if (level === 'facil') {
      const sub = absV % 4;
      const idx = randInt(0, 6);
      if (sub === 0) {
        const nextIdx = (idx + 1) % 7;
        return {
          id: qId,
          prompt: `Si hoy es ${days[idx]}, ¿qué día de la semana será MAÑANA?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(days[nextIdx], [days[(idx + 2) % 7], days[(idx + 6) % 7], days[idx]]),
          correctAnswer: days[nextIdx],
          explanation: `Después del ${days[idx]} viene el ${days[nextIdx]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Días de la Semana',
        };
      } else if (sub === 1) {
        const prevIdx = (idx + 6) % 7;
        return {
          id: qId,
          prompt: `Si hoy es ${days[idx]}, ¿qué día de la semana fue AYER?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(days[prevIdx], [days[(idx + 1) % 7], days[(idx + 2) % 7], days[idx]]),
          correctAnswer: days[prevIdx],
          explanation: `Antes del ${days[idx]} estuvo el ${days[prevIdx]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ayer, Hoy y Mañana',
        };
      } else if (sub === 2) {
        const after2 = (idx + 2) % 7;
        return {
          id: qId,
          prompt: `Si hoy es ${days[idx]}, ¿qué día será PASADO MAÑANA (en 2 días más)?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(days[after2], [days[(idx + 1) % 7], days[(idx + 3) % 7], days[(idx + 6) % 7]]),
          correctAnswer: days[after2],
          explanation: `Dos días después de ${days[idx]} es ${days[after2]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Secuencia de Días',
        };
      } else {
        const ord = idx + 1;
        return {
          id: qId,
          prompt: `Si el primer día de la semana escolar es el Lunes, ¿qué número de orden ocupa el ${days[idx]} dentro de la semana (1 al 7)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ord),
          explanation: `Lunes(1), Martes(2), Miércoles(3), Jueves(4), Viernes(5), Sábado(6), Domingo(7): el ${days[idx]} es el día ${ord}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Orden de la Semana',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const idx = randInt(0, 10);
        return {
          id: qId,
          prompt: `En el calendario del año, después del mes de ${months[idx]}, ¿qué mes viene a continuación?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(months[idx + 1], [months[(idx + 2) % 12], months[(idx + 11) % 12], months[idx]]),
          correctAnswer: months[idx + 1],
          explanation: `En el orden del calendario, después de ${months[idx]} sigue ${months[idx + 1]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Meses del Año',
        };
      } else if (sub === 1) {
        const idx = randInt(1, 11);
        return {
          id: qId,
          prompt: `En el calendario, ¿qué mes está justo ANTES de ${months[idx]}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(months[idx - 1], [months[(idx + 1) % 12], months[(idx + 2) % 12], months[idx]]),
          correctAnswer: months[idx - 1],
          explanation: `El mes anterior a ${months[idx]} es ${months[idx - 1]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Orden de Meses',
        };
      } else {
        const idx = randInt(0, 11);
        return {
          id: qId,
          prompt: `En el calendario del año (1 al 12), ¿qué número de mes corresponde a ${months[idx]}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(idx + 1),
          explanation: `${months[idx]} es el mes número ${idx + 1} del año.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Numeración de Meses',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const d = randInt(2, 21);
        const span = randInt(2, 6);
        const mPick = months[absV % months.length];
        const dayStartIdx = absV % 7;
        const dayEndIdx = (dayStartIdx + span) % 7;
        return {
          id: qId,
          prompt: `Hoy es ${days[dayStartIdx]} ${d} de ${mPick}. ¿Qué fecha del mismo mes caerá ${span} días después (${days[dayEndIdx]})?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(d + span),
          explanation: `${d} + ${span} días = ${d + span} de ${mPick}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Fechas en el Calendario',
        };
      } else if (sub === 1) {
        const startM = randInt(1, 7);
        const gap = randInt(2, 5);
        const targetM = (startM + gap) % 12;
        return {
          id: qId,
          prompt: `Si estamos en ${months[startM]} y faltan exactamente ${gap} meses para el paseo escolar, ¿en qué mes será el paseo?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(months[targetM], [months[(targetM + 1) % 12], months[(targetM + 11) % 12], months[startM]]),
          correctAnswer: months[targetM],
          explanation: `Contando ${gap} meses después de ${months[startM]} llegamos a ${months[targetM]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Meses Transcurridos',
        };
      } else {
        const d1 = randInt(3, 12);
        const d2 = d1 + randInt(5, 14);
        const mPick = months[absV % months.length];
        return {
          id: qId,
          prompt: `Un proyecto comienza el ${d1} de ${mPick} y termina el ${d2} del mismo mes. ¿Cuántos días pasan desde el inicio hasta el término (${d2} − ${d1})?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(d2 - d1),
          explanation: `De ${d1} a ${d2} de ${mPick} transcurren ${d2} − ${d1} = ${d2 - d1} días.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Duración en Días',
        };
      }
    }
  },

  '1_basico::OA 18': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;

    const unitSets = [
      {
        unit: { singular: 'clip', plural: 'clips', masc: true },
        pairs: [
          { a: { text: 'un lápiz', label: 'Lápiz', fem: false }, b: { text: 'un crayón', label: 'Crayón', fem: false } },
          { a: { text: 'una cuchara', label: 'Cuchara', fem: true }, b: { text: 'un tenedor', label: 'Tenedor', fem: false } },
          { a: { text: 'un pincel', label: 'Pincel', fem: false }, b: { text: 'una goma', label: 'Goma', fem: true } },
        ],
      },
      {
        unit: { singular: 'cubo', plural: 'cubos', masc: true },
        pairs: [
          { a: { text: 'un estuche', label: 'Estuche', fem: false }, b: { text: 'una regla corta', label: 'Regla', fem: true } },
          { a: { text: 'una peineta', label: 'Peineta', fem: true }, b: { text: 'un cepillo', label: 'Cepillo', fem: false } },
          { a: { text: 'un marcador', label: 'Marcador', fem: false }, b: { text: 'un sacapuntas', label: 'Sacapuntas', fem: false } },
        ],
      },
      {
        unit: { singular: 'cuarta de mano', plural: 'cuartas de mano', masc: false },
        pairs: [
          { a: { text: 'una bufanda', label: 'Bufanda', fem: true }, b: { text: 'un cinturón', label: 'Cinturón', fem: false } },
          { a: { text: 'una cinta roja', label: 'Cinta roja', fem: true }, b: { text: 'una cinta azul', label: 'Cinta azul', fem: true } },
          { a: { text: 'un cuaderno', label: 'Cuaderno', fem: false }, b: { text: 'una cartulina', label: 'Cartulina', fem: true } },
        ],
      },
      {
        unit: { singular: 'paso', plural: 'pasos', masc: true },
        pairs: [
          { a: { text: 'la alfombra', label: 'Alfombra', fem: true }, b: { text: 'el pasillo', label: 'Pasillo', fem: false } },
          { a: { text: 'la pizarra', label: 'Pizarra', fem: true }, b: { text: 'la pared del salón', label: 'Pared', fem: true } },
          { a: { text: 'el patio pequeño', label: 'Patio chico', fem: false }, b: { text: 'la cancha', label: 'Cancha', fem: true } },
        ],
      },
    ];

    const group = unitSets[absV % unitSets.length];
    const pair = group.pairs[Math.floor(absV / unitSets.length) % group.pairs.length];
    const u = group.unit;
    const shortLen = level === 'facil' ? randInt(3, 7) : randInt(4, 8);
    const longLen = shortLen + randInt(2, 6);
    const swapOrder = Math.floor(absV / 2) % 2 === 1;
    const firstObj = swapOrder ? pair.b : pair.a;
    const secondObj = swapOrder ? pair.a : pair.b;
    const firstLen = swapOrder ? longLen : shortLen;
    const secondLen = swapOrder ? shortLen : longLen;
    const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    const adjLargo = (fem: boolean) => (fem ? 'LARGA' : 'LARGO');
    const adjCorto = (fem: boolean) => (fem ? 'CORTA' : 'CORTO');

    if (sub === 0) {
      const askLong = absV % 6 < 3;
      const bothFem = pair.a.fem && pair.b.fem;
      const adj = askLong
        ? bothFem
          ? 'LARGA'
          : 'LARGO'
        : bothFem
          ? 'CORTA'
          : 'CORTO';
      const target = askLong
        ? firstLen > secondLen
          ? firstObj
          : secondObj
        : firstLen < secondLen
          ? firstObj
          : secondObj;
      const other = target === firstObj ? secondObj : firstObj;
      const ansText = cap(target.text);
      const otherText = cap(other.text);

      return {
        id: qId,
        prompt: `${cap(firstObj.text)} mide ${firstLen} ${u.plural} y ${secondObj.text} mide ${secondLen} ${u.plural}. ¿Cuál es MÁS ${adj}?`,
        visualType: 'geometry_diagram',
        visualData: {
          kind: 'ruler_compare',
          mode: 'compare_bars',
          unitTicks: true,
          unitName: u.singular,
          items: [
            { label: firstObj.label, len: firstLen, color: '#38bdf8' },
            { label: secondObj.label, len: secondLen, color: '#f59e0b' },
          ],
        },
        questionType: 'multiple_choice',
        options: uniqueMcOptions(ansText, [otherText, 'Miden exactamente lo mismo', 'No se puede saber']),
        correctAnswer: ansText,
        explanation: `${longLen} ${u.plural} es mayor que ${shortLen} ${u.plural}, por lo que ${target.text} es más ${askLong ? adjLargo(target.fem).toLowerCase() : adjCorto(target.fem).toLowerCase()}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Comparación de Longitudes',
      };
    } else if (sub === 1) {
      const longer = firstLen > secondLen ? firstObj : secondObj;
      const shorter = firstLen > secondLen ? secondObj : firstObj;
      const diff = longLen - shortLen;
      const qWord = u.masc ? 'Cuántos' : 'Cuántas';
      const toDef = (s: string) => s.replace(/^un /i, 'el ').replace(/^una /i, 'la ');
      return {
        id: qId,
        prompt: `${cap(longer.text)} mide ${longLen} ${u.plural} y ${shorter.text} mide ${shortLen} ${u.plural}. ¿${qWord} ${u.plural} MÁS ${adjLargo(longer.fem).toLowerCase()} es ${toDef(longer.text)}?`,
        visualType: 'geometry_diagram',
        visualData: {
          kind: 'ruler_compare',
          mode: 'compare_bars',
          unitTicks: true,
          unitName: u.singular,
          items: [
            { label: longer.label, len: longLen, color: '#0284c7' },
            { label: shorter.label, len: shortLen, color: '#f43f5e' },
          ],
        },
        questionType: 'numeric',
        correctAnswer: String(diff),
        explanation: `${longLen} − ${shortLen} = ${diff} ${diff === 1 ? u.singular : u.plural}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Diferencia de Longitudes',
      };
    } else {
      const cases = [
        { q: 'Si una regla es más larga que un lápiz, y el lápiz es más largo que un sacapuntas, ¿cuál objeto es el MÁS CORTO?', ans: 'El sacapuntas', opts: ['La regla', 'El lápiz', 'Miden todos igual'] },
        { q: '¿Cuál elemento de la sala de clases es MÁS ALTO?', ans: 'La puerta de la sala', opts: ['Un cuaderno', 'Una silla pequeña', 'Una goma de borrar'] },
        { q: 'Si una mesa es más baja que el estante, y el estante es más bajo que la puerta, ¿cuál es el MÁS ALTO?', ans: 'La puerta', opts: ['La mesa', 'El estante', 'Tienen la misma altura'] },
        { q: '¿Cuál de estos animales es el MÁS LARGO?', ans: 'Una ballena azul', opts: ['Un gato', 'Una hormiga', 'Un ratón'] },
        { q: 'Si un árbol es más alto que un arbusto y el arbusto es más alto que una flor, ¿cuál es la MÁS BAJA?', ans: 'La flor', opts: ['El árbol', 'El arbusto', 'Todos miden igual'] },
        { q: 'Si una cinta verde es más corta que una cinta azul, y la cinta azul es más corta que una cinta roja, ¿cuál es la MÁS LARGA?', ans: 'La cinta roja', opts: ['La cinta verde', 'La cinta azul', 'Todas miden lo mismo'] },
        { q: '¿Cuál objeto de tu mochila es MÁS CORTO que un cuaderno grande?', ans: 'Una goma de borrar', opts: ['Una escoba', 'La pizarra', 'Una puerta'] },
      ];
      const it = cases[Math.floor(absV / 3) % cases.length];
      return {
        id: qId,
        prompt: it.q,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(it.ans, it.opts),
        correctAnswer: it.ans,
        explanation: `Al comparar alturas o longitudes entre los elementos: ${it.ans}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Comparación de Alturas y Largos',
      };
    }
  },

  // =========================================================
  // 2° BÁSICO MEDICIÓN: OA 17, OA 18, OA 19
  // =========================================================
  '2_basico::OA 17': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const months = [
      { name: 'enero', days: 31 }, { name: 'febrero (año común)', days: 28 }, { name: 'marzo', days: 31 },
      { name: 'abril', days: 30 }, { name: 'mayo', days: 31 }, { name: 'junio', days: 30 },
      { name: 'julio', days: 31 }, { name: 'agosto', days: 31 }, { name: 'septiembre', days: 30 },
      { name: 'octubre', days: 31 }, { name: 'noviembre', days: 30 }, { name: 'diciembre', days: 31 },
    ];
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const w = randInt(2, 12);
        return {
          id: qId,
          prompt: `Una semana tiene 7 días. ¿Cuántos días tienen en total ${w} semanas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(w * 7),
          explanation: `${w} semanas × 7 días = ${w * 7} días.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Días y Semanas',
        };
      } else if (sub === 1) {
        const w = randInt(1, 6);
        const extra = randInt(1, 6);
        return {
          id: qId,
          prompt: `Un campamento escolar dura ${w} ${w === 1 ? 'semana' : 'semanas'} y ${extra} días. ¿Cuántos días dura en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(w * 7 + extra),
          explanation: `${w} × 7 + ${extra} = ${w * 7 + extra} días.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Semanas y Días Sueltos',
        };
      } else {
        const w = randInt(2, 9);
        return {
          id: qId,
          prompt: `Si faltan exactamente ${w * 7} días para el aniversario de la escuela, ¿cuántas semanas completas faltan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(w),
          explanation: `${w * 7} ÷ 7 = ${w} semanas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Días a Semanas',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const m = months[absV % months.length];
        return {
          id: qId,
          prompt: `Según el calendario, ¿cuántos días tiene el mes de ${m.name}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m.days),
          explanation: `El mes de ${m.name} tiene exactamente ${m.days} días.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Días de cada Mes',
        };
      } else if (sub === 1) {
        const m1 = randInt(0, 7);
        const span = randInt(2, 4);
        const m2 = m1 + span;
        return {
          id: qId,
          prompt: `En el calendario anual, ¿cuántos meses transcurren desde el inicio de ${months[m1].name} hasta el inicio de ${months[m2].name}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(span),
          explanation: `Desde el mes ${m1 + 1} hasta el mes ${m2 + 1} hay ${span} meses.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Meses Transcurridos',
        };
      } else {
        const idx = randInt(0, 10);
        const nextMonth = months[idx + 1].name;
        return {
          id: qId,
          prompt: `En el orden de los meses del año, ¿qué mes viene inmediatamente DESPUÉS de ${months[idx].name}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(nextMonth, [months[(idx + 2) % 12].name, months[(idx + 11) % 12].name, months[(idx + 4) % 12].name]),
          correctAnswer: nextMonth,
          explanation: `Después de ${months[idx].name} (mes ${idx + 1}) viene ${nextMonth} (mes ${idx + 2}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Secuencia de Meses',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const start = randInt(1, 15);
        const weeks = randChoice([1, 2]);
        const addDays = weeks * 7;
        const mPick = months[absV % months.length].name;
        const wDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
        const wd = wDays[absV % wDays.length];
        return {
          id: qId,
          prompt: `Hoy es ${wd} ${start} de ${mPick}. ¿Qué fecha caerá exactamente ${weeks === 1 ? 'UNA SEMANA' : 'DOS SEMANAS'} después (el próximo ${wd} correspondiente)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(start + addDays),
          explanation: `${weeks} ${weeks === 1 ? 'semana son 7 días' : 'semanas son 14 días'}: ${start} + ${addDays} = ${start + addDays} de ${mPick}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Fechas en Calendario',
        };
      } else if (sub === 1) {
        const d1 = randInt(3, 12);
        const d2 = d1 + randInt(9, 17);
        const mPick = months[(absV + 3) % months.length].name;
        return {
          id: qId,
          prompt: `El torneo deportivo comienza el ${d1} de ${mPick} y finaliza el ${d2} de ${mPick}. ¿Cuántos días pasan entre ambas fechas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(d2 - d1),
          explanation: `${d2} − ${d1} = ${d2 - d1} días de diferencia.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diferencia de Fechas',
        };
      } else {
        const w = randInt(2, 4);
        const extra = randInt(2, 5);
        return {
          id: qId,
          prompt: `Las vacaciones escolares duran ${w} semanas completas y ${extra} días adicionales. ¿Cuántos días duran en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(w * 7 + extra),
          explanation: `${w} × 7 = ${w * 7} días, más ${extra} días = ${w * 7 + extra} días.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas Semanas y Días',
        };
      }
    }
  },

  '2_basico::OA 18': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const h = randInt(1, 11);
    const isHalf = absV % 2 === 1;
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const timeStr = isHalf ? `${h}:30` : `${h}:00`;
        const phrase = isHalf ? `Las ${h} y media` : `Las ${h} en punto`;
        return {
          id: qId,
          prompt: `En el reloj aparece la hora "${timeStr}". ¿Cómo se lee esta hora?`,
          visualType: 'clock',
          visualData: { hour: h, minute: isHalf ? 30 : 0, showDigitalBadge: true },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(phrase, [
            isHalf ? `Las ${h} en punto` : `Las ${h} y media`,
            `Las ${h + 1} en punto`,
            `Las ${h === 1 ? 12 : h - 1} y media`,
          ]),
          correctAnswer: phrase,
          explanation: `":00" indica hora en punto y ":30" indica media hora (${phrase}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura Digital',
        };
      } else if (sub === 1) {
        const timeStr = isHalf ? `${h}:30` : `${h}:00`;
        const phrase = isHalf ? `las ${h} y media` : `las ${h} en punto`;
        return {
          id: qId,
          prompt: `${name} debe llegar a su clase a ${phrase} (como muestra el reloj). ¿Cómo se muestra esa hora en un reloj digital?`,
          visualType: 'clock',
          visualData: { hour: h, minute: isHalf ? 30 : 0, showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(timeStr, [
            isHalf ? `${h}:00` : `${h}:30`,
            `${h + 1}:00`,
            `${h + 1}:30`,
          ]),
          correctAnswer: timeStr,
          explanation: `En formato digital, "${phrase}" corresponde a ${timeStr}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Palabras a Digital',
        };
      } else {
        const act = randChoice(['el recreo', 'la colación', 'la clase de música', 'el almuerzo', 'la lectura']);
        const h1 = randInt(8, 10);
        const h2 = h1 + randInt(1, 2);
        return {
          id: qId,
          prompt: `Si ${act} empieza a las ${h1}:30 y la actividad siguiente a las ${h2}:00, ¿cuántos minutos hay en media hora?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: '30',
          explanation: `Una hora completa tiene 60 minutos, así que media hora son 30 minutos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Noción de Media Hora',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const min = isHalf ? 30 : 0;
        const ans = isHalf ? `En el número 6 (y la horaria entre ${h} y ${h + 1})` : `En el número 12 (y la horaria en el ${h})`;
        return {
          id: qId,
          prompt: `Observa el reloj análogo que marca las ${h}:${min === 0 ? '00' : '30'}. ¿Dónde apunta el minutero?`,
          visualType: 'clock',
          visualData: { hour: h, minute: min, showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            isHalf ? `En el número 12 (y la horaria en el ${h})` : `En el número 6 (y la horaria entre ${h} y ${h + 1})`,
            `En el número 3`,
            `En el número 9`,
          ]),
          correctAnswer: ans,
          explanation: min === 0 ? 'A la hora en punto, el minutero apunta al 12.' : 'A la media hora (:30), el minutero apunta al 6.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Posición del Minutero',
        };
      } else if (sub === 1) {
        const ans = `Exactamente entre el ${h} y el ${h + 1}`;
        return {
          id: qId,
          prompt: `En el reloj de manecillas que marca las ${h}:30, ¿en qué parte de la esfera está la manecilla corta?`,
          visualType: 'clock',
          visualData: { hour: h, minute: 30, showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            `Apuntando fijo al 12`,
            `Apuntando fijo al 6`,
            `Exactamente entre el ${h + 1} y el ${h + 2}`,
          ]),
          correctAnswer: ans,
          explanation: `Al avanzar media hora después de las ${h}, la manecilla horaria queda a mitad de camino entre ${h} y ${h + 1}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Posición de la Horaria',
        };
      } else {
        const hStart = randInt(2, 9);
        return {
          id: qId,
          prompt: `${name} mira su reloj análogo a las ${hStart}:00. Si el minutero da media vuelta exacta desde el 12 hasta el 6, ¿qué hora marcará el reloj?`,
          visualType: 'clock',
          visualData: { hour: hStart, minute: 0, label: 'Inicio', showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`${hStart}:30`, [`${hStart + 1}:00`, `${hStart}:06`, `${hStart + 1}:30`]),
          correctAnswer: `${hStart}:30`,
          explanation: `Media vuelta del minutero corresponde a 30 minutos: ${hStart}:30.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Avance de Media Hora',
        };
      }
    } else {
      const startH = randInt(7, 10);
      const startM = randChoice(['00', '30']);
      const durH = randChoice([1, 2]);
      const endH = startH + durH;
      const subjects = ['Matemática', 'Lenguaje', 'Ciencias', 'Artes', 'Historia'];
      const subj = subjects[absV % subjects.length];
      if (sub === 0) {
        const ans = `${endH}:${startM}`;
        return {
          id: qId,
          prompt: `La clase de ${subj} comienza a las ${startH}:${startM} y dura exactamente ${durH} ${durH === 1 ? 'hora' : 'horas'}. ¿A qué hora termina la clase?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [`${endH}:${startM === '30' ? '00' : '30'}`, `${startH}:${startM === '30' ? '00' : '30'}`, `${endH + 1}:${startM}`]),
          correctAnswer: ans,
          explanation: `${durH} hora(s) después de las ${startH}:${startM} son las ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Transcurso de Horas',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `El taller de ${subj} comenzó a las ${startH}:${startM} y finalizó a las ${endH}:${startM}. ¿Cuántas horas duró el taller?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(durH),
          explanation: `Desde ${startH}:${startM} hasta ${endH}:${startM} pasaron ${durH} hora(s).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Calcular Duración',
        };
      } else {
        const baseH = randInt(8, 11);
        return {
          id: qId,
          prompt: `${name} comenzó a leer a las ${baseH}:00 y terminó a las ${baseH}:30. ¿Cuántos minutos leyó?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: '30',
          explanation: `De las ${baseH}:00 a las ${baseH}:30 transcurrieron 30 minutos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Minutos Transcurridos',
        };
      }
    }
  },

  '2_basico::OA 19': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const m = randInt(1, 15);
        return {
          id: qId,
          prompt: `Un metro (1 m) equivale a 100 centímetros (cm). ¿Cuántos centímetros hay en ${m} ${m === 1 ? 'metro' : 'metros'}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m * 100),
          explanation: `${m} m × 100 = ${m * 100} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Metros a Centímetros',
        };
      } else if (sub === 1) {
        const m = randInt(2, 12);
        return {
          id: qId,
          prompt: `Una cuerda mide ${m * 100} centímetros (cm). ¿A cuántos metros (m) equivale?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m),
          explanation: `Como 100 cm = 1 m, ${m * 100} cm = ${m} metros.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Centímetros a Metros',
        };
      } else {
        const l1 = randInt(12, 45);
        const l2 = randInt(8, 30);
        return {
          id: qId,
          prompt: `${name} unió dos cintas: una de ${l1} cm y otra de ${l2} cm. ¿Cuántos centímetros mide la cinta larga en total?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'ruler_compare',
            mode: 'compare_bars',
            items: [
              { label: `Cinta 1 (${l1} cm)`, len: l1, color: '#38bdf8' },
              { label: `Cinta 2 (${l2} cm)`, len: l2, color: '#f59e0b' },
            ],
          },
          questionType: 'numeric',
          correctAnswer: String(l1 + l2),
          explanation: `${l1} cm + ${l2} cm = ${l1 + l2} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Suma de Longitudes',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const start = randInt(1, 6);
        const len = randInt(4, 13);
        const objs = ['un sacapuntas', 'un lápiz', 'una goma', 'un clip gigante', 'una peineta'];
        const picked = objs[absV % objs.length];
        const objLabel = picked.replace(/^un[a]?\s+/i, '');
        return {
          id: qId,
          prompt: `Al medir ${picked} con la regla, su borde izquierdo queda en ${start} cm y su borde derecho en ${start + len} cm. ¿Cuántos centímetros mide?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'ruler_compare',
            mode: 'ruler_measure',
            rulerMax: Math.max(15, start + len + 1),
            startCm: start,
            endCm: start + len,
            objectLabel: objLabel[0].toUpperCase() + objLabel.slice(1),
          },
          questionType: 'numeric',
          correctAnswer: String(len),
          explanation: `${start + len} cm − ${start} cm = ${len} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Medición con Regla',
        };
      } else if (sub === 1) {
        const a = randInt(25, 65);
        const b = randInt(10, a - 5);
        return {
          id: qId,
          prompt: `Una regla mide ${a} cm y un pincel mide ${b} cm. ¿Cuántos centímetros más larga es la regla que el pincel?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'ruler_compare',
            mode: 'compare_bars',
            items: [
              { label: `Regla (${a} cm)`, len: a, color: '#0284c7' },
              { label: `Pincel (${b} cm)`, len: b, color: '#f59e0b' },
            ],
          },
          questionType: 'numeric',
          correctAnswer: String(a - b),
          explanation: `${a} cm − ${b} cm = ${a - b} cm de diferencia.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Longitudes',
        };
      } else {
        const m = randInt(1, 5);
        const cm = randInt(120, 480);
        const mInCm = m * 100;
        const win = mInCm > cm ? `${m} metros (${mInCm} cm)` : `${cm} centímetros`;
        const ans = mInCm === cm ? 'Miden exactamente lo mismo' : win;
        return {
          id: qId,
          prompt: `${name} compara una cuerda de ${m} m y otra de ${cm} cm. ¿Cuál es más larga?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            mInCm > cm ? `${cm} centímetros` : `${m} metros (${mInCm} cm)`,
            'Miden exactamente lo mismo',
            'No se pueden comparar',
          ]),
          correctAnswer: ans,
          explanation: `${m} m = ${mInCm} cm; al comparar con ${cm} cm resulta: ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Equivalencias m y cm',
        };
      }
    } else {
      if (sub === 0) {
        const smallObjs = ['un cuaderno escolar', 'una cuchara', 'un cepillo de dientes', 'un celular', 'un lápiz mina', 'una llave'];
        const bigObjs = ['la cancha del colegio', 'el largo de la sala', 'el ancho del patio', 'una piscina olímpica', 'un autobús', 'un edificio'];
        const isSmall = absV % 6 < 3;
        const obj = isSmall ? smallObjs[Math.floor(absV / 3) % smallObjs.length] : bigObjs[Math.floor(absV / 3) % bigObjs.length];
        const ans = isSmall ? 'Centímetros (cm)' : 'Metros (m)';
        return {
          id: qId,
          prompt: `Para medir el largo de ${obj}, ¿qué unidad de longitud es más conveniente usar?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [isSmall ? 'Metros (m)' : 'Centímetros (cm)', 'Horas', 'Kilogramos']),
          correctAnswer: ans,
          explanation: `Por su tamaño, ${obj} se mide cómodamente en ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Elección de Unidad (cm / m)',
        };
      } else if (sub === 1) {
        const m = randInt(2, 5);
        const cm = randInt(10, 90);
        return {
          id: qId,
          prompt: `Un salto largo midió ${m} metros y ${cm} centímetros. ¿Cuántos centímetros (cm) midió en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m * 100 + cm),
          explanation: `${m} m = ${m * 100} cm; sumando ${cm} cm da ${m * 100 + cm} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Longitud en m y cm',
        };
      } else {
        const targetM = randInt(2, 4);
        const hasCm = randInt(25, 85);
        return {
          id: qId,
          prompt: `${name} necesita 1 cordel de ${targetM} metros (${targetM * 100} cm), pero el que tiene mide ${hasCm} cm. ¿Cuántos centímetros le faltan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(targetM * 100 - hasCm),
          explanation: `${targetM * 100} − ${hasCm} = ${targetM * 100 - hasCm} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diferencia m y cm',
        };
      }
    }
  },

  // =========================================================
  // 3° BÁSICO MEDICIÓN: OA 19, OA 20, OA 22
  // =========================================================
  '3_basico::OA 19': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const weeks = randInt(2, 16);
        return {
          id: qId,
          prompt: `En el calendario escolar, un taller dura exactamente ${weeks} semanas completas. ¿Cuántos días dura el taller?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(weeks * 7),
          explanation: `${weeks} × 7 días = ${weeks * 7} días.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Semanas a Días',
        };
      } else if (sub === 1) {
        const weeks = randInt(2, 10);
        const extra = randInt(1, 6);
        return {
          id: qId,
          prompt: `Un curso de natación dura ${weeks} semanas y ${extra} días. ¿Cuántos días dura en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(weeks * 7 + extra),
          explanation: `${weeks} × 7 + ${extra} = ${weeks * 7 + extra} días.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Conversión Semanas y Días',
        };
      } else {
        const weeks = randInt(3, 12);
        const days = weeks * 7;
        return {
          id: qId,
          prompt: `${name} fue de vacaciones durante ${days} días completos. ¿A cuántas semanas exactas equivale ese tiempo?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(weeks),
          explanation: `${days} ÷ 7 = ${weeks} semanas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Días a Semanas',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const yr1 = randInt(1980, 2005);
        const span = randInt(12, 24);
        const yr2 = yr1 + span;
        return {
          id: qId,
          prompt: `En una línea de tiempo familiar, un abuelo nació en ${yr1} y su primera hija nació en ${yr2}. ¿Cuántos años pasaron entre ambos eventos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(span),
          explanation: `${yr2} − ${yr1} = ${span} años.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Líneas de Tiempo',
        };
      } else if (sub === 1) {
        const startYr = randInt(1995, 2018);
        const age = randInt(7, 25);
        return {
          id: qId,
          prompt: `Si la escuela de ${name} se fundó en el año ${startYr}, ¿en qué año celebró su aniversario número ${age}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(startYr + age),
          explanation: `${startYr} + ${age} = ${startYr + age}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Año en Línea de Tiempo',
        };
      } else {
        const yrNow = randInt(2015, 2026);
        const age = randInt(8, 35);
        return {
          id: qId,
          prompt: `En el año ${yrNow}, una profesora cumplió ${age} años. ¿En qué año nació según su línea de tiempo?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(yrNow - age),
          explanation: `${yrNow} − ${age} = ${yrNow - age}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Retroceso en Línea de Tiempo',
        };
      }
    } else {
      const mNames = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
      const m1 = randInt(1, 7);
      const span = randInt(2, 5);
      const m2 = m1 + span;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Un proyecto escolar inicia el 1 de ${mNames[m1 - 1]} (mes ${m1}) y culmina el 1 de ${mNames[m2 - 1]} (mes ${m2}) del mismo año. ¿Cuántos meses completos hay desde el mes ${m1} hasta el mes ${m2}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(span),
          explanation: `Desde el mes ${m1} hasta el mes ${m2} transcurren ${m2} − ${m1} = ${span} meses.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Calendario Anual',
        };
      } else if (sub === 1) {
        const years = randInt(2, 8);
        return {
          id: qId,
          prompt: `Un árbol fue plantado hace exactamente ${years} años. Sabiendo que 1 año tiene 12 meses, ¿cuántos meses han transcurrido?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(years * 12),
          explanation: `${years} × 12 = ${years * 12} meses.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Años a Meses',
        };
      } else {
        const mPick = randChoice([
          { name: 'abril', days: 30 },
          { name: 'junio', days: 30 },
          { name: 'septiembre', days: 30 },
          { name: 'mayo', days: 31 },
          { name: 'agosto', days: 31 },
        ]);
        const day = randInt(5, 20);
        return {
          id: qId,
          prompt: `Hoy es ${day} de ${mPick.name} (mes de ${mPick.days} días). ¿Cuántos días faltan para terminar el mes de ${mPick.name}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(mPick.days - day),
          explanation: `${mPick.days} − ${day} = ${mPick.days - day} días.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Días del Mes',
        };
      }
    }
  },

  '3_basico::OA 20': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const h = randInt(1, 11);
      const mins = randChoice([15, 30, 45]);
      const label = mins === 15 ? `Las ${h} y cuarto (${h}:15)` : mins === 30 ? `Las ${h} y media (${h}:30)` : `Un cuarto para las ${h + 1} (${h}:45)`;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En el reloj se muestra la hora ${h}:${mins}. ¿Cómo se lee correctamente esta hora?`,
          visualType: 'clock',
          visualData: { hour: h, minute: mins, showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(label, [
            `Las ${h} y cuarto (${h}:15)`,
            `Las ${h} y media (${h}:30)`,
            `Un cuarto para las ${h + 1} (${h}:45)`,
            `Las ${h} en punto (${h}:00)`,
          ]),
          correctAnswer: label,
          explanation: `${h}:${mins} se lee "${label}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura de Relojes',
        };
      } else if (sub === 1) {
        const phrase = mins === 15 ? `las ${h} y cuarto` : mins === 30 ? `las ${h} y media` : `un cuarto para las ${h + 1}`;
        const ans = `${h}:${mins}`;
        return {
          id: qId,
          prompt: `${name} salió de casa a "${phrase}" (como indica el reloj). ¿Qué hora marcaba el reloj digital?`,
          visualType: 'clock',
          visualData: { hour: h, minute: mins, showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [`${h}:15`, `${h}:30`, `${h}:45`, `${h + 1}:00`]),
          correctAnswer: ans,
          explanation: `"${phrase}" equivale a ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Hora Escrita a Digital',
        };
      } else {
        const quarters = randChoice([1, 2, 3]);
        const qLabel = quarters === 1 ? 'un cuarto de hora' : quarters === 2 ? 'media hora' : 'tres cuartos de hora';
        return {
          id: qId,
          prompt: `Para llegar puntual a las ${h}:00, ${name} esperó exactamente ${qLabel}. ¿Cuántos minutos esperó?`,
          visualType: 'clock',
          visualData: { hour: h, minute: 0, showDigitalBadge: false },
          questionType: 'numeric',
          correctAnswer: String(quarters * 15),
          explanation: `Cada cuarto de hora equivale a 15 minutos: ${quarters} × 15 = ${quarters * 15} minutos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Cuartos de Hora en Minutos',
        };
      }
    } else if (level === 'medio') {
      const h = randInt(9, 12);
      const startM = randChoice([10, 15, 20]);
      const dur = randChoice([25, 30, 35]);
      const endM = startM + dur;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Un recreo empieza a las ${h}:${startM} y dura ${dur} minutos. ¿A qué hora termina?`,
          visualType: 'clock',
          visualData: { hour: h, minute: startM, label: 'Inicio', showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            `${h}:${endM}`,
            [`${h}:${endM - 10}`, `${h + 1}:${startM}`, `${h}:${startM + 5}`],
            [`${h}:${endM - 5}`, `${h + 1}:${endM}`, `${h}:05`]
          ),
          correctAnswer: `${h}:${endM}`,
          explanation: `${startM} min + ${dur} min = ${endM} min → termina a las ${h}:${endM}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Hora de Término',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `La clase de música de ${name} partió a las ${h}:${startM} y terminó a las ${h}:${endM}. ¿Cuántos minutos duró?`,
          visualType: 'clock',
          visualData: {
            hour: h,
            minute: startM,
            label: 'Inicio',
            showDigitalBadge: false,
            secondClock: { hour: h, minute: endM, label: 'Término' },
          },
          questionType: 'numeric',
          correctAnswer: String(dur),
          explanation: `${endM} − ${startM} = ${dur} minutos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Duración en Minutos',
        };
      } else {
        const endStr = `${h}:${endM}`;
        const startStr = `${h}:${startM}`;
        return {
          id: qId,
          prompt: `Un partido de vóleibol escolar duró ${dur} minutos y terminó a las ${endStr}. ¿A qué hora comenzó?`,
          visualType: 'clock',
          visualData: { hour: h, minute: endM, label: 'Término', showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(startStr, [`${h}:${startM + 5}`, `${h - 1}:${endM}`, `${h}:${Math.max(10, startM - 5)}`], [`${h}:05`, `${h}:55`]),
          correctAnswer: startStr,
          explanation: `${endM} min − ${dur} min = ${startM} min → comenzó a las ${startStr}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Hora de Inicio',
        };
      }
    } else {
      if (sub === 0) {
        const h = randInt(1, 9);
        const extra = randChoice([15, 30, 45]);
        return {
          id: qId,
          prompt: `Sabiendo que 1 hora tiene 60 minutos, ¿cuántos minutos hay en ${h} ${h === 1 ? 'hora' : 'horas'} y ${extra} minutos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(h * 60 + extra),
          explanation: `${h} × 60 = ${h * 60} minutos, más ${extra} minutos = ${h * 60 + extra} minutos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Horas a Minutos',
        };
      } else if (sub === 1) {
        const h = randInt(2, 8);
        return {
          id: qId,
          prompt: `Un viaje en tren duró ${h * 60} minutos en total. ¿A cuántas horas exactas equivale?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(h),
          explanation: `${h * 60} ÷ 60 = ${h} horas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Minutos a Horas',
        };
      } else {
        const h1 = randInt(1, 3);
        const m1 = randInt(20, 45);
        const m2 = randInt(20, 40);
        const tot = h1 * 60 + m1 + m2;
        return {
          id: qId,
          prompt: `${name} estudió Matemática durante ${h1} hora(s) con ${m1} minutos y luego Lenguaje por ${m2} minutos. ¿Cuántos minutos estudió en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(tot),
          explanation: `${h1 * 60 + m1} + ${m2} = ${tot} minutos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Suma de Tiempos',
        };
      }
    }
  },

  '3_basico::OA 21': (level, oa, qId, v) => {
    // OA 21: Perímetro de figuras regulares e irregulares en cm y m
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const side = randInt(4, 15);
        return {
          id: qId,
          prompt: `Observa el cuadrado de lado ${side} cm. ¿Cuánto mide su PERÍMETRO total?`,
          visualType: 'geometry_shape',
          visualData: { shape: 'cuadrado', width: side, height: side, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(side * 4),
          explanation: `Perímetro del cuadrado = ${side} + ${side} + ${side} + ${side} = ${side * 4} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Perímetro del Cuadrado',
        };
      } else if (sub === 1) {
        const a = randInt(4, 12);
        const b = randInt(5, 13);
        const c = randInt(4, 11);
        return {
          id: qId,
          prompt: `Observa el triángulo cuyos lados miden ${a} cm, ${b} cm y ${c} cm. ¿Cuál es su perímetro en cm?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'shape_2d',
            shape: 'triangulo_escaleno',
            sideLabels: [`${a} cm`, `${b} cm`, `${c} cm`],
          },
          questionType: 'numeric',
          correctAnswer: String(a + b + c),
          explanation: `Sumamos los 3 lados: ${a} + ${b} + ${c} = ${a + b + c} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Perímetro del Triángulo',
        };
      } else {
        const l = randInt(6, 16);
        const w = randInt(3, l - 1);
        const p = 2 * (l + w);
        return {
          id: qId,
          prompt: `Calcula el perímetro del rectángulo que mide ${l} cm de largo y ${w} cm de ancho:`,
          visualType: 'geometry_shape',
          visualData: { shape: 'rectangulo', width: l, height: w, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(p),
          explanation: `Perímetro = ${l} + ${w} + ${l} + ${w} = ${p} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Perímetro del Rectángulo',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const sides = randChoice([5, 6, 8]);
        const polyName = sides === 5 ? 'pentágono regular' : sides === 6 ? 'hexágono regular' : 'octágono regular';
        const polyShape = sides === 5 ? 'pentagono' : sides === 6 ? 'hexagono' : 'octagono';
        const len = randInt(3, 12);
        return {
          id: qId,
          prompt: `Un ${polyName} tiene todos sus ${sides} lados iguales de ${len} cm cada uno. ¿Cuál es su perímetro en cm?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'shape_2d',
            shape: polyShape,
            sideLabels: [`Lado = ${len} cm`],
          },
          questionType: 'numeric',
          correctAnswer: String(sides * len),
          explanation: `Multiplicamos el número de lados por la medida de uno: ${sides} × ${len} = ${sides * len} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Polígonos Regulares',
        };
      } else if (sub === 1) {
        const s1 = randInt(4, 9);
        const s2 = randInt(5, 11);
        const s3 = randInt(3, 8);
        const s4 = randInt(6, 12);
        const s5 = randInt(4, 10);
        const tot = s1 + s2 + s3 + s4 + s5;
        return {
          id: qId,
          prompt: `La figura irregular de 5 lados tiene lados de ${s1} cm, ${s2} cm, ${s3} cm, ${s4} cm y ${s5} cm. ¿Cuánto mide su perímetro?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'shape_2d',
            shape: 'irregular_5',
            sideLabels: [`${s1} cm`, `${s2} cm`, `${s3} cm`, `${s4} cm`, `${s5} cm`],
          },
          questionType: 'numeric',
          correctAnswer: String(tot),
          explanation: `Sumamos todos los lados del contorno: ${s1} + ${s2} + ${s3} + ${s4} + ${s5} = ${tot} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Polígonos Irregulares',
        };
      } else {
        const side = randInt(5, 18);
        const perim = side * 4;
        return {
          id: qId,
          prompt: `El perímetro de un cartel CUADRADO es exactamente ${perim} cm. ¿Cuántos centímetros mide cada uno de sus 4 lados iguales?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'shape_2d',
            shape: 'cuadrado',
            sideLabels: ['?', '?'],
            caption: `Perímetro total = ${perim} cm`,
          },
          questionType: 'numeric',
          correctAnswer: String(side),
          explanation: `Como los 4 lados del cuadrado son iguales: ${perim} ÷ 4 = ${side} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Lado Faltante en Cuadrado',
        };
      }
    } else {
      if (sub === 0) {
        const largo = randInt(10, 25);
        const ancho = randInt(6, largo - 2);
        const vueltas = randChoice([2, 3]);
        const perim = 2 * (largo + ancho);
        return {
          id: qId,
          prompt: `Una cancha rectangular de ${name} mide ${largo} m de largo y ${ancho} m de ancho. Si da ${vueltas} vueltas completas corriendo por el borde, ¿cuántos metros recorre en total?`,
          visualType: 'geometry_shape',
          visualData: { shape: 'rectangulo', width: largo, height: ancho, unit: 'm' },
          questionType: 'numeric',
          correctAnswer: String(perim * vueltas),
          explanation: `1 vuelta = ${perim} m. En ${vueltas} vueltas recorre ${vueltas} × ${perim} = ${perim * vueltas} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas de Contorno',
        };
      } else if (sub === 1) {
        const l1 = randInt(5, 10);
        const l2 = randInt(6, 12);
        const l3 = randInt(4, 9);
        const missing = randInt(5, 11);
        const perim = l1 + l2 + l3 + missing;
        return {
          id: qId,
          prompt: `Un cuadrilátero irregular tiene perímetro total de ${perim} cm. Tres de sus lados miden ${l1} cm, ${l2} cm y ${l3} cm. ¿Cuántos centímetros mide el cuarto lado?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(missing),
          explanation: `Los 3 lados suman ${l1 + l2 + l3} cm. El cuarto lado mide ${perim} − ${l1 + l2 + l3} = ${missing} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Lado Desconocido en Polígono',
        };
      } else {
        const sideCm = randInt(12, 24);
        const anchoCm = randInt(7, sideCm - 3);
        const perim = 2 * (sideCm + anchoCm);
        const rollo = perim + randInt(15, 40);
        return {
          id: qId,
          prompt: `${name} quiere poner cinta alrededor de un marco rectangular de ${sideCm} cm de largo y ${anchoCm} cm de ancho. Si tiene un rollo con ${rollo} cm de cinta, ¿cuántos cm le sobrarán?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(rollo - perim),
          explanation: `Perímetro del marco = ${perim} cm. Sobra: ${rollo} − ${perim} = ${rollo - perim} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Perímetro y Saldo',
        };
      }
    }
  },

  '3_basico::OA 22': (level, oa, qId, v) => {
    // STRICT: SOLO gramos (g) y kilogramos (kg). CERO litros/mL!
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const kg = randInt(2, 16);
        const prods = ['naranjas', 'manzanas', 'papas', 'arroz', 'porotos'];
        return {
          id: qId,
          prompt: `En la feria libre, un saco de ${prods[absV % prods.length]} tiene una masa de ${kg} kilogramos (kg). Sabiendo que 1 kg = 1.000 gramos (g), ¿cuántos gramos masa el saco?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(kg * 1000),
          explanation: `${kg} kg × 1.000 = ${kg * 1000} gramos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Kilogramos a Gramos',
        };
      } else if (sub === 1) {
        const kg = randInt(2, 14);
        return {
          id: qId,
          prompt: `Una encomienda marca ${kg * 1000} gramos en la balanza. ¿Cuántos kilogramos (kg) masa en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(kg),
          explanation: `${kg * 1000} g ÷ 1.000 = ${kg} kg.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Gramos a Kilogramos',
        };
      } else {
        const part = randChoice([
          { text: 'medio kilogramo (1/2 kg)', g: 500 },
          { text: 'un cuarto de kilogramo (1/4 kg)', g: 250 },
          { text: 'tres cuartos de kilogramo (3/4 kg)', g: 750 },
        ]);
        return {
          id: qId,
          prompt: `${name} compró ${part.text} de queso en el almacén. ¿A cuántos gramos equivale esa masa?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(part.g),
          explanation: `${part.text} de 1.000 g equivale a ${part.g} gramos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Fracciones de Kilogramo',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const half = randChoice([100, 200, 250, 350, 400, 500, 600, 750, 800]);
        const kg = randInt(1, 8);
        const total = kg * 1000 + half;
        return {
          id: qId,
          prompt: `En un plato de la balanza hay ${kg} kg de harina y en otro paquete ${half} g de azúcar. ¿Cuántos gramos suman en total ambos productos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `${kg} kg = ${kg * 1000} g. Sumando ${half} g resulta ${total} gramos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Suma de Masas (kg y g)',
        };
      } else if (sub === 1) {
        const kg = randInt(2, 6);
        const gLess = randInt(2, 9) * 100;
        const diff = kg * 1000 - gLess;
        return {
          id: qId,
          prompt: `Una mochila tiene una masa de ${kg} kg y un libro tiene ${gLess} g. ¿Por cuántos gramos es más pesada la mochila que el libro?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${kg} kg = ${kg * 1000} g. Diferencia: ${kg * 1000} − ${gLess} = ${diff} g.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Diferencia de Masas',
        };
      } else {
        const nBags = randInt(3, 8);
        const bagG = randChoice([250, 500]);
        return {
          id: qId,
          prompt: `${name} acomodó ${nBags} paquetes iguales de café de ${bagG} gramos cada uno sobre la balanza. ¿Cuántos gramos miden todos juntos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(nBags * bagG),
          explanation: `${nBags} × ${bagG} g = ${nBags * bagG} gramos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Múltiplos de Masa',
        };
      }
    } else {
      if (sub === 0) {
        const targetKg = randInt(2, 5);
        const g1 = randInt(4, 9) * 100;
        const g2 = targetKg * 1000 - g1;
        return {
          id: qId,
          prompt: `${name} necesita reunir exactamente ${targetKg} kg de legumbres (${targetKg * 1000} g). Ya tiene un paquete de ${g1} g. ¿Cuántos gramos le faltan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(g2),
          explanation: `${targetKg * 1000} g − ${g1} g = ${g2} gramos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Masa Faltante',
        };
      } else if (sub === 1) {
        const g1 = randInt(400, 900);
        const g2 = randInt(500, 950);
        const kgTarget = 2;
        return {
          id: qId,
          prompt: `Si una bolsa lleva ${g1} g de manzanas y ${g2} g de peras, ¿cuántos gramos faltan para completar exactamente ${kgTarget} kg (${kgTarget * 1000} g)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(kgTarget * 1000 - (g1 + g2)),
          explanation: `Lleva ${g1} + ${g2} = ${g1 + g2} g. Faltan ${kgTarget * 1000} − ${g1 + g2} = ${kgTarget * 1000 - (g1 + g2)} g.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Balance de Balanza',
        };
      } else {
        const count = randChoice([4, 6, 8, 10]);
        return {
          id: qId,
          prompt: `Si cada bolsa de té pesa 500 g, ¿cuántos KILOGRAMOS completos suman ${count} bolsas juntas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(count / 2),
          explanation: `${count} × 500 g = ${count * 500} g = ${count / 2} kg.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conversión Inversa de Lotes',
        };
      }
    }
  },

  // =========================================================
  // 4° BÁSICO MEDICIÓN: OA 20, OA 21, OA 22, OA 23, OA 24
  // =========================================================
  '4_basico::OA 20': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const hPm = randInt(1, 9);
    const min = randChoice(['00', '15', '30', '45']);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const h24 = hPm + 12;
        return {
          id: qId,
          prompt: `¿Cómo se escribe las "${hPm}:${min} P.M." (de la tarde) en formato de 24 horas?`,
          visualType: 'clock',
          visualData: { hour: hPm, minute: Number(min), period: 'P.M.', showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`${h24}:${min} hrs`, [
            `0${hPm}:${min} hrs`,
            `${hPm + 10}:${min} hrs`,
            `${h24 + 1}:${min} hrs`,
          ]),
          correctAnswer: `${h24}:${min} hrs`,
          explanation: `Para pasar de P.M. (1 a 11 P.M.) a 24 horas se suma 12 a la hora: ${hPm} + 12 = ${h24} → ${h24}:${min} hrs.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Formato P.M. a 24 horas',
        };
      } else if (sub === 1) {
        const hAm = randInt(6, 11);
        const hStr = hAm < 10 ? `0${hAm}:${min} hrs` : `${hAm}:${min} hrs`;
        return {
          id: qId,
          prompt: `${name} toma desayuno a las "${hAm}:${min} A.M." de la mañana. ¿Cómo se expresa esa hora en formato de 24 horas?`,
          visualType: 'clock',
          visualData: { hour: hAm, minute: Number(min), period: 'A.M.', showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(hStr, [
            `${hAm + 12}:${min} hrs`,
            `${hAm + 1}:${min} hrs`,
            `${hAm + 10}:${min} hrs`,
          ]),
          correctAnswer: hStr,
          explanation: `En la mañana (A.M.), las horas se mantienen iguales (con 0 adelante si es menor que 10): ${hStr}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Formato A.M. a 24 horas',
        };
      } else {
        const h24 = randInt(13, 21);
        return {
          id: qId,
          prompt: `En una tabla de horarios dice "Película: ${h24}:${min} hrs". ¿A qué momento del día corresponde esa hora?`,
          visualType: 'clock',
          visualData: { hour: h24 - 12, minute: Number(min), showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`A las ${h24 - 12}:${min} de la tarde/noche (P.M.)`, [
            `A las ${h24 - 12}:${min} de la mañana (A.M.)`,
            `A las ${h24}:${min} de la madrugada`,
            `Exactamente al mediodía`,
          ]),
          correctAnswer: `A las ${h24 - 12}:${min} de la tarde/noche (P.M.)`,
          explanation: `Las horas entre 13:00 y 23:59 corresponden a la tarde/noche (P.M.).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Interpretar Formato 24h',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const h24 = randInt(14, 22);
        const h12 = h24 - 12;
        return {
          id: qId,
          prompt: `Un reloj digital en formato 24 horas marca las ${h24}:${min}. ¿Qué hora es en formato de 12 horas (A.M. o P.M.)?`,
          visualType: 'clock',
          visualData: { hour: h12, minute: Number(min), showDigitalBadge: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`${h12}:${min} P.M.`, [
            `${h12}:${min} A.M.`,
            `${h12 + 2}:${min} P.M.`,
            `${h24}:${min} A.M.`,
          ]),
          correctAnswer: `${h12}:${min} P.M.`,
          explanation: `Como ${h24} es mayor que 12, restamos 12 (${h24} − 12 = ${h12}) e indicamos P.M.: ${h12}:${min} P.M.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Formato 24 horas a P.M.',
        };
      } else if (sub === 1) {
        const hAm = randInt(10, 11);
        const hPm = randInt(1, 5);
        const hrsDiff = (hPm + 12) - hAm;
        return {
          id: qId,
          prompt: `Un museo abre a las ${hAm}:${min} A.M. y ${name} sale de visita a las ${hPm}:${min} P.M. (${hPm + 12}:${min} hrs). ¿Cuántas horas exactas transcurrieron?`,
          visualType: 'clock',
          visualData: {
            hour: hAm,
            minute: Number(min),
            label: 'Abre',
            period: 'A.M.',
            showDigitalBadge: false,
            secondClock: { hour: hPm, minute: Number(min), label: 'Sale', period: 'P.M.' },
          },
          questionType: 'numeric',
          correctAnswer: String(hrsDiff),
          explanation: `${hPm + 12} − ${hAm} = ${hrsDiff} horas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Tiempo entre A.M. y P.M.',
        };
      } else {
        const hA = randInt(14, 18);
        const hB = randInt(3, 8);
        const b24 = hB + 12;
        const win = hA > b24 ? `${hA}:15 hrs` : hA === b24 ? `${hA}:15 hrs y ${hB}:30 P.M.` : `${hB}:30 P.M. (${b24}:30 hrs)`;
        const ans = hA > b24 ? `${hA}:15 hrs` : `${hB}:30 P.M. (${b24}:30 hrs)`;
        return {
          id: qId,
          prompt: `Si un tren sale a las ${hA}:15 hrs y otro a las ${hB}:30 P.M., ¿cuál de los dos parte MÁS TARDE en el día?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            hA > b24 ? `${hB}:30 P.M. (${b24}:30 hrs)` : `${hA}:15 hrs`,
            'Salen exactamente a la misma hora',
            'Ninguno, ambos son de madrugada',
          ]),
          correctAnswer: ans,
          explanation: `${hB}:30 P.M. equivale a las ${b24}:30 hrs. Al comparar ${hA}:15 con ${b24}:30, es más tarde: ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Horarios',
        };
      }
    } else {
      const startH = randInt(13, 18);
      const dur = randInt(1, 5);
      const endH = startH + dur;
      const startM = randChoice(['00', '15', '30', '45']);
      const routes = ['Arica a Iquique', 'Santiago a Valparaíso', 'Concepción a Temuco', 'La Serena a Coquimbo'];
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Un bus sale de ${routes[absV % routes.length]} a las ${startH}:${startM} hrs y viaja durante ${dur} ${dur === 1 ? 'hora exacta' : 'horas exactas'}. ¿A qué hora llega en formato 12 horas?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`${endH - 12}:${startM} P.M.`, [
            `${endH - 12}:${startM} A.M.`,
            `${endH - 11}:${startM} P.M.`,
            `${startH - 12}:${startM} P.M.`,
          ]),
          correctAnswer: `${endH - 12}:${startM} P.M.`,
          explanation: `${startH}:${startM} + ${dur} h = ${endH}:${startM} hrs, que equivale a las ${endH - 12}:${startM} P.M.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Llegada en Formato 12h',
        };
      } else if (sub === 1) {
        const h1 = randInt(14, 17);
        const m1 = 15;
        const mAdd = randChoice([45, 75, 90]);
        const totMin = h1 * 60 + m1 + mAdd;
        const fH = Math.floor(totMin / 60);
        const fM = totMin % 60;
        const ans = `${fH}:${fM === 0 ? '00' : fM} hrs`;
        return {
          id: qId,
          prompt: `${name} entra a ensayo a las ${h1}:15 hrs (en 24h) y ensaya durante ${mAdd} minutos. ¿A qué hora sale (en formato 24h)?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [`${fH}:${fM === 0 ? '30' : '00'} hrs`, `${fH - 1}:${fM === 0 ? '00' : fM} hrs`, `${fH + 1}:15 hrs`]),
          correctAnswer: ans,
          explanation: `${h1}:15 + ${mAdd} min = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Suma de Minutos en 24h',
        };
      } else {
        const sH = randInt(15, 19);
        const eH = sH + randInt(2, 4);
        return {
          id: qId,
          prompt: `Un partido comenzó a las ${sH - 12}:30 P.M. y terminó a las ${eH}:30 hrs. ¿Cuántas horas duró en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(eH - sH),
          explanation: `${sH - 12}:30 P.M. = ${sH}:30 hrs. De ${sH}:30 a ${eH}:30 hay ${eH - sH} horas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diferencia Mixta 12h/24h',
        };
      }
    }
  },

  '4_basico::OA 21': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const m = randInt(2, 16);
        return {
          id: qId,
          prompt: `Si 1 minuto equivale a 60 segundos, ¿cuántos segundos hay en ${m} minutos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m * 60),
          explanation: `${m} × 60 = ${m * 60} segundos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Minutos a Segundos',
        };
      } else if (sub === 1) {
        const m = randInt(2, 12);
        const extraS = randChoice([10, 15, 20, 30, 45]);
        return {
          id: qId,
          prompt: `Un cronómetro marcó ${m} minutos y ${extraS} segundos. ¿Cuántos segundos totales son?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m * 60 + extraS),
          explanation: `${m} × 60 + ${extraS} = ${m * 60 + extraS} segundos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Minutos y Segundos',
        };
      } else {
        const mins = randInt(2, 12);
        return {
          id: qId,
          prompt: `${name} aguantó la respiración en natación o hizo plancha durante ${mins * 60} segundos. ¿A cuántos minutos exactos equivale?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(mins),
          explanation: `${mins * 60} ÷ 60 = ${mins} minutos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Segundos a Minutos',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const h = randInt(2, 5);
        const extra = randInt(10, 45);
        const total = h * 60 + extra;
        return {
          id: qId,
          prompt: `Una película dura ${h} horas y ${extra} minutos. ¿Cuántos minutos dura en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `${h} h × 60 = ${h * 60} min. Sumando ${extra} min = ${total} minutos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Horas a Minutos',
        };
      } else if (sub === 1) {
        const h = randInt(2, 9);
        return {
          id: qId,
          prompt: `Un viaje en bus entre ciudades duró ${h * 60} minutos. ¿Cuántas horas exactas duró el viaje?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(h),
          explanation: `${h * 60} ÷ 60 = ${h} horas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Minutos a Horas',
        };
      } else {
        const h = randInt(2, 4);
        const used = randInt(25, 95);
        return {
          id: qId,
          prompt: `${name} tiene ${h} horas libres (${h * 60} minutos). Si ocupa ${used} minutos haciendo su maqueta, ¿cuántos minutos le quedan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(h * 60 - used),
          explanation: `${h * 60} − ${used} = ${h * 60 - used} minutos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Resta de Tiempos',
        };
      }
    } else {
      if (sub === 0) {
        const hrs = randInt(1, 5);
        const rem = randChoice([10, 15, 20, 25, 30, 35, 40, 45, 50]);
        const totalMin = hrs * 60 + rem;
        const fmtHm = (hh: number, mm: number) => `${hh} ${hh === 1 ? 'hora' : 'horas'} y ${mm} minutos`;
        const correct = fmtHm(hrs, rem);
        return {
          id: qId,
          prompt: `Un evento escolar duró ${totalMin} minutos en total. ¿A cuántas horas y minutos equivale?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            correct,
            [
              fmtHm(hrs + 1, rem),
              fmtHm(hrs, rem === 30 ? 15 : 60 - rem),
              fmtHm(Math.max(1, hrs - 1), rem + 5),
            ],
            [fmtHm(hrs + 2, 15), fmtHm(hrs, 45), fmtHm(hrs + 1, 10)]
          ),
          correctAnswer: correct,
          explanation: `${totalMin} ÷ 60 = ${hrs} ${hrs === 1 ? 'hora' : 'horas'} y sobran ${rem} minutos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Minutos a Horas y Minutos',
        };
      } else if (sub === 1) {
        const mins = randInt(2, 6);
        const sec = randChoice([12, 18, 25, 34, 42, 50]);
        const totalS = mins * 60 + sec;
        const ans = `${mins} min y ${sec} s`;
        return {
          id: qId,
          prompt: `Una canción dura exactamente ${totalS} segundos. ¿Cómo se expresa en minutos y segundos?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [`${mins + 1} min y ${sec} s`, `${mins} min y ${60 - sec} s`, `${mins - 1} min y ${sec + 10} s`]),
          correctAnswer: ans,
          explanation: `${totalS} s = ${mins} × 60 s + ${sec} s = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Segundos a Min y Seg',
        };
      } else {
        const s1 = randInt(20, 50);
        const s2 = randInt(25, 55);
        return {
          id: qId,
          prompt: `En una carrera de postas, ${name} corrió ${s1} segundos y su compañera ${s2} segundos. ¿Cuántos segundos tardaron entre los dos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(s1 + s2),
          explanation: `${s1} s + ${s2} s = ${s1 + s2} segundos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Suma en Segundos',
        };
      }
    }
  },

  '4_basico::OA 22': (level, oa, qId, v) => {
    // STRICT: SOLO m y cm (sin km ni mm!)
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const m = randInt(2, 22);
        return {
          id: qId,
          prompt: `Convierte ${m} metros (m) a centímetros (cm):`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m * 100),
          explanation: `${m} m × 100 = ${m * 100} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Conversión m a cm',
        };
      } else if (sub === 1) {
        const m = randInt(2, 18);
        return {
          id: qId,
          prompt: `Una pista mide ${m * 100} centímetros (cm). ¿A cuántos metros (m) equivale?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m),
          explanation: `${m * 100} cm ÷ 100 = ${m} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Conversión cm a m',
        };
      } else {
        const cm1 = randInt(25, 85);
        const cm2 = randInt(15, 70);
        return {
          id: qId,
          prompt: `${name} mide el largo de dos libros seguidos: ${cm1} cm y ${cm2} cm. ¿Cuántos centímetros miden juntos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(cm1 + cm2),
          explanation: `${cm1} + ${cm2} = ${cm1 + cm2} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Suma de Longitudes',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const m = randInt(2, 6);
        const cm = randInt(15, 85);
        return {
          id: qId,
          prompt: `Una mesa mide ${m} metros y ${cm} centímetros de largo. ¿Cuál es su largo expresado solo en centímetros (cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m * 100 + cm),
          explanation: `${m} m = ${m * 100} cm; ${m * 100} + ${cm} = ${m * 100 + cm} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Medida Mixta m y cm',
        };
      } else if (sub === 1) {
        const m = randInt(2, 7);
        const cm = randInt(15, 95);
        const ans = `${m} m y ${cm} cm`;
        return {
          id: qId,
          prompt: `El salto de ${name} fue de ${m * 100 + cm} centímetros. ¿Cómo se expresa esa distancia en metros y centímetros?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            `${m + 1} m y ${cm} cm`,
            `${m} m y ${100 - cm} cm`,
            `${cm} m y ${m} cm`,
          ]),
          correctAnswer: ans,
          explanation: `${m * 100 + cm} cm = ${m * 100} cm + ${cm} cm = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Descomponer en m y cm',
        };
      } else {
        const m = randInt(2, 5);
        const cmB = randInt(40, 150);
        return {
          id: qId,
          prompt: `Un listón mide ${m} m y otro mide ${cmB} cm. ¿Cuántos centímetros más largo es el primero?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m * 100 - cmB),
          explanation: `${m * 100} cm − ${cmB} cm = ${m * 100 - cmB} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Diferencia en cm',
        };
      }
    } else {
      if (sub === 0) {
        const totalM = randInt(3, 6);
        const cutCm = randInt(35, 95);
        const remCm = totalM * 100 - cutCm;
        return {
          id: qId,
          prompt: `De una cinta de ${totalM} metros se cortan ${cutCm} centímetros para envolver un regalo. ¿Cuántos centímetros de cinta quedan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(remCm),
          explanation: `${totalM} m = ${totalM * 100} cm. Quedan ${totalM * 100} − ${cutCm} = ${remCm} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas con m y cm',
        };
      } else if (sub === 1) {
        const m1 = randInt(1, 3);
        const cm1 = randInt(20, 75);
        const cm2 = randInt(30, 85);
        const tot = m1 * 100 + cm1 + cm2;
        return {
          id: qId,
          prompt: `${name} une una cuerda de ${m1} m y ${cm1} cm con otra de ${cm2} cm. ¿Cuántos centímetros mide la cuerda unida?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(tot),
          explanation: `${m1 * 100 + cm1} + ${cm2} = ${tot} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Unir Longitudes Mixtas',
        };
      } else {
        const seg = randInt(25, 75);
        const n = randChoice([4, 5, 6, 8]);
        return {
          id: qId,
          prompt: `Si unes ${n} trozos de alambre de ${seg} cm cada uno, ¿cuántos centímetros de alambre usaste en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(n * seg),
          explanation: `${n} × ${seg} = ${n * seg} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Múltiplos de Longitud',
        };
      }
    }
  },

  '4_basico::OA 23': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const side = randInt(2, 22);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Calcula el ÁREA del cuadrado de lado ${side} cm (en cm²):`,
          visualType: 'geometry_shape',
          visualData: { shape: 'cuadrado', width: side, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(side * side),
          explanation: `Área del cuadrado = lado × lado = ${side} × ${side} = ${side * side} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Área del Cuadrado',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Una baldosa cuadrada tiene lados de ${side} m. ¿Cuál es su superficie o ÁREA en m²?`,
          visualType: 'geometry_shape',
          visualData: { shape: 'cuadrado', width: side, unit: 'm' },
          questionType: 'numeric',
          correctAnswer: String(side * side),
          explanation: `Área = ${side} × ${side} = ${side * side} m².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Área en Contexto',
        };
      } else {
        const filas = randInt(3, 9);
        const cols = randInt(4, 11);
        return {
          id: qId,
          prompt: `${name} cubrió una tarjeta con ${filas} filas de ${cols} cuadraditos de 1 cm² cada uno. ¿Cuál es el área total en cm²?`,
          visualType: 'geometry_diagram',
          visualData: { kind: 'unit_grid', mode: 'single', rows: filas, cols },
          questionType: 'numeric',
          correctAnswer: String(filas * cols),
          explanation: `${filas} filas × ${cols} cuadrados por fila = ${filas * cols} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Cuadrícula Unitaria',
        };
      }
    } else if (level === 'medio') {
      const b = randInt(6, 14);
      const h = randInt(3, 9);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Calcula el ÁREA del rectángulo de ${b} cm de largo y ${h} cm de ancho (en cm²):`,
          visualType: 'geometry_shape',
          visualData: { shape: 'rectangulo', width: b, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(b * h),
          explanation: `Área del rectángulo = largo × ancho = ${b} × ${h} = ${b * h} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Área del Rectángulo',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `La pizarra de la sala de ${name} mide ${b} m de largo por ${h} m de alto. ¿Cuántos metros cuadrados (m²) tiene su superficie?`,
          visualType: 'geometry_shape',
          visualData: { shape: 'rectangulo', width: b, height: h, unit: 'm' },
          questionType: 'numeric',
          correctAnswer: String(b * h),
          explanation: `Área = ${b} × ${h} = ${b * h} m².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Problema de Superficie',
        };
      } else {
        const b2 = randInt(4, 8);
        const h2 = randInt(2, 5);
        const a1 = b * h;
        const a2 = b2 * h2;
        return {
          id: qId,
          prompt: `Una hoja (Rectángulo A) mide ${b} cm × ${h} cm y una foto mide ${b2} cm × ${h2} cm. ¿Cuántos cm² MÁS grande es la hoja que la foto?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'unit_grid',
            mode: 'compare',
            rows: h,
            cols: b,
            rectB: { rows: h2, cols: b2, label: 'Foto' },
          },
          questionType: 'numeric',
          correctAnswer: String(Math.abs(a1 - a2)),
          explanation: `Hoja = ${a1} cm²; Foto = ${a2} cm². Diferencia = ${Math.abs(a1 - a2)} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación de Áreas',
        };
      }
    } else {
      const w = randInt(4, 9);
      const h = randInt(5, 12);
      const area = w * h;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Un jardín rectangular tiene un área de ${area} m² y mide ${w} m de ancho. ¿Cuánto mide su largo (en metros)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(h),
          explanation: `Largo = Área ÷ ancho = ${area} ÷ ${w} = ${h} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Lado desde el Área',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Un patio cuadrado tiene un área de ${w * w} m². ¿Cuánto mide cada uno de sus lados (en metros)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(w),
          explanation: `Como ${w} × ${w} = ${w * w}, cada lado mide ${w} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Lado del Cuadrado',
        };
      } else {
        const s1 = randInt(4, 9);
        const l2 = randInt(4, 8);
        const w2 = randInt(3, 6);
        return {
          id: qId,
          prompt: `${name} junta un tapete cuadrado de ${s1} m de lado con otro rectangular de ${l2} m × ${w2} m sin superponerlos. ¿Qué área total (en m²) cubren ambos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(s1 * s1 + l2 * w2),
          explanation: `${s1 * s1} m² + ${l2 * w2} m² = ${s1 * s1 + l2 * w2} m².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Área Combinada',
        };
      }
    }
  },

  '4_basico::OA 24': (level, oa, qId, v) => {
    // STRICT: SOLO volumen con cubos unidad (u³) - CERO gramos/kg/mL!
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const l = randInt(2, 6);
      const w = randInt(2, 5);
      const h = randInt(2, 4);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Una figura 3D se armó apilando cubos unidad (1 u³) en una base de ${l} cubos de largo por ${w} cubos de ancho, con ${h} capas de altura. ¿Cuántos cubos unidad forman el volumen total?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'u' },
          questionType: 'numeric',
          correctAnswer: String(l * w * h),
          explanation: `Cada capa tiene ${l} × ${w} = ${l * w} cubos. En ${h} capas hay ${l * w} × ${h} = ${l * w * h} cubos unidad.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Conteo de Cubos Unidad',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `${name} construyó una sola capa plana de cubos unidad con ${l} cubos de largo y ${w} cubos de ancho. ¿Cuántos cubos unidad usó?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: 1, unit: 'u' },
          questionType: 'numeric',
          correctAnswer: String(l * w),
          explanation: `${l} × ${w} = ${l * w} cubos unidad en esa capa.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Capa Base de Cubos',
        };
      } else {
        const edge = randInt(2, 5);
        return {
          id: qId,
          prompt: `Si armas un cubo grande usando ${edge} cubos unidad de largo, ${edge} de ancho y ${edge} de alto, ¿cuál es su volumen en cubos unidad?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: edge, width: edge, height: edge, unit: 'u' },
          questionType: 'numeric',
          correctAnswer: String(edge * edge * edge),
          explanation: `${edge} × ${edge} × ${edge} = ${edge * edge * edge} cubos unidad.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Cubo con Cubos Unidad',
        };
      }
    } else if (level === 'medio') {
      const base = randInt(6, 14);
      const layers = randInt(3, 6);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Un prisma tiene ${base} cubos unidad en su primer piso y está formado por ${layers} pisos idénticos. ¿Cuál es su volumen en cubos unidad?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(base * layers),
          explanation: `${base} cubos por piso × ${layers} pisos = ${base * layers} cubos unidad.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Volumen por Capas',
        };
      } else if (sub === 1) {
        const vol = base * layers;
        return {
          id: qId,
          prompt: `${name} armó una torre de ${vol} cubos unidad poniendo ${base} cubos en cada piso. ¿Cuántos pisos de altura tiene la torre?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(layers),
          explanation: `${vol} ÷ ${base} = ${layers} pisos de altura.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Altura por Capas',
        };
      } else {
        const l1 = randInt(3, 5);
        const w1 = randInt(2, 4);
        const h1 = randInt(2, 4);
        const v2 = randInt(6, 15);
        const v1 = l1 * w1 * h1;
        return {
          id: qId,
          prompt: `La Caja A tiene ${l1} × ${w1} × ${h1} cubos unidad y la Caja B tiene ${v2} cubos unidad. ¿Cuántos cubos unidad MÁS tiene la Caja A que la B?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(Math.abs(v1 - v2)),
          explanation: `Caja A = ${v1} cubos; diferencia con ${v2} = ${Math.abs(v1 - v2)} cubos unidad.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Volúmenes',
        };
      }
    } else {
      const l = randInt(3, 6);
      const w = randInt(2, 4);
      const h = randInt(2, 4);
      if (sub === 0) {
        const rem = randInt(2, 5);
        const total = l * w * h - rem;
        return {
          id: qId,
          prompt: `${name} armó un bloque completo de ${l} × ${w} × ${h} cubos unidad, pero luego sacó ${rem} cubos de arriba. ¿Qué volumen en cubos unidad tiene ahora el cuerpo?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `Bloque completo: ${l} × ${w} × ${h} = ${l * w * h} cubos. Al quitar ${rem} quedan ${total} cubos unidad.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Quitar Cubos',
        };
      } else if (sub === 1) {
        const add = randInt(3, 10);
        const total = l * w * h + add;
        return {
          id: qId,
          prompt: `A un bloque compacto de ${l} × ${w} × ${h} cubos unidad se le pegan ${add} cubos unidad encima. ¿Cuál es el nuevo volumen total (en u³)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `${l * w * h} + ${add} = ${total} cubos unidad.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Agregar Cubos',
        };
      } else {
        const placed = randInt(6, l * w * h - 3);
        const missing = l * w * h - placed;
        return {
          id: qId,
          prompt: `Para llenar una caja de ${l} cubos de largo, ${w} de ancho y ${h} de alto, ya se pusieron ${placed} cubos unidad. ¿Cuántos cubos faltan para llenarla por completo?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(missing),
          explanation: `Capacidad = ${l} × ${w} × ${h} = ${l * w * h} cubos. Faltan ${l * w * h} − ${placed} = ${missing}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Completar la Caja',
        };
      }
    }
  },

  // =========================================================
  // 5° BÁSICO MEDICIÓN: OA 19, OA 20, OA 21, OA 22
  // =========================================================
  '5_basico::OA 19': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const cm = randInt(3, 28);
        return {
          id: qId,
          prompt: `Un tornillo mide ${cm} centímetros (cm). ¿Cuántos milímetros (mm) mide?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(cm * 10),
          explanation: `${cm} cm × 10 = ${cm * 10} mm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Medición en cm y mm',
        };
      } else if (sub === 1) {
        const cm = randInt(2, 18);
        const mm = randInt(1, 9);
        return {
          id: qId,
          prompt: `Una llave mide ${cm} cm y ${mm} mm de largo. ¿Cuántos milímetros (mm) mide en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(cm * 10 + mm),
          explanation: `${cm} cm = ${cm * 10} mm; sumando ${mm} mm = ${cm * 10 + mm} mm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Longitud Mixta cm y mm',
        };
      } else {
        const cm = randInt(4, 25);
        return {
          id: qId,
          prompt: `${name} midió una goma de borrar con su regla y obtuvo ${cm * 10} milímetros (mm). ¿Cuántos centímetros (cm) mide?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(cm),
          explanation: `${cm * 10} mm ÷ 10 = ${cm} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Conversión mm a cm',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const m = randInt(2, 6);
        const cm = randInt(20, 80);
        return {
          id: qId,
          prompt: `Al medir la altura de una puerta obtienes ${m} m y ${cm} cm. ¿A cuántos centímetros (cm) equivale en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m * 100 + cm),
          explanation: `${m} m = ${m * 100} cm; ${m * 100} + ${cm} = ${m * 100 + cm} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Medición en m y cm',
        };
      } else if (sub === 1) {
        const startCm = randInt(1, 6);
        const lenMm = randInt(25, 78);
        const cmWhole = Math.floor(lenMm / 10);
        const mmRem = lenMm % 10;
        const ans = `${cmWhole} cm y ${mmRem} mm`;
        return {
          id: qId,
          prompt: `El clavo que midió ${name} mide ${lenMm} milímetros (mm). ¿Cómo se escribe en centímetros y milímetros?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            `${cmWhole + 1} cm y ${mmRem} mm`,
            `${mmRem} cm y ${cmWhole} mm`,
            `${cmWhole} cm y ${mmRem === 0 ? 5 : 10 - mmRem} mm`,
          ]),
          correctAnswer: ans,
          explanation: `${lenMm} mm = ${cmWhole * 10} mm + ${mmRem} mm = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Descomposición cm y mm',
        };
      } else {
        const cm = randInt(12, 35);
        const mmLess = randInt(20, 85);
        return {
          id: qId,
          prompt: `Una cartulina mide ${cm} cm de largo y una cinta mide ${mmLess} mm. ¿Cuántos milímetros MÁS larga es la cartulina que la cinta?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(cm * 10 - mmLess),
          explanation: `${cm} cm = ${cm * 10} mm; ${cm * 10} − ${mmLess} = ${cm * 10 - mmLess} mm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Diferencia en mm',
        };
      }
    } else {
      if (sub === 0) {
        const items = [
          { q: '¿Qué unidad de medida es la más adecuada para medir el grosor de una moneda de $100?', ans: 'Milímetros (mm)', opts: ['Metros (m)', 'Kilómetros (km)', 'Centímetros cuadrados (cm²)'] },
          { q: '¿Qué unidad conviene usar para expresar el largo de un cuaderno escolar?', ans: 'Centímetros (cm)', opts: ['Kilómetros (km)', 'Milímetros cuadrados', 'Litros'] },
          { q: '¿Qué unidad se usa habitualmente para medir el largo de una cancha de fútbol?', ans: 'Metros (m)', opts: ['Milímetros (mm)', 'Gramos', 'Horas'] },
          { q: '¿Qué unidad es la mejor para medir el largo de una hormiga pequeña?', ans: 'Milímetros (mm)', opts: ['Metros (m)', 'Kilómetros (km)', 'Horas'] },
        ];
        const it = items[Math.floor(absV / 3) % items.length];
        return {
          id: qId,
          prompt: `${name} debe elegir instrumento: ${it.q}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(it.ans, it.opts),
          correctAnswer: it.ans,
          explanation: `Por la magnitud del objeto, la unidad adecuada es ${it.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Unidad Adecuada (m, cm, mm)',
        };
      } else if (sub === 1) {
        const mm = randInt(35, 195);
        return {
          id: qId,
          prompt: `Un lápiz mide ${mm} mm. ¿Cuál es su longitud expresada en centímetros (cm) usando coma decimal?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(mm / 10),
          explanation: `${mm} mm ÷ 10 = ${formatDec(mm / 10)} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conversión mm a cm',
        };
      } else {
        const m = randInt(2, 6);
        const cm = randInt(15, 85);
        return {
          id: qId,
          prompt: `El salto triple de ${name} midió ${m} m y ${cm} cm. Exprésalo en METROS usando coma decimal:`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(m + cm / 100),
          explanation: `${cm} cm = ${formatDec(cm / 100)} m; total = ${formatDec(m + cm / 100)} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Longitud Decimal en Metros',
        };
      }
    }
  },

  '5_basico::OA 20': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const km = randInt(2, 24);
        const places = ['al parque', 'al centro', 'a la playa', 'a la estación', 'a la biblioteca'];
        return {
          id: qId,
          prompt: `La distancia de la escuela ${places[absV % places.length]} es de ${km} kilómetros (km). ¿A cuántos metros (m) equivale?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(km * 1000),
          explanation: `1 km = 1.000 m, por lo tanto ${km} km = ${km * 1000} metros.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Kilómetros a Metros',
        };
      } else if (sub === 1) {
        const km = randInt(2, 18);
        return {
          id: qId,
          prompt: `Una ciclovía tiene una extensión de ${km * 1000} metros (m). ¿Cuántos kilómetros (km) mide?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(km),
          explanation: `${km * 1000} m ÷ 1.000 = ${km} km.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Metros a Kilómetros',
        };
      } else {
        const halfs = randChoice([
          { t: 'medio kilómetro (0,5 km)', m: 500 },
          { t: '1 kilómetro y medio (1,5 km)', m: 1500 },
          { t: '2 kilómetros y medio (2,5 km)', m: 2500 },
          { t: '3 kilómetros y medio (3,5 km)', m: 3500 },
        ]);
        return {
          id: qId,
          prompt: `${name} trotó exactamente ${halfs.t} alrededor del estadio. ¿Cuántos metros recorrió?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(halfs.m),
          explanation: `1 km = 1.000 m y 0,5 km = 500 m, por lo que ${halfs.t} = ${halfs.m} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Medios Kilómetros',
        };
      }
    } else if (level === 'medio') {
      const m = randInt(2, 20);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Transforma ${m} metros (m) a milímetros (mm):`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m * 1000),
          explanation: `1 m = 1.000 mm, entonces ${m} m = ${m * 1000} mm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Equivalencias m a mm',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Transforma ${m * 1000} metros (m) a kilómetros (km):`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(m),
          explanation: `${m * 1000} m ÷ 1.000 = ${m} km.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Equivalencias m a km',
        };
      } else {
        const cm = randInt(12, 35) * 100;
        return {
          id: qId,
          prompt: `¿A cuántos metros (m) equivalen ${cm} centímetros (cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(cm / 100),
          explanation: `1 m = 100 cm, luego ${cm} ÷ 100 = ${cm / 100} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Equivalencias cm a m',
        };
      }
    } else {
      if (sub === 0) {
        const km = randInt(1, 5);
        const extraM = randInt(2, 9) * 100;
        const totalM = km * 1000 + extraM;
        return {
          id: qId,
          prompt: `Un ciclista recorre ${km} km por la mañana y ${extraM} metros por la tarde. ¿Cuántos metros recorrió en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(totalM),
          explanation: `${km} km = ${km * 1000} m. Total = ${km * 1000} + ${extraM} = ${totalM} metros.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas con km y m',
        };
      } else if (sub === 1) {
        const metaKm = randInt(3, 8);
        const doneM = randInt(4, 9) * 100 + 1000;
        return {
          id: qId,
          prompt: `La meta de una corrida familiar es de ${metaKm} km (${metaKm * 1000} m). Si ${name} ya corrió ${doneM} metros, ¿cuántos metros le faltan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(metaKm * 1000 - doneM),
          explanation: `${metaKm * 1000} m − ${doneM} m = ${metaKm * 1000 - doneM} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Distancia Restante',
        };
      } else {
        const mVal = randInt(1, 5);
        const cmVal = randInt(15, 85);
        const totalMm = (mVal * 100 + cmVal) * 10;
        return {
          id: qId,
          prompt: `Una tabla mide ${mVal} metros y ${cmVal} centímetros. ¿Cuál es su longitud expresada en MILÍMETROS (mm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(totalMm),
          explanation: `${mVal} m y ${cmVal} cm = ${mVal * 100 + cmVal} cm = ${totalMm} mm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conversión Compuesta a mm',
        };
      }
    }
  },

  '5_basico::OA 21': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const areaConfigs = [
        { a: 12, ans: '4 cm × 3 cm (perímetro 14 cm)', opts: ['12 cm × 1 cm (perímetro 26 cm)', '6 cm × 2 cm (perímetro 16 cm)', '5 cm × 2 cm (perímetro 14 cm)'] },
        { a: 16, ans: '4 cm × 4 cm (perímetro 16 cm)', opts: ['16 cm × 1 cm (perímetro 34 cm)', '8 cm × 2 cm (perímetro 20 cm)', '6 cm × 2 cm (perímetro 16 cm)'] },
        { a: 18, ans: '6 cm × 3 cm (perímetro 18 cm)', opts: ['18 cm × 1 cm (perímetro 38 cm)', '9 cm × 2 cm (perímetro 22 cm)', '5 cm × 4 cm (perímetro 18 cm)'] },
        { a: 20, ans: '5 cm × 4 cm (perímetro 18 cm)', opts: ['20 cm × 1 cm (perímetro 42 cm)', '10 cm × 2 cm (perímetro 24 cm)', '6 cm × 3 cm (perímetro 18 cm)'] },
        { a: 24, ans: '6 cm × 4 cm (perímetro 20 cm)', opts: ['24 cm × 1 cm (perímetro 50 cm)', '12 cm × 2 cm (perímetro 28 cm)', '8 cm × 3 cm (perímetro 22 cm)'] },
        { a: 36, ans: '6 cm × 6 cm (perímetro 24 cm)', opts: ['36 cm × 1 cm (perímetro 74 cm)', '12 cm × 3 cm (perímetro 30 cm)', '9 cm × 4 cm (perímetro 26 cm)'] },
      ];
      if (sub === 0) {
        const it = areaConfigs[Math.floor(absV / 3) % areaConfigs.length];
        return {
          id: qId,
          prompt: `${name} quiere diseñar un rectángulo de ÁREA ${it.a} cm² que tenga el MENOR PERÍMETRO posible con lados enteros. ¿Qué dimensiones cumple esa condición?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(it.ans, it.opts),
          correctAnswer: it.ans,
          explanation: `A igual área, el rectángulo cuyos lados son más cercanos entre sí tiene menor perímetro: ${it.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Misma Área, Menor Perímetro',
        };
      } else if (sub === 1) {
        const l1 = randInt(5, 12);
        const w1 = randInt(2, 4);
        const area = l1 * w1;
        const perim = 2 * (l1 + w1);
        return {
          id: qId,
          prompt: `Un rectángulo mide ${l1} cm de largo y ${w1} cm de ancho (área ${area} cm²). ¿Cuál es su PERÍMETRO en cm?`,
          visualType: 'geometry_shape',
          visualData: { shape: 'rectangulo', width: l1, height: w1, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(perim),
          explanation: `Perímetro = 2 × (${l1} + ${w1}) = ${perim} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Perímetro desde Dimensiones',
        };
      } else {
        const p1 = randInt(3, 6);
        const lA = p1 * 2;
        const wA = p1;
        const lB = lA * 2;
        const wB = Math.max(1, Math.floor(wA / 2));
        const perA = 2 * (lA + wA);
        const perB = 2 * (lB + wB);
        return {
          id: qId,
          prompt: `Dos rectángulos tienen igual área: uno mide ${lA} cm × ${wA} cm (perímetro ${perA} cm) y el otro ${lB} cm × ${wB} cm (perímetro ${perB} cm). ¿Por cuántos cm es mayor el segundo perímetro?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'unit_grid',
            mode: 'compare',
            rows: wA,
            cols: lA,
            rectB: { rows: wB, cols: lB, label: 'Rectángulo B' },
          },
          questionType: 'numeric',
          correctAnswer: String(Math.abs(perB - perA)),
          explanation: `|${perB} − ${perA}| = ${Math.abs(perB - perA)} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Diferencia de Perímetros',
        };
      }
    } else if (level === 'medio') {
      const p = randChoice([12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 36]);
      const half = p / 2;
      const w = randInt(1, Math.floor(half / 2) - 1);
      const l = half - w;
      const a1 = Math.floor(half / 2);
      const a2 = half - a1;
      const maxRectArea = a1 * a2;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Dos rectángulos tienen ambos un PERÍMETRO de ${p} cm. Uno mide ${l} cm × ${w} cm (área ${l * w} cm²). ¿Cuál es el MAYOR área entera (en cm²) que puede tener un rectángulo de perímetro ${p} cm?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'unit_grid',
            mode: 'compare',
            rows: w,
            cols: l,
            rectB: { rows: a2, cols: a1, label: 'Mayor área' },
            hideDims: true,
          },
          questionType: 'numeric',
          correctAnswer: String(maxRectArea),
          explanation: `Con perímetro ${p} cm, largo + ancho = ${half} cm. El área máxima se logra cuando los lados son lo más cercanos posible (${a1} × ${a2} = ${maxRectArea} cm²).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Mismo Perímetro, Mayor Área',
        };
      } else if (sub === 1) {
        const diffA = maxRectArea - l * w;
        return {
          id: qId,
          prompt: `${name} dibujó dos rectángulos de igual perímetro (${p} cm): uno de ${a1} cm × ${a2} cm y otro de ${l} cm × ${w} cm. ¿Cuántos cm² más de área tiene el primero que el segundo?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'unit_grid',
            mode: 'compare',
            rows: a2,
            cols: a1,
            rectB: { rows: w, cols: l, label: 'Rectángulo 2' },
          },
          questionType: 'numeric',
          correctAnswer: String(diffA),
          explanation: `${a1 * a2} cm² − ${l * w} cm² = ${diffA} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Áreas a Igual Perímetro',
        };
      } else {
        return {
          id: qId,
          prompt: `Un rectángulo tiene un perímetro total de ${p} cm y su largo mide ${l} cm. ¿Cuánto mide su ANCHO (en cm)?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'shape_2d',
            shape: 'rectangulo',
            sideLabels: [`${l} cm`, '?', `${l} cm`, '?'],
          },
          questionType: 'numeric',
          correctAnswer: String(w),
          explanation: `La mitad del perímetro es ${half} cm (largo + ancho). Ancho = ${half} − ${l} = ${w} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Lado desde Perímetro',
        };
      }
    } else {
      const configs: Array<{ area: number; l: number }> = [
        { area: 24, l: 6 }, { area: 24, l: 8 }, { area: 24, l: 12 },
        { area: 30, l: 6 }, { area: 30, l: 10 }, { area: 30, l: 15 },
        { area: 36, l: 9 }, { area: 36, l: 12 }, { area: 36, l: 18 },
        { area: 40, l: 8 }, { area: 40, l: 10 }, { area: 40, l: 20 },
        { area: 48, l: 8 }, { area: 48, l: 12 }, { area: 48, l: 16 },
        { area: 60, l: 10 }, { area: 60, l: 12 }, { area: 60, l: 15 },
      ];
      const cfg = configs[absV % configs.length];
      const w = cfg.area / cfg.l;
      const perim = 2 * (cfg.l + w);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Diseña un rectángulo de área ${cfg.area} cm² cuyo largo mida ${cfg.l} cm. ¿Cuál será su PERÍMETRO en centímetros?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(perim),
          explanation: `Ancho = ${cfg.area} ÷ ${cfg.l} = ${w} cm. Perímetro = 2 × (${cfg.l} + ${w}) = ${perim} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Perímetro desde Área y Lado',
        };
      } else if (sub === 1) {
        const sideSq = randInt(4, 15);
        return {
          id: qId,
          prompt: `Un cuadrado tiene un perímetro total de ${4 * sideSq} cm. ¿Cuál es su ÁREA en cm²?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(sideSq * sideSq),
          explanation: `Cada lado mide ${4 * sideSq} ÷ 4 = ${sideSq} cm. Área = ${sideSq} × ${sideSq} = ${sideSq * sideSq} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Área desde Perímetro del Cuadrado',
        };
      } else {
        const l = randInt(5, 11);
        const w2 = randInt(3, 7);
        const p2 = 2 * (l + w2);
        return {
          id: qId,
          prompt: `${name} tiene ${p2} cm de alambre para cercar un jardín rectangular de ${l} cm de largo. ¿Cuál será el ÁREA del jardín (en cm²)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(l * w2),
          explanation: `Ancho = (${p2} ÷ 2) − ${l} = ${w2} cm. Área = ${l} × ${w2} = ${l * w2} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Área desde Perímetro y Largo',
        };
      }
    }
  },

  '5_basico::OA 22': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const b = randChoice([6, 8, 10, 12, 14, 16]);
      const h = randInt(3, 9);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Calcula el ÁREA del triángulo de base ${b} cm y altura ${h} cm (en cm²):`,
          visualType: 'geometry_diagram',
          visualData: { kind: 'shape_2d', shape: 'triangulo_area', baseLabel: `${b} cm`, heightLabel: `${h} cm` },
          questionType: 'numeric',
          correctAnswer: String((b * h) / 2),
          explanation: `Área del triángulo = (base × altura) ÷ 2 = (${b} × ${h}) ÷ 2 = ${(b * h) / 2} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Área del Triángulo',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `${name} corta por la diagonal un rectángulo de papel de ${b} cm de base por ${h} cm de alto, formando dos triángulos iguales. ¿Cuál es el área de UNO de esos triángulos (en cm²)?`,
          visualType: 'geometry_diagram',
          visualData: { kind: 'shape_2d', shape: 'triangulo_area', baseLabel: `${b} cm`, heightLabel: `${h} cm` },
          questionType: 'numeric',
          correctAnswer: String((b * h) / 2),
          explanation: `El triángulo es la mitad del rectángulo: (${b} × ${h}) ÷ 2 = ${(b * h) / 2} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Mitad de Rectángulo',
        };
      } else {
        const b1 = randChoice([6, 8, 10, 12]);
        const h1 = randInt(4, 10);
        return {
          id: qId,
          prompt: `Un banderín triangular de la escuela mide ${b1} cm en su base y ${h1} cm de altura. ¿Cuántos cm² de tela cubre?`,
          visualType: 'geometry_diagram',
          visualData: { kind: 'shape_2d', shape: 'triangulo_area', baseLabel: `${b1} cm`, heightLabel: `${h1} cm` },
          questionType: 'numeric',
          correctAnswer: String((b1 * h1) / 2),
          explanation: `(${b1} × ${h1}) ÷ 2 = ${(b1 * h1) / 2} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Problema de Triángulos',
        };
      }
    } else if (level === 'medio') {
      const b = randInt(6, 15);
      const h = randInt(4, 10);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Calcula el ÁREA de un paralelogramo (romboide) de base ${b} cm y altura perpendicular ${h} cm (en cm²):`,
          visualType: 'geometry_diagram',
          visualData: { kind: 'shape_2d', shape: 'paralelogramo', baseLabel: `${b} cm`, heightLabel: `${h} cm` },
          questionType: 'numeric',
          correctAnswer: String(b * h),
          explanation: `Área del paralelogramo = base × altura = ${b} × ${h} = ${b * h} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Área del Paralelogramo',
        };
      } else if (sub === 1) {
        const areaP = b * h;
        return {
          id: qId,
          prompt: `Un patio con forma de paralelogramo tiene ${areaP} m² de área y su base mide ${b} m. ¿Cuál es su altura perpendicular (en metros)?`,
          visualType: 'geometry_diagram',
          visualData: { kind: 'shape_2d', shape: 'paralelogramo', baseLabel: `${b} m`, heightLabel: '?' },
          questionType: 'numeric',
          correctAnswer: String(h),
          explanation: `Altura = Área ÷ base = ${areaP} ÷ ${b} = ${h} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Altura del Paralelogramo',
        };
      } else {
        return {
          id: qId,
          prompt: `${name} une dos triángulos congruentes de base ${b} cm y altura ${h} cm para armar un paralelogramo completo. ¿Cuál es el área del paralelogramo (en cm²)?`,
          visualType: 'geometry_diagram',
          visualData: { kind: 'shape_2d', shape: 'paralelogramo', baseLabel: `${b} cm`, heightLabel: `${h} cm` },
          questionType: 'numeric',
          correctAnswer: String(b * h),
          explanation: `Cada triángulo mide ${(b * h) / 2} cm²; los dos forman ${b} × ${h} = ${b * h} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Composición de Figuras',
        };
      }
    } else {
      const B = randInt(8, 14);
      const b = randInt(4, B - 2);
      const h = (B + b) % 2 === 0 ? randInt(3, 8) : randChoice([4, 6, 8]);
      const area = ((B + b) * h) / 2;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Un trapecio tiene base mayor B = ${B} cm, base menor b = ${b} cm y altura h = ${h} cm. ¿Cuál es su ÁREA en cm²?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'shape_2d',
            shape: 'trapecio',
            baseLabel: `${B} cm`,
            topBaseLabel: `${b} cm`,
            heightLabel: `${h} cm`,
          },
          questionType: 'numeric',
          correctAnswer: String(area),
          explanation: `Área del trapecio = ((${B} + ${b}) × ${h}) ÷ 2 = (${B + b} × ${h}) ÷ 2 = ${area} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Área del Trapecio',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `El área de un trapecio es ${area} cm², y sus dos bases paralelas miden ${B} cm y ${b} cm. ¿Cuánto mide su altura h (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(h),
          explanation: `h = (2 × ${area}) ÷ (${B} + ${b}) = ${2 * area} ÷ ${B + b} = ${h} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Altura del Trapecio',
        };
      } else {
        const bR = randInt(6, 12);
        const hR = randInt(4, 8);
        const bT = bR;
        const hT = randChoice([4, 6]);
        const tot = bR * hR + (bT * hT) / 2;
        return {
          id: qId,
          prompt: `${name} dibujó una casa combinando un rectángulo (${bR} cm × ${hR} cm) y un techo triangular sobre él (base ${bT} cm, altura ${hT} cm). ¿Cuál es el área total en cm²?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(tot),
          explanation: `Rectángulo = ${bR * hR} cm²; Triángulo = ${(bT * hT) / 2} cm². Total = ${tot} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Figuras Compuestas',
        };
      }
    }
  },

  // =========================================================
  // 6° BÁSICO MEDICIÓN: OA 18, OA 19, OA 20, OA 21
  // =========================================================
  '6_basico::OA 18': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    if (level === 'facil') {
      const a = randInt(2, 22);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Calcula el ÁREA DE SUPERFICIE TOTAL de un cubo cuya arista mide ${a} cm (en cm²):`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: a, width: a, height: a, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(6 * a * a),
          explanation: `6 caras cuadradas de ${a} × ${a} = ${a * a} cm² → 6 × ${a * a} = ${6 * a * a} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Superficie de Cubo',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Una caja cúbica tiene un área total de superficie de ${6 * a * a} cm² repartida en sus 6 caras iguales. ¿Cuál es el área de UNA sola cara (en cm²)?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: a, width: a, height: a, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(a * a),
          explanation: `${6 * a * a} ÷ 6 caras = ${a * a} cm² por cara.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Área por Cara del Cubo',
        };
      } else {
        return {
          id: qId,
          prompt: `Para armar un porta-lápices cúbico SIN TAPA de arista ${a} cm, ¿cuántos cm² de madera se usan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(5 * a * a),
          explanation: `5 caras × ${a * a} cm² = ${5 * a * a} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Cubo sin Tapa',
        };
      }
    } else if (level === 'medio') {
      const l = randInt(5, 11);
      const w = randInt(3, 7);
      const h = randInt(2, 6);
      if (sub === 0) {
        const area = 2 * (l * w + l * h + w * h);
        return {
          id: qId,
          prompt: `Una caja con forma de paralelepípedo mide ${l} m de largo, ${w} m de ancho y ${h} m de alto. ¿Cuál es su área total de superficie (en m²)?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'm' },
          questionType: 'numeric',
          correctAnswer: String(area),
          explanation: `Superficie = 2×(${l}×${w} + ${l}×${h} + ${w}×${h}) = 2×(${l * w} + ${l * h} + ${w * h}) = ${area} m².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Superficie de Paralelepípedo',
        };
      } else if (sub === 1) {
        const lat = 2 * (l * h + w * h);
        return {
          id: qId,
          prompt: `Un paralelepípedo mide ${l} cm de largo, ${w} cm de ancho y ${h} cm de alto. ¿Cuál es el área de sus CARAS LATERALES en cm²?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(lat),
          explanation: `2×(${l}×${h} + ${w}×${h}) = ${lat} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Área Lateral',
        };
      } else {
        const bases = 2 * l * w;
        return {
          id: qId,
          prompt: `En un paralelepípedo de ${l} cm × ${w} cm × ${h} cm, ¿cuántos cm² suman su base inferior y su cara superior juntas?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(bases),
          explanation: `2 × (${l} × ${w}) = ${bases} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Caras Basales',
        };
      }
    } else {
      const l = randInt(4, 9);
      const w = randInt(3, 6);
      const h = randInt(2, 5);
      if (sub === 0) {
        const openArea = l * w + 2 * (l * h + w * h);
        return {
          id: qId,
          prompt: `Se quiere forrar una caja SIN TAPA de largo ${l} cm, ancho ${w} cm y alto ${h} cm. ¿Cuántos cm² de papel se necesitan como mínimo?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(openArea),
          explanation: `Base (${l}×${w} = ${l * w}) + paredes laterales (2×${l}×${h} + 2×${w}×${h} = ${2 * (l * h + w * h)}) = ${openArea} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Superficie sin Tapa',
        };
      } else if (sub === 1) {
        const a = randInt(3, 12);
        return {
          id: qId,
          prompt: `Si el área total de las 6 caras de un cubo es ${6 * a * a} cm², ¿cuánto mide la arista del cubo (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(a),
          explanation: `Cada cara mide ${6 * a * a} ÷ 6 = ${a * a} cm² → arista = ${a} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Arista desde Superficie',
        };
      } else {
        const a1 = randInt(3, 7);
        const a2 = randInt(2, a1 - 1);
        return {
          id: qId,
          prompt: `¿Cuántos cm² más de superficie total tiene un cubo de arista ${a1} cm que otro cubo de arista ${a2} cm?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(6 * a1 * a1 - 6 * a2 * a2),
          explanation: `${6 * a1 * a1} − ${6 * a2 * a2} = ${6 * a1 * a1 - 6 * a2 * a2} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diferencia de Superficies',
        };
      }
    }
  },

  '6_basico::OA 19': (level, oa, qId, v) => {
    // STRICT: Volumen de cubos y paralelepípedos en cm³, m³, mm³
    const absV = Math.abs(v);
    const sub = absV % 3;
    if (level === 'facil') {
      const a = randInt(2, 20);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Calcula el VOLUMEN de un cubo de arista ${a} cm (en cm³):`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: a, width: a, height: a, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(a * a * a),
          explanation: `Volumen del cubo = a³ = ${a} × ${a} × ${a} = ${a * a * a} cm³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Volumen del Cubo',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Un dado gigante cúbico tiene arista de ${a} m. ¿Cuántos metros cúbicos (m³) ocupa su volumen?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: a, width: a, height: a, unit: 'm' },
          questionType: 'numeric',
          correctAnswer: String(a * a * a),
          explanation: `V = ${a} × ${a} × ${a} = ${a * a * a} m³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Volumen en m³',
        };
      } else {
        const edge = randInt(2, 9);
        return {
          id: qId,
          prompt: `Un cubo pequeño de madera tiene un volumen de ${edge * edge * edge} cm³. ¿Cuánto mide su arista (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(edge),
          explanation: `Como ${edge} × ${edge} × ${edge} = ${edge * edge * edge}, su arista mide ${edge} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Arista desde Volumen',
        };
      }
    } else if (level === 'medio') {
      const l = randInt(5, 12);
      const w = randInt(3, 8);
      const h = randInt(2, 6);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Calcula el VOLUMEN de un paralelepípedo recto de ${l} m de largo, ${w} m de ancho y ${h} m de alto (en m³):`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'm' },
          questionType: 'numeric',
          correctAnswer: String(l * w * h),
          explanation: `V = largo × ancho × alto = ${l} × ${w} × ${h} = ${l * w * h} m³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Volumen del Paralelepípedo',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Una caja de zapatos mide ${l} cm de largo, ${w} cm de ancho y ${h} cm de alto. ¿Cuál es su capacidad en cm³?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(l * w * h),
          explanation: `${l} × ${w} × ${h} = ${l * w * h} cm³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Capacidad en cm³',
        };
      } else {
        const aBase = randInt(12, 48);
        const alt = randInt(3, 9);
        return {
          id: qId,
          prompt: `El piso rectangular de una bodega tiene ${aBase} m² de área basal y la bodega mide ${alt} m de alto. ¿Cuál es su volumen (en m³)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(aBase * alt),
          explanation: `Volumen = área basal × altura = ${aBase} × ${alt} = ${aBase * alt} m³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Área Basal por Altura',
        };
      }
    } else {
      const l = randInt(4, 10);
      const w = randInt(3, 6);
      const h = randInt(3, 7);
      const vol = l * w * h;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Un estanque con forma de paralelepípedo tiene un volumen total de ${vol} m³. Si su base mide ${l} m de largo por ${w} m de ancho, ¿cuál es su altura (en metros)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(h),
          explanation: `Área basal = ${l} × ${w} = ${l * w} m². Altura = ${vol} ÷ ${l * w} = ${h} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema Inverso de Volumen',
        };
      } else if (sub === 1) {
        const l2 = randInt(3, 6);
        const w2 = randInt(2, 4);
        const h2 = randInt(2, 5);
        return {
          id: qId,
          prompt: `Se apilan dos cajas rectangulares: una de ${l}×${w}×${h} cm y otra encima de ${l2}×${w2}×${h2} cm. ¿Cuál es el volumen combinado (en cm³)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(vol + l2 * w2 * h2),
          explanation: `${vol} + ${l2 * w2 * h2} = ${vol + l2 * w2 * h2} cm³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Volumen Combinado',
        };
      } else {
        const filled = randInt(10, vol - 6);
        return {
          id: qId,
          prompt: `Una piscina de ${l} m × ${w} m × ${h} m (${vol} m³ en total) ya contiene ${filled} m³ de agua. ¿Cuántos m³ faltan para llenarla?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(vol - filled),
          explanation: `${vol} − ${filled} = ${vol - filled} m³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Volumen Faltante',
        };
      }
    }
  },

  '6_basico::OA 20': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const deg = randInt(3, 33) * 5;
        return {
          id: qId,
          prompt: `Estima y lee la medida del ángulo mostrado con el transportador (en grados):`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: deg, label: `${deg}°` },
          questionType: 'numeric',
          correctAnswer: String(deg),
          explanation: `El ángulo mostrado mide exactamente ${deg}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura de Ángulos',
        };
      } else if (sub === 1) {
        const deg = randInt(2, 16) * 5; // 10..80
        return {
          id: qId,
          prompt: `${name} observó un ángulo agudo de ${deg}° y quiere completarlo hasta formar un ángulo RECTO de 90°. ¿Cuántos grados le faltan?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: deg, label: `${deg}°` },
          questionType: 'numeric',
          correctAnswer: String(90 - deg),
          explanation: `90° − ${deg}° = ${90 - deg}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Completar a 90°',
        };
      } else {
        const ref = randChoice([
          { label: 'un ángulo recto', val: 90 },
          { label: 'un ángulo extendido (media vuelta)', val: 180 },
          { label: 'la mitad de un ángulo recto', val: 45 },
          { label: 'un giro completo', val: 360 },
        ]);
        return {
          id: qId,
          prompt: `Para estimar aberturas sin transportador, ${name} usa como referente ${ref.label}. ¿Cuántos grados mide ese referente?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ref.val),
          explanation: `El referente "${ref.label}" mide exactamente ${ref.val}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulos Referentes',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const deg = randInt(3, 50) * 5;
        const lo = Math.max(5, deg - 10);
        const hi = deg + 10;
        const kind = deg < 90 ? 'agudo' : deg === 90 ? 'recto' : deg < 180 ? 'obtuso' : deg === 180 ? 'extendido' : 'cóncavo (> 180°)';
        const ans = `Entre ${lo}° y ${hi}° (${kind})`;
        const w1 = deg < 90 ? 'Entre 120° y 145° (obtuso)' : 'Entre 25° y 45° (agudo)';
        const w2 = deg < 170 ? 'Entre 175° y 190° (extendido)' : 'Entre 80° y 100° (recto)';
        const w3 = deg > 200 ? 'Entre 110° y 135° (obtuso)' : 'Entre 230° y 260° (cóncavo)';
        return {
          id: qId,
          prompt: `Sin usar transportador, ¿en qué rango se ubica aproximadamente la medida del ángulo dibujado (cuya abertura visual es cercana a ${deg}°)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: deg, label: '?' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [w1, w2, w3]),
          correctAnswer: ans,
          explanation: `Comparando con referentes (90°, 180°), su abertura corresponde a: ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Estimación por Rango',
        };
      } else if (sub === 1) {
        const deg = randInt(19, 34) * 5; // 95..170
        return {
          id: qId,
          prompt: `Si el transportador indica ${deg}° para un ángulo obtuso, ¿cuántos grados faltan para llegar al ángulo extendido de 180°?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: deg, label: `${deg}°` },
          questionType: 'numeric',
          correctAnswer: String(180 - deg),
          explanation: `180° − ${deg}° = ${180 - deg}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Diferencia al Ángulo Extendido',
        };
      } else {
        const a1 = randInt(25, 75);
        const a2 = randInt(25, 75);
        return {
          id: qId,
          prompt: `${name} dibujó dos ángulos consecutivos de ${a1}° y ${a2}°. Al medir el ángulo total con el transportador, ¿cuántos grados marcará?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(a1 + a2),
          explanation: `${a1}° + ${a2}° = ${a1 + a2}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Suma con Transportador',
        };
      }
    } else {
      if (sub === 0) {
        const m1 = randInt(1, 10) * 5;
        const span = randInt(5, 28) * 5;
        const m2 = m1 + span;
        return {
          id: qId,
          prompt: `Al medir un ángulo con el transportador, un lado marca ${m1}° y el otro marca ${m2}°. ¿Cuál es la medida exacta del ángulo (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(span),
          explanation: `Medida = ${m2}° − ${m1}° = ${span}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Medición sin Cero',
        };
      } else if (sub === 1) {
        const parts = randChoice([3, 4, 5, 6, 8, 9, 10, 12]);
        return {
          id: qId,
          prompt: `${name} divide un círculo completo de 360° en ${parts} sectores iguales. ¿Cuántos grados mide el ángulo central de cada sector?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(360 / parts),
          explanation: `360° ÷ ${parts} = ${360 / parts}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: División del Giro Completo',
        };
      } else {
        const hrs = randInt(2, 6);
        return {
          id: qId,
          prompt: `En un reloj análogo, ¿qué ángulo forman las manecillas exactamente a las ${hrs}:00?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(hrs * 30),
          explanation: `${hrs} × 30° = ${hrs * 30}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Estimación en Reloj',
        };
      }
    }
  },

  '6_basico::OA 21': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    if (level === 'facil') {
      if (sub === 0) {
        const acute = randInt(38, 76);
        return {
          id: qId,
          prompt: `Las rectas L1 y L2 son paralelas (L1 // L2) cortadas por la transversal T. Si α = ${acute}°, ¿cuánto mide su ángulo correspondiente agudo β (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'transversal', acute },
          questionType: 'numeric',
          correctAnswer: String(acute),
          explanation: `Por ángulos correspondientes entre paralelas, β = α = ${acute}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulos Correspondientes',
        };
      } else if (sub === 1) {
        const a = randInt(40, 75);
        const b = randInt(40, 75);
        return {
          id: qId,
          prompt: `En el triángulo ABC, el ángulo A mide ${a}° y el ángulo B mide ${b}°. ¿Cuánto mide el ángulo C (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'triangle_angles', a, b },
          questionType: 'numeric',
          correctAnswer: String(180 - a - b),
          explanation: `180° − (${a}° + ${b}°) = ${180 - a - b}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulos en Triángulos',
        };
      } else {
        const ang = randInt(35, 145);
        return {
          id: qId,
          prompt: `Dos ángulos sobre una línea recta extendida suman 180°. Si uno mide ${ang}°, ¿cuánto mide el otro ángulo adyacente (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(180 - ang),
          explanation: `180° − ${ang}° = ${180 - ang}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Par Lineal (180°)',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const acute = randInt(38, 76);
        return {
          id: qId,
          prompt: `Las rectas L1 y L2 son paralelas (L1 // L2) cortadas por la transversal T. Si el ángulo agudo α = ${acute}°, ¿cuánto mide el ángulo obtuso suplementario β (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'transversal', acute },
          questionType: 'numeric',
          correctAnswer: String(180 - acute),
          explanation: `En paralelas cortadas por una transversal, el ángulo obtuso es suplementario con el agudo: 180° − ${acute}° = ${180 - acute}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ángulos entre Paralelas',
        };
      } else if (sub === 1) {
        const acute = randInt(35, 78);
        return {
          id: qId,
          prompt: `Entre las paralelas L1 // L2 cortadas por una secante, un ángulo interior mide ${acute}°. ¿Cuánto mide su ángulo ALTERNO INTERNO (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'transversal', acute },
          questionType: 'numeric',
          correctAnswer: String(acute),
          explanation: `Los ángulos alternos internos entre rectas paralelas son congruentes: ${acute}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Alternos Internos',
        };
      } else {
        const a = randInt(40, 75);
        const b = randInt(40, 75);
        return {
          id: qId,
          prompt: `Dos ángulos interiores de un triángulo miden ${a}° y ${b}°. ¿Cuánto mide el ángulo exterior adyacente al tercer vértice (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'triangle_angles', a, b },
          questionType: 'numeric',
          correctAnswer: String(a + b),
          explanation: `El ángulo exterior es igual a la suma de los dos interiores no adyacentes: ${a}° + ${b}° = ${a + b}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ángulo Exterior',
        };
      }
    } else {
      if (sub === 0) {
        const a = randInt(60, 105);
        const b = randInt(60, 105);
        const c = randInt(60, 100);
        return {
          id: qId,
          prompt: `En un cuadrilátero, tres ángulos miden ${a}°, ${b}° y ${c}°. ¿Cuánto mide el cuarto ángulo (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(360 - a - b - c),
          explanation: `360° − (${a}° + ${b}° + ${c}°) = ${360 - a - b - c}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Ángulos en Cuadrilátero',
        };
      } else if (sub === 1) {
        const base = randInt(32, 78);
        return {
          id: qId,
          prompt: `Un triángulo isósceles tiene dos ángulos basales iguales de ${base}° cada uno. ¿Cuánto mide su tercer ángulo (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'triangle_angles', a: base, b: base },
          questionType: 'numeric',
          correctAnswer: String(180 - 2 * base),
          explanation: `180° − 2×${base}° = ${180 - 2 * base}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Triángulo Isósceles',
        };
      } else {
        const a = randInt(35, 78);
        return {
          id: qId,
          prompt: `En una recta transversal que corta a L1 // L2, los dos ángulos agudos opuestos por el vértice suman ${2 * a}°. ¿Cuánto mide el ángulo obtuso suplementario β (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'transversal', acute: a },
          questionType: 'numeric',
          correctAnswer: String(180 - a),
          explanation: `Cada ángulo agudo mide ${2 * a}° ÷ 2 = ${a}°; su suplementario β = 180° − ${a}° = ${180 - a}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Deducción en Paralelas',
        };
      }
    }
  },

  // =========================================================
  // 7° BÁSICO MEDICIÓN: OA 13 (Triángulos, Paralelogramos y Trapecios)
  // =========================================================
  '7_basico::OA 13': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      if (sub === 0) {
        const b = randChoice([6, 8, 10, 12, 14, 16]);
        const h = randInt(4, 11);
        return {
          id: qId,
          prompt: `Calcula el ÁREA del triángulo de base ${b} cm y altura ${h} cm (en cm²):`,
          visualType: 'geometry_diagram',
          visualData: { kind: 'shape_2d', shape: 'triangulo_area', baseLabel: `${b} cm`, heightLabel: `${h} cm` },
          questionType: 'numeric',
          correctAnswer: String((b * h) / 2),
          explanation: `A = (base × altura) ÷ 2 = (${b} × ${h}) ÷ 2 = ${(b * h) / 2} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Área de Triángulos',
        };
      } else if (sub === 1) {
        const b = randInt(6, 16);
        const h = randInt(4, 11);
        return {
          id: qId,
          prompt: `Calcula el ÁREA de un romboide de base ${b} cm y altura ${h} cm (en cm²):`,
          visualType: 'geometry_diagram',
          visualData: { kind: 'shape_2d', shape: 'paralelogramo', baseLabel: `${b} cm`, heightLabel: `${h} cm` },
          questionType: 'numeric',
          correctAnswer: String(b * h),
          explanation: `Área del paralelogramo = base × altura = ${b} × ${h} = ${b * h} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Área de Paralelogramos',
        };
      } else {
        const B = randInt(8, 14);
        const b = randInt(4, B - 2);
        const h = (B + b) % 2 === 0 ? randInt(4, 8) : randChoice([4, 6, 8]);
        return {
          id: qId,
          prompt: `${name} dibujó un trapecio con base mayor ${B} cm, base menor ${b} cm y altura ${h} cm. ¿Cuál es su ÁREA en cm²?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'shape_2d',
            shape: 'trapecio',
            baseLabel: `${B} cm`,
            topBaseLabel: `${b} cm`,
            heightLabel: `${h} cm`,
          },
          questionType: 'numeric',
          correctAnswer: String(((B + b) * h) / 2),
          explanation: `((${B} + ${b}) × ${h}) ÷ 2 = ${((B + b) * h) / 2} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Área de Trapecios',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const D = randChoice([8, 10, 12, 14, 16]);
        const d = randInt(5, D - 2);
        return {
          id: qId,
          prompt: `Un rombo tiene diagonales de ${D} cm y ${d} cm. ¿Cuál es su ÁREA (en cm²)?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'shape_2d',
            shape: 'rombo',
            diag1Label: `D = ${D} cm`,
            diag2Label: `d = ${d} cm`,
          },
          questionType: 'numeric',
          correctAnswer: String((D * d) / 2),
          explanation: `Área del rombo = (D × d) ÷ 2 = (${D} × ${d}) ÷ 2 = ${(D * d) / 2} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Área del Rombo',
        };
      } else if (sub === 1) {
        const B = randInt(10, 18);
        const b = randInt(4, B - 4);
        const h = (B + b) % 2 === 0 ? randInt(4, 9) : randChoice([4, 6, 8, 10]);
        const area = ((B + b) * h) / 2;
        return {
          id: qId,
          prompt: `Un terreno con forma de trapecio tiene lados paralelos de ${B} m y ${b} m, y una altura perpendicular entre ellos de ${h} m. ¿Cuál es su área (en m²)?`,
          visualType: 'geometry_diagram',
          visualData: {
            kind: 'shape_2d',
            shape: 'trapecio',
            baseLabel: `${B} m`,
            topBaseLabel: `${b} m`,
            heightLabel: `${h} m`,
          },
          questionType: 'numeric',
          correctAnswer: String(area),
          explanation: `Área del trapecio = ((${B} + ${b}) × ${h}) ÷ 2 = ${area} m².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Trapecios en Contexto',
        };
      } else {
        const base = randInt(6, 15);
        const h = randInt(4, 10);
        const areaP = base * h;
        return {
          id: qId,
          prompt: `Si un paralelogramo tiene área ${areaP} cm² y base ${base} cm, ¿cuánto mide su altura perpendicular (en cm)?`,
          visualType: 'geometry_diagram',
          visualData: { kind: 'shape_2d', shape: 'paralelogramo', baseLabel: `${base} cm`, heightLabel: '?' },
          questionType: 'numeric',
          correctAnswer: String(h),
          explanation: `Altura = Área ÷ base = ${areaP} ÷ ${base} = ${h} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Altura de Paralelogramo',
        };
      }
    } else {
      if (sub === 0) {
        const b = randInt(6, 14);
        const h = randInt(4, 11);
        const area = (b * h) / 2;
        return {
          id: qId,
          prompt: `Un banderín triangular tiene un área de ${area} cm² y su base mide ${b} cm. ¿Cuál es su ALTURA en centímetros?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(h),
          explanation: `Como Área = (b × h) ÷ 2, entonces h = (2 × ${area}) ÷ ${b} = ${2 * area} ÷ ${b} = ${h} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Altura desde el Área',
        };
      } else if (sub === 1) {
        const B = randInt(10, 16);
        const b = randInt(4, 8);
        const hTrap = randChoice([4, 6, 8]);
        const bTri = randInt(4, 8);
        const hTri = randChoice([4, 6]);
        const total = ((B + b) * hTrap) / 2 + (bTri * hTri) / 2;
        return {
          id: qId,
          prompt: `Una figura compuesta está formada por un trapecio (bases ${B} cm y ${b} cm, altura ${hTrap} cm) unido a un triángulo (base ${bTri} cm, altura ${hTri} cm). ¿Cuál es el área total en cm²?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `Trapecio = ${((B + b) * hTrap) / 2} cm². Triángulo = ${(bTri * hTri) / 2} cm². Suma = ${total} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Áreas Compuestas',
        };
      } else {
        const B = randInt(10, 18);
        const b = randInt(4, 9);
        const h = (B + b) % 2 === 0 ? randInt(4, 9) : randChoice([4, 6, 8]);
        const areaT = ((B + b) * h) / 2;
        return {
          id: qId,
          prompt: `La ventana de ${name} es un trapecio de área ${areaT} m² con bases de ${B} m y ${b} m. ¿Cuánto mide su altura (en metros)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(h),
          explanation: `h = (2 × ${areaT}) ÷ (${B} + ${b}) = ${2 * areaT} ÷ ${B + b} = ${h} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Altura del Trapecio',
        };
      }
    }
  },

  // =========================================================
  // 8° BÁSICO MEDICIÓN: OA 11 (Superficie y volumen de prismas rectos y cilindros)
  // =========================================================
  '8_basico::OA 11': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    if (level === 'facil') {
      if (sub === 0) {
        const l = randInt(4, 10);
        const w = randInt(3, 7);
        const h = randInt(3, 8);
        return {
          id: qId,
          prompt: `Calcula el VOLUMEN del prisma recto de base rectangular de largo ${l} cm, ancho ${w} cm y altura ${h} cm (en cm³):`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(l * w * h),
          explanation: `V = Área basal × h = (${l} × ${w}) × ${h} = ${l * w * h} cm³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Volumen de Prisma Recto',
        };
      } else if (sub === 1) {
        const r = randInt(2, 6);
        const h = randInt(4, 10);
        const vol = Math.round(3.14 * r * r * h * 100) / 100;
        return {
          id: qId,
          prompt: `Calcula el VOLUMEN del cilindro de radio r = ${r} cm y altura h = ${h} cm (en cm³). Usa π = 3,14:`,
          visualType: 'cube_prism',
          visualData: { kind: 'cylinder', radius: r, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: formatDec(vol),
          explanation: `V = π × r² × h = 3,14 × ${r}² × ${h} = 3,14 × ${r * r} × ${h} = ${formatDec(vol)} cm³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Volumen del Cilindro',
        };
      } else {
        const aBase = randInt(12, 42);
        const h = randInt(3, 12);
        return {
          id: qId,
          prompt: `Un prisma recto cualquiera tiene un área basal de ${aBase} cm² y una altura de ${h} cm. ¿Cuál es su volumen (en cm³)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(aBase * h),
          explanation: `V = Área basal × h = ${aBase} × ${h} = ${aBase * h} cm³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Prisma (Área Basal × h)',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const baseT = randChoice([6, 8, 10, 12]);
        const hT = randInt(3, 7);
        const hP = randInt(5, 12);
        const aBase = (baseT * hT) / 2;
        const vol = aBase * hP;
        return {
          id: qId,
          prompt: `Un prisma recto tiene base TRIANGULAR (base ${baseT} cm y altura del triángulo ${hT} cm) y una altura total del prisma de ${hP} cm. ¿Cuál es su VOLUMEN (en cm³)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(vol),
          explanation: `Área base triangular = (${baseT} × ${hT}) ÷ 2 = ${aBase} cm². Volumen = ${aBase} × ${hP} = ${vol} cm³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Prisma de Base Triangular',
        };
      } else if (sub === 1) {
        const r = randInt(2, 6);
        const h = randInt(4, 9);
        const areaLat = Math.round(2 * 3.14 * r * h * 100) / 100;
        return {
          id: qId,
          prompt: `Se quiere pegar una etiqueta alrededor del manto de un tarro cilíndrico de radio ${r} cm y altura ${h} cm. ¿Cuál es el ÁREA LATERAL del cilindro en cm²? (Usa π = 3,14)`,
          visualType: 'cube_prism',
          visualData: { kind: 'cylinder', radius: r, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: formatDec(areaLat),
          explanation: `Área lateral = 2 × π × r × h = 2 × 3,14 × ${r} × ${h} = ${formatDec(areaLat)} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Área Lateral de Cilindro',
        };
      } else {
        const r = randInt(2, 6);
        const h = randInt(4, 9);
        const vol = Math.round(3.14 * r * r * h * 100) / 100;
        return {
          id: qId,
          prompt: `Un tubo cilíndrico mide ${2 * r} cm de DIÁMETRO y ${h} cm de altura. Usando π = 3,14, ¿cuál es su volumen en cm³?`,
          visualType: 'cube_prism',
          visualData: { kind: 'cylinder', radius: r, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: formatDec(vol),
          explanation: `Radio = ${2 * r} ÷ 2 = ${r} cm. Volumen = 3,14 × ${r}² × ${h} = ${formatDec(vol)} cm³.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Cilindro desde Diámetro',
        };
      }
    } else {
      if (sub === 0) {
        const r = randInt(2, 6);
        const h = randInt(5, 10);
        const areaTotal = Math.round(2 * 3.14 * r * (r + h) * 100) / 100;
        return {
          id: qId,
          prompt: `Calcula el ÁREA TOTAL de un cilindro cerrado de radio ${r} cm y altura ${h} cm (en cm²). Usa π = 3,14:`,
          visualType: 'cube_prism',
          visualData: { kind: 'cylinder', radius: r, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: formatDec(areaTotal),
          explanation: `A_total = 2πr² + 2πrh = 2×3,14×${r}² + 2×3,14×${r}×${h} = ${formatDec(areaTotal)} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Área Total de Cilindro',
        };
      } else if (sub === 1) {
        const r = randInt(2, 5);
        const h = randInt(4, 10);
        const vol = Math.round(3.14 * r * r * h * 100) / 100;
        return {
          id: qId,
          prompt: `Un cilindro de diámetro ${2 * r} cm contiene ${formatDec(vol)} cm³ de agua hasta el borde. Usando π = 3,14, ¿cuál es su altura en cm?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(h),
          explanation: `Radio = ${2 * r} ÷ 2 = ${r} cm. Área basal = 3,14 × ${r}² = ${formatDec(3.14 * r * r)} cm². Altura = ${formatDec(vol)} ÷ ${formatDec(3.14 * r * r)} = ${h} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Altura del Cilindro',
        };
      } else {
        const sBase = randInt(4, 9);
        const h = randInt(5, 12);
        const areaSup = 2 * sBase * sBase + 4 * sBase * h;
        return {
          id: qId,
          prompt: `Calcula el ÁREA TOTAL DE SUPERFICIE de un prisma recto de base cuadrada de lado ${sBase} cm y altura ${h} cm (en cm²):`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: sBase, width: sBase, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(areaSup),
          explanation: `2 bases (${2 * sBase * sBase}) + 4 caras laterales (${4 * sBase * h}) = ${areaSup} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Superficie de Prisma',
        };
      }
    }
  },
};

export function generateSpecializedMeasurementQuestion(
  level: 'facil' | 'medio' | 'dificil',
  grade: GradeLevel,
  oa: LearningObjective,
  qId: string,
  variant: number
): Question | null {
  const fn = GENERATORS[makeKey(grade, oa.code)];
  return fn ? fn(level, oa, qId, variant) : null;
}
