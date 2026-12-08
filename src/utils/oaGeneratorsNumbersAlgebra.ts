import { GradeLevel, LearningObjective, Question } from '../types';
import {
  CHILEAN_NAMES,
  CHILEAN_PLACES,
  OAGenFn,
  formatCLP,
  formatDec,
  numberToSpanishWords,
  randChoice,
  randInt,
  shuffle,
  simplifyFrac,
  uniqueMcOptions,
} from './oaGeneratorHelpers';
import { toSuperscript as sup } from './mathFormatting';

const makeKey = (grade: GradeLevel, code: string) => `${grade}::${code}`;

const ONE_BASICO_WORDS_0_20: string[] = [
  'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
  'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte',
];

const CONCRETE_OBJECTS: Array<{
  item: 'apple' | 'pencil' | 'star' | 'flower' | 'ball' | 'butterfly' | 'cookie' | 'car' | 'balloon' | 'fish' | 'book' | 'candy';
  plural: string;
  singular: string;
}> = [
  { item: 'apple', plural: 'manzanas', singular: 'manzana' },
  { item: 'pencil', plural: 'lápices', singular: 'lápiz' },
  { item: 'star', plural: 'estrellas', singular: 'estrella' },
  { item: 'flower', plural: 'flores', singular: 'flor' },
  { item: 'ball', plural: 'pelotas', singular: 'pelota' },
  { item: 'butterfly', plural: 'mariposas', singular: 'mariposa' },
  { item: 'cookie', plural: 'galletas', singular: 'galleta' },
  { item: 'car', plural: 'autitos', singular: 'autito' },
  { item: 'balloon', plural: 'globos', singular: 'globo' },
  { item: 'fish', plural: 'peces', singular: 'pez' },
  { item: 'book', plural: 'libros', singular: 'libro' },
  { item: 'candy', plural: 'dulces', singular: 'dulce' },
];

const GENERATORS: Record<string, OAGenFn> = {
  // =========================================================
  // 1° BÁSICO OA 03: Lectura y representación de números del 0 al 20
  // =========================================================
  '1_basico::OA 03': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const obj = CONCRETE_OBJECTS[absV % CONCRETE_OBJECTS.length];

    const clamp0_20 = (num: number) => Math.max(0, Math.min(20, num));
    const distractorNums0_20 = (target: number): string[] => {
      const candidates = [
        target + 1,
        target - 1,
        target + 2,
        target - 2,
        target + 3,
        target - 3,
        target <= 10 ? target + 10 : target - 10,
      ]
        .map(clamp0_20)
        .filter(x => x !== target);
      const unique = Array.from(new Set(candidates));
      while (unique.length < 4) {
        const extra = randInt(0, 20);
        if (extra !== target && !unique.includes(extra)) unique.push(extra);
      }
      return unique.map(String);
    };

    if (level === 'facil') {
      const sub = absV % 5;
      if (sub === 0) {
        const n = randInt(2, 12);
        return {
          id: qId,
          prompt: `Cuenta con atención las ${obj.plural} del dibujo. ¿Cuántas ${obj.plural} hay?`,
          visualType: 'object_collection',
          visualData: { item: obj.item, count: n, layout: 'grid' },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `Al contar una por una, hay exactamente ${n} ${n === 1 ? obj.singular : obj.plural}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Contar Objetos Concretos',
        };
      } else if (sub === 1) {
        const n = randInt(1, 15);
        return {
          id: qId,
          prompt: `Observa el dibujo y selecciona el número que representa la cantidad de ${obj.plural}:`,
          visualType: 'object_collection',
          visualData: { item: obj.item, count: n, layout: 'grid' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(n), distractorNums0_20(n)),
          correctAnswer: String(n),
          explanation: `En el dibujo hay ${n} ${n === 1 ? obj.singular : obj.plural}, que corresponde al número ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Asociar Numeral y Cantidad',
        };
      } else if (sub === 2) {
        const n = randInt(4, 18);
        return {
          id: qId,
          prompt: `Cada tablero tiene 10 espacios. ¿Cuántas ${obj.plural} hay representadas en total?`,
          visualType: 'object_collection',
          visualData: { item: obj.item, count: n, layout: 'ten_frame' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(n), distractorNums0_20(n)),
          correctAnswer: String(n),
          explanation: n > 10
            ? `Un tablero completo son 10 más ${n - 10} del segundo tablero = ${n}.`
            : `Contamos ${n} ${obj.plural} dentro del tablero de 10.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Tablero de 10',
        };
      } else if (sub === 3) {
        const n = randInt(0, 20);
        const word = ONE_BASICO_WORDS_0_20[n];
        return {
          id: qId,
          prompt: `¿Cómo se escribe con números la palabra "${word}"?`,
          context: `"${word}"`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(n), distractorNums0_20(n)),
          correctAnswer: String(n),
          explanation: `La palabra "${word}" se escribe con cifras como ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura del 0 al 20',
        };
      } else {
        const n = randInt(0, 9);
        return {
          id: qId,
          prompt: `Mira el dibujo con atención. ¿Qué número muestra cuántas ${obj.plural} hay?`,
          visualType: 'object_collection',
          visualData: { item: obj.item, count: n, layout: 'grid' },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: n === 0
            ? `La canasta está vacía, por lo tanto hay 0 ${obj.plural}.`
            : `Contamos ${n} ${n === 1 ? obj.singular : obj.plural}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Cantidad y Numeral',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 5;
      if (sub === 0) {
        const n = randInt(11, 20);
        return {
          id: qId,
          prompt: `Cuenta todas las ${obj.plural} del dibujo. ¿Cuántas hay en total?`,
          visualType: 'object_collection',
          visualData: { item: obj.item, count: n, layout: 'grid' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(n), distractorNums0_20(n)),
          correctAnswer: String(n),
          explanation: `Hay ${Math.floor(n / 10)} fila${n >= 20 ? 's' : ''} de 10 y ${n % 10} más: en total son ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo del 11 al 20',
        };
      } else if (sub === 1) {
        const u = randInt(1, 10);
        const total = 10 + u;
        return {
          id: qId,
          prompt: `Observa los dos grupos de ${obj.plural}: 1 decena en el Grupo A y ${u} en el Grupo B. ¿Cuántas ${obj.plural} hay en total?`,
          visualType: 'object_collection',
          visualData: {
            item: obj.item,
            count: total,
            layout: 'two_groups',
            groupACount: 10,
            groupBCount: u,
            groupALabel: 'Grupo A (1 decena)',
            groupBLabel: 'Grupo B (sueltas)',
          },
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `1 decena (10) + ${u} unidades = ${total} ${obj.plural}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Decenas y Unidades hasta 20',
        };
      } else if (sub === 2) {
        const a = randInt(5, 14);
        const offset = randChoice([-3, -2, 2, 3]);
        const b = clamp0_20(Math.max(1, a + offset === a ? a + 2 : a + offset));
        const pickA = absV % 2 === 0;
        const target = pickA ? a : b;
        const ans = pickA ? 'El Grupo A' : 'El Grupo B';
        return {
          id: qId,
          prompt: `Cuenta las ${obj.plural} en cada grupo. ¿Cuál grupo tiene exactamente ${target} ${obj.plural}?`,
          visualType: 'object_collection',
          visualData: {
            item: obj.item,
            count: a + b,
            layout: 'two_groups',
            groupACount: a,
            groupBCount: b,
            groupALabel: 'Grupo A',
            groupBLabel: 'Grupo B',
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [pickA ? 'El Grupo B' : 'El Grupo A', 'Ambos grupos', 'Ninguno de los dos']),
          correctAnswer: ans,
          explanation: `El Grupo A tiene ${a} y el Grupo B tiene ${b}; por lo tanto ${ans.toLowerCase()} tiene ${target}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Asociar Grupo y Numeral',
        };
      } else if (sub === 3) {
        const target = absV % 10 < 5 ? 10 : 20;
        const count = target === 10 ? randInt(3, 8) : randInt(11, 18);
        const missing = target - count;
        return {
          id: qId,
          prompt: `Observa las ${obj.plural} que ya están en el tablero. ¿Cuántas faltan en los espacios vacíos para completar ${target}?`,
          visualType: 'object_collection',
          visualData: { item: obj.item, count, emptyTarget: target, layout: 'ten_frame' },
          questionType: 'numeric',
          correctAnswer: String(missing),
          explanation: `Hay ${count} ${obj.plural} dibujadas y ${missing} espacios vacíos para llegar a ${target}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Completar 10 o 20',
        };
      } else {
        const n = randInt(10, 20);
        const word = ONE_BASICO_WORDS_0_20[n];
        const fakeWords = distractorNums0_20(n).map(d => ONE_BASICO_WORDS_0_20[Number(d)]);
        return {
          id: qId,
          prompt: `¿Cómo se lee el número ${n}?`,
          context: String(n),
          visualType: 'object_collection',
          visualData: { item: obj.item, count: n, layout: 'ten_frame' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(word, fakeWords),
          correctAnswer: word,
          explanation: `El número ${n} se lee "${word}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Lectura y Representación',
        };
      }
    } else {
      const sub = absV % 4;
      const name = randChoice(CHILEAN_NAMES);
      if (sub === 0) {
        const initial = randInt(5, 14);
        const added = randInt(2, Math.min(6, 20 - initial));
        const total = initial + added;
        return {
          id: qId,
          prompt: `${name} tiene estas ${obj.plural} dibujadas y recibe ${added} más de regalo. ¿Cuántas ${obj.plural} tendrá en total?`,
          visualType: 'object_collection',
          visualData: { item: obj.item, count: initial, layout: 'grid' },
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `Contando el dibujo hay ${initial} ${obj.plural}. Si agregamos ${added}: ${initial} + ${added} = ${total}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Contar y Agregar hasta 20',
        };
      } else if (sub === 1) {
        const initial = randInt(10, 20);
        const given = randInt(2, Math.min(7, initial - 2));
        const left = initial - given;
        return {
          id: qId,
          prompt: `Observa las ${obj.plural} de la mesa. Si ${name} entrega ${given} a sus amigos, ¿cuántas le quedan?`,
          visualType: 'object_collection',
          visualData: { item: obj.item, count: initial, layout: 'grid' },
          questionType: 'numeric',
          correctAnswer: String(left),
          explanation: `En el dibujo hay ${initial} ${obj.plural}. Al quitar ${given}: ${initial} − ${given} = ${left}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas hasta 20',
        };
      } else if (sub === 2) {
        const count = randInt(11, 18);
        const missing = 20 - count;
        return {
          id: qId,
          prompt: `${name} quiere juntar 20 ${obj.plural} y ya consiguió las que ves en los tableros. ¿Cuántas le faltan para llegar a 20?`,
          visualType: 'object_collection',
          visualData: { item: obj.item, count, emptyTarget: 20, layout: 'ten_frame' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(missing), distractorNums0_20(missing)),
          correctAnswer: String(missing),
          explanation: `En los tableros hay ${count} y quedan ${missing} casillas vacías para completar 20.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Completar la Veintena',
        };
      } else {
        const count = randInt(11, 19);
        const nextNum = count + 1;
        return {
          id: qId,
          prompt: `Cuenta las ${obj.plural} del dibujo. ¿Cuál es el número que viene justo DESPUÉS de esa cantidad?`,
          visualType: 'object_collection',
          visualData: { item: obj.item, count, layout: 'grid' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(nextNum), distractorNums0_20(nextNum)),
          correctAnswer: String(nextNum),
          explanation: `En el dibujo hay ${count} ${obj.plural}. El número que sigue inmediatamente es ${nextNum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conteo y Secuencia',
        };
      }
    }
  },

  // =========================================================
  // 1° BÁSICO OA 08: Unidades y decenas en números del 0 al 20
  // =========================================================
  '1_basico::OA 08': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const obj = CONCRETE_OBJECTS[absV % CONCRETE_OBJECTS.length];
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const u = randInt(1, 9);
    const n = 10 + u;

    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Observa los bloques multibase. ¿Qué número representan en total?`,
          visualType: 'base_ten_blocks',
          visualData: { tens: 1, ones: u, showPlaceLabels: true },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `1 decena (10) y ${u} unidad${u === 1 ? '' : 'es'} forman el número ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Decena y Unidades con Bloques',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `${name} agrupó 10 ${obj.plural} en una caja y dejó ${u} suelta${u === 1 ? '' : 's'}. ¿Cuántas ${obj.plural} hay en total?`,
          visualType: 'object_collection',
          visualData: {
            item: obj.item,
            count: n,
            layout: 'two_groups',
            groupACount: 10,
            groupBCount: u,
            groupALabel: '1 decena (10)',
            groupBLabel: 'Unidades sueltas',
          },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `1 decena (10) + ${u} unidad${u === 1 ? '' : 'es'} = ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Agrupar de a 10',
        };
      } else if (sub === 2) {
        const askTens = absV % 8 < 4;
        return {
          id: qId,
          prompt: askTens
            ? `Observa los bloques que representan el número ${n}. ¿Cuántas DECENAS completas (barras de 10) tiene?`
            : `Observa los bloques que representan el número ${n}. ¿Cuántas UNIDADES sueltas (cubitos de 1) tiene?`,
          visualType: 'base_ten_blocks',
          visualData: { tens: 1, ones: u, showPlaceLabels: true },
          questionType: 'numeric',
          correctAnswer: String(askTens ? 1 : u),
          explanation: `En ${n} hay 1 decena (10) y ${u} unidad${u === 1 ? '' : 'es'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Identificar Decena y Unidad',
        };
      } else {
        const ans = `1 decena y ${u} unidad${u === 1 ? '' : 'es'}`;
        return {
          id: qId,
          prompt: `¿Cómo se forma el número ${n} con decenas y unidades?`,
          visualType: 'base_ten_blocks',
          visualData: { tens: 1, ones: u, showPlaceLabels: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            `${u} decenas y 1 unidad`,
            `2 decenas y ${u} unidades`,
            `1 decena y ${u === 9 ? 8 : u + 1} unidades`,
          ]),
          correctAnswer: ans,
          explanation: `${n} tiene 1 decena (10) y ${u} unidad${u === 1 ? '' : 'es'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Valor Posicional hasta 20',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 5;
      if (sub === 0) {
        const altU = u === 5 ? 4 : 5;
        const pickA = absV % 2 === 0;
        const target = pickA ? n : 10 + altU;
        const ans = pickA ? 'Opción A' : 'Opción B';
        return {
          id: qId,
          prompt: `Observa las dos representaciones con bloques multibase. ¿Cuál muestra exactamente ${target}?`,
          visualType: 'base_ten_blocks',
          visualData: {
            layout: 'compare',
            groupA: { tens: 1, ones: u, label: 'Opción A' },
            groupB: { tens: 1, ones: altU, label: 'Opción B' },
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            pickA ? 'Opción B' : 'Opción A',
            'Ambas representan el mismo número',
            'Ninguna de las dos',
          ]),
          correctAnswer: ans,
          explanation: `La Opción A muestra 1 decena y ${u} unidades (${n}), y la Opción B muestra 1 decena y ${altU} unidades (${10 + altU}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Representaciones',
        };
      } else if (sub === 1 || sub === 4) {
        const groupingPrompts = [
          `En la mesa hay ${n} ${obj.plural}. Arrastra o toca 10 ${obj.plural} para guardarlas en la caja de 1 decena y deja sueltas las demás.`,
          `${name} juntó ${n} ${obj.plural}. Mueve exactamente 10 a la caja de 1 decena y deja afuera las unidades sueltas.`,
          `Organiza estas ${n} ${obj.plural}: agrupa 1 decena (10) dentro de la caja y deja el resto en objetos sueltos.`,
        ];
        const promptText = groupingPrompts[Math.floor(absV / 5) % groupingPrompts.length];
        return {
          id: qId,
          prompt: promptText,
          visualType: 'tens_grouping_builder',
          visualData: {
            item: obj.item,
            totalCount: n,
            itemPlural: obj.plural,
            itemSingular: obj.singular,
            title: `Agrupa 1 decena con ${n} ${obj.plural}`,
          },
          questionType: 'tens_grouping_builder',
          correctAnswer: `10 en decena · ${u} sueltos`,
          explanation: `Para formar 1 decena debes agrupar exactamente 10 ${obj.plural} dentro de la caja; así quedan ${n} − 10 = ${u} ${u === 1 ? obj.singular : obj.plural} sueltas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Agrupar Objetos en Decena',
        };
      } else if (sub === 2) {
        return {
          id: qId,
          prompt: `En el número ${n}, el dígito 1 está en la posición de las DECENAS. ¿A cuántas unidades equivale ese 1?`,
          visualType: 'base_ten_blocks',
          visualData: { tens: 1, ones: u, showPlaceLabels: true },
          questionType: 'numeric',
          correctAnswer: '10',
          explanation: `Una barra de decena equivale exactamente a 10 unidades.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Valor de la Decena',
        };
      } else {
        const isTwenty = absV % 10 >= 5;
        const targetN = isTwenty ? 20 : n;
        const missing = isTwenty ? 0 : 10 - u;
        return {
          id: qId,
          prompt: isTwenty
            ? `¿Cuántas decenas completas forman el número 20?`
            : `Si en la mesa hay 1 decena y ${u} unidades (${targetN}), ¿cuántos cubitos faltan para formar otra decena y llegar a 20?`,
          visualType: 'base_ten_blocks',
          visualData: { tens: isTwenty ? 2 : 1, ones: isTwenty ? 0 : u, showPlaceLabels: false },
          questionType: 'numeric',
          correctAnswer: String(isTwenty ? 2 : missing),
          explanation: isTwenty
            ? `20 equivale exactamente a 2 barras de decena (2 × 10 = 20).`
            : `Para completar la segunda barra de 10 faltan 10 − ${u} = ${missing} cubitos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Completar Decenas',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const altU = randInt(1, 9);
        const total = 10 + altU;
        return {
          id: qId,
          prompt: `${name} juntó ${total} lápices y los guardó en cajas de 10 lápices cada una. ¿Cuántas cajas llenó y cuántos lápices quedaron sueltos?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            `1 caja llena y ${altU} sueltos`,
            [
              `${altU} cajas llenas y 1 suelto`,
              `2 cajas llenas y ${altU} sueltos`,
              `1 caja llena y ${altU === 9 ? 8 : altU + 1} sueltos`,
            ]
          ),
          correctAnswer: `1 caja llena y ${altU} sueltos`,
          explanation: `Como ${total} = 10 + ${altU}, se forma 1 decena (1 caja) y quedan ${altU} lápices sueltos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Agrupación en Decenas',
        };
      } else if (sub === 1) {
        const wrongNum = u * 10 + 1;
        return {
          id: qId,
          prompt: `${name} dice que el número ${n} tiene "${u} decenas y 1 unidad". ¿Qué número describió realmente ${name} sin darse cuenta?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(wrongNum),
          explanation: `${u} decenas (${u * 10}) más 1 unidad forman el ${wrongNum}, en cambio ${n} tiene 1 decena y ${u} unidades.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Valor Posicional Invertido',
        };
      } else {
        const loose = randInt(12, 19);
        return {
          id: qId,
          prompt: `En una bolsa hay ${loose} cubitos sueltos. Si ${name} canjea 10 cubitos por 1 barra de decena, ¿cuántos cubitos sueltos le quedan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(loose - 10),
          explanation: `Al cambiar 10 cubitos por 1 barra de decena, quedan ${loose} − 10 = ${loose - 10} cubitos sueltos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Canje de Unidades a Decena',
        };
      }
    }
  },

  // =========================================================
  // 2° BÁSICO OA 02: Lectura y representación de números hasta 100
  // (Bloques multibase decenas/unidades y lectura/escritura, SIN problemas de suma)
  // =========================================================
  '2_basico::OA 02': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const buildNumDistractors = (target: number): string[] => {
      const tens = Math.floor(target / 10);
      const ones = target % 10;
      const swapped = tens > 0 && ones > 0 && tens !== ones ? ones * 10 + tens : target + 10;
      const candidates = [
        swapped,
        target + 10,
        target - 10,
        target + 1,
        target - 1,
        target === 100 ? 10 : target < 10 ? target * 10 : ones,
        target + 2,
      ].filter(x => x >= 0 && x <= 100 && x !== target);
      const unique = Array.from(new Set(candidates));
      while (unique.length < 4) {
        const extra = randInt(1, 100);
        if (extra !== target && !unique.includes(extra)) unique.push(extra);
      }
      return unique.map(String);
    };

    if (level === 'facil') {
      const sub = absV % 5;
      const alt = Math.floor(absV / 5) % 2;
      if (sub === 0) {
        const tens = randInt(1, 9);
        const ones = randInt(0, 9);
        const n = tens * 10 + ones;
        return {
          id: qId,
          prompt: alt === 0
            ? `Observa los bloques multibase (barras de 10 y cubitos de 1). ¿Qué número representan en total?`
            : `Cuenta las barras de decena y los cubitos de unidad del dibujo. ¿Cuál número está representado?`,
          visualType: 'base_ten_blocks',
          visualData: { tens, ones, showPlaceLabels: true },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `Hay ${tens} barra${tens === 1 ? '' : 's'} de decena (${tens * 10}) y ${ones} cubito${ones === 1 ? '' : 's'} de unidad (${ones}), formando el ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Bloques Multibase hasta 100',
        };
      } else if (sub === 1) {
        const tens = randInt(1, 9);
        const ones = randInt(1, 9);
        const n = tens * 10 + ones;
        const words = numberToSpanishWords(n);
        const distNums = buildNumDistractors(n).slice(0, 3).map(x => numberToSpanishWords(Number(x)));
        return {
          id: qId,
          prompt: alt === 0
            ? `Observa los bloques multibase. ¿Cómo se escribe con palabras el número representado?`
            : `Mira las barras de decena y los cubitos de unidad. Selecciona el nombre correcto del número:`,
          visualType: 'base_ten_blocks',
          visualData: { tens, ones, showPlaceLabels: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(words, distNums),
          correctAnswer: words,
          explanation: `${tens} decenas y ${ones} unidades forman ${n}, que se escribe "${words}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura de Bloques Multibase',
        };
      } else if (sub === 2) {
        const poolTricky = [0, 15, 20, 27, 30, 38, 40, 46, 50, 59, 60, 64, 70, 75, 80, 83, 90, 96, 100];
        const n = alt === 0 ? randInt(11, 99) : poolTricky[(absV + randInt(0, 5)) % poolTricky.length];
        const words = numberToSpanishWords(n);
        return {
          id: qId,
          prompt: alt === 0
            ? `Escribe en cifras el siguiente número leído en palabras:`
            : `Lee el número escrito con palabras y anótalo usando cifras:`,
          context: `"${words}"`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `La escritura "${words}" corresponde al número ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Escritura en Cifras',
        };
      } else if (sub === 3) {
        const n = alt === 0 ? randInt(12, 99) : randChoice([14, 19, 28, 30, 47, 50, 68, 74, 80, 92, 100]);
        const words = numberToSpanishWords(n);
        const distWords = buildNumDistractors(n).slice(0, 3).map(x => numberToSpanishWords(Number(x)));
        return {
          id: qId,
          prompt: `¿Cómo se lee correctamente el número ${n}?`,
          context: String(n),
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(words, distWords),
          correctAnswer: words,
          explanation: `El número ${n} se lee "${words}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura en Palabras',
        };
      } else {
        const tens = randInt(2, 9);
        let ones = randInt(1, 9);
        if (tens === ones) ones = (tens % 9) + 1;
        const n = tens * 10 + ones;
        const swap = ones * 10 + tens;
        const ans = `${tens} barras de decena y ${ones} cubito${ones === 1 ? '' : 's'} de unidad`;
        const alt1 = `${ones} barras de decena y ${tens} cubito${tens === 1 ? '' : 's'} de unidad`;
        const alt2 = `${Math.max(1, tens - 1)} barras de decena y ${ones} cubito${ones === 1 ? '' : 's'} de unidad`;
        const alt3 = `${tens} barras de decena y ${(ones % 9) + 1} cubitos de unidad`;
        const alt4 = `${tens === 9 ? 8 : tens + 1} barras de decena y ${ones} cubito${ones === 1 ? '' : 's'} de unidad`;
        return {
          id: qId,
          prompt: `¿Con qué bloques multibase se representa exactamente el número ${n}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [alt1, alt2, alt3], [alt4]),
          correctAnswer: ans,
          explanation: `En ${n}, el dígito ${tens} indica ${tens} decenas (barras de 10) y ${ones} indica ${ones} unidades (cubitos de 1). (${alt1} formaría ${swap}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Representación Multibase',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 5;
      const alt = Math.floor(absV / 5) % 2;
      if (sub === 0) {
        const tens = randInt(2, 8);
        let ones = randInt(1, 8);
        if (tens === ones) ones = (tens % 8) + 1;
        const n = tens * 10 + ones;
        const words = numberToSpanishWords(n);
        const pickA = absV % 2 === 0;
        const groupA = pickA ? { tens, ones, label: 'Opción A' } : { tens: ones, ones: tens, label: 'Opción A' };
        const groupB = pickA ? { tens: ones, ones: tens, label: 'Opción B' } : { tens, ones, label: 'Opción B' };
        const ans = pickA ? 'Solo la Opción A' : 'Solo la Opción B';
        return {
          id: qId,
          prompt: `Observa las dos tarjetas con bloques multibase. ¿Cuál representa exactamente al número "${words}"?`,
          visualType: 'base_ten_blocks',
          visualData: { layout: 'compare', groupA, groupB },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            pickA ? 'Solo la Opción B' : 'Solo la Opción A',
            'Ambas tarjetas representan ese número',
            'Ninguna de las dos tarjetas',
          ]),
          correctAnswer: ans,
          explanation: `"${words}" es ${n} (${tens} barras de decena y ${ones} cubitos de unidad), que corresponde a ${ans.toLowerCase()}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Bloques Multibase',
        };
      } else if (sub === 1) {
        // Non-canonical multibase representation (e.g., 2 tens + 14 ones = 34)
        const targetTens = randInt(2, 8);
        const ones = randInt(1, 8);
        const n = targetTens * 10 + ones;
        const shownTens = targetTens - 1;
        const shownOnes = ones + 10;
        return {
          id: qId,
          prompt: alt === 0
            ? `Observa estos bloques multibase (hay más de 9 cubitos sueltos sin agrupar). ¿Qué número en total representan?`
            : `Cuenta las barras de 10 y todos los cubitos de 1 del dibujo (puedes agrupar 10 cubitos en una decena). ¿Qué número forman?`,
          visualType: 'base_ten_blocks',
          visualData: { tens: shownTens, ones: shownOnes, showPlaceLabels: false },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `Hay ${shownTens} barras de 10 (${shownTens * 10}) y ${shownOnes} cubitos de 1. Al agrupar 10 cubitos en 1 decena se obtienen ${targetTens} decenas y ${ones} unidades = ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Equivalencias Multibase',
        };
      } else if (sub === 2) {
        const tens = randInt(1, 9);
        const ones = randInt(0, 9);
        const n = tens * 10 + ones;
        const words = numberToSpanishWords(n);
        const askTens = alt === 0;
        return {
          id: qId,
          prompt: askTens
            ? `En el cartel aparece escrito el número "${words}". ¿Qué dígito ocupa el lugar de las DECENAS?`
            : `En la ficha dice "${words}". ¿Qué dígito corresponde al lugar de las UNIDADES?`,
          visualType: 'base_ten_blocks',
          visualData: { tens, ones, showPlaceLabels: false },
          questionType: 'numeric',
          correctAnswer: String(askTens ? tens : ones),
          explanation: `Los bloques muestran ${tens} barras de decena y ${ones} cubitos de unidad, que forman ${n} ("${words}").`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Lectura y Valor Posicional',
        };
      } else if (sub === 3) {
        const d1 = randInt(1, 9);
        let d2 = randInt(1, 9);
        if (d1 === d2) d2 = (d1 % 9) + 1;
        const maxNum = Number([d1, d2].sort((a, b) => b - a).join(''));
        const minNum = Number([d1, d2].sort((a, b) => a - b).join(''));
        const askMax = alt === 0;
        return {
          id: qId,
          prompt: `Con las dos tarjetas de dígitos [ ${d1} ] y [ ${d2} ] usadas una sola vez, ¿cuál es el ${askMax ? 'MAYOR' : 'MENOR'} número de dos cifras que puedes formar?`,
          context: `Tarjetas: [ ${d1} ] [ ${d2} ]`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(askMax ? maxNum : minNum),
          explanation: `Colocando el dígito ${askMax ? 'mayor' : 'menor'} en las decenas se forma ${askMax ? maxNum : minNum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Construcción con Dígitos',
        };
      } else {
        const tricky = randChoice([14, 16, 20, 30, 41, 50, 60, 61, 70, 80, 90, 100]);
        const words = numberToSpanishWords(tricky);
        return {
          id: qId,
          prompt: `Selecciona la escritura en cifras que representa exactamente el número "${words}":`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(tricky), buildNumDistractors(tricky)),
          correctAnswer: String(tricky),
          explanation: `El nombre "${words}" corresponde en cifras a ${tricky}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Lectura Precisa hasta 100',
        };
      }
    } else {
      const sub = absV % 6;
      const alt = Math.floor(absV / 6) % 2;
      if (sub === 0) {
        const targetTens = randInt(3, 8);
        const ones = randInt(2, 8);
        const n = targetTens * 10 + ones;
        const useCanje = alt === 1;
        const showT = useCanje ? targetTens - 1 : targetTens;
        const showO = useCanje ? ones + 10 : ones;
        return {
          id: qId,
          prompt: alt === 0
            ? `En la sala de 2° básico, ${name} representó con bloques multibase la cantidad de libros de la biblioteca de aula (ver figura). ¿Cuántos libros representó?`
            : `Para registrar cuántos estudiantes asistieron al acto escolar, ${name} colocó sobre la mesa estos bloques multibase. ¿Cuántos estudiantes asistieron?`,
          visualType: 'base_ten_blocks',
          visualData: { tens: showT, ones: showO, showPlaceLabels: false },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `${showT} barras de decena (${showT * 10}) y ${showO} cubitos de unidad (${showO}) equivalen al número ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Representación Multibase en Contexto',
        };
      } else if (sub === 1) {
        const d = randInt(2, 9);
        let u = randInt(1, 9);
        if (d === u) u = (d % 9) + 1;
        const n = d * 10 + u;
        const wrongN = u * 10 + d;
        const words = numberToSpanishWords(n);
        if (alt === 0) {
          return {
            id: qId,
            prompt: `La profesora pidió representar con bloques multibase el número "${words}". Si ${name} puso ${u} barras de decena y ${d} cubitos de unidad, ¿qué número representó en realidad?`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(wrongN),
            explanation: `Al colocar ${u} decenas y ${d} unidades formó el número ${wrongN}, cuando "${words}" es ${n} (${d} decenas y ${u} unidades).`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 3: Análisis de Error Multibase',
          };
        } else {
          const ans = `Poner ${d} barras de decena y ${u} cubitos de unidad`;
          return {
            id: qId,
            prompt: `${name} quería representar el número "${words}" con bloques multibase, pero colocó ${u} barras de decena y ${d} cubitos de unidad. ¿Qué debe hacer para corregirlo?`,
            visualType: 'none',
            questionType: 'multiple_choice',
            options: uniqueMcOptions(ans, [
              `Poner ${u} barras de decena y ${d} cubitos de unidad`,
              `Agregar ${d} barras de decena más`,
              `Dejar solo ${d + u} cubitos de unidad`,
            ]),
            correctAnswer: ans,
            explanation: `"${words}" corresponde a ${n}, que se representa con ${d} barras de decena y ${u} cubitos de unidad.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 3: Corrección de Representación',
          };
        }
      } else if (sub === 2) {
        const tens = randInt(2, 9);
        const ones = randInt(1, 9);
        const n = tens * 10 + ones;
        const words = numberToSpanishWords(n);
        const distWords = buildNumDistractors(n).slice(0, 3).map(x => numberToSpanishWords(Number(x)));
        return {
          id: qId,
          prompt: alt === 0
            ? `${name} armó con bloques multibase el número de su departamento (ver imagen). ¿Cómo se escribe ese número con palabras en la puerta?`
            : `El curso representó con bloques multibase el número del casillero escolar. ¿Cómo se lee ese número con palabras?`,
          visualType: 'base_ten_blocks',
          visualData: { tens, ones, showPlaceLabels: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(words, distWords),
          correctAnswer: words,
          explanation: `Los bloques representan ${n} (${tens} decenas y ${ones} unidades), que se lee "${words}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Bloques Multibase a Palabras',
        };
      } else if (sub === 3) {
        const n = randChoice([19, 27, 30, 48, 54, 60, 73, 85, 90, 97, 100]);
        const words = numberToSpanishWords(n);
        return {
          id: qId,
          prompt: alt === 0
            ? `El boleto de la rifa escolar de ${name} dice impreso en letras "${words}". ¿Qué número en cifras debe buscar en la lista de resultados?`
            : `En la puerta de la sala de computación hay un letrero que dice "Sala ${words}". ¿Qué número en cifras corresponde a esa sala?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `"${words}" escrito con cifras es ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Lectura de Números Cotidianos',
        };
      } else if (sub === 4) {
        // Pure multibase equivalence in classroom workshop (no arithmetic story, pure block representation!)
        const targetD = randInt(3, 8);
        const targetU = randInt(1, 9);
        const n = targetD * 10 + targetU;
        const words = numberToSpanishWords(n);
        const haveD = randInt(1, targetD - 1);
        const neededOnes = n - haveD * 10;
        return {
          id: qId,
          prompt: `En un taller con material multibase, ${name} solo tiene ${haveD} barra${haveD === 1 ? '' : 's'} de decena y cubitos de unidad. Para representar el número "${words}", ¿cuántos cubitos de unidad necesitará usar junto a esas barras?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(neededOnes),
          explanation: `"${words}" es ${n}. Con ${haveD} barra${haveD === 1 ? '' : 's'} de 10 ya tiene ${haveD * 10}, por lo que necesita ${neededOnes} cubitos de unidad para representar ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Canje y Representación Multibase',
        };
      } else {
        const tens = randInt(2, 9);
        const ones = randInt(0, 9);
        const n = tens * 10 + ones;
        const words = numberToSpanishWords(n);
        const askTens = alt === 0;
        return {
          id: qId,
          prompt: askTens
            ? `En la camiseta deportiva de ${name} aparece el número "${words}". ¿Qué dígito ocupa el lugar de las DECENAS en su camiseta?`
            : `El número de la casa de ${name} se lee "${words}". ¿Qué dígito va en la posición de las UNIDADES?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(askTens ? tens : ones),
          explanation: `"${words}" es ${n}: tiene ${tens} en las decenas y ${ones} en las unidades.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Interpretación Numérica en Contexto',
        };
      }
    }
  },

  // =========================================================
  // 3° BÁSICO OA 02: Lectura y escritura de números hasta 1.000
  // (Bloques base 10 centenas/decenas/unidades y palabras/cifras, SIN problemas de suma)
  // =========================================================
  '3_basico::OA 02': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const build3DDistractors = (target: number): string[] => {
      const c = Math.floor(target / 100);
      const d = Math.floor((target % 100) / 10);
      const u = target % 10;
      const swapDU = c * 100 + u * 10 + d;
      const swapCD = d > 0 ? d * 100 + c * 10 + u : target + 100;
      const dropZero = Number(String(target).replace(/0/g, '')) || target + 10;
      const candidates = [
        swapDU,
        swapCD,
        dropZero,
        target + 100,
        target - 100,
        target + 10,
        target - 10,
        target === 1000 ? 100 : target + 1,
      ].filter(x => x >= 10 && x <= 1000 && x !== target);
      const unique = Array.from(new Set(candidates));
      while (unique.length < 4) {
        const extra = randInt(100, 999);
        if (extra !== target && !unique.includes(extra)) unique.push(extra);
      }
      return unique.map(String);
    };

    if (level === 'facil') {
      const sub = absV % 5;
      const alt = Math.floor(absV / 5) % 2;
      if (sub === 0) {
        const hundreds = randInt(1, 6);
        const tens = randInt(0, 7);
        const ones = randInt(0, 8);
        const n = hundreds * 100 + tens * 10 + ones;
        return {
          id: qId,
          prompt: alt === 0
            ? `Observa los bloques base 10 (placas de 100, barras de 10 y cubitos de 1). ¿Qué número representan en total?`
            : `Cuenta las centenas, decenas y unidades representadas con bloques base 10. ¿Qué número forman?`,
          visualType: 'base_ten_blocks',
          visualData: { hundreds, tens, ones, showPlaceLabels: true },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `${hundreds} centena${hundreds === 1 ? '' : 's'} (${hundreds * 100}) + ${tens} decena${tens === 1 ? '' : 's'} (${tens * 10}) + ${ones} unidad${ones === 1 ? '' : 'es'} = ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Bloques Base 10 hasta 1.000',
        };
      } else if (sub === 1) {
        const hundreds = randInt(1, 5);
        const tens = randInt(1, 6);
        const ones = randInt(1, 8);
        const n = hundreds * 100 + tens * 10 + ones;
        const words = numberToSpanishWords(n);
        const distWords = build3DDistractors(n).slice(0, 3).map(x => numberToSpanishWords(Number(x)));
        return {
          id: qId,
          prompt: `Observa los bloques base 10 del dibujo. ¿Cómo se escribe con palabras el número representado?`,
          visualType: 'base_ten_blocks',
          visualData: { hundreds, tens, ones, showPlaceLabels: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(words, distWords),
          correctAnswer: words,
          explanation: `Los bloques representan ${n}, que se escribe "${words}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura de Bloques Base 10',
        };
      } else if (sub === 2) {
        const tricky3D = [105, 208, 304, 430, 507, 620, 700, 809, 950, 1000];
        const n = alt === 0 ? randInt(101, 999) : randChoice(tricky3D);
        const words = numberToSpanishWords(n);
        return {
          id: qId,
          prompt: `Escribe con cifras el número expresado en palabras:`,
          context: `"${words}"`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `"${words}" en cifras se escribe ${n === 1000 ? '1.000' : n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Escritura en Cifras hasta 1.000',
        };
      } else if (sub === 3) {
        const n = alt === 0 ? randInt(112, 995) : randChoice([104, 209, 340, 508, 670, 803, 900, 1000]);
        const words = numberToSpanishWords(n);
        const distWords = build3DDistractors(n).slice(0, 3).map(x => numberToSpanishWords(Number(x)));
        return {
          id: qId,
          prompt: `¿Cómo se lee correctamente el número ${n.toLocaleString('es-CL')}?`,
          context: n.toLocaleString('es-CL'),
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(words, distWords),
          correctAnswer: words,
          explanation: `El número ${n.toLocaleString('es-CL')} se lee "${words}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura en Palabras',
        };
      } else {
        const c = randInt(2, 8);
        let d = randInt(0, 9);
        if (d === c) d = (c + 1) % 10;
        let u = randInt(1, 9);
        if (u === d) u = (d % 9) + 1;
        const n = c * 100 + d * 10 + u;
        const ans = `${c} placas de 100, ${d} barras de 10 y ${u} cubitos de 1`;
        return {
          id: qId,
          prompt: `¿Con qué bloques base 10 se representa exactamente el número ${n}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            ans,
            [
              `${d === 0 ? 1 : d} placas de 100, ${c} barras de 10 y ${u} cubitos de 1`,
              `${c} placas de 100, ${u} barras de 10 y ${d} cubitos de 1`,
              `${c} placas de 100, ${(d + 1) % 10} barras de 10 y ${u} cubitos de 1`,
            ],
            [
              `${c - 1} placas de 100, ${d} barras de 10 y ${u} cubitos de 1`,
              `${c + 1} placas de 100, ${d} barras de 10 y ${u} cubitos de 1`,
            ]
          ),
          correctAnswer: ans,
          explanation: `${n} tiene ${c} centenas (placas de 100), ${d} decenas (barras de 10) y ${u} unidades (cubitos de 1).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Representación Base 10',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 5;
      const alt = Math.floor(absV / 5) % 2;
      if (sub === 0) {
        const c = randInt(1, 5);
        let d = randInt(1, 5);
        const u = randInt(1, 5);
        if (d === c) d = (c % 5) + 1;
        const n = c * 100 + d * 10 + u;
        const words = numberToSpanishWords(n);
        const pickA = absV % 2 === 0;
        const gGood = { hundreds: c, tens: d, ones: u };
        const gBad = { hundreds: d, tens: c, ones: u };
        const ans = pickA ? 'Solo la Opción A' : 'Solo la Opción B';
        return {
          id: qId,
          prompt: `Observa las dos tarjetas con bloques base 10. ¿Cuál representa exactamente al número "${words}"?`,
          visualType: 'base_ten_blocks',
          visualData: {
            layout: 'compare',
            groupA: { ...(pickA ? gGood : gBad), label: 'Opción A' },
            groupB: { ...(pickA ? gBad : gGood), label: 'Opción B' },
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            pickA ? 'Solo la Opción B' : 'Solo la Opción A',
            'Ambas representan el mismo número',
            'Ninguna de las dos',
          ]),
          correctAnswer: ans,
          explanation: `"${words}" es ${n} (${c} placas de 100, ${d} barras de 10 y ${u} cubitos de 1).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Bloques Base 10',
        };
      } else if (sub === 1) {
        // Non-canonical base 10 exchange (e.g., 2 placas + 12 barras + 4 cubitos = 324)
        const targetC = randInt(2, 6);
        const targetD = randInt(1, 6);
        const u = randInt(1, 8);
        const n = targetC * 100 + targetD * 10 + u;
        const shownC = targetC - 1;
        const shownD = targetD + 10;
        return {
          id: qId,
          prompt: alt === 0
            ? `Observa estos bloques base 10 (hay más de 9 barras de decena sin agrupar en placa). ¿Qué número en total representan?`
            : `Si agrupas 10 barras de decena como 1 placa de centena en este dibujo, ¿qué número total queda representado?`,
          visualType: 'base_ten_blocks',
          visualData: { hundreds: shownC, tens: shownD, ones: u, showPlaceLabels: false },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `${shownC} placas (${shownC * 100}) + ${shownD} barras (${shownD * 10}) + ${u} cubitos = ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Equivalencias Base 10',
        };
      } else if (sub === 2) {
        const tricky = randChoice([105, 207, 309, 402, 506, 608, 740, 801, 905, 1000]);
        const words = numberToSpanishWords(tricky);
        const dist = build3DDistractors(tricky).map(x => Number(x).toLocaleString('es-CL'));
        return {
          id: qId,
          prompt: `Selecciona la escritura en cifras correcta para "${words}":`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(tricky.toLocaleString('es-CL'), dist),
          correctAnswer: tricky.toLocaleString('es-CL'),
          explanation: `"${words}" se escribe en cifras como ${tricky.toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ceros Intermedios hasta 1.000',
        };
      } else if (sub === 3) {
        const d1 = randInt(1, 9);
        let d2 = randInt(0, 9);
        if (d2 === d1) d2 = (d1 + 2) % 10;
        let d3 = randInt(1, 9);
        if (d3 === d1 || d3 === d2) d3 = ((Math.max(d1, d2) + 1) % 9) + 1;
        const digits = [d1, d2, d3];
        const maxNum = Number([...digits].sort((a, b) => b - a).join(''));
        const nonZero = digits.filter(x => x > 0).sort((a, b) => a - b);
        const zeros = digits.filter(x => x === 0);
        const minNum = Number([nonZero[0], ...zeros, ...nonZero.slice(1)].join(''));
        const askMax = alt === 0;
        return {
          id: qId,
          prompt: `Usando las tarjetas [ ${digits.join(' ] [ ')} ] una sola vez, ¿cuál es el ${askMax ? 'MAYOR' : 'MENOR'} número de tres cifras que puedes formar?`,
          context: `Tarjetas: [ ${digits.join(' ] [ ')} ]`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(askMax ? maxNum : minNum),
          explanation: `Ordenando las tarjetas ${askMax ? 'de mayor a menor' : 'de menor a mayor (sin comenzar con 0)'} se obtiene ${askMax ? maxNum : minNum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Formación de Números de 3 Cifras',
        };
      } else {
        const c = randInt(2, 8);
        const d = randInt(0, 9);
        const u = randInt(1, 9);
        const n = c * 100 + d * 10 + u;
        const words = numberToSpanishWords(n);
        const pos = alt === 0 ? 'CENTENAS' : 'DECENAS';
        return {
          id: qId,
          prompt: `El número escrito en la ficha dice "${words}". ¿Qué dígito ocupa el lugar de las ${pos}?`,
          visualType: 'base_ten_blocks',
          visualData: { hundreds: c, tens: d, ones: u, showPlaceLabels: false },
          questionType: 'numeric',
          correctAnswer: String(alt === 0 ? c : d),
          explanation: `"${words}" es ${n}, donde el dígito de las ${pos.toLowerCase()} es ${alt === 0 ? c : d}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Lectura y Posición',
        };
      }
    } else {
      const sub = absV % 6;
      const alt = Math.floor(absV / 6) % 2;
      if (sub === 0) {
        const targetC = randInt(2, 6);
        const d = randInt(1, 6);
        const u = randInt(1, 8);
        const n = targetC * 100 + d * 10 + u;
        const showC = alt === 1 ? targetC - 1 : targetC;
        const showD = alt === 1 ? d + 10 : d;
        return {
          id: qId,
          prompt: alt === 0
            ? `En la biblioteca de la escuela, ${name} representó con bloques base 10 la cantidad total de cuentos disponibles (ver imagen). ¿Cuántos cuentos hay?`
            : `${name} representó con placas de 100, barras de 10 y cubitos de 1 la cantidad de puntos que reunió su alianza en el aniversario. ¿Qué puntaje representó?`,
          visualType: 'base_ten_blocks',
          visualData: { hundreds: showC, tens: showD, ones: u, showPlaceLabels: false },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `${showC} placas (${showC * 100}) + ${showD} barras (${showD * 10}) + ${u} cubitos = ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Representación Base 10 en Contexto',
        };
      } else if (sub === 1) {
        const c = randInt(2, 8);
        const d = randInt(1, 8);
        let u = randInt(1, 9);
        if (u === d) u = (d % 9) + 1;
        const n = c * 100 + d * 10 + u;
        const wrongN = c * 100 + u * 10 + d;
        const words = numberToSpanishWords(n);
        return {
          id: qId,
          prompt: `Para representar "${words}" con bloques base 10, ${name} colocó ${c} placas de 100, ${u} barras de 10 y ${d} cubitos de 1. ¿Qué número representó realmente por error?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(wrongN),
          explanation: `Puso ${u} en las decenas y ${d} en las unidades, representando ${wrongN} en lugar de ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Detección de Error Base 10',
        };
      } else if (sub === 2) {
        const hundreds = randInt(2, 5);
        const tens = randInt(1, 6);
        const ones = randInt(1, 7);
        const n = hundreds * 100 + tens * 10 + ones;
        const words = numberToSpanishWords(n);
        const distWords = build3DDistractors(n).slice(0, 3).map(x => numberToSpanishWords(Number(x)));
        return {
          id: qId,
          prompt: `${name} armó con bloques base 10 el número del bus escolar que debe tomar (ver imagen). ¿Cómo se lee ese número con palabras?`,
          visualType: 'base_ten_blocks',
          visualData: { hundreds, tens, ones, showPlaceLabels: false },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(words, distWords),
          correctAnswer: words,
          explanation: `Los bloques muestran ${n} (${hundreds} centenas, ${tens} decenas y ${ones} unidades), que se lee "${words}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Bloques Base 10 a Palabras',
        };
      } else if (sub === 3) {
        const n = randChoice([204, 309, 450, 508, 603, 780, 805, 901, 1000]);
        const words = numberToSpanishWords(n);
        return {
          id: qId,
          prompt: alt === 0
            ? `En un diploma del concurso escolar aparece escrito el folio "${words}". ¿Qué número en cifras debe registrar la secretaría?`
            : `En la carátula de una enciclopedia infantil dice "Página ${words}". ¿Qué número en cifras debe buscar ${name}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `"${words}" escrito con cifras es ${n}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Traducción Palabras a Cifras',
        };
      } else if (sub === 4) {
        const targetC = randInt(3, 7);
        const targetD = randInt(2, 6);
        const targetU = randInt(1, 9);
        const n = targetC * 100 + targetD * 10 + targetU;
        const words = numberToSpanishWords(n);
        const haveC = targetC - 1;
        const neededTens = 10 + targetD;
        return {
          id: qId,
          prompt: `En un juego con material base 10, ${name} debe representar el número "${words}". Si solo tiene ${haveC} placas de 100 y ${targetU} cubitos de 1, ¿cuántas barras de 10 necesitará en total para completar la representación?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(neededTens),
          explanation: `"${words}" es ${n}. Como le falta 1 placa de 100 (que equivale a 10 barras de 10), necesitará 10 + ${targetD} = ${neededTens} barras de 10.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Canje Centenas y Decenas',
        };
      } else {
        const c = randInt(2, 8);
        const d = randInt(0, 9);
        const u = randInt(1, 9);
        const n = c * 100 + d * 10 + u;
        const words = numberToSpanishWords(n);
        return {
          id: qId,
          prompt: alt === 0
            ? `El número de la casa de ${name} está escrito con palabras en una placa de madera: "${words}". ¿Cuál es el dígito de las CENTENAS?`
            : `La entrada de ${name} al museo tiene impreso el número "${words}". ¿Cuál es el dígito de las DECENAS en su entrada?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(alt === 0 ? c : d),
          explanation: `"${words}" equivale a ${n}: ${c} centenas, ${d} decenas y ${u} unidades.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Lectura y Posición en Contexto',
        };
      }
    }
  },

  // =========================================================
  // 4° BÁSICO OA 01: Números hasta el 10.000 y valor posicional
  // (Representación con bloques base 10 hasta UM, lectura/escritura, orden y descomposición)
  // =========================================================
  '4_basico::OA 01': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const build4DDistractors = (target: number): string[] => {
      const um = Math.floor(target / 1000);
      const c = Math.floor((target % 1000) / 100);
      const d = Math.floor((target % 100) / 10);
      const u = target % 10;
      const candidates = [
        c * 1000 + um * 100 + d * 10 + u,
        um * 1000 + d * 100 + c * 10 + u,
        um * 1000 + c * 100 + u * 10 + d,
        target + 1000,
        target - 1000,
        target + 100,
        Number(String(target).replace(/0/g, '')) || target + 10,
      ].filter(x => x >= 100 && x <= 10000 && x !== target);
      const unique = Array.from(new Set(candidates));
      while (unique.length < 4) {
        const extra = randInt(1000, 9999);
        if (extra !== target && !unique.includes(extra)) unique.push(extra);
      }
      return unique.map(String);
    };

    if (level === 'facil') {
      const sub = absV % 5;
      if (sub === 0) {
        const th = randInt(1, 4);
        const h = randInt(1, 4);
        const t = randInt(0, 5);
        const o = randInt(1, 6);
        const n = th * 1000 + h * 100 + t * 10 + o;
        return {
          id: qId,
          prompt: `Observa los bloques base 10. ¿Qué número representan en total?`,
          visualType: 'base_ten_blocks',
          visualData: { thousands: th, hundreds: h, tens: t, ones: o, showPlaceLabels: true },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `${th} UM (${th * 1000}) + ${h} C (${h * 100}) + ${t} D (${t * 10}) + ${o} U = ${n.toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Bloques Base 10 hasta 10.000',
        };
      } else if (sub === 1) {
        const um = randInt(1, 9);
        const c = randInt(0, 9);
        const d = randInt(0, 9);
        const u = randInt(1, 9);
        const n = um * 1000 + c * 100 + d * 10 + u;
        const askUM = absV % 10 < 5;
        return {
          id: qId,
          prompt: `En el número ${n.toLocaleString('es-CL')}, ¿cuál es el VALOR POSICIONAL del dígito ubicado en las ${askUM ? 'UNIDADES DE MIL (UM)' : 'CENTENAS (C)'}?`,
          context: n.toLocaleString('es-CL'),
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(askUM ? um * 1000 : c * 100),
          explanation: `En ${n.toLocaleString('es-CL')}, el dígito de las ${askUM ? 'unidades de mil es ' + um + ' (vale ' + (um * 1000).toLocaleString('es-CL') + ')' : 'centenas es ' + c + ' (vale ' + (c * 100) + ')'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Valor Posicional hasta 10.000',
        };
      } else if (sub === 2) {
        const tricky4D = [1040, 2008, 3504, 4090, 5207, 6015, 7800, 8003, 9402, 10000];
        const n = randChoice(tricky4D);
        const words = numberToSpanishWords(n);
        return {
          id: qId,
          prompt: `Escribe con cifras el número leído en palabras:`,
          context: `"${words}"`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `"${words}" se escribe en cifras como ${n.toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Escritura hasta 10.000',
        };
      } else if (sub === 3) {
        const um = randInt(2, 8);
        const c = randInt(1, 9);
        let d = randInt(1, 9);
        if (d === c) d = (c % 9) + 1;
        const u = randInt(1, 9);
        const n = um * 1000 + c * 100 + d * 10 + u;
        const ans = `${um * 1000} + ${c * 100} + ${d * 10} + ${u}`;
        return {
          id: qId,
          prompt: `¿Cuál es la descomposición aditiva según valor posicional de ${n.toLocaleString('es-CL')}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            ans,
            [
              `${um * 100} + ${c * 10} + ${d} + ${u}`,
              `${um * 1000} + ${d * 100} + ${c * 10} + ${u}`,
              `${um * 1000} + ${c * 10} + ${d * 100} + ${u}`,
            ],
            [
              `${um * 1000} + ${c * 100} + ${d * 10} + ${(u % 9) + 1}`,
              `${(um - 1) * 1000} + ${c * 100} + ${d * 10} + ${u}`,
            ]
          ),
          correctAnswer: ans,
          explanation: `${n.toLocaleString('es-CL')} = ${um} UM + ${c} C + ${d} D + ${u} U = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Descomposición Posicional',
        };
      } else {
        const n = randInt(1250, 9850);
        const words = numberToSpanishWords(n);
        const distWords = build4DDistractors(n).slice(0, 3).map(x => numberToSpanishWords(Number(x)));
        return {
          id: qId,
          prompt: `¿Cómo se lee correctamente el número ${n.toLocaleString('es-CL')}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(words, distWords),
          correctAnswer: words,
          explanation: `${n.toLocaleString('es-CL')} se lee "${words}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura de Números',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 5;
      if (sub === 0) {
        const th = randInt(1, 3);
        const h = randInt(1, 3);
        const t = randInt(1, 4);
        const o = randInt(1, 5);
        const n = th * 1000 + h * 100 + t * 10 + o;
        const words = numberToSpanishWords(n);
        const pickA = absV % 2 === 0;
        const gGood = { thousands: th, hundreds: h, tens: t, ones: o };
        const gBad = { thousands: h, hundreds: th === h ? h + 1 : th, tens: t, ones: o };
        const ans = pickA ? 'Solo la Opción A' : 'Solo la Opción B';
        return {
          id: qId,
          prompt: `Observa las dos representaciones con bloques base 10. ¿Cuál muestra exactamente "${words}"?`,
          visualType: 'base_ten_blocks',
          visualData: {
            layout: 'compare',
            groupA: { ...(pickA ? gGood : gBad), label: 'Opción A' },
            groupB: { ...(pickA ? gBad : gGood), label: 'Opción B' },
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            pickA ? 'Solo la Opción B' : 'Solo la Opción A',
            'Ambas representan el mismo número',
            'Ninguna de las dos',
          ]),
          correctAnswer: ans,
          explanation: `"${words}" es ${n.toLocaleString('es-CL')} (${th} cubos de 1.000, ${h} placas de 100, ${t} barras de 10 y ${o} cubitos de 1).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Representación Base 10',
        };
      } else if (sub === 1) {
        const start = randChoice([1000, 2000, 3000, 4000, 5000, 6000]);
        const step = randChoice([100, 200, 500]);
        const seq = [0, 1, 2, 3, 4].map(i => start + i * step);
        const missIdx = randChoice([1, 2, 3]);
        const missing = seq[missIdx];
        return {
          id: qId,
          prompt: `Observa la recta numérica graduada de ${step} en ${step}. ¿Qué número va en el casillero faltante?`,
          visualType: 'number_line',
          visualData: { numbers: seq, missing },
          questionType: 'numeric',
          correctAnswer: String(missing),
          explanation: `Cada marca avanza ${step}: el valor faltante es ${missing.toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Recta Numérica hasta 10.000',
        };
      } else if (sub === 2) {
        const th = randInt(1, 4);
        const h = randInt(1, 5);
        const d = randInt(1, 6);
        const u = randInt(1, 7);
        const n = th * 1000 + h * 100 + d * 10 + u;
        const shownTh = th - 1;
        const shownH = h + 5; // Wait: 1 UM = 10 C! Let's show exact equivalence with 100s or 10s
        const altEquiv = absV % 2 === 0;
        return {
          id: qId,
          prompt: altEquiv
            ? `¿Cuántas CENTENAS (100) en total equivalen a ${th} unidades de mil (${(th * 1000).toLocaleString('es-CL')})?`
            : `Observa estos bloques base 10 (con más de 9 barras de 10 sin canjear por placa). ¿Qué número forman en total?`,
          visualType: altEquiv ? 'none' : 'base_ten_blocks',
          visualData: altEquiv ? undefined : { thousands: shownTh + 1, hundreds: h - 1, tens: d + 10, ones: u, showPlaceLabels: false },
          questionType: 'numeric',
          correctAnswer: String(altEquiv ? th * 10 : n),
          explanation: altEquiv
            ? `1 unidad de mil equivale a 10 centenas, por lo tanto ${th} UM = ${th * 10} centenas.`
            : `${th} cubos de 1.000 + ${h - 1} placas de 100 + ${d + 10} barras de 10 + ${u} cubitos = ${n.toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Equivalencias Posicionales',
        };
      } else if (sub === 3) {
        const dSet = shuffle([1, 2, 3, 4, 5, 7, 8, 9]).slice(0, 4);
        const maxN = Number([...dSet].sort((a, b) => b - a).join(''));
        const minN = Number([...dSet].sort((a, b) => a - b).join(''));
        const askMax = absV % 10 < 5;
        return {
          id: qId,
          prompt: `Con las tarjetas [ ${dSet.join(' ] [ ')} ] sin repetir dígitos, ¿cuál es el ${askMax ? 'MAYOR' : 'MENOR'} número de 4 cifras que puedes formar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(askMax ? maxN : minN),
          explanation: `Ordenando los dígitos de ${askMax ? 'mayor a menor' : 'menor a mayor'} se forma ${(askMax ? maxN : minN).toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Formación y Orden',
        };
      } else {
        const base = randInt(2, 8) * 1000;
        const nums = shuffle([base + 405, base + 450, base + 504, base + 45]);
        const askMax = absV % 2 === 0;
        const ans = askMax ? Math.max(...nums) : Math.min(...nums);
        return {
          id: qId,
          prompt: `¿Cuál de los siguientes números hasta 10.000 es el ${askMax ? 'MAYOR' : 'MENOR'}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            ans.toLocaleString('es-CL'),
            nums.filter(x => x !== ans).map(x => x.toLocaleString('es-CL'))
          ),
          correctAnswer: ans.toLocaleString('es-CL'),
          explanation: `Comparando posición por posición de izquierda a derecha, ${ans.toLocaleString('es-CL')} es el ${askMax ? 'mayor' : 'menor'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación hasta 10.000',
        };
      }
    } else {
      const sub = absV % 5;
      if (sub === 0) {
        const billetes = randInt(2, 8);
        const mon500 = randChoice([0, 1]);
        const mon100 = randInt(1, 4);
        const mon10 = randInt(2, 9);
        const total = billetes * 1000 + mon500 * 500 + mon100 * 100 + mon10 * 10;
        return {
          id: qId,
          prompt: `${name} juntó ${billetes} billetes de $1.000, ${mon500 ? '1 moneda de $500, ' : ''}${mon100} monedas de $100 y ${mon10} monedas de $10. ¿Cuánto dinero reunió en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `(${billetes} × 1.000)${mon500 ? ' + 500' : ''} + (${mon100} × 100) + (${mon10} × 10) = ${formatCLP(total)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Composición con Dinero',
        };
      } else if (sub === 1) {
        const n = randChoice([2045, 3080, 4009, 5603, 7040, 8012, 9305]);
        const words = numberToSpanishWords(n);
        return {
          id: qId,
          prompt: `En un cheque para una gira de estudios dice "${words} pesos". ¿Qué número en cifras debe anotarse en el comprobante?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `"${words}" se escribe en cifras como ${n.toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Lectura y Registro en Contexto',
        };
      } else if (sub === 2) {
        const pA = randInt(3200, 8900);
        const pB = pA + randChoice([-450, -120, 180, 520]);
        const pC = pA + randChoice([-700, 290, 810]);
        const sortedAsc = [pA, pB, pC].sort((x, y) => x - y);
        const ans = sortedAsc.map(x => `${x.toLocaleString('es-CL')} m`).join(' < ');
        return {
          id: qId,
          prompt: `Tres cerros chilenos tienen alturas de ${pA.toLocaleString('es-CL')} m, ${pB.toLocaleString('es-CL')} m y ${pC.toLocaleString('es-CL')} m. ¿Cuál alternativa los ordena correctamente de MENOR a MAYOR altura?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            [sortedAsc[2], sortedAsc[1], sortedAsc[0]].map(x => `${x.toLocaleString('es-CL')} m`).join(' < '),
            [sortedAsc[1], sortedAsc[0], sortedAsc[2]].map(x => `${x.toLocaleString('es-CL')} m`).join(' < '),
            [sortedAsc[0], sortedAsc[2], sortedAsc[1]].map(x => `${x.toLocaleString('es-CL')} m`).join(' < '),
          ]),
          correctAnswer: ans,
          explanation: `De menor a mayor altura corresponde a ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Ordenar Alturas hasta 10.000',
        };
      } else if (sub === 3) {
        const th = randInt(2, 4);
        const h = randInt(1, 4);
        const t = randInt(1, 5);
        const o = randInt(2, 6);
        const n = th * 1000 + h * 100 + t * 10 + o;
        return {
          id: qId,
          prompt: `En la feria científica, ${name} representó con bloques base 10 la cantidad de visitas del mes (ver figura). ¿Cuántas visitas registró?`,
          visualType: 'base_ten_blocks',
          visualData: { thousands: th, hundreds: h, tens: t, ones: o, showPlaceLabels: false },
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `${th} cubos de 1.000 + ${h} placas de 100 + ${t} barras de 10 + ${o} cubitos = ${n.toLocaleString('es-CL')} visitas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Bloques Base 10 en Contexto',
        };
      } else {
        const um = randInt(2, 7);
        const c = randInt(1, 8);
        const d = randInt(1, 9);
        const u = randInt(1, 9);
        const n = um * 1000 + c * 100 + d * 10 + u;
        const addVal = randChoice([100, 1000]);
        const isAdd = absV % 2 === 0;
        const res = isAdd ? n + addVal : n - addVal;
        return {
          id: qId,
          prompt: `El odómetro de una bicicleta marca ${n.toLocaleString('es-CL')} metros. Si avanza hasta marcar ${addVal === 1000 ? '1 unidad de mil' : '1 centena'} ${isAdd ? 'más' : 'menos (comparado con el registro anterior)'}, ¿qué número mostrará?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(res),
          explanation: `Variando ${addVal === 1000 ? 'las unidades de mil' : 'las centenas'} en 1: ${n.toLocaleString('es-CL')} ${isAdd ? '+' : '−'} ${addVal.toLocaleString('es-CL')} = ${res.toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Cambio Posicional en Contexto',
        };
      }
    }
  },

  // =========================================================
  // 1° BÁSICO OA 11: Patrones repetitivos y numéricos hasta 20
  // =========================================================
  '1_basico::OA 11': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const patterns = [
          { seq: '🔴, 🔵, 🔴, 🔵, 🔴, [ ? ]', ans: '🔵', opts: ['🔴', '🟢', '⭐'], exp: 'Se repite el ciclo 🔴 - 🔵, por lo tanto sigue 🔵.' },
          { seq: '▲, ▲, ●, ▲, ▲, [ ? ]', ans: '●', opts: ['▲', '■', '★'], exp: 'El patrón es dos triángulos y un círculo (▲, ▲, ●), sigue ●.' },
          { seq: '⭐, 🌙, ⭐, 🌙, ⭐, [ ? ]', ans: '🌙', opts: ['⭐', '☀️', '☁️'], exp: 'Se alternan ⭐ y 🌙; después de ⭐ viene 🌙.' },
          { seq: '■, ●, ▲, ■, ●, [ ? ]', ans: '▲', opts: ['■', '●', '★'], exp: 'El bloque repetido es ■, ●, ▲; tras ● sigue ▲.' },
        ];
        const p = patterns[Math.floor(absV / 3) % patterns.length];
        return {
          id: qId,
          prompt: `Observa el patrón repetitivo. ¿Qué figura continúa en [ ? ]?`,
          context: p.seq,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(p.ans, p.opts),
          correctAnswer: p.ans,
          explanation: p.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Patrones Repetitivos',
        };
      } else if (sub === 1) {
        const step = randChoice([1, 2]);
        const start = randInt(1, 10);
        const seq = [start, start + step, start + 2 * step, start + 3 * step];
        const ans = start + 4 * step;
        return {
          id: qId,
          prompt: `Continúa la secuencia numérica (hasta 20):`,
          context: `${seq.join(', ')}, [ ? ]`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `El patrón avanza sumando ${step} cada vez: ${seq[3]} + ${step} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Patrones Numéricos',
        };
      } else {
        const step = randChoice([1, 2]);
        const end = randInt(2, 8);
        const seq = [end + 4 * step, end + 3 * step, end + 2 * step, end + step];
        return {
          id: qId,
          prompt: `¿Qué número completa el patrón que retrocede?`,
          context: `${seq.join(', ')}, [ ? ]`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: end.toString(),
          explanation: `El patrón retrocede restando ${step}: ${seq[3]} - ${step} = ${end}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Patrones Descendentes',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      const step = randChoice([1, 2, 3]);
      const start = randInt(1, 7);
      const seq = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step];
      if (sub === 0) {
        const hideIdx = randChoice([1, 2, 3]);
        const ans = seq[hideIdx];
        const shown = seq.map((n, i) => (i === hideIdx ? '[ ? ]' : String(n))).join(', ');
        return {
          id: qId,
          prompt: `Descubre el patrón numérico y escribe el número que falta en [ ? ]:`,
          context: shown,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `Cada número aumenta de ${step} en ${step}, por eso el término faltante es ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Término Faltante',
        };
      } else if (sub === 1) {
        const ruleAns = `Sumar ${step}`;
        return {
          id: qId,
          prompt: `¿Cuál es la regla que sigue la secuencia ${seq.slice(0, 4).join(', ')}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ruleAns, [`Restar ${step}`, `Sumar ${step + 1}`, `Sumar ${step + 2}`]),
          correctAnswer: ruleAns,
          explanation: `Entre cada número consecutivo se suma ${step}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Regla del Patrón',
        };
      } else {
        const figs = [
          { seq: '🔴, 🔵, 🟡, [ ? ], 🔵, 🟡', ans: '🔴', opts: ['🔵', '🟡', '🟢'], exp: 'El ciclo de 3 colores es 🔴, 🔵, 🟡; falta 🔴.' },
          { seq: '▲, ●, ▲, [ ? ], ▲, ●', ans: '●', opts: ['▲', '■', '★'], exp: 'Se alternan ▲ y ●; en la posición 4 va ●.' },
          { seq: '★, ★, ■, [ ? ], ★, ■', ans: '★', opts: ['■', '●', '▲'], exp: 'El patrón es ★, ★, ■; comienza de nuevo con ★.' },
        ];
        const f = figs[Math.floor(absV / 3) % figs.length];
        return {
          id: qId,
          prompt: `Completa el elemento central que falta en el patrón repetitivo:`,
          context: f.seq,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(f.ans, f.opts),
          correctAnswer: f.ans,
          explanation: f.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Patrón Repetitivo',
        };
      }
    } else {
      const sub = absV % 3;
      const name = randChoice(CHILEAN_NAMES);
      const step = randChoice([2, 3]);
      const start = randInt(2, 5);
      if (sub === 0) {
        const seq = [start, start + step, start + 2 * step];
        const ans = start + 4 * step;
        return {
          id: qId,
          prompt: `${name} arma torres con cubos siguiendo un patrón: ${seq.join(', ')} cubos en las primeras 3 torres. Si sigue igual, ¿cuántos cubos tendrá la torre 5?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `Agrega ${step} cubos por torre: torre 4 = ${start + 3 * step}, torre 5 = ${ans} cubos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas de Patrones',
        };
      } else if (sub === 1) {
        const base = randInt(10, 18);
        const seq = [base, base - step, base - 2 * step, base - 3 * step];
        const ans = base - 4 * step;
        return {
          id: qId,
          prompt: `Observa la secuencia descendente que retrocede hasta llegar cerca de 0: ${seq.join(', ')}. ¿Qué número viene inmediatamente después?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `Cada paso retrocede ${step}: ${seq[3]} − ${step} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Secuencias Descendentes',
        };
      } else {
        const seq = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step];
        const wrongVal = seq[2] + 1;
        const badSeq = seq.map((n, i) => (i === 2 ? wrongVal : n));
        return {
          id: qId,
          prompt: `En la secuencia ${badSeq.join(', ')} hay un número que NO sigue el patrón. ¿Cuál es el número equivocado?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(wrongVal), [String(badSeq[0]), String(badSeq[1]), String(badSeq[3])]),
          correctAnswer: String(wrongVal),
          explanation: `Debería ir ${seq[2]} (ya que ${seq[1]} + ${step} = ${seq[2]}), por lo que ${wrongVal} no corresponde.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Detectar Error en Patrón',
        };
      }
    }
  },

  // =========================================================
  // 1° BÁSICO OA 12: Igualdad y desigualdad en balanzas (0 al 20, sin ecuaciones lineales)
  // =========================================================
  '1_basico::OA 12': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];

    const producePool = [
      { glyph: 'tomate', label: 'Tomate', article: 'un tomate' },
      { glyph: 'zanahoria', label: 'Zanahoria', article: 'una zanahoria' },
      { glyph: 'manzana', label: 'Manzana', article: 'una manzana' },
      { glyph: 'platano', label: 'Plátano', article: 'un plátano' },
      { glyph: 'naranja', label: 'Naranja', article: 'una naranja' },
    ];

    const compareObjectsPool = [
      { glyph: 'manzana', plural: 'manzanas' },
      { glyph: 'platano', plural: 'plátanos' },
      { glyph: 'cubo_morado', plural: 'cubos morados' },
      { glyph: 'zanahoria', plural: 'zanahorias' },
      { glyph: 'tomate', plural: 'tomates' },
      { glyph: 'cubo_unidad', plural: 'cubos amarillos' },
    ];

    if (level === 'facil') {
      const sub = absV % 6;
      if (sub === 0) {
        // Igualdad o desigualdad observando bolitas en la balanza
        const isEqual = absV % 12 < 6;
        const leftDots = randInt(4, 12);
        const delta = isEqual ? 0 : randChoice([-3, -2, 2, 3]);
        const rightDots = Math.max(2, Math.min(14, leftDots + delta));
        const op: '=' | '<' | '>' = leftDots === rightDots ? '=' : leftDots < rightDots ? '<' : '>';
        const ans = leftDots === rightDots ? 'Igualdad' : 'Desigualdad';
        return {
          id: qId,
          prompt: 'Observa las bolitas en los platillos de la balanza. ¿Hay igualdad o desigualdad?',
          visualType: 'balance_equation',
          visualData: {
            mode: 'dots',
            leftDots,
            rightDots,
            operator: op,
            hideSymbol: true,
            hideCaption: true,
          },
          questionType: 'multiple_choice',
          options: ['Igualdad', 'Desigualdad'],
          correctAnswer: ans,
          explanation:
            leftDots === rightDots
              ? `Ambos platillos tienen ${leftDots} bolitas y la balanza está equilibrada: hay igualdad.`
              : `El platillo izquierdo tiene ${leftDots} bolitas y el derecho ${rightDots}, por lo que la balanza está inclinada: hay desigualdad.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Igualdad o Desigualdad en Balanza',
        };
      }
      if (sub === 1) {
        // Equivalencia concreta con cubos unidad (1 cubo = 1 unidad)
        const item = producePool[Math.floor(absV / 6) % producePool.length];
        const unitCount = randInt(3, 9);
        return {
          id: qId,
          prompt: `Observa la balanza en equilibrio. Si cada cubo vale 1 unidad, ¿a cuántas unidades equivale ${item.article}?`,
          visualType: 'balance_equation',
          visualData: {
            mode: 'unit_equivalence',
            itemGlyph: item.glyph,
            itemLabel: item.label,
            unitCount,
            unitGlyph: 'cubo_unidad',
            operator: '=',
          },
          questionType: 'numeric',
          correctAnswer: String(unitCount),
          explanation: `En el platillo derecho hay ${unitCount} cubos unidad que equilibran ${item.article}, por lo tanto equivale a ${unitCount} unidades.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Equivalencia con Cubos Unidad',
        };
      }
      if (sub === 2) {
        // Contar elementos concretos en cada platillo y elegir <, > o =
        const obj = compareObjectsPool[Math.floor(absV / 6) % compareObjectsPool.length];
        const leftCount = randInt(2, 7);
        const relType = Math.floor(absV / 6) % 3; // 0: =, 1: >, 2: <
        const rightCount =
          relType === 0
            ? leftCount
            : relType === 1
            ? Math.max(1, leftCount - randInt(1, Math.min(3, leftCount - 1)))
            : Math.min(9, leftCount + randInt(1, 3));
        const op: '=' | '<' | '>' = leftCount === rightCount ? '=' : leftCount < rightCount ? '<' : '>';
        return {
          id: qId,
          prompt: `Cuenta los ${obj.plural} en cada platillo de la balanza. ¿Qué símbolo debe ir en el recuadro del centro?`,
          visualType: 'balance_equation',
          visualData: {
            mode: 'concrete_compare',
            leftItem: obj.glyph,
            rightItem: obj.glyph,
            leftCount,
            rightCount,
            operator: op,
            showBoxes: true,
            leftBoxLabel: '',
            centerBoxLabel: '?',
            rightBoxLabel: '',
            hideCaption: true,
          },
          questionType: 'multiple_choice',
          options: ['<', '>', '='],
          correctAnswer: op,
          explanation: `A la izquierda hay ${leftCount} y a la derecha ${rightCount}, por lo tanto ${leftCount} ${op} ${rightCount}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Comparar con <, > o =',
        };
      }
      if (sub === 3) {
        // Interactivo balance_dots_builder (ámbito 4 al 10)
        const fixedCount = randInt(5, 10);
        const initialOtherCount = absV % 8 === 3 ? 0 : randInt(1, fixedCount - 2);
        const fixedSide = absV % 2 === 0 ? 'left' : 'right';
        return {
          id: qId,
          prompt: 'Agrega las bolitas que faltan en el platillo para que la balanza quede EQUILIBRADA.',
          visualType: 'balance_dots_builder',
          visualData: {
            fixedSide,
            fixedCount,
            initialOtherCount,
          },
          questionType: 'balance_dots_builder',
          correctAnswer: String(fixedCount - initialOtherCount),
          explanation: `Había ${fixedCount} bolitas en un platillo y ${initialOtherCount} en el otro, por lo que faltaban ${fixedCount - initialOtherCount} bolitas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Equilibrar Balanza Interactiva',
        };
      }
      if (sub === 4) {
        // ¿Qué platillo tiene más / menos bolitas?
        const askMore = absV % 12 < 6;
        const small = randInt(3, 8);
        const big = small + randInt(2, 5);
        const leftHeavy = (absV * 3) % 2 === 0;
        const leftDots = leftHeavy ? big : small;
        const rightDots = leftHeavy ? small : big;
        const op: '<' | '>' = leftHeavy ? '>' : '<';
        const targetPan = askMore
          ? leftHeavy
            ? 'El platillo izquierdo'
            : 'El platillo derecho'
          : leftHeavy
          ? 'El platillo derecho'
          : 'El platillo izquierdo';
        return {
          id: qId,
          prompt: `Observa la balanza inclinada. ¿Qué platillo tiene ${askMore ? 'MÁS' : 'MENOS'} bolitas?`,
          visualType: 'balance_equation',
          visualData: {
            mode: 'dots',
            leftDots,
            rightDots,
            operator: op,
            hideSymbol: true,
            hideCaption: true,
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(targetPan, ['El platillo izquierdo', 'El platillo derecho', 'Tienen la misma cantidad']),
          correctAnswer: targetPan,
          explanation: `El platillo izquierdo tiene ${leftDots} bolitas y el derecho ${rightDots}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Desequilibrio en la Balanza',
        };
      }
      // sub === 5: ¿Cuántas bolitas faltan para equilibrar?
      const fixed = randInt(5, 11);
      const initial = randInt(1, fixed - 2);
      const leftFixed = absV % 2 === 0;
      const leftDots = leftFixed ? fixed : initial;
      const rightDots = leftFixed ? initial : fixed;
      const missing = fixed - initial;
      return {
        id: qId,
        prompt: 'Observa las bolitas de ambos platillos. ¿Cuántas bolitas faltan en el platillo más liviano para que la balanza quede EQUILIBRADA?',
        visualType: 'balance_equation',
        visualData: {
          mode: 'dots',
          leftDots,
          rightDots,
          operator: leftFixed ? '>' : '<',
          hideSymbol: true,
          hideCaption: true,
        },
        questionType: 'numeric',
        correctAnswer: String(missing),
        explanation: `El platillo pesado tiene ${fixed} bolitas y el otro tiene ${initial}. Faltan ${fixed} − ${initial} = ${missing} bolitas.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Completar Balanza',
      };
    } else if (level === 'medio') {
      const sub = absV % 6;
      if (sub === 0) {
        // Interactivo balance_dots_builder (ámbito 8 al 16)
        const fixedCount = randInt(9, 16);
        const initialOtherCount = randInt(2, fixedCount - 3);
        const fixedSide = absV % 2 === 0 ? 'left' : 'right';
        return {
          id: qId,
          prompt: `Completa las bolitas que faltan para equilibrar la balanza con ${fixedCount} bolitas en cada platillo.`,
          visualType: 'balance_dots_builder',
          visualData: {
            fixedSide,
            fixedCount,
            initialOtherCount,
          },
          questionType: 'balance_dots_builder',
          correctAnswer: String(fixedCount - initialOtherCount),
          explanation: `Para igualar ${fixedCount} bolitas partiendo desde ${initialOtherCount}, se deben agregar ${fixedCount - initialOtherCount}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Equilibrar Balanza Interactiva',
        };
      }
      if (sub === 1) {
        // Expresión simbólica completa (<, >, =) contando objetos concretos
        const obj = compareObjectsPool[Math.floor(absV / 6) % compareObjectsPool.length];
        const leftCount = randInt(2, 9);
        const modeRel = Math.floor(absV / 6) % 3;
        const rightCount =
          modeRel === 0
            ? leftCount
            : modeRel === 1
            ? Math.max(1, leftCount - randInt(1, Math.min(4, leftCount - 1)))
            : Math.min(10, leftCount + randInt(1, 4));
        const op: '=' | '<' | '>' = leftCount === rightCount ? '=' : leftCount < rightCount ? '<' : '>';
        const correctExpr = `${leftCount} ${op} ${rightCount}`;
        const candidates = [
          `${leftCount} ${op === '<' ? '>' : '<'} ${rightCount}`,
          `${leftCount} ${op === '=' ? '>' : '='} ${rightCount}`,
          `${rightCount} ${op === '=' ? '<' : op} ${leftCount}`,
          `${leftCount + 1} ${op} ${rightCount}`,
        ].filter(c => c !== correctExpr);
        return {
          id: qId,
          prompt: `Cuenta los ${obj.plural} en cada lado de la balanza. ¿Cuál comparación representa correctamente lo que muestra?`,
          visualType: 'balance_equation',
          visualData: {
            mode: 'concrete_compare',
            leftItem: obj.glyph,
            rightItem: obj.glyph,
            leftCount,
            rightCount,
            operator: op,
            showBoxes: true,
            leftBoxLabel: '',
            centerBoxLabel: '?',
            rightBoxLabel: '',
            hideCaption: true,
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correctExpr, candidates),
          correctAnswer: correctExpr,
          explanation: `El platillo izquierdo tiene ${leftCount} ${obj.plural} y el derecho tiene ${rightCount}, por eso se escribe ${correctExpr}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Escritura Simbólica en Balanza',
        };
      }
      if (sub === 2) {
        // Representación simbólica de igualdad con "=" usando grupos de bolitas en la balanza
        const a = randInt(3, 8);
        const b = randInt(2, 7);
        const total = a + b;
        const eqStr = `${a} + ${b} = ${total}`;
        const w1 = `${a} + ${b} = ${total + 2}`;
        const w2 = `${a} + ${Math.max(1, b - 1)} = ${total}`;
        const w3 = `${total} + ${b} = ${a}`;
        return {
          id: qId,
          prompt: 'Observa la balanza en equilibrio con bolitas azules y verdes a la izquierda. ¿Qué igualdad numérica representa lo que muestra la balanza?',
          visualType: 'balance_equation',
          visualData: {
            mode: 'dots',
            leftGroups: [a, b],
            rightDots: total,
            operator: '=',
            hideCaption: true,
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(eqStr, [w1, w2, w3]),
          correctAnswer: eqStr,
          explanation: `En el platillo izquierdo hay ${a} bolitas azules y ${b} verdes, que equivalen a ${total} bolitas en el platillo derecho: ${eqStr}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Registro Simbólico en Balanza',
        };
      }
      if (sub === 3) {
        // Alternar entre cubos unidad (7..12) y equivalencia directa desde balanzas múltiples
        if (Math.floor(absV / 6) % 2 === 0) {
          const item = producePool[Math.floor(absV / 6) % producePool.length];
          const unitCount = randInt(7, 12);
          return {
            id: qId,
            prompt: `Observa la balanza en equilibrio. Si cada cubo equivale a 1 unidad, ¿cuántas unidades pesa ${item.article}?`,
            visualType: 'balance_equation',
            visualData: {
              mode: 'unit_equivalence',
              itemGlyph: item.glyph,
              itemLabel: item.label,
              unitCount,
              unitGlyph: 'cubo_unidad',
              operator: '=',
            },
            questionType: 'numeric',
            correctAnswer: String(unitCount),
            explanation: `Hay ${unitCount} cubos unidad equilibrando ${item.article}, así que pesa ${unitCount} unidades.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Equivalencia con Cubos Unidad',
          };
        }
        const sets = [
          [producePool[2], producePool[3], producePool[4]], // manzana, platano, naranja
          [producePool[0], producePool[1], producePool[2]], // tomate, zanahoria, manzana
        ];
        const chosenSet = sets[Math.floor(absV / 12) % sets.length];
        const counts = shuffle([randInt(2, 4), randInt(5, 7), randInt(8, 10)]);
        const scales = chosenSet.map((it, idx) => ({
          itemGlyph: it.glyph,
          itemLabel: it.label,
          ballCount: counts[idx],
          ballColor: idx === 0 ? '#ec4899' : idx === 1 ? '#0ea5e9' : '#8b5cf6',
        }));
        const targetIdx = absV % 3;
        const targetItem = chosenSet[targetIdx];
        const targetBalls = counts[targetIdx];
        return {
          id: qId,
          prompt: `Observa las tres balanzas en equilibrio. ¿A cuántas bolitas equivale ${targetItem.article}?`,
          visualType: 'balance_equation',
          visualData: {
            mode: 'multi_equivalence',
            scales,
            hideCaption: true,
          },
          questionType: 'numeric',
          correctAnswer: String(targetBalls),
          explanation: `En la balanza de ${targetItem.label.toLowerCase()} hay ${targetBalls} bolitas en equilibrio.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Equivalencias en Balanzas',
        };
      }
      if (sub === 4) {
        // Igualdad o Desigualdad con grupos combinados (0 al 20)
        const a = randInt(3, 9);
        const b = randInt(2, 8);
        const sumL = a + b;
        const isEqual = absV % 12 < 6;
        const c = randInt(2, Math.min(9, sumL - 1));
        const dBase = sumL - c;
        const d = isEqual ? dBase : Math.max(1, dBase + (absV % 2 === 0 ? 2 : -2));
        const sumR = c + d;
        const op: '=' | '<' | '>' = sumL === sumR ? '=' : sumL < sumR ? '<' : '>';
        const ans = sumL === sumR ? 'Igualdad' : 'Desigualdad';
        return {
          id: qId,
          prompt: 'Cuenta las bolitas de ambos grupos en cada platillo. ¿Esta balanza representa una igualdad o una desigualdad?',
          visualType: 'balance_equation',
          visualData: {
            mode: 'dots',
            leftGroups: [a, b],
            rightGroups: [c, d],
            operator: op,
            hideSymbol: true,
            hideCaption: true,
          },
          questionType: 'multiple_choice',
          options: ['Igualdad', 'Desigualdad'],
          correctAnswer: ans,
          explanation: `Izquierda: ${a} + ${b} = ${sumL} bolitas. Derecha: ${c} + ${d} = ${sumR} bolitas. Por lo tanto hay ${ans.toLowerCase()}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Grupos en Balanza',
        };
      }
      // sub === 5: ¿Cuántas bolitas quitar del platillo más pesado para equilibrar?
      const small = randInt(4, 9);
      const diff = randInt(3, 7);
      const big = small + diff;
      const leftHeavy = absV % 2 === 0;
      return {
        id: qId,
        prompt: `La balanza tiene ${leftHeavy ? big : small} bolitas a la izquierda y ${leftHeavy ? small : big} a la derecha. ¿Cuántas bolitas habría que QUITAR del platillo más pesado para equilibrarla?`,
        visualType: 'balance_equation',
        visualData: {
          mode: 'dots',
          leftDots: leftHeavy ? big : small,
          rightDots: leftHeavy ? small : big,
          operator: leftHeavy ? '>' : '<',
          hideSymbol: true,
          hideCaption: true,
        },
        questionType: 'numeric',
        correctAnswer: String(diff),
        explanation: `Si quitamos ${big} − ${small} = ${diff} bolitas del lado pesado, ambos platillos quedan con ${small}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Equilibrar Quitando Bolitas',
      };
    } else {
      const sub = absV % 6;
      if (sub === 0) {
        // Comparación aditiva entre balanzas ("bolitas MÁS que" / "bolitas MENOS que")
        const chosenSet =
          Math.floor(absV / 6) % 2 === 0
            ? [producePool[2], producePool[3], producePool[4]] // Manzana, Plátano, Naranja
            : [producePool[0], producePool[1], producePool[2]]; // Tomate, Zanahoria, Manzana
        const vals = shuffle([randInt(2, 4), randInt(5, 7), randInt(8, 10)]);
        const scales = chosenSet.map((it, idx) => ({
          itemGlyph: it.glyph,
          itemLabel: it.label,
          ballCount: vals[idx],
          ballColor: idx === 0 ? '#ec4899' : idx === 1 ? '#0ea5e9' : '#8b5cf6',
        }));
        const idxA = absV % 3;
        const idxB = (idxA + 1) % 3;
        const valA = vals[idxA];
        const valB = vals[idxB];
        const heavyItem = valA > valB ? chosenSet[idxA] : chosenSet[idxB];
        const lightItem = valA > valB ? chosenSet[idxB] : chosenSet[idxA];
        const heavyVal = Math.max(valA, valB);
        const lightVal = Math.min(valA, valB);
        const diff = heavyVal - lightVal;
        const askMore = Math.floor(absV / 6) % 2 === 0;
        return {
          id: qId,
          prompt: askMore
            ? `Observa las equivalencias de las balanzas. ¿Cuántas bolitas MÁS pesa ${heavyItem.article} que ${lightItem.article}?`
            : `Observa las equivalencias de las balanzas. ¿Cuántas bolitas MENOS pesa ${lightItem.article} que ${heavyItem.article}?`,
          visualType: 'balance_equation',
          visualData: {
            mode: 'multi_equivalence',
            scales,
            hideCaption: true,
          },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${heavyItem.label} equivale a ${heavyVal} bolitas y ${lightItem.label} a ${lightVal} bolitas. La diferencia es ${heavyVal} − ${lightVal} = ${diff} bolitas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparar Equivalencias en Balanzas',
        };
      }
      if (sub === 1) {
        // Combinar dos objetos de las balanzas (suma hasta 19)
        const chosenSet = [producePool[2], producePool[3], producePool[4]];
        const vals = shuffle([randInt(3, 5), randInt(6, 7), randInt(8, 10)]);
        const scales = chosenSet.map((it, idx) => ({
          itemGlyph: it.glyph,
          itemLabel: it.label,
          ballCount: vals[idx],
          ballColor: idx === 0 ? '#ec4899' : idx === 1 ? '#0ea5e9' : '#8b5cf6',
        }));
        const idxA = absV % 3;
        const idxB = (idxA + 2) % 3;
        const total = vals[idxA] + vals[idxB];
        return {
          id: qId,
          prompt: `Observa las balanzas en equilibrio. Si pones ${chosenSet[idxA].article} y ${chosenSet[idxB].article} juntos en un platillo, ¿cuántas bolitas se necesitan para equilibrar la balanza?`,
          visualType: 'balance_equation',
          visualData: {
            mode: 'multi_equivalence',
            scales,
            hideCaption: true,
          },
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `${chosenSet[idxA].label} equivale a ${vals[idxA]} bolitas y ${chosenSet[idxB].label} a ${vals[idxB]} bolitas: ${vals[idxA]} + ${vals[idxB]} = ${total} bolitas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Sumar Equivalencias',
        };
      }
      if (sub === 2) {
        // Cumplir desigualdad simbólica en balanza (tipo 3 < 10, 7 > 4, 9 < 12)
        const leftVal = randInt(4, 10);
        const wantGt = absV % 2 === 0;
        const op: '>' | '<' = wantGt ? '>' : '<';
        const validAns = wantGt
          ? Math.max(1, leftVal - randInt(2, Math.min(4, leftVal - 1)))
          : Math.min(18, leftVal + randInt(2, 5));
        const bad1 = leftVal;
        const bad2 = wantGt ? Math.min(18, leftVal + randInt(1, 3)) : Math.max(1, leftVal - randInt(1, 2));
        const bad3 = wantGt ? Math.min(19, leftVal + randInt(4, 6)) : Math.max(0, leftVal - 3);
        return {
          id: qId,
          prompt: `Para que se cumpla la desigualdad mostrada en los recuadros sobre la balanza, ¿qué número puede ir en el lugar de "?"?`,
          visualType: 'balance_equation',
          visualData: {
            mode: 'concrete_compare',
            leftItem: 'cubo_unidad',
            rightItem: 'cubo_unidad',
            leftCount: leftVal,
            rightCount: 0,
            operator: op,
            showBoxes: true,
            leftBoxLabel: String(leftVal),
            centerBoxLabel: op,
            rightBoxLabel: '?',
            hideCaption: true,
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(validAns), [String(bad1), String(bad2), String(bad3)]),
          correctAnswer: String(validAns),
          explanation: wantGt
            ? `El símbolo ">" indica que ${leftVal} debe ser mayor que el número elegido: ${leftVal} > ${validAns}.`
            : `El símbolo "<" indica que ${leftVal} debe ser menor que el número elegido: ${leftVal} < ${validAns}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Completar Desigualdades',
        };
      }
      if (sub === 3) {
        // Restaurar el equilibrio
        const base = randInt(5, 11);
        const extra = randInt(2, 7);
        return {
          id: qId,
          prompt: `${name} tenía una balanza equilibrada con ${base} bolitas en cada platillo. Luego agregó ${extra} bolitas más en el platillo izquierdo. ¿Cuántas bolitas debe agregar ahora en el platillo derecho para volver a equilibrarla?`,
          visualType: 'balance_equation',
          visualData: {
            mode: 'dots',
            leftGroups: [base, extra],
            rightDots: base,
            operator: '>',
            hideSymbol: true,
            hideCaption: true,
          },
          questionType: 'numeric',
          correctAnswer: String(extra),
          explanation: `Como antes estaban equilibradas, basta agregar la misma cantidad (${extra} bolitas) en el platillo derecho.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Restaurar el Equilibrio',
        };
      }
      if (sub === 4) {
        // Interactivo balance_dots_builder (11 al 19)
        const fixedCount = randInt(11, 19);
        const initialOtherCount = randInt(4, fixedCount - 3);
        const fixedSide = absV % 2 === 0 ? 'left' : 'right';
        return {
          id: qId,
          prompt: `${name} debe igualar ambos platillos de la balanza hasta llegar a ${fixedCount} bolitas en cada lado. Agrega en la balanza las bolitas que faltan.`,
          visualType: 'balance_dots_builder',
          visualData: {
            fixedSide,
            fixedCount,
            initialOtherCount,
          },
          questionType: 'balance_dots_builder',
          correctAnswer: String(fixedCount - initialOtherCount),
          explanation: `Para pasar de ${initialOtherCount} a ${fixedCount} bolitas se agregan ${fixedCount - initialOtherCount}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Igualar Platillos en Balanza',
        };
      }
      // sub === 5: Análisis de equilibrio (qué acción NO logra equilibrar)
      const leftC = randInt(9, 15);
      const rightC = randInt(4, leftC - 2);
      const diff = leftC - rightC;
      const ans = `Agregar ${diff + 2} bolitas al platillo derecho`;
      return {
        id: qId,
        prompt: `Una balanza tiene ${leftC} bolitas a la izquierda y ${rightC} a la derecha. ¿Cuál de estas acciones NO logra equilibrar la balanza?`,
        visualType: 'balance_equation',
        visualData: {
          mode: 'dots',
          leftDots: leftC,
          rightDots: rightC,
          operator: '>',
          hideSymbol: true,
          hideCaption: true,
        },
        questionType: 'multiple_choice',
        options: uniqueMcOptions(ans, [
          `Agregar ${diff} bolitas al platillo derecho`,
          `Quitar ${diff} bolitas del platillo izquierdo`,
          `Dejar ${leftC} bolitas en cada platillo`,
        ]),
        correctAnswer: ans,
        explanation: `Solo faltan ${diff} bolitas; si agregamos ${diff + 2} se pasará y seguirá desequilibrada.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Análisis de Equilibrio',
      };
    }
  },

  // =========================================================
  // 2° BÁSICO OA 12: Patrones aditivos y tablas del 100 (sin multiplicación)
  // =========================================================
  '2_basico::OA 12': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const step = randChoice([2, 3, 4, 5, 10]);
    const isDesc = absV % 2 === 1;
    const sub = absV % 3;
    if (level === 'facil') {
      const base = isDesc ? randInt(45, 95) : randInt(5, 45);
      const seq = Array.from({ length: 4 }, (_, i) => (isDesc ? base - i * step : base + i * step));
      if (sub === 0) {
        const correct = isDesc ? `Restar ${step}` : `Sumar ${step}`;
        return {
          id: qId,
          prompt: `Identifica la regla de formación del patrón: ${seq.join(', ')}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            isDesc ? `Sumar ${step}` : `Restar ${step}`,
            isDesc ? `Restar ${step + 1}` : `Sumar ${step + 1}`,
            isDesc ? `Restar ${Math.max(1, step - 1)}` : `Sumar ${Math.max(1, step - 1)}`,
          ]),
          correctAnswer: correct,
          explanation: `Cada número ${isDesc ? 'disminuye' : 'aumenta'} en ${step} respecto del anterior.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Regla del Patrón',
        };
      } else if (sub === 1) {
        const nextVal = isDesc ? base - 4 * step : base + 4 * step;
        return {
          id: qId,
          prompt: `Continúa la secuencia numérica encontrando el 5° término:`,
          context: `${seq.join(', ')}, [ ? ]`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(nextVal),
          explanation: `Siguiendo la regla (${isDesc ? 'restar' : 'sumar'} ${step}): ${seq[3]} ${isDesc ? '−' : '+'} ${step} = ${nextVal}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Continuar Secuencia',
        };
      } else {
        const reps = [
          { seq: '▲, ●, ●, ▲, ●, ●, ▲, [ ? ]', ans: '●', opts: ['▲', '■', '★'], exp: 'El bloque repetido es ▲, ●, ●; después de ▲ viene ●.' },
          { seq: '■, ■, ◆, ■, ■, ◆, ■, ■, [ ? ]', ans: '◆', opts: ['■', '●', '▲'], exp: 'El ciclo es dos cuadrados y un rombo; sigue ◆.' },
          { seq: '🟡, 🟢, 🔵, 🟡, 🟢, [ ? ]', ans: '🔵', opts: ['🟡', '🟢', '🔴'], exp: 'El orden del ciclo es 🟡, 🟢, 🔵; tras 🟢 sigue 🔵.' },
        ];
        const r = reps[Math.floor(absV / 3) % reps.length];
        return {
          id: qId,
          prompt: `Observa la tabla de figuras repetitivas. ¿Qué símbolo continúa en [ ? ]?`,
          context: r.seq,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(r.ans, r.opts),
          correctAnswer: r.ans,
          explanation: r.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Patrones de Figuras',
        };
      }
    } else if (level === 'medio') {
      const base = isDesc ? randInt(55, 96) : randInt(6, 40);
      const seq = Array.from({ length: 5 }, (_, i) => (isDesc ? base - i * step : base + i * step));
      if (sub === 0) {
        const hideIdx = randChoice([2, 4]);
        const ans = seq[hideIdx];
        return {
          id: qId,
          prompt: `Completa el término faltante en la secuencia:`,
          context: seq.map((n, i) => (i === hideIdx ? '[ ? ]' : String(n))).join(', '),
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `La regla es ${isDesc ? 'restar' : 'sumar'} ${step}. El valor que completa es ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Completar Secuencia',
        };
      } else if (sub === 1) {
        const col = randInt(1, 8);
        const startCell = randInt(2, 6) * 10 + col;
        const goRight = absV % 2 === 0;
        const ans = goRight ? startCell + 10 + 1 : startCell - 10;
        return {
          id: qId,
          prompt: goRight
            ? `En la tabla del 100 estás en el ${startCell}. Si bajas 1 fila (+10) y avanzas 1 casilla a la derecha (+1), ¿a qué número llegas?`
            : `En la tabla del 100 estás en el ${startCell}. Si subes 1 fila (−10), ¿en qué número quedas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: goRight ? `${startCell} + 10 + 1 = ${ans}.` : `${startCell} − 10 = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Movimientos en Tabla del 100',
        };
      } else {
        const wrong = seq[3] + randChoice([1, 2]);
        const broken = seq.map((n, i) => (i === 3 ? wrong : n));
        return {
          id: qId,
          prompt: `Uno de los números en la secuencia { ${broken.join(', ')} } rompe el patrón. ¿Cuál es el número incorrecto?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(wrong), [String(broken[1]), String(broken[2]), String(broken[4])]),
          correctAnswer: String(wrong),
          explanation: `La regla es ${isDesc ? 'restar' : 'sumar'} ${step}, por lo que en ese lugar debía ir ${seq[3]} en vez de ${wrong}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Error en Secuencia',
        };
      }
    } else {
      const name = randChoice(CHILEAN_NAMES);
      if (sub === 0) {
        const col = randInt(1, 9);
        const rowStart = randInt(1, 5) * 10 + col;
        const ans = rowStart + 30;
        return {
          id: qId,
          prompt: `En la tabla del 100, un número está en ${rowStart} y avanzas 3 casillas hacia ABAJO (en la misma columna). ¿A qué número llegas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `En la tabla del 100, cada fila hacia abajo suma 10: ${rowStart} + 10 + 10 + 10 = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Patrones en Tabla del 100',
        };
      } else if (sub === 1) {
        const col = randInt(1, 6);
        const rowStart = randInt(1, 5) * 10 + col;
        const down = randInt(2, 3);
        const right = randInt(2, 3);
        const ans = rowStart + down * 10 + right;
        return {
          id: qId,
          prompt: `Partiendo desde el número ${rowStart} en la tabla del 100, bajas ${down} filas y te mueves ${right} columnas hacia la derecha. ¿A qué casilla llegas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `Bajar ${down} filas suma ${down * 10} y moverse ${right} a la derecha suma ${right}: ${rowStart} + ${down * 10} + ${right} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Recorridos en Tabla del 100',
        };
      } else {
        const day1 = randInt(8, 20);
        const add = randChoice([4, 5, 6, 10]);
        const day4 = day1 + 3 * add;
        return {
          id: qId,
          prompt: `${name} ahorra monedas siguiendo un patrón: el día 1 tiene ${day1}, el día 2 tiene ${day1 + add} y el día 3 tiene ${day1 + 2 * add}. ¿Cuántas monedas tendrá el día 4?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(day4),
          explanation: `Cada día suma ${add} monedas: ${day1 + 2 * add} + ${add} = ${day4}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas con Patrones',
        };
      }
    }
  },

  // =========================================================
  // 1° BÁSICO OA 09: Adición y sustracción de números del 0 al 20
  // - SIN reserva ni canje (la reserva/canje aparece en 3° Básico)
  // - Nivel 1: 100% vertical, sin mezclar sumas y restas juntas
  // - Nivel 2 y 3: mezcla equilibrada entre formato horizontal y vertical
  // =========================================================
  '1_basico::OA 09': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];

    const make1BAddUnder10 = () => {
      const a = randInt(1, 7);
      const b = randInt(1, 9 - a);
      return { a, b, sum: a + b };
    };

    const make1BSubUnder10 = () => {
      const a = randInt(3, 9);
      const b = randInt(1, a - 1);
      return { a, b, diff: a - b };
    };

    const make1BAddUpTo19 = () => {
      const u1 = randInt(0, 7);
      const u2 = randInt(1, 9 - u1);
      const a = 10 + u1;
      const b = u2;
      return { a, b, sum: a + b };
    };

    const make1BSubUpTo19 = () => {
      const u1 = randInt(2, 9);
      const u2 = randInt(1, u1 - 1);
      const a = 10 + u1;
      const b = absV % 2 === 0 ? u2 : 10 + u2;
      return { a, b, diff: a - b };
    };

    const build1BDistractors = (correct: number): string[] => {
      const candidates = [correct + 1, correct - 1, correct + 2, correct - 2, correct + 10, correct - 10]
        .filter(x => x >= 0 && x <= 20 && x !== correct);
      const unique = Array.from(new Set(candidates));
      while (unique.length < 3) {
        const extra = randInt(1, 19);
        if (extra !== correct && !unique.includes(extra)) unique.push(extra);
      }
      return unique.slice(0, 3).map(String);
    };

    if (level === 'facil') {
      const arch = absV % 6;
      if (arch === 0) {
        const { a, b, sum } = make1BAddUnder10();
        return {
          id: qId,
          prompt: `Calcula la siguiente adición vertical (hasta 9):`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical',
        };
      } else if (arch === 1) {
        const { a, b, diff } = make1BSubUnder10();
        return {
          id: qId,
          prompt: `Resuelve esta sustracción vertical (hasta 9):`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical',
        };
      } else if (arch === 2) {
        const { a, b, sum } = make1BAddUpTo19();
        return {
          id: qId,
          prompt: `Resuelve la adición vertical (del 10 al 19):`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `Sumamos unidades y mantenemos la decena: ${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical hasta 20',
        };
      } else if (arch === 3) {
        const { a, b, diff } = make1BSubUpTo19();
        return {
          id: qId,
          prompt: `Calcula la sustracción vertical (hasta 20):`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Restamos en cada columna: ${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical hasta 20',
        };
      } else if (arch === 4) {
        const { a, b, sum } = make1BAddUpTo19();
        return {
          id: qId,
          prompt: `Observa la adición vertical y elige la respuesta correcta:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(sum), build1BDistractors(sum)),
          correctAnswer: String(sum),
          explanation: `${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical',
        };
      } else {
        const { a, b, diff } = make1BSubUpTo19();
        return {
          id: qId,
          prompt: `Observa la sustracción vertical y selecciona el resultado:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(diff), build1BDistractors(diff)),
          correctAnswer: String(diff),
          explanation: `${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical',
        };
      }
    } else if (level === 'medio') {
      const arch = absV % 6;
      if (arch === 0) {
        // VERTICAL: suma sin reserva (10..19)
        const { a, b, sum } = make1BAddUpTo19();
        return {
          id: qId,
          prompt: `Calcula la siguiente adición vertical sumando unidades y decenas:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Adición Vertical',
        };
      } else if (arch === 1) {
        // HORIZONTAL: sumando faltante sin reserva
        const { a, b, sum } = make1BAddUpTo19();
        const hideFirst = Math.floor(absV / 6) % 2 === 0;
        return {
          id: qId,
          prompt: hideFirst
            ? `¿Qué número falta al inicio de la suma horizontal?`
            : `¿Qué número falta en la casilla para completar la suma horizontal?`,
          context: hideFirst ? `[ ? ] + ${b} = ${sum}` : `${a} + [ ? ] = ${sum}`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(hideFirst ? a : b),
          explanation: hideFirst ? `${sum} − ${b} = ${a}.` : `${sum} − ${a} = ${b}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Sumando Faltante (Horizontal)',
        };
      } else if (arch === 2) {
        // VERTICAL: resta sin canje (12..19)
        const { a, b, diff } = make1BSubUpTo19();
        return {
          id: qId,
          prompt: `Resuelve la sustracción vertical restando unidades y decenas:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Sustracción Vertical',
        };
      } else if (arch === 3) {
        // HORIZONTAL: cálculo directo o término faltante en resta (sin canje)
        const { a, b, diff } = make1BSubUpTo19();
        const mode = Math.floor(absV / 6) % 3;
        if (mode === 0) {
          return {
            id: qId,
            prompt: `Calcula de manera horizontal la siguiente sustracción:`,
            context: `${a} − ${b} = ?`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(diff),
            explanation: `${a} − ${b} = ${diff}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Sustracción (Horizontal)',
          };
        } else if (mode === 1) {
          return {
            id: qId,
            prompt: `¿Qué número falta en el recuadro de la resta horizontal?`,
            context: `${a} − [ ? ] = ${diff}`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(b),
            explanation: `${a} − ${diff} = ${b}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Sustraendo Faltante (Horizontal)',
          };
        } else {
          return {
            id: qId,
            prompt: `Encuentra el número inicial en la resta horizontal:`,
            context: `[ ? ] − ${b} = ${diff}`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(a),
            explanation: `${diff} + ${b} = ${a}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Minuendo Faltante (Horizontal)',
          };
        }
      } else if (arch === 4) {
        // VERTICAL: dígito oculto en las unidades (sin reserva ni canje)
        const isAdd = Math.floor(absV / 6) % 2 === 0;
        if (isAdd) {
          const { a, b, sum } = make1BAddUpTo19();
          return {
            id: qId,
            prompt: `Observa la suma vertical. ¿Qué dígito (0 al 9) va en la casilla [?]?`,
            visualType: 'vertical_operation',
            visualData: { operator: '+', top: '1?', bottom: b, result: sum, showPlaceHeaders: true, minCols: 2 },
            questionType: 'numeric',
            correctAnswer: String(a % 10),
            explanation: `Como ${sum} − ${b} = ${a}, el dígito de las unidades es ${a % 10}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Dígito Oculto (Vertical)',
          };
        } else {
          const u1 = randInt(3, 9);
          const a = 10 + u1;
          const b = randInt(1, u1 - 1);
          const diff = a - b;
          return {
            id: qId,
            prompt: `Observa la resta vertical. ¿Qué dígito (0 al 9) va en la casilla [?]?`,
            visualType: 'vertical_operation',
            visualData: { operator: '−', top: '1?', bottom: b, result: diff, showPlaceHeaders: true, minCols: 2 },
            questionType: 'numeric',
            correctAnswer: String(u1),
            explanation: `Como ${diff} + ${b} = ${a}, el dígito de las unidades es ${u1}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Dígito Oculto (Vertical)',
          };
        }
      } else {
        // HORIZONTAL: cálculo con alternativas (sin reserva)
        const { a, b, sum } = make1BAddUpTo19();
        return {
          id: qId,
          prompt: `Resuelve horizontalmente la siguiente adición:`,
          context: `${a} + ${b} = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(sum), build1BDistractors(sum)),
          correctAnswer: String(sum),
          explanation: `${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Adición (Horizontal)',
        };
      }
    } else {
      // NIVEL 3: Problemas cotidianos (0..20, sin reserva ni canje), mezcla vertical y horizontal
      const arch = absV % 6;
      if (arch === 0) {
        const { a, b, sum } = make1BAddUpTo19();
        return {
          id: qId,
          prompt: `En un árbol del patio había ${a} pajaritos y llegaron ${b} más. Resuelve la suma vertical para saber cuántos pajaritos hay en total:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `${a} + ${b} = ${sum} pajaritos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema de Adición (Vertical)',
        };
      } else if (arch === 1) {
        const { a: total, b: given, diff: left } = make1BSubUpTo19();
        return {
          id: qId,
          prompt: `${name} tenía ${total} láminas y le regaló ${given} a su amigo. ¿Cuántas láminas le quedaron?`,
          context: `${total} − ${given} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(left),
          explanation: `${total} − ${given} = ${left} láminas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema de Sustracción (Horizontal)',
        };
      } else if (arch === 2) {
        const { a: total, b: used, diff: left } = make1BSubUpTo19();
        return {
          id: qId,
          prompt: `En una caja había ${total} lápices y el curso ocupó ${used} en un dibujo. Calcula en forma vertical cuántos lápices quedaron:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: total, bottom: used, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(left),
          explanation: `${total} − ${used} = ${left} lápices.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema en Contexto (Vertical)',
        };
      } else if (arch === 3) {
        const { a: mayor, b: menor, diff } = make1BSubUpTo19();
        return {
          id: qId,
          prompt: `En una bandeja hay ${mayor} manzanas verdes y ${menor} manzanas rojas. ¿Cuántas manzanas verdes MÁS que rojas hay?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(diff), build1BDistractors(diff)),
          correctAnswer: String(diff),
          explanation: `Comparamos restando: ${mayor} − ${menor} = ${diff} más.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación (Horizontal)',
        };
      } else if (arch === 4) {
        const { a, b, sum } = make1BAddUpTo19();
        return {
          id: qId,
          prompt: `${name} juntó ${a} bolitas azules y ${b} bolitas verdes en su bolsa. Resuelve la adición vertical para saber cuántas bolitas tiene:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `${a} + ${b} = ${sum} bolitas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conteo en Contexto (Vertical)',
        };
      } else {
        const uStart = randInt(1, 5);
        const start = 10 + uStart;
        const add = randInt(2, 8 - uStart);
        const mid = start + add; // 13..18
        const give = randInt(1, (mid % 10));
        const ans = mid - give;
        return {
          id: qId,
          prompt: `${name} tenía ${start} stickers, ganó ${add} en un juego y luego regaló ${give}. ¿Cuántos stickers tiene ahora?`,
          context: `${start} + ${add} − ${give} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `${start} + ${add} = ${mid}, y luego ${mid} − ${give} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema de Dos Pasos (Horizontal)',
        };
      }
    }
  },

  // =========================================================
  // 2° BÁSICO OA 09: Adición y sustracción en el ámbito del 0 al 100
  // - SIN reserva ni canje (la reserva/canje aparece en 3° Básico)
  // - Nivel 1: 100% vertical, sin mezclar sumas y restas juntas
  // - Nivel 2 y 3: mezcla equilibrada entre formato horizontal y vertical
  // =========================================================
  '2_basico::OA 09': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];

    const make2BAddNoCarry = (allowTensOnly = false) => {
      if (allowTensOnly) {
        const t1 = randInt(2, 6);
        const t2 = randInt(1, 9 - t1);
        const a = t1 * 10;
        const b = t2 * 10 + randInt(1, 9);
        return { a, b, sum: a + b };
      }
      const t1 = randInt(1, 7);
      const t2 = randInt(1, 9 - t1);
      const o1 = randInt(0, 7);
      const o2 = randInt(1, 9 - o1);
      const a = t1 * 10 + o1;
      const b = t2 * 10 + o2;
      return { a, b, sum: a + b };
    };

    const make2BSubNoBorrow = (exactTens = false) => {
      if (exactTens) {
        const t1 = randInt(5, 9);
        const t2 = randInt(1, t1 - 1);
        const a = t1 * 10;
        const b = t2 * 10;
        return { a, b, diff: a - b };
      }
      const t1 = randInt(3, 9);
      const t2 = randInt(1, t1 - 1);
      const o1 = randInt(2, 9);
      const o2 = randInt(0, o1);
      const a = t1 * 10 + o1;
      const b = t2 * 10 + o2;
      return { a, b, diff: a - b };
    };

    const build2BDistractors = (correct: number, a: number, b: number): string[] => {
      const candidates = [
        correct + 10,
        correct - 10,
        correct + 20,
        correct - 20,
        correct + 1,
        correct - 1,
        correct + 2,
      ].filter(x => x >= 10 && x <= 99 && x !== correct);
      const unique = Array.from(new Set(candidates));
      while (unique.length < 3) {
        const extra = randInt(12, 95);
        if (extra !== correct && !unique.includes(extra)) unique.push(extra);
      }
      return unique.slice(0, 3).map(String);
    };

    if (level === 'facil') {
      const arch = absV % 6;
      if (arch === 0) {
        const { a, b, sum } = make2BAddNoCarry(false);
        return {
          id: qId,
          prompt: `Calcula la siguiente adición vertical:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `Sumamos unidades y decenas: ${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical',
        };
      } else if (arch === 1) {
        const { a, b, diff } = make2BSubNoBorrow(false);
        return {
          id: qId,
          prompt: `Resuelve esta sustracción vertical:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Restamos unidades y decenas: ${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical',
        };
      } else if (arch === 2) {
        const { a, b, sum } = make2BAddNoCarry(true);
        return {
          id: qId,
          prompt: `Ordena unidades con unidades y decenas con decenas para calcular la suma vertical:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `Sumando cada columna: ${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical',
        };
      } else if (arch === 3) {
        const t1 = randInt(4, 9);
        const o1 = randInt(5, 9);
        const a = t1 * 10 + o1;
        const b = randInt(1, o1 - 1);
        const diff = a - b;
        return {
          id: qId,
          prompt: `Resuelve la sustracción vertical alineando las unidades:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Restamos las unidades (${o1} − ${b}) y mantenemos las decenas: ${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical',
        };
      } else if (arch === 4) {
        const { a, b, sum } = make2BAddNoCarry(false);
        return {
          id: qId,
          prompt: `Observa la adición ordenada en columnas y elige el resultado correcto:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(sum), build2BDistractors(sum, a, b)),
          correctAnswer: String(sum),
          explanation: `${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical',
        };
      } else {
        const { a, b, diff } = make2BSubNoBorrow(false);
        return {
          id: qId,
          prompt: `Calcula la sustracción vertical y selecciona la diferencia correcta:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(diff), build2BDistractors(diff, a, b)),
          correctAnswer: String(diff),
          explanation: `${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical',
        };
      }
    } else if (level === 'medio') {
      const arch = absV % 6;
      if (arch === 0) {
        // VERTICAL: dígito oculto en adición (sin reserva)
        const { a, b, sum } = make2BAddNoCarry(false);
        const aStr = String(a);
        const hideIdx = absV % 2;
        const missingDigit = aStr[hideIdx];
        const maskedTop = aStr.slice(0, hideIdx) + '?' + aStr.slice(hideIdx + 1);
        return {
          id: qId,
          prompt: `Observa la adición vertical completa. ¿Qué dígito (0 al 9) debe ir en el recuadro [?]?`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: maskedTop, bottom: b, result: sum, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: missingDigit,
          explanation: `Como ${sum} − ${b} = ${a}, el dígito faltante es ${missingDigit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Dígito Oculto (Vertical)',
        };
      } else if (arch === 1) {
        // HORIZONTAL: sumando faltante (sin reserva)
        const { a, b, sum } = make2BAddNoCarry(false);
        const hideFirst = Math.floor(absV / 6) % 2 === 0;
        return {
          id: qId,
          prompt: hideFirst
            ? `Encuentra el sumando inicial que falta en la suma horizontal:`
            : `¿Qué número falta en la casilla para completar la suma horizontal?`,
          context: hideFirst ? `[ ? ] + ${b} = ${sum}` : `${a} + [ ? ] = ${sum}`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(hideFirst ? a : b),
          explanation: hideFirst ? `${sum} − ${b} = ${a}.` : `${sum} − ${a} = ${b}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Sumando Faltante (Horizontal)',
        };
      } else if (arch === 2) {
        // VERTICAL: resta con decenas exactas (sin canje)
        const { a, b, diff } = make2BSubNoBorrow(true);
        return {
          id: qId,
          prompt: `Resuelve la siguiente sustracción vertical de decenas exactas:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Decenas Exactas (Vertical)',
        };
      } else if (arch === 3) {
        // HORIZONTAL: resta o término desconocido (sin canje)
        const { a, b, diff } = make2BSubNoBorrow(false);
        const mode = Math.floor(absV / 6) % 3;
        if (mode === 0) {
          return {
            id: qId,
            prompt: `Calcula de manera horizontal la siguiente sustracción:`,
            context: `${a} − ${b} = ?`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(diff),
            explanation: `${a} − ${b} = ${diff}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Sustracción (Horizontal)',
          };
        } else if (mode === 1) {
          return {
            id: qId,
            prompt: `¿Qué número falta en el sustraendo de la resta horizontal?`,
            context: `${a} − [ ? ] = ${diff}`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(b),
            explanation: `${a} − ${diff} = ${b}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Sustraendo Faltante (Horizontal)',
          };
        } else {
          return {
            id: qId,
            prompt: `Calcula el minuendo desconocido en la expresión horizontal:`,
            context: `[ ? ] − ${b} = ${diff}`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(a),
            explanation: `${diff} + ${b} = ${a}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Minuendo Faltante (Horizontal)',
          };
        }
      } else if (arch === 4) {
        // VERTICAL: dígito oculto en sustracción (sin canje)
        const { a, b, diff } = make2BSubNoBorrow(false);
        const bStr = String(b);
        const hideIdx = absV % 2;
        const missingDigit = bStr[hideIdx];
        const maskedBottom = bStr.slice(0, hideIdx) + '?' + bStr.slice(hideIdx + 1);
        return {
          id: qId,
          prompt: `Observa la sustracción vertical resuelta. ¿Qué dígito (0 al 9) corresponde al recuadro [?]?`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: maskedBottom, result: diff, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: missingDigit,
          explanation: `Como ${a} − ${diff} = ${b}, el dígito oculto es ${missingDigit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Dígito Oculto en Resta (Vertical)',
        };
      } else {
        // HORIZONTAL: adición (sin reserva, selección)
        const { a, b, sum } = make2BAddNoCarry(false);
        return {
          id: qId,
          prompt: `Resuelve horizontalmente la siguiente adición:`,
          context: `${a} + ${b} = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(sum), build2BDistractors(sum, a, b)),
          correctAnswer: String(sum),
          explanation: `${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Adición (Horizontal)',
        };
      }
    } else {
      // NIVEL 3: Problemas cotidianos (0..100, sin reserva ni canje), mezcla vertical y horizontal
      const arch = absV % 6;
      if (arch === 0) {
        const { a, b, diff } = make2BSubNoBorrow(false);
        return {
          id: qId,
          prompt: `${name} tenía ${a} láminas repetidas en su álbum y regaló ${b} a sus compañeros. Resuelve la sustracción vertical para saber cuántas le quedaron:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${a} − ${b} = ${diff} láminas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema en Contexto (Vertical)',
        };
      } else if (arch === 1) {
        const cash = randChoice([89, 98, 99]);
        const t1 = randInt(2, 4);
        const o1 = randInt(1, 4);
        const t2 = randInt(1, 3);
        const o2 = randInt(1, 4);
        const p1 = t1 * 10 + o1;
        const p2 = t2 * 10 + o2;
        const change = cash - p1 - p2;
        return {
          id: qId,
          prompt: `${name} llevó $${cash} al kiosco y compró dos dulces de $${p1} y $${p2}. ¿Cuánto dinero le quedó de vuelto?`,
          context: `${cash} − ${p1} − ${p2} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(change),
          explanation: `$${p1} + $${p2} = $${p1 + p2}. Luego $${cash} − $${p1 + p2} = $${change}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Dinero y Vuelto (Horizontal)',
        };
      } else if (arch === 2) {
        const { a, b, sum } = make2BAddNoCarry(false);
        return {
          id: qId,
          prompt: `El 2°A juntó ${a} latas para reciclar y el 2°B reunió ${b}. Calcula en formato vertical cuántas latas juntaron en total:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `${a} + ${b} = ${sum} latas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema de Adición (Vertical)',
        };
      } else if (arch === 3) {
        const { a, b, diff } = make2BSubNoBorrow(false);
        return {
          id: qId,
          prompt: `En una canasta hay ${a} manzanas verdes y ${b} manzanas rojas. ¿Cuántas manzanas verdes MÁS que rojas hay?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(diff), build2BDistractors(diff, a, b)),
          correctAnswer: String(diff),
          explanation: `${a} − ${b} = ${diff} manzanas más.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación (Horizontal)',
        };
      } else if (arch === 4) {
        const { a, b, diff } = make2BSubNoBorrow(true);
        return {
          id: qId,
          prompt: `Un libro de cuentos tiene ${a} páginas. Si ${name} ya leyó ${b} páginas, resuelve la operación vertical para saber cuántas le faltan:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 2 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${a} − ${b} = ${diff} páginas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Lectura Restante (Vertical)',
        };
      } else {
        const tStart = randInt(5, 8);
        const oStart = randInt(5, 9);
        const start = tStart * 10 + oStart;
        const sold = randInt(1, tStart - 2) * 10 + randInt(1, oStart - 1);
        const rem = start - sold;
        const added = randInt(1, Math.max(1, 9 - Math.floor(rem / 10))) * 10 + randInt(1, Math.max(1, 9 - (rem % 10)));
        const finalQty = rem + added;
        return {
          id: qId,
          prompt: `En una caja de la sala había ${start} lápices. Se repartieron ${sold} y luego la profesora guardó ${added} nuevos. ¿Cuántos lápices hay ahora?`,
          context: `${start} − ${sold} + ${added} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(finalQty),
          explanation: `${start} − ${sold} = ${rem}, y ${rem} + ${added} = ${finalQty} lápices.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema de Dos Pasos (Horizontal)',
        };
      }
    }
  },

  // =========================================================
  // 3° BÁSICO OA 06: Adición y sustracción hasta 1.000
  // - Nivel 1: 100% vertical, sin mezclar sumas y restas juntas
  // - Nivel 2 y 3: mezcla equilibrada entre formato horizontal y vertical
  // =========================================================
  '3_basico::OA 06': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const place = CHILEAN_PLACES[absV % CHILEAN_PLACES.length];

    const makeAddNoCarry = () => {
      const h1 = randInt(1, 7);
      const h2 = randInt(1, 9 - h1);
      const t1 = randInt(0, 7);
      const t2 = randInt(1, 9 - t1);
      const o1 = randInt(0, 7);
      const o2 = randInt(1, 9 - o1);
      const a = h1 * 100 + t1 * 10 + o1;
      const b = h2 * 100 + t2 * 10 + o2;
      return { a, b, sum: a + b };
    };

    const makeAddWithCarry = (mode: number) => {
      const h1 = randInt(1, 5);
      const h2 = randInt(1, Math.max(1, 8 - h1));
      let t1: number;
      let t2: number;
      let o1: number;
      let o2: number;
      if (mode % 3 === 0) {
        // Reserva en unidades
        o1 = randInt(4, 9);
        o2 = randInt(10 - o1, 9);
        t1 = randInt(1, 6);
        t2 = randInt(1, 8 - t1);
      } else if (mode % 3 === 1) {
        // Reserva en decenas
        o1 = randInt(1, 6);
        o2 = randInt(1, 9 - o1);
        t1 = randInt(4, 9);
        t2 = randInt(10 - t1, 9);
      } else {
        // Doble reserva (unidades y decenas)
        o1 = randInt(5, 9);
        o2 = randInt(10 - o1, 9);
        t1 = randInt(4, 8);
        t2 = randInt(9 - t1, 9);
      }
      const a = h1 * 100 + t1 * 10 + o1;
      const b = h2 * 100 + t2 * 10 + o2;
      return { a, b, sum: a + b };
    };

    const makeSubNoBorrow = () => {
      const h1 = randInt(3, 9);
      const h2 = randInt(1, h1 - 1);
      const t1 = randInt(2, 9);
      const t2 = randInt(0, t1);
      const o1 = randInt(2, 9);
      const o2 = randInt(0, o1);
      const a = h1 * 100 + t1 * 10 + o1;
      const b = h2 * 100 + t2 * 10 + o2;
      return { a, b, diff: a - b };
    };

    const makeSubWithBorrow = (mode: number, forceZeroTen = false) => {
      if (forceZeroTen) {
        const h1 = randInt(5, 9);
        const o1 = randInt(1, 6);
        const h2 = randInt(1, h1 - 2);
        const t2 = randInt(2, 9);
        const o2 = randInt(o1 + 1, 9);
        const a = h1 * 100 + o1;
        const b = h2 * 100 + t2 * 10 + o2;
        return { a, b, diff: a - b };
      }
      const h1 = randInt(4, 9);
      const h2 = randInt(1, h1 - 2);
      let t1: number;
      let t2: number;
      let o1: number;
      let o2: number;
      if (mode % 3 === 0) {
        // Canje en decenas -> unidades
        o1 = randInt(0, 6);
        o2 = randInt(o1 + 1, 9);
        t1 = randInt(2, 8);
        t2 = randInt(0, t1 - 1);
      } else if (mode % 3 === 1) {
        // Canje en centenas -> decenas
        o1 = randInt(3, 9);
        o2 = randInt(0, o1);
        t1 = randInt(0, 6);
        t2 = randInt(t1 + 1, 9);
      } else {
        // Doble canje
        o1 = randInt(0, 6);
        o2 = randInt(o1 + 1, 9);
        t1 = randInt(0, 7);
        t2 = randInt(t1 + 1, 9);
      }
      const a = h1 * 100 + t1 * 10 + o1;
      const b = h2 * 100 + t2 * 10 + o2;
      return { a, b, diff: a - b };
    };

    const buildDistractors = (correct: number, a: number, b: number, isAdd: boolean): string[] => {
      const aH = Math.floor(a / 100);
      const aD = Math.floor((a % 100) / 10);
      const aU = a % 10;
      const bH = Math.floor(b / 100);
      const bD = Math.floor((b % 100) / 10);
      const bU = b % 10;
      const noCarryOrInvert = isAdd
        ? ((aH + bH) % 10) * 100 + ((aD + bD) % 10) * 10 + ((aU + bU) % 10)
        : Math.abs(aH - bH) * 100 + Math.abs(aD - bD) * 10 + Math.abs(aU - bU);

      const candidates = [
        noCarryOrInvert,
        correct + 10,
        correct - 10,
        correct + 100,
        correct - 100,
        correct + 2,
        correct - 2,
      ].filter(x => x >= 10 && x <= 999 && x !== correct);
      const unique = Array.from(new Set(candidates));
      while (unique.length < 3) {
        const extra = randInt(100, 950);
        if (extra !== correct && !unique.includes(extra)) unique.push(extra);
      }
      return unique.slice(0, 3).map(String);
    };

    if (level === 'facil') {
      const arch = absV % 6;
      if (arch === 0) {
        const { a, b, sum } = makeAddNoCarry();
        return {
          id: qId,
          prompt: `Calcula la siguiente adición vertical:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `Sumando unidades, decenas y centenas en orden: ${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical sin Reserva',
        };
      } else if (arch === 1) {
        const { a, b, diff } = makeSubNoBorrow();
        return {
          id: qId,
          prompt: `Resuelve esta sustracción vertical:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Restando unidades, decenas y centenas en orden: ${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical sin Canje',
        };
      } else if (arch === 2) {
        const { a, b, sum } = makeAddWithCarry(absV);
        return {
          id: qId,
          prompt: `Aplica el algoritmo vertical con reserva para calcular la suma:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `Al sumar en columnas con reserva obtenemos ${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical con Reserva',
        };
      } else if (arch === 3) {
        const { a, b, diff } = makeSubWithBorrow(absV, false);
        return {
          id: qId,
          prompt: `Resuelve la sustracción vertical realizando el canje necesario:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Realizando el canje entre posiciones: ${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical con Canje',
        };
      } else if (arch === 4) {
        const { a, b, sum } = makeAddWithCarry(absV + 1);
        return {
          id: qId,
          prompt: `Observa la adición ordenada en columnas y elige el resultado correcto:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(sum), buildDistractors(sum, a, b, true)),
          correctAnswer: String(sum),
          explanation: `Con la reserva correspondiente: ${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical',
        };
      } else {
        const { a, b, diff } = makeSubWithBorrow(absV + 1, false);
        return {
          id: qId,
          prompt: `Calcula la sustracción vertical y selecciona la diferencia correcta:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(diff), buildDistractors(diff, a, b, false)),
          correctAnswer: String(diff),
          explanation: `Con el canje correspondiente: ${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical',
        };
      }
    } else if (level === 'medio') {
      const arch = absV % 6;
      if (arch === 0) {
        // VERTICAL: dígito faltante en adición
        const { a, b, sum } = makeAddWithCarry(absV);
        const aStr = String(a);
        const hideIdx = absV % 3; // 0: centena, 1: decena, 2: unidad
        const missingDigit = aStr[hideIdx];
        const maskedTop = aStr.slice(0, hideIdx) + '?' + aStr.slice(hideIdx + 1);
        return {
          id: qId,
          prompt: `Observa la adición vertical completa. ¿Qué dígito (0 al 9) debe ir en el recuadro [?] para que la suma sea correcta?`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: maskedTop, bottom: b, result: sum, showPlaceHeaders: true },
          questionType: 'numeric',
          correctAnswer: missingDigit,
          explanation: `Como ${sum} − ${b} = ${a}, el dígito que falta en la casilla es ${missingDigit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Dígito Oculto (Vertical)',
        };
      } else if (arch === 1) {
        // HORIZONTAL: sumando faltante
        const { a, b, sum } = makeAddWithCarry(absV + 1);
        const hideFirst = Math.floor(absV / 6) % 2 === 0;
        return {
          id: qId,
          prompt: hideFirst
            ? `Encuentra el sumando inicial que falta en la expresión horizontal:`
            : `¿Qué número falta en la igualdad horizontal para completar la suma?`,
          context: hideFirst ? `[ ? ] + ${b} = ${sum}` : `${a} + [ ? ] = ${sum}`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(hideFirst ? a : b),
          explanation: hideFirst
            ? `Restamos ${sum} − ${b} = ${a}.`
            : `Restamos ${sum} − ${a} = ${b}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Sumando Faltante (Horizontal)',
        };
      } else if (arch === 2) {
        // VERTICAL: sustracción con canje pasando por cero en la decena
        const { a, b, diff } = makeSubWithBorrow(absV, true);
        return {
          id: qId,
          prompt: `Resuelve la siguiente sustracción vertical con doble canje:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Canjeando desde la centena a la decena y luego a la unidad: ${a} − ${b} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Doble Canje (Vertical)',
        };
      } else if (arch === 3) {
        // HORIZONTAL: cálculo directo o término faltante en sustracción
        const { a, b, diff } = makeSubWithBorrow(absV + 2, false);
        const variantMode = Math.floor(absV / 6) % 3;
        if (variantMode === 0) {
          return {
            id: qId,
            prompt: `Calcula de manera horizontal la siguiente sustracción con canje:`,
            context: `${a} − ${b} = ?`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(diff),
            explanation: `${a} − ${b} = ${diff}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Sustracción (Horizontal)',
          };
        } else if (variantMode === 1) {
          return {
            id: qId,
            prompt: `¿Qué número falta en el sustraendo para que la resta horizontal sea correcta?`,
            context: `${a} − [ ? ] = ${diff}`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(b),
            explanation: `Restamos ${a} − ${diff} = ${b}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Sustraendo Faltante (Horizontal)',
          };
        } else {
          return {
            id: qId,
            prompt: `Calcula el minuendo desconocido en la expresión horizontal:`,
            context: `[ ? ] − ${b} = ${diff}`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(a),
            explanation: `Sumamos el sustraendo y la diferencia: ${diff} + ${b} = ${a}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Minuendo Faltante (Horizontal)',
          };
        }
      } else if (arch === 4) {
        // VERTICAL: dígito oculto en sustracción
        const { a, b, diff } = makeSubWithBorrow(absV, false);
        const bStr = String(b);
        const hideIdx = absV % 3;
        const missingDigit = bStr[hideIdx];
        const maskedBottom = bStr.slice(0, hideIdx) + '?' + bStr.slice(hideIdx + 1);
        return {
          id: qId,
          prompt: `Observa la sustracción vertical resuelta. ¿Qué dígito (0 al 9) corresponde al recuadro [?]?`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: maskedBottom, result: diff, showPlaceHeaders: true },
          questionType: 'numeric',
          correctAnswer: missingDigit,
          explanation: `Como ${a} − ${diff} = ${b}, el dígito faltante es ${missingDigit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Dígito Oculto en Resta (Vertical)',
        };
      } else {
        // HORIZONTAL: adición horizontal con reserva o doble cálculo
        const { a, b, sum } = makeAddWithCarry(2);
        return {
          id: qId,
          prompt: `Resuelve horizontalmente la adición con reserva y selecciona el resultado:`,
          context: `${a} + ${b} = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(sum), buildDistractors(sum, a, b, true)),
          correctAnswer: String(sum),
          explanation: `${a} + ${b} = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Adición (Horizontal)',
        };
      }
    } else {
      // NIVEL 3: Problemas cotidianos contextualizados, mezclando formato vertical y horizontal
      const arch = absV % 6;
      if (arch === 0) {
        // VERTICAL en contexto: biblioteca escolar (sustracción con canje)
        const { a, b, diff } = makeSubWithBorrow(absV, false);
        return {
          id: qId,
          prompt: `En la biblioteca de la escuela había ${a} libros de cuentos y se prestaron ${b} a los cursos de 3° básico. Resuelve la operación vertical para saber cuántos libros quedaron:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Restamos con canje: ${a} − ${b} = ${diff} libros quedaron en la biblioteca.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema en Contexto (Vertical)',
        };
      } else if (arch === 1) {
        // HORIZONTAL en contexto: compras y vuelto en dinero ($) hasta 990
        const totalCash = randChoice([850, 900, 950, 980, 990]);
        const item1 = randInt(240, 420);
        const item2 = randInt(160, 320);
        const change = totalCash - (item1 + item2);
        return {
          id: qId,
          prompt: `${name} fue a ${place} con $${totalCash}. Compró un cuaderno en $${item1} y un lápiz en $${item2}. ¿Cuánto dinero le quedó de vuelto?`,
          context: `${totalCash} − ${item1} − ${item2} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(change),
          explanation: `Primero sumamos el gasto: $${item1} + $${item2} = $${item1 + item2}. Luego restamos: $${totalCash} − $${item1 + item2} = $${change}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Dinero y Vuelto (Horizontal)',
        };
      } else if (arch === 2) {
        // VERTICAL en contexto: campaña de reciclaje (adición con reserva)
        const { a, b, sum } = makeAddWithCarry(absV);
        return {
          id: qId,
          prompt: `Para la campaña de reciclaje del colegio, el 3°A reunió ${a} tapitas plásticas y el 3°B reunió ${b}. Calcula en formato vertical cuántas tapitas juntaron entre los dos cursos:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `Sumamos con reserva: ${a} + ${b} = ${sum} tapitas en total.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema de Adición (Vertical)',
        };
      } else if (arch === 3) {
        // HORIZONTAL en contexto: meta de lectura / diferencia
        const { a, b, diff } = makeSubWithBorrow(absV + 1, false);
        return {
          id: qId,
          prompt: `La meta del taller de lectura es leer ${a} páginas este semestre. Si ${name} ya leyó ${b} páginas, ¿cuántas páginas le faltan para cumplir la meta?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(diff), buildDistractors(diff, a, b, false)),
          correctAnswer: String(diff),
          explanation: `Calculamos la diferencia: ${a} − ${b} = ${diff} páginas restantes.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación en Contexto (Horizontal)',
        };
      } else if (arch === 4) {
        // VERTICAL en contexto: recorrido o entradas con canje en el cero
        const { a, b, diff } = makeSubWithBorrow(absV, true);
        return {
          id: qId,
          prompt: `Un bus interurbano debe recorrer ${a} km en su ruta del día. Si antes de almuerzo ya avanzó ${b} km, usa la sustracción vertical para calcular cuántos kilómetros le faltan:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Resolviendo verticalmente con doble canje: ${a} − ${b} = ${diff} km.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Distancia Restante (Vertical)',
        };
      } else {
        // HORIZONTAL en contexto: problema de dos pasos en el kiosco / feria
        const startQty = randInt(320, 580);
        const soldQty = randInt(125, 260);
        const addedQty = randInt(115, 290);
        const finalQty = startQty - soldQty + addedQty;
        return {
          id: qId,
          prompt: `En el kiosco saludable de la escuela había ${startQty} botellas de agua en la mañana. Durante los recreos se vendieron ${soldQty} y en la tarde llegaron ${addedQty} botellas más. ¿Cuántas botellas hay ahora?`,
          context: `${startQty} − ${soldQty} + ${addedQty} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(finalQty),
          explanation: `Primero restamos las vendidas: ${startQty} − ${soldQty} = ${startQty - soldQty}. Luego sumamos las que llegaron: ${startQty - soldQty} + ${addedQty} = ${finalQty} botellas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema de Dos Pasos (Horizontal)',
        };
      }
    }
  },

  // =========================================================
  // 4° BÁSICO OA 03: Adición y sustracción hasta 10.000
  // - Nivel 1: 100% vertical, sin mezclar sumas y restas juntas
  // - Nivel 2 y 3: mezcla equilibrada entre formato horizontal y vertical
  // =========================================================
  '4_basico::OA 03': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const place = CHILEAN_PLACES[absV % CHILEAN_PLACES.length];
    const fmt = (n: number) => n.toLocaleString('es-CL');

    const make4BAddNoCarry = () => {
      const um1 = randInt(1, 7);
      const um2 = randInt(1, 9 - um1);
      const h1 = randInt(0, 7);
      const h2 = randInt(1, 9 - h1);
      const t1 = randInt(0, 7);
      const t2 = randInt(1, 9 - t1);
      const o1 = randInt(0, 7);
      const o2 = randInt(1, 9 - o1);
      const a = um1 * 1000 + h1 * 100 + t1 * 10 + o1;
      const b = um2 * 1000 + h2 * 100 + t2 * 10 + o2;
      return { a, b, sum: a + b };
    };

    const make4BAddWithCarry = (mode: number) => {
      const um1 = randInt(1, 5);
      const um2 = randInt(1, Math.max(1, 8 - um1));
      let h1: number;
      let h2: number;
      let t1: number;
      let t2: number;
      let o1: number;
      let o2: number;
      if (mode % 3 === 0) {
        o1 = randInt(5, 9);
        o2 = randInt(10 - o1, 9);
        t1 = randInt(4, 8);
        t2 = randInt(9 - t1, 9);
        h1 = randInt(1, 6);
        h2 = randInt(1, 8 - h1);
      } else if (mode % 3 === 1) {
        o1 = randInt(1, 6);
        o2 = randInt(1, 9 - o1);
        t1 = randInt(5, 9);
        t2 = randInt(10 - t1, 9);
        h1 = randInt(4, 8);
        h2 = randInt(9 - h1, 9);
      } else {
        o1 = randInt(5, 9);
        o2 = randInt(10 - o1, 9);
        t1 = randInt(4, 8);
        t2 = randInt(9 - t1, 9);
        h1 = randInt(4, 8);
        h2 = randInt(9 - h1, 9);
      }
      const a = um1 * 1000 + h1 * 100 + t1 * 10 + o1;
      const b = um2 * 1000 + h2 * 100 + t2 * 10 + o2;
      return { a, b, sum: a + b };
    };

    const make4BSubNoBorrow = () => {
      const um1 = randInt(3, 9);
      const um2 = randInt(1, um1 - 1);
      const h1 = randInt(2, 9);
      const h2 = randInt(0, h1);
      const t1 = randInt(2, 9);
      const t2 = randInt(0, t1);
      const o1 = randInt(2, 9);
      const o2 = randInt(0, o1);
      const a = um1 * 1000 + h1 * 100 + t1 * 10 + o1;
      const b = um2 * 1000 + h2 * 100 + t2 * 10 + o2;
      return { a, b, diff: a - b };
    };

    const make4BSubWithBorrow = (mode: number, forceInternalZeros = false) => {
      if (forceInternalZeros) {
        const um1 = randInt(5, 9);
        const o1 = randInt(1, 6);
        const um2 = randInt(1, um1 - 2);
        const h2 = randInt(2, 9);
        const t2 = randInt(2, 9);
        const o2 = randInt(o1 + 1, 9);
        const a = um1 * 1000 + o1;
        const b = um2 * 1000 + h2 * 100 + t2 * 10 + o2;
        return { a, b, diff: a - b };
      }
      const um1 = randInt(4, 9);
      const um2 = randInt(1, um1 - 2);
      let h1: number;
      let h2: number;
      let t1: number;
      let t2: number;
      let o1: number;
      let o2: number;
      if (mode % 3 === 0) {
        o1 = randInt(0, 6);
        o2 = randInt(o1 + 1, 9);
        t1 = randInt(0, 7);
        t2 = randInt(t1 + 1, 9);
        h1 = randInt(3, 9);
        h2 = randInt(0, h1 - 1);
      } else if (mode % 3 === 1) {
        o1 = randInt(3, 9);
        o2 = randInt(0, o1);
        t1 = randInt(0, 6);
        t2 = randInt(t1 + 1, 9);
        h1 = randInt(0, 6);
        h2 = randInt(h1 + 1, 9);
      } else {
        o1 = randInt(0, 6);
        o2 = randInt(o1 + 1, 9);
        t1 = randInt(0, 6);
        t2 = randInt(t1 + 1, 9);
        h1 = randInt(0, 6);
        h2 = randInt(h1 + 1, 9);
      }
      const a = um1 * 1000 + h1 * 100 + t1 * 10 + o1;
      const b = um2 * 1000 + h2 * 100 + t2 * 10 + o2;
      return { a, b, diff: a - b };
    };

    const build4BDistractors = (correct: number, a: number, b: number, isAdd: boolean): string[] => {
      const d = (n: number, p: number) => Math.floor(n / p) % 10;
      const errVal = isAdd
        ? ((d(a, 1000) + d(b, 1000)) % 10) * 1000 +
          ((d(a, 100) + d(b, 100)) % 10) * 100 +
          ((d(a, 10) + d(b, 10)) % 10) * 10 +
          ((d(a, 1) + d(b, 1)) % 10)
        : Math.abs(d(a, 1000) - d(b, 1000)) * 1000 +
          Math.abs(d(a, 100) - d(b, 100)) * 100 +
          Math.abs(d(a, 10) - d(b, 10)) * 10 +
          Math.abs(d(a, 1) - d(b, 1));
      const candidates = [errVal, correct + 100, correct - 100, correct + 1000, correct - 1000, correct + 10, correct - 10]
        .filter(x => x >= 100 && x <= 9999 && x !== correct);
      const unique = Array.from(new Set(candidates));
      while (unique.length < 3) {
        const extra = randInt(1100, 9800);
        if (extra !== correct && !unique.includes(extra)) unique.push(extra);
      }
      return unique.slice(0, 3).map(fmt);
    };

    const make4BEstimationPair = (targetPlace: 'centena' | 'um', isAdd: boolean, seed: number) => {
      const unit: 100 | 1000 = targetPlace === 'um' ? 1000 : 100;
      const pickSignedOffset = (up: boolean) => {
        if (targetPlace === 'um') {
          const mag = randInt(12, 43) * 10 + randInt(1, 9);
          return up ? -mag : mag;
        }
        const mag = randInt(12, 44);
        return up ? -mag : mag;
      };

      const roundUpA = seed % 2 === 0;
      const roundUpB = (seed + 1) % 3 !== 0;

      let ra: number;
      let rb: number;
      if (isAdd) {
        if (targetPlace === 'um') {
          ra = randInt(2, 6) * 1000;
          rb = randInt(1, Math.max(1, 8 - ra / 1000)) * 1000;
        } else {
          ra = randInt(15, 62) * 100;
          rb = randInt(12, Math.min(45, 92 - ra / 100)) * 100;
        }
      } else {
        if (targetPlace === 'um') {
          ra = randInt(5, 9) * 1000;
          rb = randInt(1, ra / 1000 - 2) * 1000;
        } else {
          ra = randInt(48, 92) * 100;
          rb = randInt(12, ra / 100 - 12) * 100;
        }
      }

      const a = ra + pickSignedOffset(roundUpA);
      const b = rb + pickSignedOffset(roundUpB);
      const est = isAdd ? ra + rb : ra - rb;
      const exact = isAdd ? a + b : a - b;
      const truncA = Math.floor(a / unit) * unit;
      const truncB = Math.floor(b / unit) * unit;
      const truncEst = isAdd ? truncA + truncB : truncA - truncB;
      return { a, b, ra, rb, est, exact, truncEst, unit };
    };

    const build4BEstDistractors = (
      est: number,
      unit: 100 | 1000,
      truncEst: number,
      exact: number,
      formatter: (n: number) => string = fmt
    ): string[] => {
      const candidates = [
        truncEst,
        est + unit,
        est - unit,
        est + unit * 2,
        exact,
        est - unit * 2,
      ].filter(x => x >= 200 && x <= 9999 && x !== est);
      const unique = Array.from(new Set(candidates));
      while (unique.length < 3) {
        const step = unit * randInt(1, 3);
        const extra = est + (unique.length % 2 === 0 ? step : -step);
        if (extra >= 200 && extra <= 9999 && extra !== est && !unique.includes(extra)) {
          unique.push(extra);
        }
      }
      return unique.slice(0, 3).map(formatter);
    };

    if (level === 'facil') {
      const arch = absV % 8;
      if (arch === 0) {
        const { a, b, sum } = make4BAddNoCarry();
        return {
          id: qId,
          prompt: `Calcula la siguiente adición vertical hasta 10.000:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `Sumamos cada posición de derecha a izquierda: ${fmt(a)} + ${fmt(b)} = ${fmt(sum)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical',
        };
      } else if (arch === 1) {
        const { a, b, diff } = make4BSubNoBorrow();
        return {
          id: qId,
          prompt: `Resuelve esta sustracción vertical hasta 10.000:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Restamos cada posición en orden: ${fmt(a)} − ${fmt(b)} = ${fmt(diff)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical',
        };
      } else if (arch === 2) {
        const { a, b, sum } = make4BAddWithCarry(absV);
        return {
          id: qId,
          prompt: `Aplica el algoritmo vertical para calcular la suma:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `Sumando posición por posición de derecha a izquierda: ${fmt(a)} + ${fmt(b)} = ${fmt(sum)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical',
        };
      } else if (arch === 3) {
        const { a, b, diff } = make4BSubWithBorrow(absV, false);
        return {
          id: qId,
          prompt: `Aplica el algoritmo vertical para calcular la diferencia:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Restando posición por posición de derecha a izquierda: ${fmt(a)} − ${fmt(b)} = ${fmt(diff)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical',
        };
      } else if (arch === 4) {
        const { a, b, sum } = make4BAddWithCarry(absV + 1);
        return {
          id: qId,
          prompt: `Observa la adición ordenada en columnas y elige el resultado correcto:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(fmt(sum), build4BDistractors(sum, a, b, true)),
          correctAnswer: fmt(sum),
          explanation: `${fmt(a)} + ${fmt(b)} = ${fmt(sum)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Vertical',
        };
      } else if (arch === 5) {
        const { a, b, diff } = make4BSubWithBorrow(absV + 1, false);
        return {
          id: qId,
          prompt: `Calcula la sustracción vertical y selecciona la diferencia correcta:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(fmt(diff), build4BDistractors(diff, a, b, false)),
          correctAnswer: fmt(diff),
          explanation: `${fmt(a)} − ${fmt(b)} = ${fmt(diff)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Vertical',
        };
      } else if (arch === 6) {
        // VERTICAL: Estimación de suma redondeando
        const targetPlace = Math.floor(absV / 8) % 2 === 0 ? 'um' : 'centena';
        const placeLabel = targetPlace === 'um' ? 'unidad de mil más cercana' : 'centena más cercana';
        const { a, b, ra, rb, est, exact, truncEst, unit } = make4BEstimationPair(targetPlace, true, absV);
        return {
          id: qId,
          prompt: `Redondea cada sumando a la ${placeLabel} y estima el resultado de esta adición vertical:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(fmt(est), build4BEstDistractors(est, unit, truncEst, exact)),
          correctAnswer: fmt(est),
          explanation: `Al redondear a la ${placeLabel}: ${fmt(a)} → ${fmt(ra)} y ${fmt(b)} → ${fmt(rb)}. Suma estimada: ${fmt(ra)} + ${fmt(rb)} = ${fmt(est)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Estimar Sumas Redondeando (Vertical)',
        };
      } else {
        // VERTICAL: Estimación de diferencia redondeando
        const targetPlace = Math.floor(absV / 8) % 2 === 0 ? 'um' : 'centena';
        const placeLabel = targetPlace === 'um' ? 'unidad de mil más cercana' : 'centena más cercana';
        const { a, b, ra, rb, est } = make4BEstimationPair(targetPlace, false, absV + 1);
        return {
          id: qId,
          prompt: `Redondea cada número a la ${placeLabel} y escribe la diferencia estimada de esta sustracción vertical:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: String(est),
          explanation: `Al redondear a la ${placeLabel}: ${fmt(a)} → ${fmt(ra)} y ${fmt(b)} → ${fmt(rb)}. Diferencia estimada: ${fmt(ra)} − ${fmt(rb)} = ${fmt(est)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Estimar Diferencias Redondeando (Vertical)',
        };
      }
    } else if (level === 'medio') {
      const arch = absV % 8;
      if (arch === 0) {
        // VERTICAL: dígito oculto en adición de 4 dígitos
        const { a, b, sum } = make4BAddWithCarry(absV);
        const aStr = String(a);
        const hideIdx = absV % 4;
        const missingDigit = aStr[hideIdx];
        const maskedTop = aStr.slice(0, hideIdx) + '?' + aStr.slice(hideIdx + 1);
        return {
          id: qId,
          prompt: `Observa la adición vertical completa. ¿Qué dígito (0 al 9) debe ir en el recuadro [?]?`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: maskedTop, bottom: b, result: sum, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: missingDigit,
          explanation: `Como ${fmt(sum)} − ${fmt(b)} = ${fmt(a)}, el dígito oculto es ${missingDigit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Dígito Oculto (Vertical)',
        };
      } else if (arch === 1) {
        // HORIZONTAL: sumando faltante hasta 10.000
        const { a, b, sum } = make4BAddWithCarry(absV + 1);
        const hideFirst = Math.floor(absV / 8) % 2 === 0;
        return {
          id: qId,
          prompt: hideFirst
            ? `Encuentra el sumando inicial que falta en la suma horizontal:`
            : `¿Qué número falta en la igualdad horizontal para completar la suma?`,
          context: hideFirst ? `[ ? ] + ${fmt(b)} = ${fmt(sum)}` : `${fmt(a)} + [ ? ] = ${fmt(sum)}`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(hideFirst ? a : b),
          explanation: hideFirst ? `${fmt(sum)} − ${fmt(b)} = ${fmt(a)}.` : `${fmt(sum)} − ${fmt(a)} = ${fmt(b)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Sumando Faltante (Horizontal)',
        };
      } else if (arch === 2) {
        // VERTICAL: sustracción con ceros intermedios en el minuendo
        const { a, b, diff } = make4BSubWithBorrow(absV, true);
        return {
          id: qId,
          prompt: `Resuelve la siguiente sustracción vertical:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Restando de derecha a izquierda hasta las unidades de mil: ${fmt(a)} − ${fmt(b)} = ${fmt(diff)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Sustracción (Vertical)',
        };
      } else if (arch === 3) {
        // HORIZONTAL: sustracción o término desconocido
        const { a, b, diff } = make4BSubWithBorrow(absV + 2, false);
        const mode = Math.floor(absV / 8) % 3;
        if (mode === 0) {
          return {
            id: qId,
            prompt: `Calcula de manera horizontal la siguiente sustracción:`,
            context: `${fmt(a)} − ${fmt(b)} = ?`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(diff),
            explanation: `${fmt(a)} − ${fmt(b)} = ${fmt(diff)}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Sustracción (Horizontal)',
          };
        } else if (mode === 1) {
          return {
            id: qId,
            prompt: `¿Qué número falta en el sustraendo de la resta horizontal?`,
            context: `${fmt(a)} − [ ? ] = ${fmt(diff)}`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(b),
            explanation: `${fmt(a)} − ${fmt(diff)} = ${fmt(b)}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Sustraendo Faltante (Horizontal)',
          };
        } else {
          return {
            id: qId,
            prompt: `Calcula el minuendo desconocido en la expresión horizontal:`,
            context: `[ ? ] − ${fmt(b)} = ${fmt(diff)}`,
            visualType: 'none',
            questionType: 'numeric',
            correctAnswer: String(a),
            explanation: `${fmt(diff)} + ${fmt(b)} = ${fmt(a)}.`,
            oaCode: oa.code,
            difficulty: level,
            categoryLabel: 'Nivel 2: Minuendo Faltante (Horizontal)',
          };
        }
      } else if (arch === 4) {
        // VERTICAL: dígito oculto en sustracción
        const { a, b, diff } = make4BSubWithBorrow(absV, false);
        const bStr = String(b);
        const hideIdx = absV % 4;
        const missingDigit = bStr[hideIdx];
        const maskedBottom = bStr.slice(0, hideIdx) + '?' + bStr.slice(hideIdx + 1);
        return {
          id: qId,
          prompt: `Observa la sustracción vertical resuelta. ¿Qué dígito (0 al 9) corresponde al recuadro [?]?`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: maskedBottom, result: diff, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: missingDigit,
          explanation: `Como ${fmt(a)} − ${fmt(diff)} = ${fmt(b)}, el dígito faltante es ${missingDigit}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Dígito Oculto en Resta (Vertical)',
        };
      } else if (arch === 5) {
        // HORIZONTAL: adición
        const { a, b, sum } = make4BAddWithCarry(2);
        return {
          id: qId,
          prompt: `Resuelve horizontalmente la adición y selecciona el resultado:`,
          context: `${fmt(a)} + ${fmt(b)} = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(fmt(sum), build4BDistractors(sum, a, b, true)),
          correctAnswer: fmt(sum),
          explanation: `${fmt(a)} + ${fmt(b)} = ${fmt(sum)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Adición (Horizontal)',
        };
      } else if (arch === 6) {
        // VERTICAL: Estimación redondeando a la centena o unidad de mil (suma o diferencia)
        const isAdd = Math.floor(absV / 8) % 2 === 0;
        const targetPlace = Math.floor(absV / 16) % 2 === 0 ? 'centena' : 'um';
        const placeLabel = targetPlace === 'um' ? 'unidad de mil más cercana' : 'centena más cercana';
        const { a, b, ra, rb, est } = make4BEstimationPair(targetPlace, isAdd, absV);
        return {
          id: qId,
          prompt: isAdd
            ? `Estima la suma vertical redondeando ambos sumandos a la ${placeLabel}:`
            : `Estima la diferencia vertical redondeando ambos términos a la ${placeLabel}:`,
          visualType: 'vertical_operation',
          visualData: { operator: isAdd ? '+' : '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: String(est),
          explanation: `${fmt(a)} ≈ ${fmt(ra)} y ${fmt(b)} ≈ ${fmt(rb)}. Entonces ${fmt(ra)} ${isAdd ? '+' : '−'} ${fmt(rb)} = ${fmt(est)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: isAdd
            ? 'Nivel 2: Estimar Sumas Redondeando (Vertical)'
            : 'Nivel 2: Estimar Diferencias Redondeando (Vertical)',
        };
      } else {
        // HORIZONTAL: Estimación redondeando a la centena o unidad de mil (alternando suma/resta)
        const isAdd = Math.floor(absV / 8) % 2 === 1;
        const targetPlace = Math.floor(absV / 16) % 2 === 0 ? 'um' : 'centena';
        const placeLabel = targetPlace === 'um' ? 'unidad de mil más cercana' : 'centena más cercana';
        const { a, b, ra, rb, est, exact, truncEst, unit } = make4BEstimationPair(targetPlace, isAdd, absV + 3);
        return {
          id: qId,
          prompt: isAdd
            ? `Redondea cada número a la ${placeLabel} y estima horizontalmente la suma:`
            : `Redondea cada número a la ${placeLabel} y estima horizontalmente la diferencia:`,
          context: `${fmt(a)} ${isAdd ? '+' : '−'} ${fmt(b)} ≈ ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(fmt(est), build4BEstDistractors(est, unit, truncEst, exact)),
          correctAnswer: fmt(est),
          explanation: `${fmt(a)} → ${fmt(ra)} y ${fmt(b)} → ${fmt(rb)}. Resultado estimado: ${fmt(ra)} ${isAdd ? '+' : '−'} ${fmt(rb)} = ${fmt(est)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: isAdd
            ? 'Nivel 2: Estimar Sumas Redondeando (Horizontal)'
            : 'Nivel 2: Estimar Diferencias Redondeando (Horizontal)',
        };
      }
    } else {
      // NIVEL 3: Problemas cotidianos hasta 10.000, mezcla vertical y horizontal (incluye estimación redondeando)
      const arch = absV % 8;
      if (arch === 0) {
        const { a, b, diff } = make4BSubWithBorrow(absV, false);
        return {
          id: qId,
          prompt: `A un partido en el estadio asistieron ${fmt(a)} personas en total. Si ${fmt(b)} ingresaron con entrada general y el resto a galería, resuelve la sustracción vertical para saber cuántas fueron a galería:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${fmt(a)} − ${fmt(b)} = ${fmt(diff)} personas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema en Contexto (Vertical)',
        };
      } else if (arch === 1) {
        const budget = randChoice([8500, 9000, 9500, 9800]);
        const p1 = randInt(2450, 4200);
        const p2 = randInt(1650, 3200);
        const change = budget - p1 - p2;
        return {
          id: qId,
          prompt: `${name} fue a ${place} con ${formatCLP(budget)}. Compró un estuche en ${formatCLP(p1)} y una mochila pequeña en ${formatCLP(p2)}. ¿Cuánto dinero le quedó de vuelto?`,
          context: `${fmt(budget)} − ${fmt(p1)} − ${fmt(p2)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(change),
          explanation: `${formatCLP(p1)} + ${formatCLP(p2)} = ${formatCLP(p1 + p2)}. Luego ${formatCLP(budget)} − ${formatCLP(p1 + p2)} = ${formatCLP(change)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Dinero y Vuelto (Horizontal)',
        };
      } else if (arch === 2) {
        const { a, b, sum } = make4BAddWithCarry(absV);
        return {
          id: qId,
          prompt: `En una campaña solidaria escolar, el primer ciclo reunió ${fmt(a)} gramos de tapitas y el segundo ciclo reunió ${fmt(b)} gramos. Calcula en formato vertical el total reunido:`,
          visualType: 'vertical_operation',
          visualData: { operator: '+', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `${fmt(a)} + ${fmt(b)} = ${fmt(sum)} gramos en total.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema de Adición (Vertical)',
        };
      } else if (arch === 3) {
        const { a, b, diff } = make4BSubWithBorrow(absV + 1, false);
        return {
          id: qId,
          prompt: `Un cerro en el norte de Chile tiene ${fmt(a)} m de altitud y otro cerro vecino tiene ${fmt(b)} m. ¿Cuántos metros MÁS alto es el primer cerro que el segundo?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(fmt(diff), build4BDistractors(diff, a, b, false)),
          correctAnswer: fmt(diff),
          explanation: `${fmt(a)} − ${fmt(b)} = ${fmt(diff)} m de diferencia.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación en Contexto (Horizontal)',
        };
      } else if (arch === 4) {
        const { a, b, diff } = make4BSubWithBorrow(absV, true);
        return {
          id: qId,
          prompt: `Una bodega tenía ${fmt(a)} cajas de cuadernos y distribuyó ${fmt(b)} a distintos colegios. Resuelve la sustracción vertical para saber cuántas cajas quedaron:`,
          visualType: 'vertical_operation',
          visualData: { operator: '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${fmt(a)} − ${fmt(b)} = ${fmt(diff)} cajas restantes.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Inventario Restante (Vertical)',
        };
      } else if (arch === 5) {
        const start = randInt(3200, 5800);
        const sold = randInt(1250, 2600);
        const added = randInt(1150, 2900);
        const finalQty = start - sold + added;
        return {
          id: qId,
          prompt: `En un vivero forestal había ${fmt(start)} arbolitos nativos. Esta semana se plantaron ${fmt(sold)} en parques y luego llegaron ${fmt(added)} arbolitos nuevos. ¿Cuántos hay ahora en el vivero?`,
          context: `${fmt(start)} − ${fmt(sold)} + ${fmt(added)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(finalQty),
          explanation: `${fmt(start)} − ${fmt(sold)} = ${fmt(start - sold)}, y ${fmt(start - sold)} + ${fmt(added)} = ${fmt(finalQty)} arbolitos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema de Dos Pasos (Horizontal)',
        };
      } else if (arch === 6) {
        // VERTICAL CONTEXTUAL: Estimación de suma o diferencia redondeando
        const isAdd = Math.floor(absV / 8) % 2 === 0;
        const targetPlace = Math.floor(absV / 16) % 2 === 0 ? 'centena' : 'um';
        const placeLabel = targetPlace === 'um' ? 'unidad de mil más cercana' : 'centena más cercana';
        const { a, b, ra, rb, est } = make4BEstimationPair(targetPlace, isAdd, absV + 2);
        return {
          id: qId,
          prompt: isAdd
            ? `En una biblioteca escolar hay ${fmt(a)} libros de lectura y ${fmt(b)} libros de consulta. Redondea cada cantidad a la ${placeLabel} para estimar el total de libros:`
            : `Un camión puede transportar ${fmt(a)} kg y actualmente lleva ${fmt(b)} kg de carga. Redondea cada valor a la ${placeLabel} para estimar cuántos kilogramos más caben:`,
          visualType: 'vertical_operation',
          visualData: { operator: isAdd ? '+' : '−', top: a, bottom: b, showPlaceHeaders: true, minCols: 4 },
          questionType: 'numeric',
          correctAnswer: String(est),
          explanation: `${fmt(a)} → ${fmt(ra)} y ${fmt(b)} → ${fmt(rb)}. Estimación: ${fmt(ra)} ${isAdd ? '+' : '−'} ${fmt(rb)} = ${fmt(est)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: isAdd
            ? 'Nivel 3: Estimación en Contexto (Vertical)'
            : 'Nivel 3: Estimación de Diferencia (Vertical)',
        };
      } else {
        // HORIZONTAL CONTEXTUAL: Estimación de presupuesto/diferencia CLP redondeando
        const isAdd = Math.floor(absV / 8) % 2 === 1;
        const targetPlace = Math.floor(absV / 16) % 2 === 0 ? 'um' : 'centena';
        const placeLabel = targetPlace === 'um' ? 'unidad de mil más cercana' : 'centena más cercana';
        const { a, b, ra, rb, est, exact, truncEst, unit } = make4BEstimationPair(targetPlace, isAdd, absV + 5);
        return {
          id: qId,
          prompt: isAdd
            ? `${name} quiere comprar un libro de ${formatCLP(a)} y un set de lápices de ${formatCLP(b)}. Redondeando cada precio a la ${placeLabel}, ¿cuál es el gasto total estimado?`
            : `${name} tiene ${formatCLP(a)} ahorrados y quiere comprar un balón que cuesta ${formatCLP(b)}. Redondeando cada monto a la ${placeLabel}, ¿cuánto dinero le quedará aproximadamente?`,
          context: `${formatCLP(a)} ${isAdd ? '+' : '−'} ${formatCLP(b)} ≈ ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(formatCLP(est), build4BEstDistractors(est, unit, truncEst, exact, formatCLP)),
          correctAnswer: formatCLP(est),
          explanation: `Redondeando a la ${placeLabel}: ${formatCLP(a)} → ${formatCLP(ra)} y ${formatCLP(b)} → ${formatCLP(rb)}. Estimación: ${formatCLP(ra)} ${isAdd ? '+' : '−'} ${formatCLP(rb)} = ${formatCLP(est)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: isAdd
            ? 'Nivel 3: Estimación de Gasto (Horizontal)'
            : 'Nivel 3: Estimación de Vuelto (Horizontal)',
        };
      }
    }
  },

  // =========================================================
  // 3° BÁSICO OA 10 & 4° BÁSICO OA 07: Problemas con dinero ($)
  // =========================================================
  '3_basico::OA 10': (level, oa, qId, v) => makeMoneyQuestion(level, oa, qId, v, false),
  '4_basico::OA 07': (level, oa, qId, v) => makeMoneyQuestion(level, oa, qId, v, true),

  // =========================================================
  // 3° BÁSICO OA 11: Fracciones de uso común (sin impropias/mixtos)
  // =========================================================
  '3_basico::OA 11': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const den = randChoice([2, 3, 4, 5, 6, 8]);
    const num = randInt(1, den - 1);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const correct = `${num}/${den}`;
        return {
          id: qId,
          prompt: `Observa la figura dividida en ${den} partes iguales. ¿Qué fracción representa la parte sombreada?`,
          visualType: 'fraction_bar',
          visualData: { numerator: num, denominator: den },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${den - num}/${den}`, `${den}/${num}`, `${num}/${den + 1}`, `1/${den + 2}`]),
          correctAnswer: correct,
          explanation: `Hay ${num} partes pintadas de un total de ${den} partes iguales: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Representación de Fracciones',
        };
      } else if (sub === 1) {
        const words: Record<number, string> = { 2: 'medio', 3: 'tercio', 4: 'cuarto', 5: 'quinto', 6: 'sexto', 8: 'octavo' };
        const pluralWords: Record<number, string> = { 2: 'medios', 3: 'tercios', 4: 'cuartos', 5: 'quintos', 6: 'sextos', 8: 'octavos' };
        const nTxt = num === 1 ? 'un' : String(num);
        const correct = `${num}/${den}`;
        return {
          id: qId,
          prompt: `¿Cómo se escribe en fracción "${nTxt} ${num === 1 ? words[den] : pluralWords[den]}"?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${den}/${num}`, `${num}/${den + 1}`, `${num + 1}/${den}`, `1/${den + 2}`]),
          correctAnswer: correct,
          explanation: `El numerador es ${num} y el denominador es ${den}: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura de Fracciones',
        };
      } else {
        return {
          id: qId,
          prompt: `En la fracción ${num}/${den}, ¿qué número corresponde al DENOMINADOR?`,
          visualType: 'fraction_bar',
          visualData: { numerator: num, denominator: den },
          questionType: 'numeric',
          correctAnswer: den.toString(),
          explanation: `El denominador está abajo en la fracción y muestra el total de partes iguales (${den}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Partes de la Fracción',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const d1 = randChoice([2, 3, 4, 5, 6]);
        const d2 = d1 + randChoice([1, 2, 3, 4]);
        const n = randInt(1, Math.min(d1 - 1, 2));
        const a = `${n}/${d1}`;
        const b = `${n}/${d2}`;
        return {
          id: qId,
          prompt: `¿Cuál de las siguientes fracciones representa una parte MAYOR del mismo entero: ${a} o ${b}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(a, [b, 'Son exactamente iguales', 'No se puede comparar']),
          correctAnswer: a,
          explanation: `Con igual numerador (${n}), al dividir en menos partes (${d1} < ${d2}) cada trozo es mayor: ${a} > ${b}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Fracciones (Igual Numerador)',
        };
      } else if (sub === 1) {
        const d = randChoice([4, 5, 6, 8, 10, 12]);
        const n1 = randInt(1, d - 2);
        const n2 = randInt(n1 + 1, d - 1);
        const askMin = absV % 8 >= 4;
        const ans = askMin ? `${n1}/${d}` : `${n2}/${d}`;
        const other = askMin ? `${n2}/${d}` : `${n1}/${d}`;
        return {
          id: qId,
          prompt: `Si comparas las fracciones ${n1}/${d} y ${n2}/${d} del mismo entero, ¿cuál es ${askMin ? 'MENOR' : 'MAYOR'}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [other, 'Valen lo mismo', 'Falta información']),
          correctAnswer: ans,
          explanation: `Con igual denominador (${d}), ${askMin ? `${n1} < ${n2}` : `${n2} > ${n1}`}, por lo tanto ${ans} es ${askMin ? 'menor' : 'mayor'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Fracciones (Igual Denominador)',
        };
      } else if (sub === 2) {
        const d = randChoice([3, 4, 5, 6, 8]);
        const n1 = randInt(1, d - 2);
        const n2 = n1 + 1;
        return {
          id: qId,
          prompt: `En una recta numérica del 0 al 1 dividida en ${d} partes iguales, la barra muestra ${n1}/${d}. ¿Cuántos ${d === 3 ? 'tercios' : d === 4 ? 'cuartos' : d === 5 ? 'quintos' : d === 6 ? 'sextos' : 'octavos'} faltan para completar el entero (1)?`,
          visualType: 'fraction_bar',
          visualData: { numerator: n1, denominator: d },
          questionType: 'numeric',
          correctAnswer: String(d - n1),
          explanation: `El entero tiene ${d}/${d}. Como hay ${n1}/${d}, faltan ${d} − ${n1} = ${d - n1} partes (y ${n2}/${d} sería la siguiente marca).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Completar el Entero',
        };
      } else {
        const d = randChoice([4, 6, 8]);
        const halfN = d / 2;
        const smallN = randInt(1, halfN - 1);
        const bigN = randInt(halfN + 1, d - 1);
        const correct = `${bigN}/${d} > 1/2 > ${smallN}/${d}`;
        return {
          id: qId,
          prompt: `Ordena de MAYOR a MENOR las fracciones ${smallN}/${d}, 1/2 y ${bigN}/${d}:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${smallN}/${d} > 1/2 > ${bigN}/${d}`,
            `1/2 > ${bigN}/${d} > ${smallN}/${d}`,
            `${bigN}/${d} > ${smallN}/${d} > 1/2`,
          ]),
          correctAnswer: correct,
          explanation: `Como 1/2 = ${halfN}/${d}, se cumple que ${bigN}/${d} > ${halfN}/${d} > ${smallN}/${d}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ordenar Fracciones',
        };
      }
    } else {
      const sub = absV % 3;
      const name = randChoice(CHILEAN_NAMES);
      const rest = den - num;
      if (sub === 0) {
        const correct = `${rest}/${den}`;
        return {
          id: qId,
          prompt: `${name} dividió una barra de chocolate en ${den} trozos iguales y se comió ${num} trozos. ¿Qué fracción del chocolate quedó sin comer?`,
          visualType: den === 4 || den === 6 || den === 8 ? 'fraction_model' : 'fraction_bar',
          visualData: { numerator: num, denominator: den, variant: den === 4 || den === 6 || den === 8 ? 'chocolate' : 'bar' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${num}/${den}`, `${rest}/${den + 1}`, `1/${den + 2}`, `${den}/${rest}`]),
          correctAnswer: correct,
          explanation: `Quedan ${den} - ${num} = ${rest} trozos de ${den}, es decir ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas con Fracciones',
        };
      } else if (sub === 1) {
        const dA = randChoice([2, 3, 4]);
        const dB = dA + randChoice([2, 3, 4]);
        const name2 = CHILEAN_NAMES[(absV + 1) % CHILEAN_NAMES.length];
        const correct = `${name} (${1}/${dA})`;
        return {
          id: qId,
          prompt: `Dos tortas son del mismo tamaño. ${name} comió 1/${dA} de la primera torta y ${name2} comió 1/${dB} de la segunda. ¿Quién comió una porción MAYOR?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${name2} (1/${dB})`, 'Comieron exactamente lo mismo', 'No se puede saber']),
          correctAnswer: correct,
          explanation: `Al repartir el mismo entero en menos partes (${dA} < ${dB}), cada trozo es más grande: 1/${dA} > 1/${dB}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparar Fracciones Unitarias',
        };
      } else {
        const parts = randChoice([4, 6, 8]);
        const eaten = randInt(1, parts - 2);
        return {
          id: qId,
          prompt: `Una pizza está cortada en ${parts} trozos iguales. Los trozos que quedan en el plato son los ${eaten} mostrados. ¿Cuántos trozos faltan para completar la pizza entera (${parts}/${parts})?`,
          visualType: 'fraction_circle',
          visualData: { numerator: eaten, denominator: parts, variant: 'pizza' },
          questionType: 'numeric',
          correctAnswer: String(parts - eaten),
          explanation: `De ${parts} trozos totales hay ${eaten} en el plato, faltan ${parts} − ${eaten} = ${parts - eaten} trozos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Completar el Entero',
        };
      }
    }
  },

  // =========================================================
  // 4° BÁSICO OA 08: Fracciones den hasta 12 y 100 (equivalencias y representaciones variadas)
  // =========================================================
  '4_basico::OA 08': (level, oa, qId, v) => {
    const absV = Math.abs(v);

    const pickPolygonVariant = (den: number, seed: number): { variant: string; label: string } => {
      if (den === 2) {
        return seed % 2 === 0
          ? { variant: 'triangle', label: 'el triángulo dividido en partes iguales' }
          : { variant: 'square_diagonals', label: 'el cuadrado dividido por su diagonal' };
      }
      if (den === 3) return { variant: 'hexagon', label: 'el hexágono dividido en 3 rombos iguales' };
      if (den === 4) {
        const opts = [
          { variant: 'square_diagonals', label: 'el cuadrado dividido por sus diagonales' },
          { variant: 'triangle', label: 'el triángulo dividido en triángulos iguales' },
          { variant: 'grid', label: 'el cuadrado cuadriculado en partes iguales' },
        ];
        return opts[seed % opts.length];
      }
      if (den === 5) return { variant: 'pentagon', label: 'el pentágono dividido en triángulos iguales' };
      if (den === 6) return { variant: 'hexagon', label: 'el hexágono dividido en triángulos iguales' };
      if (den === 8) return { variant: 'octagon', label: 'el octágono dividido en triángulos iguales' };
      return { variant: 'grid', label: 'la cuadrícula rectangular' };
    };

    const pickDiverseVisual = (
      den: number,
      seed: number
    ): { visualType: 'fraction_circle' | 'fraction_model'; variant: string; desc: string } => {
      const pool: Array<{ visualType: 'fraction_circle' | 'fraction_model'; variant: string; desc: string }> = [
        { visualType: 'fraction_circle', variant: 'circle', desc: 'el círculo dividido en partes iguales' },
        { visualType: 'fraction_circle', variant: 'pizza', desc: 'la pizza dividida en trozos iguales' },
        { visualType: 'fraction_circle', variant: 'pie', desc: 'la tarta dividida en porciones iguales' },
        { visualType: 'fraction_model', variant: 'grid', desc: 'la figura cuadriculada en partes iguales' },
        { visualType: 'fraction_model', variant: 'bar', desc: 'la barra dividida en partes iguales' },
      ];
      if ([2, 3, 4, 5, 6, 8].includes(den)) {
        const poly = pickPolygonVariant(den, seed);
        pool.push({ visualType: 'fraction_model', variant: poly.variant, desc: poly.label });
      }
      if ([4, 6, 8, 10, 12].includes(den)) {
        pool.push({ visualType: 'fraction_model', variant: 'chocolate', desc: 'la tableta de chocolate' });
      }
      if ([2, 3, 4, 5, 6, 8, 10].includes(den)) {
        pool.push({ visualType: 'fraction_model', variant: 'jar', desc: 'la jarra graduada en partes iguales' });
      }
      return pool[seed % pool.length];
    };

    if (level === 'facil') {
      const sub = absV % 8;
      const den = randChoice([2, 3, 4, 5, 6, 8, 10, 12]);
      const num = randInt(1, den - 1);

      if (sub === 0) {
        // Circular everyday/geometric models: pizza, pie, circle
        const circleVariants: Array<{ variant: 'pizza' | 'pie' | 'circle'; prompt: string; noun: string }> = [
          {
            variant: 'pizza',
            prompt: `Observa esta pizza cortada en trozos iguales. ¿Qué fracción de la pizza representan los trozos que están en el plato?`,
            noun: 'trozos',
          },
          {
            variant: 'pie',
            prompt: `Una tarta se dividió en porciones iguales. ¿Qué fracción representa las porciones con relleno rosado?`,
            noun: 'porciones',
          },
          {
            variant: 'circle',
            prompt: `Observa el círculo dividido en partes iguales. ¿Qué fracción corresponde a la parte sombreada?`,
            noun: 'partes',
          },
        ];
        const picked = circleVariants[Math.floor(absV / 7) % circleVariants.length];
        const correct = `${num}/${den}`;
        return {
          id: qId,
          prompt: picked.prompt,
          visualType: 'fraction_circle',
          visualData: { numerator: num, denominator: den, variant: picked.variant },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${den - num}/${den}`, `${num}/${den + 2}`, `${den}/${num}`, `${Math.max(1, num - 1)}/${den + 1}`]),
          correctAnswer: correct,
          explanation: `De un entero dividido en ${den} ${picked.noun} iguales se destacan ${num}: la fracción es ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Representación Circular y Cotidiana',
        };
      } else if (sub === 1) {
        // Geometric polygons divided into congruent parts
        const poly = pickPolygonVariant(den, Math.floor(absV / 7));
        const correct = `${num}/${den}`;
        return {
          id: qId,
          prompt: `Observa ${poly.label}. ¿Qué fracción de la figura completa está sombreada?`,
          visualType: 'fraction_model',
          visualData: { numerator: num, denominator: den, variant: poly.variant },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${den - num}/${den}`, `${num}/${den + 1}`, `${den}/${num}`, `${Math.max(1, num - 1)}/${den + 2}`]),
          correctAnswer: correct,
          explanation: `La figura tiene ${den} partes iguales y ${num} están sombreadas: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Representación en Figuras Geométricas',
        };
      } else if (sub === 2) {
        // Chocolate bar or 2D rectangular grid
        const gridDen = randChoice([4, 6, 8, 10, 12]);
        const gridNum = randInt(1, gridDen - 1);
        const isChoc = Math.floor(absV / 7) % 2 === 0;
        const correct = `${gridNum}/${gridDen}`;
        return {
          id: qId,
          prompt: isChoc
            ? `Esta tableta de chocolate está marcada en cuadritos iguales. ¿Qué fracción de la tableta representan los trozos de chocolate?`
            : `Observa la cuadrícula rectangular formada por partes iguales. ¿Qué fracción está pintada?`,
          visualType: 'fraction_model',
          visualData: { numerator: gridNum, denominator: gridDen, variant: isChoc ? 'chocolate' : 'grid' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${gridDen - gridNum}/${gridDen}`, `${gridNum}/${gridDen + 2}`, `${gridDen}/${gridNum}`, `${Math.max(1, gridNum - 1)}/${gridDen + 1}`]),
          correctAnswer: correct,
          explanation: `Hay ${gridNum} cuadritos destacados de un total de ${gridDen} cuadritos iguales: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: isChoc ? 'Nivel 1: Chocolate en Cuadritos' : 'Nivel 1: Cuadrícula Rectangular',
        };
      } else if (sub === 3) {
        // Everyday graduated measuring jar
        const jarDen = randChoice([2, 3, 4, 5, 6, 8, 10]);
        const jarNum = randInt(1, jarDen - 1);
        const isOrangeJuice = Math.floor(absV / 7) % 2 === 0;
        const correct = `${jarNum}/${jarDen}`;
        return {
          id: qId,
          prompt: `Observa las marcas de esta jarra graduada en partes iguales. ¿Qué fracción de la capacidad total está llena de ${isOrangeJuice ? 'jugo' : 'agua'}?`,
          visualType: 'fraction_model',
          visualData: {
            numerator: jarNum,
            denominator: jarDen,
            variant: 'jar',
            fillColor: isOrangeJuice ? '#fb923c' : '#38bdf8',
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${jarDen - jarNum}/${jarDen}`, `${jarNum}/${jarDen + 1}`, `${jarDen}/${jarNum}`, `${Math.max(1, jarNum - 1)}/${jarDen + 2}`]),
          correctAnswer: correct,
          explanation: `La jarra está dividida en ${jarDen} niveles iguales y el líquido llega hasta ${jarNum} partes: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Recipientes Graduados',
        };
      } else if (sub === 4) {
        // Discrete everyday collection / set of objects
        const setDen = randChoice([3, 4, 5, 6, 8, 10, 12]);
        const setNum = randInt(1, setDen - 1);
        const obj = CONCRETE_OBJECTS[(absV + 2) % CONCRETE_OBJECTS.length];
        const correct = `${setNum}/${setDen}`;
        return {
          id: qId,
          prompt: `Observa esta colección de ${obj.plural}. ¿Qué fracción del grupo total aparece pintada a color?`,
          visualType: 'fraction_model',
          visualData: {
            numerator: setNum,
            denominator: setDen,
            variant: 'set',
            item: obj.item,
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${setDen - setNum}/${setDen}`, `${setNum}/${setDen + 1}`, `${setDen}/${setNum}`, `${Math.max(1, setNum - 1)}/${setDen + 2}`]),
          correctAnswer: correct,
          explanation: `Del grupo de ${setDen} ${obj.plural}, hay ${setNum} a color: la fracción es ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Fracción de una Colección',
        };
      } else if (sub === 5) {
        // Complementary (unshaded) fraction across diverse shapes
        const vis = pickDiverseVisual(den, Math.floor(absV / 7) + 2);
        const rest = den - num;
        const correct = `${rest}/${den}`;
        return {
          id: qId,
          prompt: `Observa ${vis.desc}. ¿Qué fracción representa la parte SIN pintar (blanca o vacía)?`,
          visualType: vis.visualType,
          visualData: { numerator: num, denominator: den, variant: vis.variant },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${num}/${den}`, `${rest}/${den + 2}`, `${den}/${rest}`, `${Math.max(1, rest - 1)}/${den + 1}`]),
          correctAnswer: correct,
          explanation: `De ${den} partes iguales, ${num} están ocupadas y quedan ${den} − ${num} = ${rest} partes sin pintar: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Fracción Complementaria',
        };
      } else if (sub === 6) {
        // Visual 10x10 Hundredths Grid
        const cents = randInt(12, 88);
        const correct = `${cents}/100`;
        return {
          id: qId,
          prompt: `Observa la cuadrícula de 100 cuadritos iguales. ¿Qué fracción representa la parte sombreada?`,
          visualType: 'fraction_model',
          visualData: { numerator: cents, denominator: 100, variant: 'hundred_grid' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${cents}/10`, `100/${cents}`, `${100 - cents}/100`, `${cents}/1000`]),
          correctAnswer: correct,
          explanation: `En la cuadrícula de 100 cuadritos hay ${cents} sombreados: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Cuadrícula de Centésimos (100)',
        };
      } else {
        // Common everyday pictorial equivalences in Nivel 1
        const commonEq = [
          { n1: 1, d1: 2, v1: 'circle', n2: 2, d2: 4, v2: 'square_diagonals' },
          { n1: 1, d1: 2, v1: 'pizza', n2: 3, d2: 6, v2: 'hexagon' },
          { n1: 1, d1: 2, v1: 'pie', n2: 4, d2: 8, v2: 'chocolate' },
          { n1: 1, d1: 3, v1: 'circle', n2: 2, d2: 6, v2: 'hexagon' },
          { n1: 1, d1: 4, v1: 'square_diagonals', n2: 2, d2: 8, v2: 'pizza' },
          { n1: 3, d1: 4, v1: 'pie', n2: 6, d2: 8, v2: 'chocolate' },
          { n1: 1, d1: 5, v1: 'pentagon', n2: 2, d2: 10, v2: 'grid' },
        ];
        const pair = commonEq[Math.floor(absV / 8) % commonEq.length];
        const correct = `${pair.n2}/${pair.d2}`;
        return {
          id: qId,
          prompt: `La Figura A y la Figura B muestran la misma parte del entero. Si la Figura A es ${pair.n1}/${pair.d1}, ¿qué fracción representa la Figura B?`,
          visualType: 'fraction_model',
          visualData: {
            numerator: pair.n1,
            denominator: pair.d1,
            variant: pair.v1,
            label: `Figura A (${pair.n1}/${pair.d1})`,
            secondary: {
              numerator: pair.n2,
              denominator: pair.d2,
              variant: pair.v2,
              label: 'Figura B (?)',
            },
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${pair.n2 + 1}/${pair.d2}`,
            `${pair.d2}/${pair.n2}`,
            `${pair.n1}/${pair.d2}`,
            `${pair.n2}/${pair.d1}`,
          ]),
          correctAnswer: correct,
          explanation: `La Figura B está dividida en ${pair.d2} partes iguales y tiene ${pair.n2} pintadas: ${correct}, equivalente a ${pair.n1}/${pair.d1}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Equivalencia Pictórica Básica',
        };
      }
    } else if (level === 'medio') {
      const bases = [
        { n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 }, { n: 1, d: 4 }, { n: 3, d: 4 },
        { n: 1, d: 5 }, { n: 2, d: 5 }, { n: 3, d: 5 }, { n: 4, d: 5 },
        { n: 1, d: 6 }, { n: 5, d: 6 }, { n: 1, d: 10 }, { n: 3, d: 10 }, { n: 7, d: 10 },
      ];
      const b = bases[Math.floor(absV / 5) % bases.length];
      const sub = absV % 5;
      const k = randChoice([2, 3, 4, 5, 10]);

      if (sub === 0) {
        const vis = pickDiverseVisual(b.d, absV);
        const correct = `${b.n * k}/${b.d * k}`;
        const hideNumericPrompt = Math.floor(absV / 5) % 2 === 0;
        return {
          id: qId,
          prompt: hideNumericPrompt
            ? `Observa la parte destacada en ${vis.desc}. ¿Cuál de las siguientes fracciones es EQUIVALENTE a la representada en el dibujo?`
            : `Observa la fracción representada en ${vis.desc} (${b.n}/${b.d}). ¿Qué otra fracción es EQUIVALENTE a ella?`,
          visualType: vis.visualType,
          visualData: { numerator: b.n, denominator: b.d, variant: vis.variant },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${b.n + k}/${b.d + k}`, `${b.n * k + 1}/${b.d * k}`, `${b.n * k}/${b.d}`, `${b.d * k}/${b.n * k}`]),
          correctAnswer: correct,
          explanation: `El dibujo representa ${b.n}/${b.d}. Al amplificar numerador y denominador por ${k} se obtiene la fracción equivalente ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Fracciones Equivalentes',
        };
      } else if (sub === 1) {
        // Side-by-side pictorial equivalence across two different representations
        const eqPairs = [
          { n1: 1, d1: 2, v1: 'circle', n2: 3, d2: 6, v2: 'hexagon' },
          { n1: 1, d1: 2, v1: 'pizza', n2: 2, d2: 4, v2: 'square_diagonals' },
          { n1: 1, d1: 3, v1: 'circle', n2: 2, d2: 6, v2: 'hexagon' },
          { n1: 2, d1: 3, v1: 'pie', n2: 4, d2: 6, v2: 'chocolate' },
          { n1: 1, d1: 4, v1: 'square_diagonals', n2: 2, d2: 8, v2: 'octagon' },
          { n1: 3, d1: 4, v1: 'pie', n2: 6, d2: 8, v2: 'grid' },
          { n1: 2, d1: 5, v1: 'pentagon', n2: 4, d2: 10, v2: 'chocolate' },
          { n1: 1, d1: 4, v1: 'jar', n2: 3, d2: 12, v2: 'grid' },
          { n1: 1, d1: 2, v1: 'triangle', n2: 4, d2: 8, v2: 'pizza' },
        ];
        const pair = eqPairs[absV % eqPairs.length];
        const correct = `${pair.n1}/${pair.d1} = ${pair.n2}/${pair.d2}`;
        return {
          id: qId,
          prompt: `Observa ambas representaciones distintas del mismo entero. ¿Qué equivalencia de fracciones muestran la Figura A y la Figura B?`,
          visualType: 'fraction_model',
          visualData: {
            numerator: pair.n1,
            denominator: pair.d1,
            variant: pair.v1,
            label: 'Figura A',
            secondary: {
              numerator: pair.n2,
              denominator: pair.d2,
              variant: pair.v2,
              label: 'Figura B',
            },
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${pair.n1}/${pair.d1} = ${pair.n2 + 1}/${pair.d2}`,
            `${pair.d1}/${pair.n1} = ${pair.n2}/${pair.d2}`,
            `${pair.n1}/${pair.d2} = ${pair.n2}/${pair.d1}`,
          ]),
          correctAnswer: correct,
          explanation: `La Figura A representa ${pair.n1}/${pair.d1} y la Figura B representa ${pair.n2}/${pair.d2}. Ambas cubren exactamente la misma porción del entero: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Equivalencia en Distintas Figuras',
        };
      } else if (sub === 2) {
        const bigN = b.n * k;
        const bigD = b.d * k;
        const vis = pickDiverseVisual(b.d, absV + 1);
        return {
          id: qId,
          prompt: `Completa la equivalencia encontrando el numerador faltante (?): ${b.n}/${b.d} = ?/${bigD}`,
          visualType: vis.visualType,
          visualData: { numerator: b.n, denominator: b.d, variant: vis.variant },
          questionType: 'numeric',
          correctAnswer: String(bigN),
          explanation: `Como el denominador se multiplicó por ${k} (${b.d} × ${k} = ${bigD}), multiplicamos ${b.n} × ${k} = ${bigN}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Amplificación de Fracciones',
        };
      } else if (sub === 3) {
        const smallK = 2;
        const useVisual = b.d * smallK <= 12;
        const actualK = useVisual ? smallK : k;
        const bigN = b.n * actualK;
        const bigD = b.d * actualK;
        const correct = `${b.n}/${b.d}`;
        const vis = useVisual ? pickDiverseVisual(bigD, absV + 3) : null;
        return {
          id: qId,
          prompt: `Al simplificar al máximo la fracción ${bigN}/${bigD}, ¿qué fracción irreductible equivalente se obtiene?`,
          visualType: vis ? vis.visualType : 'none',
          visualData: vis ? { numerator: bigN, denominator: bigD, variant: vis.variant } : undefined,
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${b.n + 1}/${b.d}`, `${b.n}/${b.d + 1}`, `${b.d}/${b.n}`, `1/${b.d + 2}`]),
          correctAnswer: correct,
          explanation: `Dividiendo numerador y denominador entre ${actualK} resulta ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Simplificación de Fracciones',
        };
      } else {
        const vis = pickDiverseVisual(b.d, absV + 4);
        const eqN = b.n * k;
        const eqD = b.d * k;
        const correct = `${b.n}/${b.d} y ${eqN}/${eqD}`;
        return {
          id: qId,
          prompt: `¿Cuál de las siguientes parejas de fracciones son EQUIVALENTES?`,
          visualType: vis.visualType,
          visualData: { numerator: b.n, denominator: b.d, variant: vis.variant },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${b.n}/${b.d} y ${b.n + k}/${b.d + k}`,
            `${b.n}/${b.d} y ${eqN}/${b.d}`,
            `${b.n}/${b.d} y ${b.n}/${eqD}`,
          ]),
          correctAnswer: correct,
          explanation: `Al multiplicar numerador y denominador por el mismo número (${k}), ${b.n}/${b.d} = ${eqN}/${eqD}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Parejas Equivalentes',
        };
      }
    } else {
      const sub = absV % 5;
      const mult = randInt(2, 6);
      const d = randChoice([4, 5, 6, 8, 10]);
      const n = randInt(1, d - 1);
      const name1 = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
      const name2 = CHILEAN_NAMES[(absV + 2) % CHILEAN_NAMES.length];

      if (sub === 0) {
        const total = d * mult;
        const ans = n * mult;
        return {
          id: qId,
          prompt: `En una caja hay ${total} lápices en total. Si ${n}/${d} de los lápices son de color azul, ¿cuántos lápices azules hay?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `Dividimos ${total} ÷ ${d} = ${mult} y multiplicamos por ${n}: ${mult} × ${n} = ${ans} lápices.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Fracción de un Grupo',
        };
      } else if (sub === 1) {
        const eqPairs = [
          { n1: 1, d1: 2, v1: 'circle', n2: 3, d2: 6, v2: 'chocolate' },
          { n1: 1, d1: 3, v1: 'pie', n2: 2, d2: 6, v2: 'hexagon' },
          { n1: 3, d1: 4, v1: 'pizza', n2: 6, d2: 8, v2: 'chocolate' },
          { n1: 2, d1: 5, v1: 'pentagon', n2: 4, d2: 10, v2: 'jar' },
          { n1: 1, d1: 4, v1: 'square_diagonals', n2: 3, d2: 12, v2: 'grid' },
        ];
        const pair = eqPairs[absV % eqPairs.length];
        return {
          id: qId,
          prompt: `${name1} y ${name2} representaron la fracción de su colación o cartulina en estas dos figuras del mismo entero. ¿Cuál afirmación es verdadera?`,
          visualType: 'fraction_model',
          visualData: {
            numerator: pair.n1,
            denominator: pair.d1,
            variant: pair.v1,
            label: name1,
            secondary: {
              numerator: pair.n2,
              denominator: pair.d2,
              variant: pair.v2,
              label: name2,
            },
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Ambos representaron exactamente la misma fracción', [
            `${name1} representó una fracción mayor`,
            `${name2} representó una fracción mayor`,
            'No se pueden comparar ambas figuras',
          ]),
          correctAnswer: 'Ambos representaron exactamente la misma fracción',
          explanation: `${name1} mostró ${pair.n1}/${pair.d1} y ${name2} mostró ${pair.n2}/${pair.d2}; son fracciones equivalentes que cubren la misma parte del entero.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Equivalencia en Contexto Cotidiano',
        };
      } else if (sub === 2) {
        const pct = randChoice([18, 25, 34, 42, 60, 75]);
        return {
          id: qId,
          prompt: `En un mural de 100 azulejos iguales se pintaron los cuadritos sombreados. ¿Cuántos azulejos faltan por pintar?`,
          visualType: 'fraction_model',
          visualData: { numerator: pct, denominator: 100, variant: 'hundred_grid' },
          questionType: 'numeric',
          correctAnswer: String(100 - pct),
          explanation: `En la cuadrícula de 100 hay ${pct} pintados, por lo que faltan 100 − ${pct} = ${100 - pct} azulejos por pintar.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas con Centésimos (100)',
        };
      } else if (sub === 3) {
        const jarDen = randChoice([4, 5, 6, 8, 10]);
        const jarNum = randInt(1, jarDen - 1);
        const rest = jarDen - jarNum;
        const correct = `${rest}/${jarDen}`;
        return {
          id: qId,
          prompt: `Esta jarra graduada contiene jugo de naranja hasta la marca que ves. ¿Qué fracción de la jarra falta por llenar para completarla?`,
          visualType: 'fraction_model',
          visualData: { numerator: jarNum, denominator: jarDen, variant: 'jar', fillColor: '#fb923c' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${jarNum}/${jarDen}`, `${rest}/${jarDen + 1}`, `${jarDen}/${rest}`, `1/${jarDen}`]),
          correctAnswer: correct,
          explanation: `La jarra está llena hasta ${jarNum}/${jarDen}, así que faltan ${jarDen} − ${jarNum} = ${rest} partes de ${jarDen}: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas con Recipientes',
        };
      } else {
        const pDen = randChoice([4, 6, 8]);
        const pLeft = randInt(1, pDen - 1);
        const pEaten = pDen - pLeft;
        const correct = `${pEaten}/${pDen}`;
        return {
          id: qId,
          prompt: `Después de una reunión familiar, en el plato quedaron los trozos de pizza que se muestran. Si todos los trozos eran iguales, ¿qué fracción de la pizza YA se comieron?`,
          visualType: 'fraction_circle',
          visualData: { numerator: pLeft, denominator: pDen, variant: 'pizza' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${pLeft}/${pDen}`, `${pEaten}/${pDen + 2}`, `${pDen}/${pEaten}`, `${Math.max(1, pEaten - 1)}/${pDen + 1}`]),
          correctAnswer: correct,
          explanation: `La pizza tenía ${pDen} trozos iguales y quedaron ${pLeft} en el plato, así que ya se comieron ${pDen} − ${pLeft} = ${pEaten} trozos (${correct}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas Cotidianos',
        };
      }
    }
  },

  // =========================================================
  // 4° BÁSICO OA 09: Adición y sustracción fracciones igual denominador
  // =========================================================
  '4_basico::OA 09': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const den = randChoice([3, 4, 5, 6, 8, 10, 12]);
    const sub = absV % 3;
    if (level === 'facil') {
      if (sub === 0) {
        const a = randInt(1, den - 2);
        const b = randInt(1, den - a);
        const correct = `${a + b}/${den}`;
        return {
          id: qId,
          prompt: `Calcula la adición de fracciones con igual denominador:`,
          context: `${a}/${den} + ${b}/${den} = ?`,
          visualType: 'fraction_bar',
          visualData: { numerator: a + b, denominator: den },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${a + b}/${den * 2}`, `${a + b + 1}/${den}`, `${Math.max(1, a + b - 1)}/${den}`], ['3/4', '5/8', '2/7', '4/9']),
          correctAnswer: correct,
          explanation: `Se suman los numeradores (${a} + ${b} = ${a + b}) y se conserva el denominador (${den}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición Igual Denominador',
        };
      } else if (sub === 1) {
        const a = randInt(3, den);
        const b = randInt(1, a - 1);
        const correct = `${a - b}/${den}`;
        return {
          id: qId,
          prompt: `Resuelve la sustracción manteniendo el denominador común:`,
          context: `${a}/${den} - ${b}/${den} = ?`,
          visualType: 'fraction_bar',
          visualData: { numerator: a - b, denominator: den },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${a - b}/${den * 2}`, `${a + b}/${den}`, `${Math.max(1, a - b - 1)}/${den}`, `${a - b + 1}/${den}`], ['3/4', '5/8', '2/7', '4/9']),
          correctAnswer: correct,
          explanation: `Se restan los numeradores (${a} - ${b} = ${a - b}) y se mantiene el denominador (${den}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Sustracción Igual Denominador',
        };
      } else {
        const a = randInt(1, den - 1);
        const correct = `${den - a}/${den}`;
        return {
          id: qId,
          prompt: `¿Cuánto falta a ${a}/${den} para completar exactamente 1 entero?`,
          visualType: 'fraction_bar',
          visualData: { numerator: a, denominator: den },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${a}/${den}`, `${den - a}/${den * 2}`, `${den}/${den - a}`], ['3/4', '5/8', '2/7']),
          correctAnswer: correct,
          explanation: `${den}/${den} − ${a}/${den} = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Completar la Unidad',
        };
      }
    } else if (level === 'medio') {
      const a = randInt(1, den - 2);
      const b = randInt(1, den - a);
      const sum = a + b;
      if (sub === 0) {
        const correct = `${b}/${den}`;
        return {
          id: qId,
          prompt: `¿Qué fracción falta en [ ? ] para completar la adición?`,
          context: `${a}/${den} + [ ? ] = ${sum}/${den}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${b}/${den * 2}`, `${sum}/${den}`, `${b + 1}/${den}`, `${Math.max(1, b - 1)}/${den}`], ['3/4', '5/8', '2/7', '4/9']),
          correctAnswer: correct,
          explanation: `${sum}/${den} - ${a}/${den} = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Término Faltante en Adición',
        };
      } else if (sub === 1) {
        const correct = `${a}/${den}`;
        return {
          id: qId,
          prompt: `Encuentra el sustraendo faltante en [ ? ] para que se cumpla la resta:`,
          context: `${sum}/${den} - [ ? ] = ${b}/${den}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${a}/${den * 2}`, `${sum}/${den}`, `${a + 1}/${den}`], ['3/4', '5/8', '2/7']),
          correctAnswer: correct,
          explanation: `${sum}/${den} − ${b}/${den} = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Término Faltante en Resta',
        };
      } else {
        const d3 = randChoice([5, 6, 8, 10, 12]);
        const x1 = randInt(2, d3 - 2);
        const x2 = randInt(1, d3 - x1);
        const x3 = randInt(1, x1 + x2 - 1);
        const ansNum = x1 + x2 - x3;
        const correct = `${ansNum}/${d3}`;
        return {
          id: qId,
          prompt: `Calcula la operación combinada de tres fracciones con igual denominador:`,
          context: `${x1}/${d3} + ${x2}/${d3} - ${x3}/${d3} = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${ansNum}/${d3 * 3}`, `${ansNum + 1}/${d3}`, `${x1 + x2 + x3}/${d3}`], ['3/4', '5/8', '2/7']),
          correctAnswer: correct,
          explanation: `(${x1} + ${x2} − ${x3})/${d3} = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Suma y Resta Combinada',
        };
      }
    } else {
      const name = randChoice(CHILEAN_NAMES);
      const a = randInt(1, den - 2);
      const b = randInt(1, den - a);
      const total = a + b;
      if (sub === 0) {
        const ans = `${b}/${den}`;
        return {
          id: qId,
          prompt: `Una jarra tenía ${total}/${den} litros de agua. Si ${name} ocupó ${a}/${den} litros para regar, ¿qué fracción de litro quedó?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [`${total}/${den * 2}`, `${a}/${den}`, `${total + 1}/${den}`, `${Math.max(1, b - 1)}/${den}`], ['3/4', '5/8', '2/7', '4/9']),
          correctAnswer: ans,
          explanation: `${total}/${den} - ${a}/${den} = ${b}/${den}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas de Sustracción',
        };
      } else if (sub === 1) {
        const ans = `${total}/${den}`;
        return {
          id: qId,
          prompt: `${name} pintó ${a}/${den} de un muro en la mañana y ${b}/${den} en la tarde. ¿Qué fracción del muro pintó en total?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [`${total}/${den * 2}`, `${a}/${den}`, `${total + 1}/${den}`, `${Math.max(1, b - 1)}/${den}`], ['3/4', '5/8', '2/7', '4/9']),
          correctAnswer: ans,
          explanation: `${a}/${den} + ${b}/${den} = ${total}/${den}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas de Adición',
        };
      } else {
        const dBig = randChoice([6, 8, 10, 12]);
        const p1 = randInt(1, Math.floor(dBig / 2) - 1);
        const p2 = randInt(1, Math.floor(dBig / 2) - 1);
        const rem = dBig - p1 - p2;
        const correct = `${rem}/${dBig}`;
        return {
          id: qId,
          prompt: `De una torta completa, ${name} comió ${p1}/${dBig} y su hermana comió ${p2}/${dBig}. ¿Qué fracción de la torta quedó sin comer?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${p1 + p2}/${dBig}`, `${rem}/${dBig * 2}`, `${Math.max(1, rem - 1)}/${dBig}`], ['3/4', '5/8', '2/7']),
          correctAnswer: correct,
          explanation: `${dBig}/${dBig} − ${p1}/${dBig} − ${p2}/${dBig} = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas desde el Entero',
        };
      }
    }
  },

  // =========================================================
  // 6° BÁSICO OA 03: Razones de manera concreta, pictórica y simbólica
  // 10 arquetipos en Nivel 1, 10 en Nivel 2 y 12 en Nivel 3
  // =========================================================
  '6_basico::OA 03': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const coprimePairs: [number, number][] = [
      [2, 3], [3, 4], [2, 5], [3, 5], [4, 5],
      [3, 7], [4, 7], [5, 6], [5, 7], [2, 7],
      [3, 8], [5, 8],
    ];
    const [a, b] = coprimePairs[(absV + randInt(0, 2)) % coprimePairs.length];
    const name = randChoice(CHILEAN_NAMES);
    const factor = randInt(2, 8);

    if (level === 'facil') {
      const sub = absV % 10;
      if (sub === 0) {
        const contexts = [
          { aLabel: 'niños', bLabel: 'niñas', place: 'una sala de clases' },
          { aLabel: 'lápices rojos', bLabel: 'lápices azules', place: 'un estuche' },
          { aLabel: 'gatos', bLabel: 'perros', place: 'una campaña de adopción' },
          { aLabel: 'manzanas', bLabel: 'naranjas', place: 'una bandeja de colación' },
        ];
        const ctx = contexts[Math.floor(absV / 10) % contexts.length];
        const correct = `${a}:${b}`;
        return {
          id: qId,
          prompt: `En ${ctx.place} hay ${a} ${ctx.aLabel} por cada ${b} ${ctx.bLabel}. ¿Cuál es la razón entre ${ctx.aLabel} y ${ctx.bLabel}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${b}:${a}`, `${a}:${a + b}`, `${a + b}:${b}`, `${a + 1}:${b}`]),
          correctAnswer: correct,
          explanation: `Se comparan en el orden solicitado (${ctx.aLabel} primero y ${ctx.bLabel} después): ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Escritura Simbólica',
        };
      } else if (sub === 1) {
        const correct = `${a} es a ${b}`;
        return {
          id: qId,
          prompt: `¿Cómo se lee correctamente la razón ${a}:${b}?`,
          context: `${a}:${b}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${b} es a ${a}`,
            `${a} es a ${a + b}`,
            `${a} más ${b}`,
          ]),
          correctAnswer: correct,
          explanation: `El signo ":" se lee "es a", respetando el orden antecedente (${a}) y consecuente (${b}): "${correct}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura de Razones',
        };
      } else if (sub === 2) {
        const total = a + b;
        const correct = `${a}:${b}`;
        return {
          id: qId,
          prompt: `Observa la barra dividida en partes iguales. ¿Cuál es la razón entre las partes SOMBREADAS y las partes SIN SOMBREAR?`,
          visualType: 'fraction_bar',
          visualData: { numerator: a, denominator: total },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${b}:${a}`, `${a}:${total}`, `${b}:${total}`, `${total}:${a}`]),
          correctAnswer: correct,
          explanation: `Hay ${a} partes sombreadas y ${b} partes sin sombrear. La razón parte a parte es ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Razón Pictórica',
        };
      } else if (sub === 3) {
        const total = a + b;
        const correct = `${a}:${total}`;
        return {
          id: qId,
          prompt: `En una caja hay ${a} fichas verdes y ${b} fichas amarillas. ¿Cuál es la razón entre las fichas verdes y el TOTAL de fichas?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${a}:${b}`, `${b}:${total}`, `${total}:${a}`, `${b}:${a}`]),
          correctAnswer: correct,
          explanation: `El total es ${a} + ${b} = ${total}. Luego, verdes respecto al total es ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Razón Parte-Todo',
        };
      } else if (sub === 4) {
        const k = randInt(2, 5);
        const correct = `${a * k}:${b * k}`;
        return {
          id: qId,
          prompt: `¿Cuál de las siguientes razones es EQUIVALENTE a ${a}:${b}?`,
          context: `${a}:${b}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${a * k}:${b}`, `${a + k}:${b + k}`, `${b * k}:${a * k}`, `${a}:${b * k}`]),
          correctAnswer: correct,
          explanation: `Amplificando ambos términos por ${k}: (${a}×${k}) : (${b}×${k}) = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Razones Equivalentes',
        };
      } else if (sub === 5) {
        const k = randInt(2, 5);
        const bigA = a * k;
        const bigB = b * k;
        const correct = `${a}:${b}`;
        return {
          id: qId,
          prompt: `Al simplificar al máximo la razón ${bigA}:${bigB}, ¿qué razón irreductible se obtiene?`,
          context: `${bigA}:${bigB}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${b}:${a}`, `${a + 1}:${b}`, `${a}:${b + 1}`, `${bigA}:${b}`]),
          correctAnswer: correct,
          explanation: `Dividiendo ambos términos por ${k}: ${bigA}÷${k} : ${bigB}÷${k} = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Simplificación de Razones',
        };
      } else if (sub === 6) {
        const total = a + b;
        const correct = `${a}:${total}`;
        return {
          id: qId,
          prompt: `Observa la barra pictórica. ¿Cuál es la razón entre las partes SOMBREADAS y el TOTAL de partes de la barra?`,
          visualType: 'fraction_bar',
          visualData: { numerator: a, denominator: total },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${a}:${b}`, `${b}:${total}`, `${b}:${a}`, `${total}:${a}`]),
          correctAnswer: correct,
          explanation: `La barra tiene ${total} partes en total y ${a} sombreadas, por eso la razón parte-todo es ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Pictórica Parte-Todo',
        };
      } else if (sub === 7) {
        const k = randInt(2, 4);
        const ans = b * k;
        return {
          id: qId,
          prompt: `Completa la equivalencia escribiendo el número que falta en [ ? ]:`,
          context: `${a} : ${b} = ${a * k} : [ ? ]`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `${a} se multiplicó por ${k} para obtener ${a * k}; entonces ${b} × ${k} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Completar Equivalencia',
        };
      } else if (sub === 8) {
        const k = randInt(2, 4);
        const correct = `${a * k} cuadernos y ${b * k} gomas`;
        return {
          id: qId,
          prompt: `¿Qué pareja de útiles escolares mantiene exactamente la razón ${a}:${b} (cuadernos a gomas)?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${a + k} cuadernos y ${b + k} gomas`,
            `${b * k} cuadernos y ${a * k} gomas`,
            `${a * k} cuadernos y ${b} gomas`,
          ]),
          correctAnswer: correct,
          explanation: `Multiplicando por ${k} ambos términos: ${a * k} cuadernos y ${b * k} gomas conserva la razón ${a}:${b}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reconocer Razón Concreta',
        };
      } else {
        const val = randInt(2, 9);
        const denom = randInt(2, 8);
        const numer = val * denom;
        return {
          id: qId,
          prompt: `El valor numérico de una razón se calcula dividiendo el antecedente por el consecuente. ¿Cuál es el valor de la razón ${numer}:${denom}?`,
          context: `${numer} ÷ ${denom} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(val),
          explanation: `Valor de la razón = ${numer} ÷ ${denom} = ${val}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Valor de la Razón',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 10;
      if (sub === 0) {
        const aExt = a * factor;
        const bExt = b * factor;
        return {
          id: qId,
          prompt: `Encuentra el valor de x para que ambas razones sean equivalentes:`,
          context: `${a} : ${b} = ${aExt} : x`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(bExt),
          explanation: `Como ${a} × ${factor} = ${aExt}, multiplicamos ${b} × ${factor} = ${bExt}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Término Faltante',
        };
      } else if (sub === 1) {
        const aExt = a * factor;
        const bExt = b * factor;
        return {
          id: qId,
          prompt: `Determina el valor del antecedente desconocido (m) en la equivalencia:`,
          context: `m : ${bExt} = ${a} : ${b}`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(aExt),
          explanation: `Como ${b} × ${factor} = ${bExt}, el antecedente es ${a} × ${factor} = ${aExt}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Antecedente Faltante',
        };
      } else if (sub === 2) {
        const unit = randChoice([250, 350, 450, 600, 750, 900]);
        const qty = randInt(3, 8);
        return {
          id: qId,
          prompt: `Si ${qty} cuadernos iguales cuestan en total ${formatCLP(qty * unit)}, ¿cuál es el precio por cada 1 cuaderno (razón unitaria)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(unit),
          explanation: `Dividimos el total por la cantidad: ${formatCLP(qty * unit)} ÷ ${qty} = ${formatCLP(unit)} por unidad.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Razón Unitaria',
        };
      } else if (sub === 3) {
        const kTarget = randInt(4, 9);
        return {
          id: qId,
          prompt: `Observa la tabla de razones equivalentes. ¿Qué número completa correctamente la casilla "?"?`,
          visualType: 'table_data',
          visualData: {
            title: 'Tabla de Razones Equivalentes',
            headers: ['Cantidad', String(a), String(a * 2), String(a * 3), String(a * kTarget)],
            rows: [['Costo ($)', String(b * 100), String(b * 200), String(b * 300), '?']],
          },
          questionType: 'numeric',
          correctAnswer: String(b * kTarget * 100),
          explanation: `La razón es ${a} unidades cada $${b * 100}. Para ${a * kTarget} (${kTarget} veces), son $${b * 100} × ${kTarget} = $${b * kTarget * 100}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Tablas de Razones',
        };
      } else if (sub === 4) {
        const k = randInt(3, 9);
        const totalSum = (a + b) * k;
        const smallVal = Math.min(a, b) * k;
        const largeVal = Math.max(a, b) * k;
        const askMin = absV % 2 === 0;
        const ans = askMin ? smallVal : largeVal;
        return {
          id: qId,
          prompt: `Dos números están en la razón ${a}:${b} y su suma total es ${totalSum}. ¿Cuál es el valor del número ${askMin ? 'MENOR' : 'MAYOR'}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `En total hay ${a} + ${b} = ${a + b} partes. Cada parte vale ${totalSum} ÷ ${a + b} = ${k}. El número ${askMin ? 'menor' : 'mayor'} vale ${askMin ? Math.min(a, b) : Math.max(a, b)} × ${k} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Razón y Suma Total',
        };
      } else if (sub === 5) {
        const c1 = randInt(2, 4);
        const l1 = randInt(4, 7);
        const c2 = c1 + 1;
        const l2 = l1;
        const correct = `Mezcla B (${c2} cucharadas en ${l2} litros)`;
        return {
          id: qId,
          prompt: `Para preparar cacao, la Mezcla A usa ${c1} cucharadas por cada ${l1} litros de leche, y la Mezcla B usa ${c2} cucharadas por cada ${l2} litros de leche. ¿Cuál queda más concentrada de cacao?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `Mezcla A (${c1} cucharadas en ${l1} litros)`,
            'Ambas tienen exactamente la misma concentración',
            'No se pueden comparar con esos datos',
          ]),
          correctAnswer: correct,
          explanation: `A igual cantidad de leche (${l1} L), la Mezcla B lleva más cacao (${c2} > ${c1}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación de Razones',
        };
      } else if (sub === 6) {
        const totalParts = a + b;
        const unitVal = randInt(3, 9);
        const totalUnits = totalParts * unitVal;
        return {
          id: qId,
          prompt: `La barra muestra las partes en la razón ${a}:${b}. Si cada parte sombreada equivale a ${unitVal} estudiantes, ¿cuántos estudiantes representan TODAS las partes de la barra juntas?`,
          visualType: 'fraction_bar',
          visualData: { numerator: a, denominator: totalParts },
          questionType: 'numeric',
          correctAnswer: String(totalUnits),
          explanation: `La barra tiene ${a} + ${b} = ${totalParts} partes iguales. Multiplicamos ${totalParts} × ${unitVal} = ${totalUnits} estudiantes.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Pictórico a Cantidad',
        };
      } else if (sub === 7) {
        const speed = randInt(4, 9) * 10;
        const hrs = randInt(2, 6);
        return {
          id: qId,
          prompt: `Un bus avanza manteniendo una razón constante de ${speed} km por cada 1 hora. ¿Cuántos kilómetros recorrerá en ${hrs} horas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(speed * hrs),
          explanation: `${speed} km/h × ${hrs} h = ${speed * hrs} km.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Razón Constante',
        };
      } else if (sub === 8) {
        const aExt = a * factor;
        const bExt = b * factor;
        return {
          id: qId,
          prompt: `En un taller artístico, la razón entre pinceles y frascos de témpera es ${a}:${b}. Si hay ${aExt} pinceles, ¿cuántos frascos de témpera hay?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(bExt),
          explanation: `Como ${aExt} = ${a} × ${factor}, los frascos de témpera son ${b} × ${factor} = ${bExt}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Aplicación Parte a Parte',
        };
      } else {
        const k = randInt(2, 7);
        const sciCount = a * k;
        const totalBooks = (a + b) * k;
        return {
          id: qId,
          prompt: `En la biblioteca, por cada ${a} libros de ciencias hay ${b} libros de historia. Si se cuentan ${sciCount} libros de ciencias, ¿cuántos libros hay EN TOTAL entre ambas categorías?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(totalBooks),
          explanation: `Cada parte vale ${sciCount} ÷ ${a} = ${k}. Historia tiene ${b} × ${k} = ${b * k}. Total: ${sciCount} + ${b * k} = ${totalBooks} libros.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: De Parte a Total',
        };
      }
    } else {
      // Nivel 3 ('dificil'): 12 situaciones problemáticas distintas con razones
      const sub = absV % 12;
      const aExt = a * factor;
      const bExt = b * factor;

      if (sub === 0) {
        return {
          id: qId,
          prompt: `Para preparar jugo en el casino escolar se mezclan ${a} cucharadas de concentrado por cada ${b} litros de agua. Si se quieren preparar ${bExt} litros de agua, ¿cuántas cucharadas de concentrado se necesitan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(aExt),
          explanation: `El agua aumentó ×${factor} (${b} × ${factor} = ${bExt}), por lo tanto el concentrado es ${a} × ${factor} = ${aExt} cucharadas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Mezclas Proporcionales',
        };
      } else if (sub === 1) {
        const totalStudents = (a + b) * factor;
        return {
          id: qId,
          prompt: `En una jornada deportiva participan ${totalStudents} estudiantes y la razón entre quienes eligen fútbol y básquetbol es ${a}:${b}. ¿Cuántos estudiantes eligen fútbol?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(aExt),
          explanation: `Total de partes = ${a} + ${b} = ${a + b}. Cada parte equivale a ${totalStudents} ÷ ${a + b} = ${factor} estudiantes. Fútbol = ${a} × ${factor} = ${aExt}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Reparto Proporcional',
        };
      } else if (sub === 2) {
        return {
          id: qId,
          prompt: `Un plano turístico indica que ${a} cm en el mapa equivalen a ${b} kilómetros reales. Si dos localidades están separadas por ${aExt} cm en el mapa, ¿a cuántos kilómetros reales están?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(bExt),
          explanation: `${aExt} cm es ${factor} veces ${a} cm. Entonces la distancia real es ${b} × ${factor} = ${bExt} km.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Escalas y Mapas',
        };
      } else if (sub === 3) {
        const unitPrice = randInt(2, 9) * 100;
        const totalCost = b * unitPrice;
        const targetCost = a * unitPrice;
        return {
          id: qId,
          prompt: `En la librería del barrio, ${b} lápices iguales cuestan ${formatCLP(totalCost)} en total. Si ${name} compra ${a} de esos mismos lápices, ¿cuánto dinero deberá pagar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(targetCost),
          explanation: `Valor unitario: ${formatCLP(totalCost)} ÷ ${b} = ${formatCLP(unitPrice)}. Por ${a} lápices pagará ${a} × ${formatCLP(unitPrice)} = ${formatCLP(targetCost)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Compras Proporcionales',
        };
      } else if (sub === 4) {
        return {
          id: qId,
          prompt: `Una impresora de la escuela imprime ${a} páginas cada ${b} segundos. Manteniendo el mismo ritmo, ¿cuántas páginas imprimirá en ${bExt} segundos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(aExt),
          explanation: `En ${bExt} segundos (${factor} veces ${b} segundos) imprime ${a} × ${factor} = ${aExt} páginas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Rendimiento Constante',
        };
      } else if (sub === 5) {
        const partValue = randInt(2, 6) * 1000;
        const totalPrize = (a + b) * partValue;
        const maxShare = Math.max(a, b) * partValue;
        return {
          id: qId,
          prompt: `Dos cursos ganan un premio de ${formatCLP(totalPrize)} en la kermesse y acuerdan repartirlo en la razón ${a}:${b}. ¿Cuánto dinero recibe el curso al que le toca la parte MAYOR?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(maxShare),
          explanation: `Se reparte en ${a + b} partes iguales de ${formatCLP(partValue)} cada una. La parte mayor es ${Math.max(a, b)} × ${formatCLP(partValue)} = ${formatCLP(maxShare)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Reparto Monetario',
        };
      } else if (sub === 6) {
        const smallR = Math.min(a, b);
        const bigR = Math.max(a, b);
        const kAge = randInt(2, 4);
        const younger = smallR * kAge;
        const diff = (bigR - smallR) * kAge;
        return {
          id: qId,
          prompt: `Las edades de dos hermanos están en la razón ${smallR}:${bigR}. Si el hermano menor tiene ${younger} años, ¿cuántos años MAYOR es el hermano grande?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `Cada parte vale ${younger} ÷ ${smallR} = ${kAge} años. El mayor tiene ${bigR} × ${kAge} = ${bigR * kAge} años. Diferencia: ${bigR * kAge} − ${younger} = ${diff} años.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diferencia de Edades',
        };
      } else if (sub === 7) {
        const am1 = 2;
        const az1 = 5;
        const am2 = 3;
        const az2 = 5;
        const mMult = randInt(1, 3);
        const a1 = am1 * mMult;
        const b1 = az1 * mMult;
        const a2 = am2 * mMult;
        const b2 = az2 * mMult;
        const correct = `Taller B (${a2} L amarillo y ${b2} L azul)`;
        return {
          id: qId,
          prompt: `Para pintar un mural verde, el Taller A mezcla ${a1} L de amarillo con ${b1} L de azul, mientras que el Taller B mezcla ${a2} L de amarillo con ${b2} L de azul. ¿Cuál mezcla tendrá mayor proporción de amarillo?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `Taller A (${a1} L amarillo y ${b1} L azul)`,
            'Ambas mezclas tienen exactamente la misma proporción',
            'Ninguna contiene pintura amarilla equivalente',
          ]),
          correctAnswer: correct,
          explanation: `Al simplificar o comparar con ${b1} L de azul, el Taller B usa ${a2} L de amarillo frente a ${a1} L del Taller A.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación de Mezclas',
        };
      } else if (sub === 8) {
        const sugarUnit = randChoice([40, 50, 60, 80]);
        const flourUnit = randChoice([100, 150, 200]);
        const targetMult = randInt(4, 7);
        return {
          id: qId,
          prompt: `Una receta mantiene la razón entre harina y azúcar mostrada en la tabla. Si se ocupan ${flourUnit * targetMult} g de harina, ¿cuántos gramos de azúcar se necesitan?`,
          visualType: 'table_data',
          visualData: {
            title: 'Proporción de Receta',
            headers: ['Harina (g)', String(flourUnit), String(flourUnit * 2), String(flourUnit * targetMult)],
            rows: [['Azúcar (g)', String(sugarUnit), String(sugarUnit * 2), '?']],
          },
          questionType: 'numeric',
          correctAnswer: String(sugarUnit * targetMult),
          explanation: `Como la harina se multiplicó por ${targetMult}, el azúcar también se multiplica por ${targetMult}: ${sugarUnit} × ${targetMult} = ${sugarUnit * targetMult} g.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Receta en Tabla',
        };
      } else if (sub === 9) {
        const scaleDen = randChoice([20, 25, 50, 100]);
        const modelCm = randInt(4, 15);
        const realCm = modelCm * scaleDen;
        return {
          id: qId,
          prompt: `Una maqueta escolar está construida a escala 1:${scaleDen}. Si un muro mide ${realCm} cm en la realidad, ¿cuántos centímetros medirá en la maqueta?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(modelCm),
          explanation: `Dividimos la medida real por el factor de escala: ${realCm} ÷ ${scaleDen} = ${modelCm} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Escala Inversa',
        };
      } else if (sub === 10) {
        const smallR = Math.min(a, b);
        const bigR = Math.max(a, b);
        const kPlant = randInt(2, 6);
        const diffPlants = (bigR - smallR) * kPlant;
        const tomatoCount = smallR * kPlant;
        return {
          id: qId,
          prompt: `En el huerto de la escuela, la razón entre matas de tomate y lechugas es ${smallR}:${bigR}. Si hay ${diffPlants} lechugas MÁS que matas de tomate, ¿cuántas matas de tomate hay en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(tomatoCount),
          explanation: `La diferencia en partes es ${bigR} − ${smallR} = ${bigR - smallR}. Cada parte equivale a ${diffPlants} ÷ ${bigR - smallR} = ${kPlant}. Tomates: ${smallR} × ${kPlant} = ${tomatoCount}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Diferencia entre Partes',
        };
      } else {
        const kBag = randInt(2, 4);
        const redInit = a * kBag;
        const greenInit = b * kBag;
        const addedRed = randInt(2, 6);
        const newRed = redInit + addedRed;
        const simp = simplifyFrac(newRed, greenInit);
        const correct = `${simp.n}:${simp.d}`;
        return {
          id: qId,
          prompt: `En una bolsa hay ${redInit} fichas rojas y ${greenInit} fichas verdes (razón inicial ${a}:${b}). Si ${name} agrega ${addedRed} fichas rojas más, ¿cuál es la NUEVA razón simplificada de fichas rojas a verdes?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${simp.d}:${simp.n}`,
            `${a}:${b}`,
            `${newRed + 1}:${greenInit}`,
            `${redInit}:${greenInit + addedRed}`,
          ]),
          correctAnswer: correct,
          explanation: `Ahora hay ${redInit} + ${addedRed} = ${newRed} rojas y ${greenInit} verdes. Simplificando ${newRed}:${greenInit} resulta ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Variación de Razón',
        };
      }
    }
  },

  // =========================================================
  // 4° OA 10, 5° OA 07, 6° OA 05: Fracciones propias, impropias y números mixtos
  // =========================================================
  '4_basico::OA 10': (level, oa, qId, v) => makeMixedImproperQuestion(level, oa, qId, v),
  '5_basico::OA 07': (level, oa, qId, v) => makeMixedImproperQuestion(level, oa, qId, v),
  '6_basico::OA 05': (level, oa, qId, v) => makeMixedImproperQuestion(level, oa, qId, v),

  // =========================================================
  // 4° BÁSICO OA 11: Decimales décimos y centésimos (lectura, fracción, orden; SIN ×/÷)
  // =========================================================
  '4_basico::OA 11': (level, oa, qId, v) => makeDecimalConceptQuestion(level, oa, qId, v, false),
  // 5° BÁSICO OA 11: Decimales hasta la milésima: comparación y orden
  '5_basico::OA 11': (level, oa, qId, v) => makeDecimalConceptQuestion(level, oa, qId, v, true),

  // =========================================================
  // 4° OA 12 & 5° OA 12: Adición y sustracción de decimales (SIN ×/÷)
  // =========================================================
  '4_basico::OA 12': (level, oa, qId, v) => makeDecimalAddSubQuestion(level, oa, qId, v, false),
  '5_basico::OA 12': (level, oa, qId, v) => makeDecimalAddSubQuestion(level, oa, qId, v, true),

  // =========================================================
  // 5° OA 08: Fracciones equivalentes por amplificación y simplificación
  // =========================================================
  '5_basico::OA 08': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const basePairs = [
      { n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 }, { n: 1, d: 4 }, { n: 3, d: 4 },
      { n: 2, d: 5 }, { n: 3, d: 5 }, { n: 4, d: 5 }, { n: 5, d: 6 }, { n: 3, d: 8 },
    ];
    const b = basePairs[absV % basePairs.length];
    const k = randChoice([2, 3, 4, 5, 6]);
    const sub = Math.floor(absV / basePairs.length) % 3;
    if (level === 'facil') {
      if (sub === 0) {
        const correct = `${b.n * k}/${b.d * k}`;
        return {
          id: qId,
          prompt: `Si amplificas la fracción ${b.n}/${b.d} por ${k}, ¿qué fracción obtienes?`,
          visualType: 'fraction_bar',
          visualData: { numerator: b.n, denominator: b.d },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${b.n * k}/${b.d}`, `${b.n}/${b.d * k}`, `${b.n + k}/${b.d + k}`, `${b.n * k + 1}/${b.d * k}`]),
          correctAnswer: correct,
          explanation: `(${b.n} × ${k}) / (${b.d} × ${k}) = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Amplificación',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Encuentra el denominador que falta (?) para completar la equivalencia: ${b.n}/${b.d} = ${b.n * k}/?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(b.d * k),
          explanation: `Como el numerador se multiplicó por ${k}, multiplicamos el denominador: ${b.d} × ${k} = ${b.d * k}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Completar Equivalencia',
        };
      } else {
        const eq1 = `${b.n * 2}/${b.d * 2}`;
        const eq2 = `${b.n * 3}/${b.d * 3}`;
        const eq3 = `${b.n * 4}/${b.d * 4}`;
        const notEq = `${b.n + 2}/${b.d + 2}`;
        return {
          id: qId,
          prompt: `¿Cuál de las siguientes fracciones NO es equivalente a ${b.n}/${b.d}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(notEq, [eq1, eq2, eq3]),
          correctAnswer: notEq,
          explanation: `Las fracciones equivalentes se forman multiplicando ambos términos por el mismo número, no sumando 2.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Detectar No Equivalente',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const correct = `${b.n}/${b.d}`;
        return {
          id: qId,
          prompt: `Al simplificar la fracción ${b.n * k}/${b.d * k} hasta su forma irreductible, ¿qué fracción resulta?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${b.n + 1}/${b.d}`, `${b.n}/${b.d + 1}`, `${b.d}/${b.n}`, `${b.n * 2}/${b.d * 2 + 1}`]),
          correctAnswer: correct,
          explanation: `Dividiendo numerador y denominador por ${k}: ${b.n * k}÷${k} / ${b.d * k}÷${k} = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Simplificación',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `¿Por qué número se simplificó la fracción ${b.n * k}/${b.d * k} para obtener ${b.n}/${b.d}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(k),
          explanation: `${b.n * k} ÷ ${k} = ${b.n} y ${b.d * k} ÷ ${k} = ${b.d}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Factor de Simplificación',
        };
      } else {
        const bigN = b.n * k;
        const bigD = b.d * k;
        return {
          id: qId,
          prompt: `¿Qué numerador falta (?) al simplificar la fracción ${bigN}/${bigD} = ?/${b.d}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(b.n),
          explanation: `Dividiendo ambos términos entre ${k} obtenemos ${b.n}/${b.d}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Completar Simplificación',
        };
      }
    } else {
      const name = randChoice(CHILEAN_NAMES);
      if (sub === 0) {
        const ans = b.n * k;
        return {
          id: qId,
          prompt: `${name} comió ${b.n}/${b.d} de una pizza cortada en ${b.d} porciones. Si la misma pizza se hubiera cortado en ${b.d * k} porciones iguales, ¿cuántas porciones equivalen a la misma cantidad?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `Amplificando ${b.n}/${b.d} por ${k} se obtiene ${ans}/${b.d * k}, es decir ${ans} porciones.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Equivalencia en Problemas',
        };
      } else if (sub === 1) {
        const name2 = CHILEAN_NAMES[(absV + 3) % CHILEAN_NAMES.length];
        return {
          id: qId,
          prompt: `${name} bebió ${b.n}/${b.d} de un bidón de agua y ${name2} bebió ${b.n * k}/${b.d * k} de un bidón idéntico. ¿Quién bebió mayor cantidad de agua?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Bebieron exactamente la misma cantidad', [
            `${name} bebió más`,
            `${name2} bebió más`,
            'No se puede determinar',
          ]),
          correctAnswer: 'Bebieron exactamente la misma cantidad',
          explanation: `Al simplificar ${b.n * k}/${b.d * k} por ${k} se obtiene ${b.n}/${b.d}; ambas cantidades son iguales.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación por Equivalencia',
        };
      } else {
        const k2 = k === 6 ? 5 : k + 1;
        return {
          id: qId,
          prompt: `En un curso, ${b.n * k2}/${b.d * k2} de los estudiantes eligió fútbol. Expresa esa fracción como fracción irreductible:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`${b.n}/${b.d}`, [`${b.n + 1}/${b.d}`, `${b.n}/${b.d + 1}`, `${b.d}/${b.n}`]),
          correctAnswer: `${b.n}/${b.d}`,
          explanation: `Simplificando numerador y denominador por ${k2} obtenemos ${b.n}/${b.d}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Simplificación en Contexto',
        };
      }
    }
  },

  // =========================================================
  // 5° OA 09 & 6° OA 06: Adición y sustracción de fracciones distinto denominador / mixtos
  // =========================================================
  '5_basico::OA 09': (level, oa, qId, v) => makeUnlikeFractionAddSub(level, oa, qId, v, false),
  '6_basico::OA 06': (level, oa, qId, v) => makeUnlikeFractionAddSub(level, oa, qId, v, true),

  // =========================================================
  // 5° OA 10: Conversión de fracciones (den 2, 4, 5, 10, 100) a decimales
  // =========================================================
  '5_basico::OA 10': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const pairs = [
      { f: '1/2', d: '0,5' }, { f: '1/4', d: '0,25' }, { f: '3/4', d: '0,75' },
      { f: '1/5', d: '0,2' }, { f: '2/5', d: '0,4' }, { f: '3/5', d: '0,6' }, { f: '4/5', d: '0,8' },
      { f: '1/10', d: '0,1' }, { f: '3/10', d: '0,3' }, { f: '7/10', d: '0,7' }, { f: '9/10', d: '0,9' },
      { f: '1/20', d: '0,05' }, { f: '3/20', d: '0,15' }, { f: '7/20', d: '0,35' }, { f: '9/20', d: '0,45' },
      { f: '11/20', d: '0,55' }, { f: '13/20', d: '0,65' }, { f: '17/20', d: '0,85' },
      { f: '1/25', d: '0,04' }, { f: '3/25', d: '0,12' }, { f: '7/25', d: '0,28' }, { f: '11/25', d: '0,44' },
      { f: '9/50', d: '0,18' }, { f: '21/50', d: '0,42' }, { f: '9/100', d: '0,09' }, { f: '37/100', d: '0,37' },
    ];
    const p = pairs[absV % pairs.length];
    if (level === 'facil') {
      const sub = Math.floor(absV / pairs.length) % 3;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `¿Qué número decimal equivale exactamente a la fracción ${p.f}?`,
          context: `${p.f} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: p.d,
          explanation: `Al dividir numerador entre denominador (o amplificar a denominador 10 o 100), ${p.f} = ${p.d}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Fracción a Decimal',
        };
      } else if (sub === 1) {
        const pSimple = pairs[absV % 11];
        return {
          id: qId,
          prompt: `Selecciona el número decimal equivalente a la fracción ${pSimple.f}:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(pSimple.d, ['0,12', '0,33', '0,65', '0,45', '0,85', '0,05']),
          correctAnswer: pSimple.d,
          explanation: `${pSimple.f} equivale exactamente a ${pSimple.d}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Equivalencia Fracción-Decimal',
        };
      } else {
        const dec10 = randInt(1, 9);
        const correct = `${dec10}/10`;
        return {
          id: qId,
          prompt: `Expresa el decimal 0,${dec10} como fracción decimal con denominador 10:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${dec10}/100`, `10/${dec10}`, `${dec10}/5`, `${Math.max(1, dec10 - 1)}/10`]),
          correctAnswer: correct,
          explanation: `Un dígito decimal corresponde a décimos: 0,${dec10} = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Décimos como Fracción',
        };
      }
    } else if (level === 'medio') {
      const sub = Math.floor(absV / pairs.length) % 3;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `¿Qué fracción equivalente corresponde al número decimal ${p.d}?`,
          context: `${p.d} = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(p.f, ['1/3', '1/8', '2/3', '5/8', '1/10', '3/8', '9/25']),
          correctAnswer: p.f,
          explanation: `${p.d} equivale a la fracción ${p.f}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Decimal a Fracción',
        };
      } else if (sub === 1) {
        const whole = randInt(1, 5);
        const valNum = Number(p.d.replace(',', '.'));
        const fullDec = formatDec(Math.round((whole + valNum) * 100) / 100);
        return {
          id: qId,
          prompt: `¿Qué número decimal corresponde al número mixto ${whole} ${p.f}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: fullDec,
          explanation: `La parte entera es ${whole} y la fracción ${p.f} vale ${p.d}, entonces ${whole} + ${p.d} = ${fullDec}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Número Mixto a Decimal',
        };
      } else {
        const pComp = pairs[absV % 11];
        const fVal = Number(pComp.d.replace(',', '.'));
        const otherVal = Math.round((fVal + (absV % 2 === 0 ? 0.08 : -0.07)) * 100) / 100;
        const safeOther = Math.max(0.05, otherVal);
        const ans = fVal > safeOther ? pComp.f : formatDec(safeOther);
        return {
          id: qId,
          prompt: `Al comparar la fracción ${pComp.f} con el decimal ${formatDec(safeOther)}, ¿cuál representa la cantidad MAYOR?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [fVal > safeOther ? formatDec(safeOther) : pComp.f, 'Son exactamente iguales', 'No se pueden comparar']),
          correctAnswer: ans,
          explanation: `Como ${pComp.f} = ${pComp.d}, al comparar ${pComp.d} con ${formatDec(safeOther)} el mayor es ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar Fracción y Decimal',
        };
      }
    } else {
      const name = randChoice(CHILEAN_NAMES);
      const sub = absV % 3;
      if (sub === 0) {
        const items = ['metros de cinta', 'kilogramos de harina', 'litros de jugo', 'horas de caminata'];
        const unitTxt = items[absV % items.length];
        return {
          id: qId,
          prompt: `${name} midió exactamente ${p.f} ${unitTxt}. Para registrarlo en una planilla digital como número decimal, ¿qué número debe escribir?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: p.d,
          explanation: `${p.f} equivale exactamente a ${p.d}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Fracción a Decimal en Contexto',
        };
      } else if (sub === 1) {
        const whole = randInt(1, 4);
        const valNum = Number(p.d.replace(',', '.'));
        const fullDec = formatDec(Math.round((whole + valNum) * 100) / 100);
        return {
          id: qId,
          prompt: `En una receta, ${name} necesita ${whole} ${p.f} kg de fruta. Si pesa en una balanza digital, ¿cuántos kilogramos debe marcar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: fullDec,
          explanation: `${whole} enteros y ${p.f} (= ${p.d}) forman ${fullDec} kg.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Mixtos y Decimales en Balanza',
        };
      } else {
        const pComp = pairs[absV % 11];
        const decF = Number(pComp.d.replace(',', '.'));
        const rivalDec = Math.round((decF + (absV % 2 === 0 ? 0.15 : -0.1)) * 100) / 100;
        const safeRival = Math.max(0.05, rivalDec);
        const winner = decF > safeRival ? `${pComp.f} L` : `${formatDec(safeRival)} L`;
        return {
          id: qId,
          prompt: `En el laboratorio, ${name} midió ${pComp.f} L de agua y su compañero midió ${formatDec(safeRival)} L. ¿Cuál de las dos mediciones tiene MAYOR cantidad de agua?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(winner, [decF > safeRival ? `${formatDec(safeRival)} L` : `${pComp.f} L`, 'Tienen igual cantidad', 'No se puede saber']),
          correctAnswer: winner,
          explanation: `Convertimos ${pComp.f} a decimal: ${pComp.d}. Al comparar ${pComp.d} L con ${formatDec(safeRival)} L, es mayor ${winner}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación Fracción-Decimal',
        };
      }
    }
  },

  // =========================================================
  // 5° OA 13 & 6° OA 08: Problemas con fracciones o decimales (+ y -)
  // =========================================================
  '5_basico::OA 13': (level, oa, qId, v) => makeFracDecAddSubProblems(level, oa, qId, v, false),
  '6_basico::OA 08': (level, oa, qId, v) => makeFracDecAddSubProblems(level, oa, qId, v, true),

  // =========================================================
  // 6° BÁSICO OA 07: Multiplicación y división de decimales
  // =========================================================
  '6_basico::OA 07': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const dec = randInt(12, 85) / 10;
        const mult = randInt(2, 9);
        const prod = Math.round(dec * mult * 10) / 10;
        return {
          id: qId,
          prompt: `Calcula la multiplicación de un decimal por un número natural:`,
          context: `${formatDec(dec)} × ${mult} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(prod),
          explanation: `${formatDec(dec)} × ${mult} = ${formatDec(prod)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Multiplicación Decimal',
        };
      } else if (sub === 1) {
        const dec = randInt(125, 975) / 100;
        const pow = randChoice([10, 100, 1000]);
        const prod = Math.round(dec * pow * 100) / 100;
        return {
          id: qId,
          prompt: `Multiplica desplazando la coma decimal:`,
          context: `${formatDec(dec)} × ${pow} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(prod),
          explanation: `Al multiplicar por ${pow}, desplazamos la coma ${pow === 10 ? 1 : pow === 100 ? 2 : 3} lugares a la derecha: ${formatDec(prod)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Multiplicación por Potencia de 10',
        };
      } else {
        const q = randInt(12, 65) / 10;
        const div = randChoice([2, 4, 5]);
        const dividend = Math.round(q * div * 10) / 10;
        return {
          id: qId,
          prompt: `Calcula la división de un decimal por un número natural:`,
          context: `${formatDec(dividend)} ÷ ${div} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(q),
          explanation: `${formatDec(dividend)} ÷ ${div} = ${formatDec(q)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: División Decimal',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const a = randInt(12, 45) / 10;
        const b = randInt(12, 35) / 10;
        const prod = Math.round(a * b * 100) / 100;
        return {
          id: qId,
          prompt: `Multiplica ambos números decimales:`,
          context: `${formatDec(a)} × ${formatDec(b)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(prod),
          explanation: `Multiplicamos como enteros y contamos 2 cifras decimales en total: ${formatDec(prod)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Decimal × Decimal',
        };
      } else if (sub === 1) {
        const q = randInt(3, 18);
        const div = randChoice([0.2, 0.4, 0.5, 0.25]);
        const dividend = Math.round(q * div * 100) / 100;
        return {
          id: qId,
          prompt: `Calcula la división amplificando dividendo y divisor para eliminar la coma:`,
          context: `${formatDec(dividend)} ÷ ${formatDec(div)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: q.toString(),
          explanation: `${formatDec(dividend)} ÷ ${formatDec(div)} = ${q} (porque ${q} × ${formatDec(div)} = ${formatDec(dividend)}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: División con Divisor Decimal',
        };
      } else {
        const val = randInt(14, 98) / 10;
        const pow = randChoice([10, 100]);
        const ans = Math.round((val / pow) * 1000) / 1000;
        return {
          id: qId,
          prompt: `Divide desplazando la coma decimal hacia la izquierda:`,
          context: `${formatDec(val)} ÷ ${pow} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(ans),
          explanation: `Dividir por ${pow} corre la coma ${pow === 10 ? 1 : 2} lugares a la izquierda: ${formatDec(ans)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: División por Potencia de 10',
        };
      }
    } else {
      const name = randChoice(CHILEAN_NAMES);
      const sub = absV % 4;
      if (sub === 0) {
        const kg = randInt(2, 6);
        const precioKg = randInt(12, 35) / 10;
        const total = Math.round(kg * precioKg * 10) / 10;
        return {
          id: qId,
          prompt: `${name} compró ${kg} bolsas de aceitunas de ${formatDec(precioKg)} kg cada una. ¿Cuántos kilogramos de aceitunas compró en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(total),
          explanation: `${kg} × ${formatDec(precioKg)} = ${formatDec(total)} kg.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas Multiplicación Decimal',
        };
      } else if (sub === 1) {
        const trozos = randChoice([4, 5, 6, 8]);
        const cada = randInt(12, 35) / 10;
        const totalLargo = Math.round(trozos * cada * 10) / 10;
        return {
          id: qId,
          prompt: `Una cuerda de ${formatDec(totalLargo)} metros se corta en ${trozos} trozos exactamente iguales. ¿Cuántos metros mide cada trozo?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(cada),
          explanation: `${formatDec(totalLargo)} ÷ ${trozos} = ${formatDec(cada)} m por trozo.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas División Decimal',
        };
      } else if (sub === 2) {
        const largo = randInt(15, 45) / 10;
        const ancho = randInt(12, 28) / 10;
        const area = Math.round(largo * ancho * 100) / 100;
        return {
          id: qId,
          prompt: `Un huerto escolar rectangular mide ${formatDec(largo)} m de largo y ${formatDec(ancho)} m de ancho. ¿Cuál es su superficie en metros cuadrados?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(area),
          explanation: `${formatDec(largo)} × ${formatDec(ancho)} = ${formatDec(area)} m².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Área con Decimales',
        };
      } else {
        const bot = randChoice([0.25, 0.5, 0.4]);
        const vasos = randInt(4, 9);
        const bidon = Math.round(bot * vasos * 100) / 100;
        return {
          id: qId,
          prompt: `Un bidón contiene ${formatDec(bidon)} L de agua mineral. ¿Cuántos vasos completos de ${formatDec(bot)} L se pueden llenar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(vasos),
          explanation: `${formatDec(bidon)} ÷ ${formatDec(bot)} = ${vasos} vasos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Reparto con Divisor Decimal',
        };
      }
    }
  },

  // =========================================================
  // 6° BÁSICO OA 09: Tablas de valores y reglas algebraicas
  // =========================================================
  '6_basico::OA 09': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const m = randInt(2, 9);
    const b = randInt(1, 11);
    const xTarget = randInt(5, 14);
    const outTarget = m * xTarget + b;
    const sub = absV % 3;
    if (level === 'facil') {
      if (sub === 0) {
        const ruleText = `${m}n + ${b}`;
        return {
          id: qId,
          prompt: `Observa la tabla de Entrada (n) y Salida (1 → ${m + b}, 2 → ${2 * m + b}, 3 → ${3 * m + b}). ¿Qué expresión algebraica representa la regla?`,
          visualType: 'table_data',
          visualData: {
            title: 'Relación en la Tabla',
            headers: ['Entrada (n)', '1', '2', '3', '4'],
            rows: [['Salida', String(m + b), String(2 * m + b), String(3 * m + b), String(4 * m + b)]],
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ruleText, [`${m + b}n`, `${m}n - ${b}`, `${b}n + ${m}`, `n + ${m + b}`]),
          correctAnswer: ruleText,
          explanation: `Al sustituir n = 1, 2, 3 en ${ruleText} se obtienen exactamente las salidas mostradas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Regla con Letras en Tablas',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Si la regla de una tabla es ${m}n + ${b}, ¿qué salida le corresponde a la entrada n = ${xTarget}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(outTarget),
          explanation: `(${m} × ${xTarget}) + ${b} = ${m * xTarget} + ${b} = ${outTarget}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Evaluar Regla en Tabla',
        };
      } else {
        const ruleText = `${m}n`;
        return {
          id: qId,
          prompt: `Identifica la regla multiplicativa que genera los valores de la tabla (1 → ${m}, 2 → ${2 * m}, 3 → ${3 * m}, 4 → ${4 * m}):`,
          visualType: 'table_data',
          visualData: {
            title: 'Patrón en la Tabla',
            headers: ['Entrada (n)', '1', '2', '3', '4'],
            rows: [['Salida', String(m), String(2 * m), String(3 * m), String(4 * m)]],
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ruleText, [`n + ${m}`, `${m}n + 1`, `n + ${2 * m}`]),
          correctAnswer: ruleText,
          explanation: `Cada salida es ${m} veces la entrada n: ${m} × 1 = ${m}, ${m} × 2 = ${2 * m}, etc.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Regla Multiplicativa',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Según la regla de la tabla, ¿qué número debe ir en "?" cuando la entrada es ${xTarget}?`,
          visualType: 'table_data',
          visualData: {
            title: 'Tabla de Valores',
            headers: ['Entrada (n)', '1', '2', '3', String(xTarget)],
            rows: [['Salida', String(m + b), String(2 * m + b), String(3 * m + b), '?']],
          },
          questionType: 'numeric',
          correctAnswer: outTarget.toString(),
          explanation: `La regla es ${m}n + ${b}. Para n = ${xTarget}: (${m} × ${xTarget}) + ${b} = ${outTarget}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Predecir Valores en Tablas',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `En una tabla con regla ${m}n + ${b}, la salida obtenida fue ${outTarget}. ¿Qué valor tenía la entrada "n"?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: xTarget.toString(),
          explanation: `(${outTarget} − ${b}) ÷ ${m} = ${outTarget - b} ÷ ${m} = ${xTarget}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Entrada desde Salida',
        };
      } else {
        const difStep = randInt(3, 8);
        const offset = randInt(1, 7);
        const t10 = 10 * difStep + offset;
        return {
          id: qId,
          prompt: `Observa la sucesión en la tabla (término 1 = ${difStep + offset}, término 2 = ${2 * difStep + offset}, término 3 = ${3 * difStep + offset}). ¿Cuál será el término 10?`,
          visualType: 'table_data',
          visualData: {
            title: 'Término 10 en Tabla',
            headers: ['Posición (n)', '1', '2', '3', '10'],
            rows: [['Valor', String(difStep + offset), String(2 * difStep + offset), String(3 * difStep + offset), '?']],
          },
          questionType: 'numeric',
          correctAnswer: String(t10),
          explanation: `La regla es ${difStep}n + ${offset}; para n = 10 resulta (${difStep} × 10) + ${offset} = ${t10}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Término Lejano',
        };
      }
    } else {
      const name = randChoice(CHILEAN_NAMES);
      const dias = randInt(6, 12);
      const ahorroIni = randChoice([500, 1000, 1500]);
      const ahorroDia = randChoice([200, 300, 400]);
      const ans = ahorroIni + ahorroDia * dias;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `${name} registra sus ahorros por día en una tabla siguiendo la regla ${ahorroDia}d + ${ahorroIni} (donde d es el número de días). ¿Cuánto dinero tendrá en el día ${dias}?`,
          visualType: 'table_data',
          visualData: {
            title: 'Ahorro por Día',
            headers: ['Día (d)', '1', '2', '3', String(dias)],
            rows: [['Ahorro ($)', String(ahorroDia + ahorroIni), String(2 * ahorroDia + ahorroIni), String(3 * ahorroDia + ahorroIni), '?']],
          },
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `(${ahorroDia} × ${dias}) + ${ahorroIni} = ${formatCLP(ans)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas con Tablas y Reglas',
        };
      } else if (sub === 1) {
        const figTarget = randInt(6, 15);
        const palitos = 3 * figTarget + 1;
        return {
          id: qId,
          prompt: `Con palitos de fósforo se arman cuadrados unidos: 1 cuadrado usa 4 palitos, 2 cuadrados usan 7, 3 cuadrados usan 10. ¿Cuántos palitos se necesitan para formar ${figTarget} cuadrados unidos (3n + 1)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(palitos),
          explanation: `La regla es 3n + 1: (3 × ${figTarget}) + 1 = ${palitos} palitos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Patrones Geométricos en Tabla',
        };
      } else {
        return {
          id: qId,
          prompt: `Siguiendo la tabla de ahorro (${ahorroDia}d + ${ahorroIni}), ${name} logró reunir exactamente ${formatCLP(ans)}. ¿Al cabo de cuántos días "d" alcanzó ese monto?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(dias),
          explanation: `(${ans} − ${ahorroIni}) ÷ ${ahorroDia} = ${ans - ahorroIni} ÷ ${ahorroDia} = ${dias} días.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema Inverso con Tablas',
        };
      }
    }
  },

  // =========================================================
  // 6° BÁSICO OA 10 & 7° BÁSICO OA 06: Lenguaje algebraico y generalización (SIN f(x))
  // =========================================================
  '6_basico::OA 10': (level, oa, qId, v) => makeAlgebraicLanguageQuestion(level, oa, qId, v, false),
  '7_basico::OA 06': (level, oa, qId, v) => makeAlgebraicLanguageQuestion(level, oa, qId, v, true),

  // =========================================================
  // 7° BÁSICO OA 02 & OA 03: Multiplicación y división de fracciones y decimales positivos (Q+)
  // =========================================================
  '7_basico::OA 02': (level, oa, qId, v) => make7thFracDecMultDiv(level, oa, qId, v, false),
  '7_basico::OA 03': (level, oa, qId, v) => make7thFracDecMultDiv(level, oa, qId, v, true),

  // =========================================================
  // 7° BÁSICO OA 04 & 8° BÁSICO OA 05: Porcentajes especializados
  // =========================================================
  '7_basico::OA 04': (level, oa, qId, v) => make7thPercentages(level, oa, qId, v),
  '8_basico::OA 05': (level, oa, qId, v) => make8thPercentVariations(level, oa, qId, v),

  // =========================================================
  // 7° BÁSICO OA 05: Potencias de base 10 y notación científica (SIN raíces)
  // =========================================================
  '7_basico::OA 05': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const exp = randInt(2, 6);
        const ans = Math.pow(10, exp);
        return {
          id: qId,
          prompt: `Calcula el valor numérico de la potencia de base 10:`,
          context: `10${sup(exp)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `10${sup(exp)} es el 1 seguido de ${exp} ceros: ${ans.toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Potencias de Base 10',
        };
      } else if (sub === 1) {
        const nZero = randInt(3, 7);
        const bigNum = Math.pow(10, nZero).toLocaleString('es-CL');
        const correct = `10${sup(nZero)}`;
        return {
          id: qId,
          prompt: `¿Cómo se expresa el número ${bigNum} como potencia de base 10?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`10${sup(nZero - 1)}`, `10${sup(nZero + 1)}`, `${nZero}${sup(10)}`, `10 × ${nZero}`]),
          correctAnswer: correct,
          explanation: `El número ${bigNum} tiene ${nZero} ceros después del 1, por lo que equivale a 10${sup(nZero)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Escritura en Base 10',
        };
      } else {
        const coef = randInt(2, 9);
        const exp = randInt(2, 5);
        const ans = coef * Math.pow(10, exp);
        return {
          id: qId,
          prompt: `Calcula el valor representado por:`,
          context: `${coef} × 10${sup(exp)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `10${sup(exp)} = ${Math.pow(10, exp).toLocaleString('es-CL')}, multiplicado por ${coef} da ${ans.toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Producto por Base 10',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const mant = randInt(12, 95) / 10;
        const exp = randInt(3, 6);
        const big = Math.round(mant * Math.pow(10, exp));
        const correct = `${formatDec(mant)} × 10${sup(exp)}`;
        return {
          id: qId,
          prompt: `Expresa el número ${big.toLocaleString('es-CL')} en NOTACIÓN CIENTÍFICA:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${formatDec(mant)} × 10${sup(exp - 1)}`,
            `${formatDec(mant * 10)} × 10${sup(exp)}`,
            `${formatDec(mant)} × 10${sup(exp + 1)}`,
            `${formatDec(mant / 10)} × 10${sup(exp)}`,
          ]),
          correctAnswer: correct,
          explanation: `Desplazamos la coma ${exp} lugares a la izquierda para obtener ${formatDec(mant)} entre 1 y 10: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Notación Científica',
        };
      } else if (sub === 1) {
        const e1 = randInt(2, 4);
        const e2 = randInt(1, 3);
        const correct = `10${sup(e1 + e2)}`;
        return {
          id: qId,
          prompt: `Aplica propiedades de potencias de base 10 para simplificar:`,
          context: `10${sup(e1)} × 10${sup(e2)} = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`10${sup(e1 * e2)}`, `100${sup(e1 + e2)}`, `10${sup(Math.abs(e1 - e2) + 1)}`, `20${sup(e1 + e2)}`]),
          correctAnswer: correct,
          explanation: `Al multiplicar potencias de igual base se conserva la base (10) y se suman los exponentes (${e1} + ${e2} = ${e1 + e2}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Propiedades Base 10',
        };
      } else {
        const c3 = randInt(2, 8);
        const c2 = randInt(1, 9);
        const c0 = randInt(1, 9);
        const ans = c3 * 1000 + c2 * 100 + c0;
        return {
          id: qId,
          prompt: `¿Qué número natural representa esta descomposición con potencias de 10?`,
          context: `(${c3} × 10³) + (${c2} × 10²) + (${c0} × 10⁰)`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `${c3}×1.000 + ${c2}×100 + ${c0}×1 = ${ans.toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Descomposición Polinómica',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const m = randInt(12, 95) / 10;
        const exp = randInt(5, 9);
        const big = Math.round(m * Math.pow(10, exp));
        const units = ['km de distancia astronómica', 'bacterias en un cultivo', 'habitantes de un país', 'glóbulos rojos en una muestra', 'bytes de almacenamiento'];
        const unit = units[Math.floor(absV / 4) % units.length];
        const correct = `${formatDec(m)} × 10${sup(exp)}`;
        return {
          id: qId,
          prompt: `En un informe científico se registraron ${big.toLocaleString('es-CL')} ${unit}. ¿Cómo se expresa esta cantidad en notación científica?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${formatDec(m)} × 10${sup(exp - 1)}`,
            `${formatDec(m * 10)} × 10${sup(exp)}`,
            `${formatDec(m)} × 10${sup(exp + 1)}`,
          ]),
          correctAnswer: correct,
          explanation: `Desplazamos la coma ${exp} posiciones a la izquierda hasta dejar ${formatDec(m)} (entre 1 y 10): ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Notación Científica en Contexto',
        };
      } else if (sub === 1) {
        const m = randInt(15, 89) / 10;
        const exp = randInt(3, 6);
        const ans = Math.round(m * Math.pow(10, exp));
        return {
          id: qId,
          prompt: `Un dato aparece escrito en notación científica como ${formatDec(m)} × 10${sup(exp)}. ¿Cuál es su valor en escritura decimal estándar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `Multiplicar ${formatDec(m)} por 10${sup(exp)} (${Math.pow(10, exp).toLocaleString('es-CL')}) da ${ans.toLocaleString('es-CL')}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: De Notación Científica a Estándar',
        };
      } else if (sub === 2) {
        const m1 = randInt(2, 4);
        const m2 = randInt(2, 3);
        const e1 = randInt(3, 5);
        const e2 = randInt(2, 4);
        const correct = `${m1 * m2} × 10${sup(e1 + e2)}`;
        return {
          id: qId,
          prompt: `Multiplica las dos cantidades expresadas en notación científica:`,
          context: `(${m1} × 10${sup(e1)}) × (${m2} × 10${sup(e2)}) = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${m1 + m2} × 10${sup(e1 + e2)}`,
            `${m1 * m2} × 10${sup(e1 * e2)}`,
            `${m1 * m2} × 10${sup(e1 + e2 + 1)}`,
          ]),
          correctAnswer: correct,
          explanation: `Multiplicamos coeficientes (${m1}×${m2}=${m1 * m2}) y sumamos exponentes (${e1}+${e2}=${e1 + e2}): ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Producto en Notación Científica',
        };
      } else {
        const eSmall = randInt(5, 7);
        const eBig = eSmall + randInt(1, 2);
        const mSmall = randInt(6, 9);
        const mBig = randInt(1, 4);
        const correct = `${mBig} × 10${sup(eBig)}`;
        return {
          id: qId,
          prompt: `¿Cuál de las siguientes cantidades expresadas en notación científica es MAYOR: ${mSmall} × 10${sup(eSmall)} o ${mBig} × 10${sup(eBig)}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${mSmall} × 10${sup(eSmall)}`, 'Son exactamente iguales', 'No se pueden comparar']),
          correctAnswer: correct,
          explanation: `Al tener ambos un dígito entero entre 1 y 9, manda el exponente de 10: como ${eBig} > ${eSmall}, es mayor ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación en Notación Científica',
        };
      }
    }
  },

  // =========================================================
  // 7° BÁSICO OA 07: Reducción de términos semejantes ax + by + cz
  // =========================================================
  '7_basico::OA 07': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    if (level === 'facil') {
      const a = randInt(2, 9);
      const b = randInt(2, 9);
      const c = randInt(1, Math.max(2, a + b - 2));
      const isSub = absV % 2 === 1;
      const coef = isSub ? a + b - c : a + b + c;
      const expr = isSub ? `${a}x + ${b}x - ${c}x` : `${a}x + ${b}x + ${c}x`;
      const correct = `${coef}x`;
      const fx = (n: number) => (n === 1 ? 'x' : n === -1 ? '-x' : `${n}x`);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Reduce los términos semejantes en la expresión algebraica:`,
          context: `${expr} = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${coef}x²`, `${fx(coef + 1)}`, `${fx(coef > 2 ? coef - 1 : coef + 2)}`, `${a * b}x`]),
          correctAnswer: correct,
          explanation: `Operamos los coeficientes y conservamos el factor literal x: (${isSub ? `${a}+${b}-${c}` : `${a}+${b}+${c}`})x = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reducción Simple',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Al reducir la expresión ${expr}, ¿cuál es el coeficiente numérico final que acompaña a la variable "x"?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(coef),
          explanation: `${isSub ? `${a} + ${b} − ${c}` : `${a} + ${b} + ${c}`} = ${coef}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Coeficiente Resultante',
        };
      } else {
        const term = `${a}xy`;
        const likeTerm = `${b}xy`;
        return {
          id: qId,
          prompt: `¿Cuál de los siguientes términos algebraicos es SEMEJANTE a ${term}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(likeTerm, [`${a}x²y`, `${b}x`, `${a}y²`]),
          correctAnswer: likeTerm,
          explanation: `Dos términos son semejantes cuando tienen exactamente las mismas letras con los mismos exponentes (xy).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Términos Semejantes',
        };
      }
    } else if (level === 'medio') {
      const a1 = randInt(3, 8);
      const a2 = randInt(2, 7);
      const b1 = randInt(4, 9);
      const b2 = randInt(1, b1 - 1);
      const sumX = a1 + a2;
      const diffY = b1 - b2;
      const yPart = diffY === 1 ? '+ y' : `+ ${diffY}y`;
      const diffX = Math.abs(a1 - a2) <= 1 ? a1 + a2 + 2 : a1 - a2;
      if (sub === 0) {
        const correct = `${sumX}x ${yPart}`;
        return {
          id: qId,
          prompt: `Agrupa y reduce los términos semejantes:`,
          context: `${a1}x + ${b1}y + ${a2}x - ${b2}y`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${sumX}x + ${b1 + b2}y`,
            `${sumX + diffY}xy`,
            `${diffX}x ${yPart}`,
            `${sumX}x - ${diffY === 1 ? 'y' : `${diffY}y`}`,
          ]),
          correctAnswer: correct,
          explanation: `Agrupamos x: (${a1} + ${a2})x = ${sumX}x. Agrupamos y: (${b1} - ${b2})y = ${diffY}y. Resultado: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Reducción con Dos Variables',
        };
      } else if (sub === 1) {
        const correct = `${sumX}x + ${diffY}`;
        return {
          id: qId,
          prompt: `Simplifica la expresión agrupando términos con "x" y números libres:`,
          context: `${a1}x + ${b1} + ${a2}x - ${b2}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${sumX + diffY}x`,
            `${sumX}x + ${b1 + b2}`,
            `${diffX}x + ${diffY}`,
          ]),
          correctAnswer: correct,
          explanation: `(${a1} + ${a2})x = ${sumX}x y ${b1} − ${b2} = ${diffY}, quedando ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Términos con x y Constantes',
        };
      } else {
        const target = a1 + a2 + 3;
        return {
          id: qId,
          prompt: `¿Qué término falta en [ ? ] para que se cumpla la reducción ${a1}x + ${b1}y + [ ? ] − ${b2}y = ${target}x ${yPart}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`${a2 + 3}x`, [`${target}x`, `${a2 + 3}y`, `${a2}x`]),
          correctAnswer: `${a2 + 3}x`,
          explanation: `Como ${a1}x + ${a2 + 3}x = ${target}x, el término faltante es ${a2 + 3}x.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Completar Reducción',
        };
      }
    } else {
      if (sub === 0) {
        const k1 = randInt(2, 6);
        const k2 = randInt(2, 5);
        const k3 = randInt(1, 4);
        const c1 = randInt(2, 6);
        const c2 = randInt(1, 5);
        const sx = k1 + k2 + k3;
        const sy = c1 + c2;
        const correct = `${sx}x + ${sy}y`;
        return {
          id: qId,
          prompt: `Un terreno triangular tiene lados que miden (${k1}x + ${c1}y), (${k2}x + ${c2}y) y ${k3}x. ¿Cuál es la expresión reducida de su PERÍMETRO?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${sx + sy}xy`, `${sx}x + ${c1}y`, `${sx - k3}x + ${sy}y`, `${sx + 1}x + ${sy}y`]),
          correctAnswer: correct,
          explanation: `Sumamos los lados: (${k1}+${k2}+${k3})x + (${c1}+${c2})y = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Perímetros Algebraicos',
        };
      } else if (sub === 1) {
        const ax = randInt(4, 9);
        const by = randInt(3, 8);
        const cz = randInt(2, 6);
        const dx = randInt(1, ax - 1);
        const ey = randInt(1, by - 1);
        const rx = ax - dx;
        const ry = by - ey;
        const fx = (n: number) => (n === 1 ? 'x' : `${n}x`);
        const fy = (n: number) => (n === 1 ? 'y' : `${n}y`);
        const correct = `${fx(rx)} + ${fy(ry)} + ${cz}z`;
        return {
          id: qId,
          prompt: `Reduce la siguiente expresión combinada con tres variables:`,
          context: `${ax}x + ${by}y + ${cz}z - ${dx}x - ${ey}y`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${fx(ax + dx)} + ${fy(ry)} + ${cz}z`,
            `${fx(rx)} + ${fy(by + ey)} + ${cz}z`,
            `${rx + ry + cz}xyz`,
            `${fx(rx)} + ${fy(ry)} - ${cz}z`,
          ]),
          correctAnswer: correct,
          explanation: `x: ${ax}-${dx}=${rx}; y: ${by}-${ey}=${ry}; z se mantiene en ${cz}z → ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Reducción ax + by + cz',
        };
      } else {
        const c1 = randInt(2, 5);
        const c2 = randInt(3, 6);
        const c3 = randInt(1, 4);
        const xVal = randInt(2, 5);
        const yVal = randInt(2, 4);
        const ans = (c1 + c2) * xVal + c3 * yVal;
        return {
          id: qId,
          prompt: `Reduce la expresión ${c1}x + ${c3}y + ${c2}x y luego calcula su valor numérico si x = ${xVal} e y = ${yVal}:`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `Reducida queda ${c1 + c2}x + ${c3}y. Reemplazando: (${c1 + c2}×${xVal}) + (${c3}×${yVal}) = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Reducción y Valorización',
        };
      }
    }
  },

  // =========================================================
  // 7° BÁSICO OA 08: Proporcionalidad directa e inversa
  // =========================================================
  '7_basico::OA 08': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const sit = [
          { q: 'Cantidad de cuadernos iguales comprados y el precio total a pagar', a: 'Proporcionalidad Directa', exp: 'Al duplicar los cuadernos, se duplica el costo (y/x es constante).' },
          { q: 'Cantidad de pintores trabajando al mismo ritmo y los días que demoran en pintar un muro', a: 'Proporcionalidad Inversa', exp: 'Al aumentar al doble los pintores, los días se reducen a la mitad (x·y es constante).' },
          { q: 'Velocidad constante de un auto y el tiempo que tarda en recorrer una misma distancia', a: 'Proporcionalidad Inversa', exp: 'A mayor velocidad, menor tiempo para cubrir la misma distancia (v·t = d).' },
          { q: 'Kilogramos de pan comprados y el dinero pagado en la panadería', a: 'Proporcionalidad Directa', exp: 'Si aumentan los kg en una razón, el precio aumenta en la misma razón.' },
        ];
        const s = sit[Math.floor(absV / 3) % sit.length];
        return {
          id: qId,
          prompt: `¿Qué tipo de relación existe entre las siguientes magnitudes: "${s.q}"?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(s.a, [
            s.a === 'Proporcionalidad Directa' ? 'Proporcionalidad Inversa' : 'Proporcionalidad Directa',
            'No existe relación matemática',
            'Proporcionalidad cuadrática',
          ]),
          correctAnswer: s.a,
          explanation: s.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Identificar Proporcionalidad',
        };
      } else if (sub === 1) {
        const k = randInt(3, 9);
        const x = randInt(4, 12);
        return {
          id: qId,
          prompt: `Si "x" e "y" son DIRECTAMENTE proporcionales con constante k = ${k}, ¿cuál es el valor de y cuando x = ${x}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: (k * x).toString(),
          explanation: `Como y / x = ${k}, entonces y = ${k} × ${x} = ${k * x}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Constante Directa',
        };
      } else {
        const prod = randChoice([24, 36, 48, 60, 72]);
        const divs = [2, 3, 4, 6];
        const x = randChoice(divs);
        return {
          id: qId,
          prompt: `Si "x" e "y" son INVERSAMENTE proporcionales con constante x · y = ${prod}, ¿cuál es el valor de y cuando x = ${x}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: (prod / x).toString(),
          explanation: `Como x · y = ${prod}, calculamos y = ${prod} ÷ ${x} = ${prod / x}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Constante Inversa',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const k = randInt(12, 35) * 100;
        const xTarget = randInt(5, 11);
        return {
          id: qId,
          prompt: `Si 1 unidad cuesta $${k.toLocaleString('es-CL')} en una tabla de PROPORCIONALIDAD DIRECTA, ¿qué valor falta en "?" para x = ${xTarget}?`,
          visualType: 'table_data',
          visualData: {
            title: 'Proporcionalidad Directa (y/x = k)',
            headers: ['Cantidad (x)', '1', '2', '3', String(xTarget)],
            rows: [['Costo $ (y)', String(k), String(2 * k), String(3 * k), '?']],
          },
          questionType: 'numeric',
          correctAnswer: (k * xTarget).toString(),
          explanation: `La constante es k = ${k}. Para x = ${xTarget}, y = ${k} × ${xTarget} = ${k * xTarget}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Tabla Proporcionalidad Directa',
        };
      } else if (sub === 1) {
        const k = randChoice([24, 36, 48, 60, 72]);
        const xList = k === 60 ? [2, 3, 4, 5] : k === 72 ? [2, 3, 4, 8] : [2, 3, 4, 6];
        return {
          id: qId,
          prompt: `Observa la tabla de PROPORCIONALIDAD INVERSA: si ${xList[0]} personas tardan ${k / xList[0]} días, ¿qué valor corresponde en "?" para ${xList[3]} trabajadores?`,
          visualType: 'table_data',
          visualData: {
            title: 'Proporcionalidad Inversa (x · y = k)',
            headers: ['Trabajadores (x)', String(xList[0]), String(xList[1]), String(xList[2]), String(xList[3])],
            rows: [['Días (y)', String(k / xList[0]), String(k / xList[1]), String(k / xList[2]), '?']],
          },
          questionType: 'numeric',
          correctAnswer: (k / xList[3]).toString(),
          explanation: `El producto constante es ${xList[0]} × ${k / xList[0]} = ${k}. Por lo tanto ${k} ÷ ${xList[3]} = ${k / xList[3]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Tabla Proporcionalidad Inversa',
        };
      } else {
        const isDirect = absV % 2 === 0;
        const k = randChoice([12, 24, 36, 48, 60]);
        const rows = isDirect
          ? [['y', String(k), String(2 * k), String(3 * k), String(4 * k)]]
          : [['y', String(k), String(k / 2), String(k / 3), String(k / 4)]];
        const correct = isDirect ? 'Proporcionalidad Directa' : 'Proporcionalidad Inversa';
        return {
          id: qId,
          prompt: `Analiza la variación en la tabla (para x = 1, 2, 3, 4 se obtienen y = ${rows[0].slice(1).join(', ')}). ¿A qué tipo de relación corresponde?`,
          visualType: 'table_data',
          visualData: {
            title: 'Clasificar Relación',
            headers: ['x', '1', '2', '3', '4'],
            rows,
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            isDirect ? 'Proporcionalidad Inversa' : 'Proporcionalidad Directa',
            'No existe proporcionalidad',
            'Variación constante nula',
          ]),
          correctAnswer: correct,
          explanation: isDirect
            ? `El cociente y/x es siempre ${k} (proporcionalidad directa).`
            : `El producto x·y es siempre ${k} (proporcionalidad inversa).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Clasificar Tablas',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const k = randChoice([24, 36, 40, 48, 60]);
        const p1 = randChoice([2, 3, 4]);
        const p2 = randChoice([6, 8, 10, 12].filter(n => k % n === 0 && n !== p1));
        const d1 = k / p1;
        const d2 = k / p2;
        return {
          id: qId,
          prompt: `Para pintar la fachada de la escuela, ${p1} pintores demoran ${d1} días trabajando al mismo ritmo. Si se contratan ${p2} pintores, ¿cuántos días demorarán?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: d2.toString(),
          explanation: `Proporcionalidad inversa: ${p1} × ${d1} = ${k} días-pintor. Con ${p2} pintores: ${k} ÷ ${p2} = ${d2} días.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas Proporcionalidad Inversa',
        };
      } else if (sub === 1) {
        const litros1 = randInt(2, 5);
        const kmPorL = randInt(11, 16);
        const km1 = litros1 * kmPorL;
        const litros2 = litros1 + randInt(3, 6);
        return {
          id: qId,
          prompt: `Un furgón escolar recorre ${km1} km con ${litros1} litros de bencina a rendimiento constante. ¿Cuántos kilómetros recorrerá con ${litros2} litros?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: (litros2 * kmPorL).toString(),
          explanation: `Rendimiento unitario: ${km1} ÷ ${litros1} = ${kmPorL} km/L. Con ${litros2} L: ${litros2} × ${kmPorL} = ${litros2 * kmPorL} km.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas Proporcionalidad Directa',
        };
      } else {
        const v1 = randChoice([40, 50, 60]);
        const t1 = randChoice([4, 6]);
        const dist = v1 * t1;
        const v2 = randChoice([80, 100, 120].filter(vel => dist % vel === 0 && vel !== v1));
        const t2 = dist / v2;
        return {
          id: qId,
          prompt: `A una rapidez constante de ${v1} km/h, un bus tarda ${t1} horas en cubrir cierto trayecto. Si viaja a ${v2} km/h por la misma ruta, ¿cuántas horas tardará?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(t2),
          explanation: `La distancia es constante (${v1} × ${t1} = ${dist} km). A ${v2} km/h demora ${dist} ÷ ${v2} = ${t2} horas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Rapidez y Tiempo (Inversa)',
        };
      }
    }
  },

  // =========================================================
  // 8° BÁSICO OA 02: Multiplicación y división de racionales Q (+ y -)
  // =========================================================
  '8_basico::OA 02': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const n1 = -randInt(1, 5);
        const d1 = randChoice([2, 3, 4, 5]);
        const n2 = randInt(1, 5);
        const d2 = randChoice([2, 3, 5]);
        const res = simplifyFrac(n1 * n2, d1 * d2);
        return {
          id: qId,
          prompt: `Calcula la multiplicación de números racionales aplicando la regla de signos:`,
          context: `(${n1}/${d1}) × (${n2}/${d2}) = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            res.str,
            [
              res.d === 1 ? `${Math.abs(res.n)}` : `${Math.abs(res.n)}/${res.d}`,
              `${n1 * n2}/${d1 + d2}`,
              `${res.n - 1}/${res.d + 2}`,
            ],
            ['-1/2', '3/4', '-2/3', '5/6']
          ),
          correctAnswer: res.str,
          explanation: `Negativo por positivo da negativo. Multiplicamos numeradores y denominadores y simplificamos: ${res.str}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Producto en Q',
        };
      } else if (sub === 1) {
        const a = -(randInt(12, 48) / 10);
        const b = randChoice([-2, -4, 2, 5]);
        const prod = Math.round(a * b * 100) / 100;
        return {
          id: qId,
          prompt: `Calcula la multiplicación de racionales respetando los signos:`,
          context: `(${formatDec(a)}) × (${b}) = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(prod),
          explanation: `${b < 0 ? 'Negativo × negativo = positivo' : 'Negativo × positivo = negativo'}: ${formatDec(prod)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Decimales con Signo',
        };
      } else {
        const n1 = -randInt(1, 4);
        const d1 = randChoice([3, 4, 5]);
        const n2 = -randInt(1, 4);
        const d2 = randChoice([2, 3, 5]);
        const res = simplifyFrac(n1 * n2, d1 * d2);
        return {
          id: qId,
          prompt: `Multiplica las dos fracciones negativas y simplifica si corresponde:`,
          context: `(${n1}/${d1}) × (${n2}/${d2}) = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(res.str, [`-${res.str}`, `${n1 + n2}/${d1 * d2}`, `${res.n}/${res.d + 2}`], ['-1/2', '3/4', '-2/3', '5/6']),
          correctAnswer: res.str,
          explanation: `(-) × (-) = (+). Multiplicamos (${Math.abs(n1)}×${Math.abs(n2)}) / (${d1}×${d2}) = ${res.str}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Signos en Fracciones',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const n1 = -randInt(1, 5);
        const d1 = randChoice([2, 3, 4, 6]);
        const n2 = randInt(1, 4);
        const d2 = randChoice([2, 3, 5]);
        const res = simplifyFrac(n1 * d2, d1 * n2);
        return {
          id: qId,
          prompt: `Calcula la división de números racionales:`,
          context: `(${n1}/${d1}) ÷ (${n2}/${d2}) = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            res.str,
            [
              res.d === 1 ? `${Math.abs(res.n)}` : `${Math.abs(res.n)}/${res.d}`,
              simplifyFrac(n1 * n2, d1 * d2).str,
              `${res.n}/${res.d + 2}`,
            ],
            ['-1/2', '3/4', '-2/3', '5/6']
          ),
          correctAnswer: res.str,
          explanation: `(${n1}/${d1}) × (${d2}/${n2}) = ${res.str}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: División de Fracciones en Q',
        };
      } else if (sub === 1) {
        const q = -randInt(3, 12);
        const d = randChoice([0.2, 0.4, 0.5, -0.5]);
        const dividend = Math.round(q * d * 100) / 100;
        return {
          id: qId,
          prompt: `Calcula el cociente entre decimales aplicando la regla de signos:`,
          context: `(${formatDec(dividend)}) ÷ (${formatDec(d)}) = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: q.toString(),
          explanation: `Aplicando la regla de signos de la división y dividiendo decimales: ${q}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: División Decimal en Q',
        };
      } else {
        const a = -(randInt(12, 35) / 10);
        const b = -(randInt(12, 25) / 10);
        const prod = Math.round(a * b * 100) / 100;
        return {
          id: qId,
          prompt: `Multiplica ambos números decimales negativos:`,
          context: `(${formatDec(a)}) × (${formatDec(b)}) = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(prod),
          explanation: `Negativo por negativo da positivo: ${formatDec(Math.abs(a))} × ${formatDec(Math.abs(b))} = ${formatDec(prod)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Producto de Decimales Negativos',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const baja = -(randInt(12, 35) / 10);
        const horas = randInt(3, 6);
        const total = Math.round(baja * horas * 10) / 10;
        return {
          id: qId,
          prompt: `En una cámara de congelado, la temperatura desciende ${formatDec(Math.abs(baja))}°C cada hora (${formatDec(baja)}°C/h). ¿Cuál es la variación total en °C después de ${horas} horas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(total),
          explanation: `(${formatDec(baja)}) × ${horas} = ${formatDec(total)}°C.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas con Racionales',
        };
      } else if (sub === 1) {
        const rate = -(randInt(2, 6) + 0.5);
        const mins = randInt(4, 9);
        const depth = Math.round(rate * mins * 10) / 10;
        return {
          id: qId,
          prompt: `Un robot submarino se encuentra a ${formatDec(depth)} m de profundidad tras descender de manera uniforme durante ${mins} minutos. ¿Cuál fue su cambio de posición por cada minuto (en m/min)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(rate),
          explanation: `(${formatDec(depth)}) ÷ ${mins} = ${formatDec(rate)} m/min.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: División Racional en Contexto',
        };
      } else {
        const n1 = -randInt(1, 3);
        const d1 = randChoice([2, 4, 5]);
        const steps = randChoice([3, 5, 6]);
        const res = simplifyFrac(n1 * steps, d1);
        return {
          id: qId,
          prompt: `Un estanque varía su nivel en ${n1}/${d1} metros cada día. ¿Cuál es la variación acumulada al cabo de ${steps} días?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(res.str, [
            `${Math.abs(res.n)}/${res.d}`,
            `${n1 + steps}/${d1}`,
            `${res.n - 1}/${res.d + 1}`,
          ], ['-1/2', '-3/4', '-5/2']),
          correctAnswer: res.str,
          explanation: `(${n1}/${d1}) × ${steps} = ${res.str} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Multiplicación Fraccionaria en Q',
        };
      }
    }
  },

  // =========================================================
  // 8° BÁSICO OA 03: Potencias y propiedades (SIN raíces)
  // =========================================================
  '8_basico::OA 03': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const b = randInt(2, 5);
        const e1 = randInt(1, 3);
        const e2 = randInt(1, 2);
        const ans = Math.pow(b, e1 + e2);
        return {
          id: qId,
          prompt: `Aplica la propiedad de multiplicación de potencias de igual base y calcula:`,
          context: `${b}${sup(e1)} × ${b}${sup(e2)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `Se conserva la base ${b} y se suman exponentes (${e1} + ${e2} = ${e1 + e2}): ${b}${sup(e1 + e2)} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Producto Igual Base',
        };
      } else if (sub === 1) {
        const b = randInt(2, 6);
        const e2 = randInt(1, 2);
        const diff = randInt(1, 3);
        const e1 = e2 + diff;
        const ans = Math.pow(b, diff);
        return {
          id: qId,
          prompt: `Aplica la propiedad de división de potencias de igual base y calcula:`,
          context: `${b}${sup(e1)} ÷ ${b}${sup(e2)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `Se conserva la base y se restan exponentes (${e1} − ${e2} = ${diff}): ${b}${sup(diff)} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Cociente Igual Base',
        };
      } else {
        const negB = -randInt(2, 5);
        const exp = randChoice([2, 3]);
        const ans = Math.pow(negB, exp);
        return {
          id: qId,
          prompt: `Calcula el valor de la potencia de base negativa:`,
          context: `(${negB})${sup(exp)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: exp === 2
            ? `(${negB}) × (${negB}) = ${ans} (exponente par da positivo).`
            : `(${negB}) × (${negB}) × (${negB}) = ${ans} (exponente impar conserva negativo).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Base Entera Negativa',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const b = randInt(2, 4);
        const e1 = randInt(2, 3);
        const e2 = randInt(2, 3);
        const correct = `${b}${sup(e1 * e2)}`;
        return {
          id: qId,
          prompt: `Aplica la propiedad de POTENCIA DE UNA POTENCIA:`,
          context: `(${b}${sup(e1)})${sup(e2)} = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${b}${sup(e1 + e2)}`, `${b * e2}${sup(e1)}`, `${b}${sup(Math.abs(e1 - e2) + 1)}`], [`${b}${sup(e1 * e2 + 2)}`, `${b + 1}${sup(e1 + e2)}`, `${b}${sup(e1 * e2 + 3)}`]),
          correctAnswer: correct,
          explanation: `Se conserva la base y se multiplican los exponentes (${e1} × ${e2} = ${e1 * e2}): ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Potencia de Potencia',
        };
      } else if (sub === 1) {
        const a = randInt(2, 5);
        const b = randInt(2, 4);
        const e = randInt(2, 3);
        const ans = Math.pow(a * b, e);
        return {
          id: qId,
          prompt: `Aplica la propiedad de multiplicación de potencias de igual exponente y calcula:`,
          context: `${a}${sup(e)} × ${b}${sup(e)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `(${a} × ${b})${sup(e)} = ${a * b}${sup(e)} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Igual Exponente',
        };
      } else {
        const base = randInt(4, 9);
        const e = randInt(2, 4);
        const e2 = randInt(1, e - 1);
        const eDiv = 1;
        const ans = Math.pow(base, e + e2 - eDiv);
        return {
          id: qId,
          prompt: `Reduce aplicando propiedades y calcula el valor final:`,
          context: `(${base}${sup(e)} × ${base}${sup(e2)}) ÷ ${base}${sup(eDiv)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `Sumamos y restamos los exponentes (${e} + ${e2} − ${eDiv} = ${e + e2 - eDiv}): ${base}${sup(e + e2 - eDiv)} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Propiedades Combinadas',
        };
      }
    } else {
      const sub = absV % 5;
      if (sub === 0) {
        const base = randChoice([2, 3]);
        const initPow = randInt(1, 2);
        const hours = randInt(2, 5);
        const ans = Math.pow(base, initPow + hours);
        return {
          id: qId,
          prompt: `Una población de bacterias comienza con ${base}${sup(initPow)} ejemplares y se ${base === 2 ? 'duplica' : 'triplica'} cada hora. ¿Cuántas bacterias habrá tras ${hours} horas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `${base}${sup(initPow)} × ${base}${sup(hours)} = ${base}${sup(initPow + hours)} = ${ans} bacterias.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Crecimiento Exponencial',
        };
      } else if (sub === 1) {
        const folds = randInt(4, 9);
        const ans = Math.pow(2, folds);
        return {
          id: qId,
          prompt: `Si doblas una hoja de papel por la mitad ${folds} veces seguidas, ¿cuántas capas de grosor tendrá al final?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `Cada doblez multiplica por 2: 2${sup(folds)} = ${ans} capas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Potencias de 2 en Contexto',
        };
      } else if (sub === 2) {
        const b = randInt(2, 5);
        const e1 = randInt(2, 3);
        const e2 = randInt(2, 3);
        const eDiv = e1 * e2 - randInt(1, 3);
        const ans = Math.pow(b, e1 * e2 - eDiv);
        return {
          id: qId,
          prompt: `Simplifica aplicando propiedades de potencias y calcula el resultado numérico:`,
          context: `(${b}${sup(e1)})${sup(e2)} ÷ ${b}${sup(eDiv)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `(${b}${sup(e1)})${sup(e2)} = ${b}${sup(e1 * e2)}. Luego ${b}${sup(e1 * e2)} ÷ ${b}${sup(eDiv)} = ${b}${sup(e1 * e2 - eDiv)} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Propiedades Combinadas',
        };
      } else if (sub === 3) {
        const a = randInt(6, 15);
        const b = randChoice([2, 3, 5]);
        const mult = a * b;
        const e = randChoice([2, 3]);
        const ans = Math.pow(a, e);
        return {
          id: qId,
          prompt: `Aplica la propiedad de división de potencias de igual exponente para calcular sin multiplicar números grandes:`,
          context: `${mult}${sup(e)} ÷ ${b}${sup(e)} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `(${mult} ÷ ${b})${sup(e)} = ${a}${sup(e)} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Cociente de Igual Exponente',
        };
      } else {
        const b = randInt(2, 9);
        const exp = randInt(3, 6);
        const ans = 1 + Math.pow(b, 0) + (exp > 4 ? 1 : 0);
        return {
          id: qId,
          prompt: `Calcula el valor numérico de la expresión con potencias:`,
          context: `${b}⁰ + (${b + exp})⁰${exp > 4 ? ` + 1${sup(exp)}` : ''} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `Toda potencia de base distinta de cero elevada a 0 vale 1 (y 1${sup(exp)} = 1). La suma da ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Propiedad del Exponente Cero',
        };
      }
    }
  },

  // =========================================================
  // 8° BÁSICO OA 04: Raíces cuadradas de números naturales (SIN potencias sueltas)
  // =========================================================
  '8_basico::OA 04': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    if (level === 'facil') {
      const r = randInt(2, 15);
      const sq = r * r;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Calcula la raíz cuadrada exacta:`,
          context: `√${sq} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: r.toString(),
          explanation: `√${sq} = ${r} porque ${r} × ${r} = ${sq}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Raíces Cuadradas Exactas',
        };
      } else if (sub === 1) {
        const r2 = randInt(2, 12);
        return {
          id: qId,
          prompt: `Calcula la suma de estas dos raíces cuadradas exactas:`,
          context: `√${sq} + √${r2 * r2} = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: (r + r2).toString(),
          explanation: `√${sq} = ${r} y √${r2 * r2} = ${r2}. Sumamos: ${r} + ${r2} = ${r + r2}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Suma de Raíces',
        };
      } else {
        return {
          id: qId,
          prompt: `Si √n = ${r}, ¿cuál es el número natural "n" bajo la raíz?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(sq),
          explanation: `Como √${sq} = ${r}, el radicando es ${r} × ${r} = ${sq}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Radicando Exacto',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const lo = randInt(3, 12);
        const hi = lo + 1;
        const n = randInt(lo * lo + 1, hi * hi - 1);
        const correct = `Entre ${lo} y ${hi}`;
        return {
          id: qId,
          prompt: `Estima el valor de la raíz cuadrada inexacta √${n}. ¿Entre qué dos números naturales consecutivos se ubica en la recta numérica?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `Entre ${Math.max(1, lo - 1)} y ${lo}`,
            `Entre ${hi} y ${hi + 1}`,
            `Entre ${lo + 2} y ${hi + 2}`,
          ]),
          correctAnswer: correct,
          explanation: `Como ${lo}² = ${lo * lo} < ${n} < ${hi * hi} = ${hi}², entonces √${n} está entre ${lo} y ${hi}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Estimación de Raíces',
        };
      } else if (sub === 1) {
        const lo = randInt(3, 11);
        const hi = lo + 1;
        const closerLow = absV % 4 < 2;
        const n = closerLow ? lo * lo + 2 : hi * hi - 2;
        const ans = closerLow ? lo : hi;
        return {
          id: qId,
          prompt: `¿A qué número natural entero es MÁS CERCANO el valor de √${n}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ans.toString(),
          explanation: `${n} está mucho más cerca de ${ans}² = ${ans * ans} que del otro cuadrado perfecto vecino.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Aproximación de Raíces',
        };
      } else {
        const a = randInt(5, 11);
        const inside = a * a + randInt(3, a);
        const bigSqrt = `√${inside}`;
        return {
          id: qId,
          prompt: `Sin usar calculadora, compara √${inside} con el entero ${a}. ¿Cuál de los dos es MAYOR?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(bigSqrt, [String(a), 'Son exactamente iguales', 'No se pueden comparar']),
          correctAnswer: bigSqrt,
          explanation: `Como ${a} = √${a * a} y ${inside} > ${a * a}, entonces √${inside} > ${a}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación de Raíces',
        };
      }
    } else {
      const lado = randInt(5, 16);
      const area = lado * lado;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Una plaza de forma cuadrada tiene un área total de ${area} m². ¿Cuántos metros mide su PERÍMETRO completo?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(lado * 4),
          explanation: `Lado = √${area} = ${lado} m. Perímetro = 4 × ${lado} = ${lado * 4} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Raíces y Perímetro',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Una baldosa cuadrada cubre una superficie exacta de ${area} cm². ¿Cuántos centímetros mide cada uno de sus lados?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(lado),
          explanation: `Lado = √${area} = ${lado} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Raíces en Geometría',
        };
      } else {
        const l2 = randInt(3, lado - 2);
        return {
          id: qId,
          prompt: `Se juntan dos patios cuadrados de áreas ${area} m² y ${l2 * l2} m² uno al lado del otro. ¿Cuántos metros suman sus dos lados en línea recta?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(lado + l2),
          explanation: `√${area} + √${l2 * l2} = ${lado} + ${l2} = ${lado + l2} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Combinación de Cuadrados',
        };
      }
    }
  },

  // =========================================================
  // 8° BÁSICO OA 06: Operaciones algebraicas, productos notables y factorización
  // =========================================================
  '8_basico::OA 06': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const a = randInt(2, 8);
      const b = randInt(2, 9);
      const c = randInt(1, 8);
      const sub = absV % 4;
      if (sub === 0) {
        const correct = `${a * b}x + ${a * c}`;
        return {
          id: qId,
          prompt: `Aplica la propiedad distributiva para desarrollar la expresión:`,
          context: `${a}(${b}x + ${c}) = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            correct,
            [`${a * b}x + ${c}`, `${a + b}x + ${a + c}`, `${a * b}x + ${a + c}`],
            [`${a * b}x + ${a * c + 2}`, `${a * b + 1}x + ${a * c}`, `${a * b + 2}x + ${c}`]
          ),
          correctAnswer: correct,
          explanation: `${a}·${b}x + ${a}·${c} = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Propiedad Distributiva',
        };
      } else if (sub === 1) {
        const yTerm = c === 1 ? 'y' : `${c}y`;
        const acyTerm = a * c === 1 ? 'xy' : `${a * c}xy`;
        const correct = `${a}x(${b} + ${yTerm})`;
        return {
          id: qId,
          prompt: `Factoriza por factor común máximo la expresión algebraica:`,
          context: `${a * b}x + ${acyTerm} = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`${a}(${b}x + ${yTerm})`, `${a}x(${b}y + ${c})`, `${a * b}x(1 + ${yTerm})`]),
          correctAnswer: correct,
          explanation: `El factor común es ${a}x. Al dividir cada término queda ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Factorización por Factor Común',
        };
      } else if (sub === 2) {
        const correct = `${a * b}x² − ${a * c}x`;
        return {
          id: qId,
          prompt: `Multiplica el monomio por el binomio:`,
          context: `${a}x(${b}x − ${c}) = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${a * b}x − ${a * c}x`,
            `${a * b}x² − ${c}`,
            `${a + b}x² − ${a * c}x`,
          ]),
          correctAnswer: correct,
          explanation: `${a}x · ${b}x = ${a * b}x² y ${a}x · (−${c}) = −${a * c}x.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Producto Monomio por Binomio',
        };
      } else {
        const c1 = randInt(2, 7);
        const c2 = randInt(3, 8);
        const n1 = randInt(1, 6);
        const n2 = randInt(2, 7);
        const correct = `${c1 + c2}x + ${n1 + n2}`;
        return {
          id: qId,
          prompt: `Reduce términos semejantes sumando los dos binomios:`,
          context: `(${c1}x + ${n1}) + (${c2}x + ${n2}) = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${c1 + c2}x² + ${n1 + n2}`,
            `${c1 * c2}x + ${n1 + n2}`,
            `${c1 + c2}x + ${n1 * n2}`,
          ]),
          correctAnswer: correct,
          explanation: `Sumamos los términos en x (${c1}x + ${c2}x = ${c1 + c2}x) y los constantes (${n1} + ${n2} = ${n1 + n2}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Adición de Expresiones Algebraicas',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      const a = randInt(2, 10);
      if (sub === 0) {
        const isMinus = absV % 8 >= 4;
        const sign = isMinus ? '-' : '+';
        const correct = `x² ${sign} ${2 * a}x + ${a * a}`;
        return {
          id: qId,
          prompt: `Desarrolla el cuadrado de binomio:`,
          context: `(x ${sign} ${a})² = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            correct,
            [
              `x² ${sign} ${a * a}`,
              `x² ${sign} ${a}x + ${a * a}`,
              `x² ${sign} ${2 * a}x + ${2 * a}`,
            ],
            [`x² ${sign} ${2 * a + 2}x + ${a * a}`, `x² ${sign} ${a + 1}x + ${a * a + 1}`]
          ),
          correctAnswer: correct,
          explanation: `(x ${sign} ${a})² = x² ${sign} 2·x·${a} + ${a}² = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Cuadrado de Binomio',
        };
      } else if (sub === 1) {
        const correct = `x² - ${a * a}`;
        return {
          id: qId,
          prompt: `Desarrolla el producto notable:`,
          context: `(x + ${a})(x - ${a}) = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`x² + ${a * a}`, `x² - ${2 * a}x - ${a * a}`, `x² - ${2 * a}`], [`x² - ${a * a + 5}`, `x² + ${a}x - ${a * a}`]),
          correctAnswer: correct,
          explanation: `(x + ${a})(x - ${a}) = x² - ${a}² = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Suma por Diferencia',
        };
      } else if (sub === 2) {
        const b = a === 2 ? randInt(3, 9) : randInt(2, 9);
        const correct = `x² + ${a + b}x + ${a * b}`;
        return {
          id: qId,
          prompt: `Multiplica los dos binomios con término común:`,
          context: `(x + ${a})(x + ${b}) = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            correct,
            [
              `x² + ${a * b}x + ${a + b}`,
              `x² + ${a + b}x + ${a + b}`,
              `x² + ${a * b}`,
            ],
            ['x² + 5x + 6', 'x² + 6x + 8', 'x² + 7x + 12']
          ),
          correctAnswer: correct,
          explanation: `x² + (${a}+${b})x + (${a}·${b}) = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Multiplicación de Binomios',
        };
      } else {
        const k = randInt(2, 11);
        const correct = `(x + ${k})(x - ${k})`;
        return {
          id: qId,
          prompt: `Factoriza la diferencia de cuadrados:`,
          context: `x² - ${k * k} = ?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`(x - ${k})²`, `(x + ${k})²`, `(x + ${k * k})(x - 1)`]),
          correctAnswer: correct,
          explanation: `x² - ${k}² = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Factorizar Diferencia de Cuadrados',
        };
      }
    } else {
      const sub = absV % 4;
      const a = randInt(2, 9);
      const b = randInt(2, 8);
      if (sub === 0) {
        const sum = a + b;
        const prod = a * b;
        const correct = `(x + ${a})(x + ${b})`;
        return {
          id: qId,
          prompt: `El área total de un rectángulo viene dada por la expresión x² + ${sum}x + ${prod}. ¿Qué factorización representa la medida de su largo por su ancho?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`(x + ${prod})(x + 1)`, `(x - ${a})(x - ${b})`, `(x + ${a})(x - ${b})`]),
          correctAnswer: correct,
          explanation: `Buscamos dos números que sumen ${sum} y multipliquen ${prod}: ${a} y ${b} → ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Factorización y Áreas',
        };
      } else if (sub === 1) {
        const coef = randInt(2, 5);
        const correct = `${coef * coef}x² - ${a * a}`;
        return {
          id: qId,
          prompt: `Calcula la superficie de un rectángulo cuyos lados miden (${coef}x + ${a}) cm y (${coef}x - ${a}) cm:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${coef * coef}x² + ${a * a}`,
            `${coef}x² - ${a * a}`,
            `${coef * coef}x² - ${2 * coef * a}x - ${a * a}`,
          ]),
          correctAnswer: correct,
          explanation: `Aplicando suma por su diferencia: (${coef}x)² - ${a}² = ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Producto Notable en Geometría',
        };
      } else if (sub === 2) {
        const missing = 2 * a;
        return {
          id: qId,
          prompt: `Al desarrollar el cuadrado de binomio (x + ${a})² se obtiene x² + [?]x + ${a * a}. ¿Qué número va en [?]?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(missing),
          explanation: `El término central es el doble del producto: 2 × 1 × ${a} = ${missing}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Coeficiente en Producto Notable',
        };
      } else {
        const c = randInt(3, 9);
        const sideSum = a + b;
        const correct = `(x + ${c})²`;
        return {
          id: qId,
          prompt: `Un terreno cuadrado tiene un área de x² + ${2 * c}x + ${c * c} m². ¿Qué expresión factorizada representa el producto de sus dos lados iguales?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `(x + ${c})(x - ${c})`,
            `(x + ${c * c})(x + 1)`,
            `(x + ${sideSum})²`,
          ]),
          correctAnswer: correct,
          explanation: `Como x² + ${2 * c}x + ${c * c} es un trinomio cuadrado perfecto (2·${c}=${2 * c} y ${c}²=${c * c}), equivale a ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Trinomio Cuadrado Perfecto',
        };
      }
    }
  },

  // =========================================================
  // 8° BÁSICO OA 07: Función lineal f(x) = mx (sin +n)
  // =========================================================
  '8_basico::OA 07': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const m = randInt(2, 16);
    const xVal = randInt(2, 14);
    if (level === 'facil') {
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Dada la función lineal f(x) = ${m}x, calcula el valor de f(${xVal}):`,
          context: `f(${xVal}) = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: (m * xVal).toString(),
          explanation: `f(${xVal}) = ${m} × ${xVal} = ${m * xVal}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Evaluación Función Lineal',
        };
      } else if (sub === 1) {
        const correct = '(0, 0)';
        return {
          id: qId,
          prompt: `Toda función lineal de la forma f(x) = mx (como f(x) = ${m}x) pasa obligatoriamente por el punto:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`(0, ${m})`, `(1, 0)`, `(${m}, 0)`]),
          correctAnswer: correct,
          explanation: `Si x = 0, entonces f(0) = ${m}·0 = 0, por lo que pasa por el origen (0, 0).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Propiedad del Origen',
        };
      } else {
        const ans = `f(x) = ${m}x`;
        return {
          id: qId,
          prompt: `¿Cuál de las siguientes expresiones representa una FUNCIÓN LINEAL de pendiente ${m}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [`f(x) = ${m}x + 4`, `f(x) = x + ${m}`, `f(x) = ${m}`]),
          correctAnswer: ans,
          explanation: `Una función lineal tiene la forma f(x) = mx (en este caso m = ${m}, n = 0).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reconocer Función Lineal',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        return {
          id: qId,
          prompt: `La tabla corresponde a f(x) = mx, pasando por (1, ${m}), (2, ${2 * m}) y (3, ${3 * m}). ¿Cuál es el valor de la pendiente m?`,
          visualType: 'table_data',
          visualData: {
            title: 'Función Lineal f(x) = mx',
            headers: ['x', '0', '1', '2', '3'],
            rows: [['f(x)', '0', String(m), String(2 * m), String(3 * m)]],
          },
          questionType: 'numeric',
          correctAnswer: m.toString(),
          explanation: `Dividiendo f(x) / x para cualquier x ≠ 0: ${2 * m} ÷ 2 = ${m}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Pendiente en Tabla',
        };
      } else if (sub === 1) {
        const yOut = m * xVal;
        return {
          id: qId,
          prompt: `Si en la función lineal f(x) = ${m}x se obtiene f(x) = ${yOut}, ¿cuál fue el valor de entrada x?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: xVal.toString(),
          explanation: `${m}x = ${yOut} ➔ x = ${yOut} ÷ ${m} = ${xVal}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Preimagen Función Lineal',
        };
      } else {
        const pt = `(${xVal}, ${m * xVal})`;
        return {
          id: qId,
          prompt: `¿Cuál de los siguientes pares ordenados (x, f(x)) pertenece al gráfico de la función lineal f(x) = ${m}x?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(pt, [`(${xVal}, ${m + xVal})`, `(${m * xVal}, ${xVal})`, `(${xVal}, ${m * xVal + 3})`]),
          correctAnswer: pt,
          explanation: `Para x = ${xVal}, f(${xVal}) = ${m} × ${xVal} = ${m * xVal}, por lo que pasa por ${pt}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Puntos del Gráfico',
        };
      }
    } else {
      const precio = randChoice([350, 450, 600, 750, 900]);
      const cant = randInt(4, 12);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En un quiosco cada jugo cuesta ${formatCLP(precio)} sin cargo fijo, modelado por f(x) = ${precio}x. ¿Cuánto pagará un grupo por ${cant} jugos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: (precio * cant).toString(),
          explanation: `f(${cant}) = ${precio} × ${cant} = ${formatCLP(precio * cant)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Modelamiento Lineal',
        };
      } else if (sub === 1) {
        const vel = randChoice([60, 75, 80, 90]);
        const dist = vel * cant;
        return {
          id: qId,
          prompt: `Un tren viaja a rapidez constante siguiendo f(t) = ${vel}t (km en t horas). ¿Cuántas horas "t" tarda en recorrer ${dist} km?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(cant),
          explanation: `${vel}t = ${dist} ➔ t = ${dist} ÷ ${vel} = ${cant} horas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Tiempo en Función Lineal',
        };
      } else {
        const rate = randInt(12, 35);
        const correct = `f(t) = ${rate}t`;
        return {
          id: qId,
          prompt: `Una impresora rápida imprime exactamente ${rate} páginas por minuto, partiendo desde 0 páginas. ¿Qué función lineal modela las páginas impresas en "t" minutos?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`f(t) = t + ${rate}`, `f(t) = ${rate}t + ${rate}`, `f(t) = ${rate}`]),
          correctAnswer: correct,
          explanation: `Como es proporcional sin valor inicial distinto de 0, el modelo es ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Construir Modelo Lineal',
        };
      }
    }
  },

  // =========================================================
  // 8° BÁSICO OA 10: Función afín f(x) = mx + n (n ≠ 0)
  // =========================================================
  '8_basico::OA 10': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const m = randInt(2, 8);
    const n = randInt(2, 15);
    const xVal = randInt(2, 9);
    if (level === 'facil') {
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En la función afín f(x) = ${m}x + ${n}, ¿cuál es el valor de la PENDIENTE (m)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: m.toString(),
          explanation: `En f(x) = mx + n, la pendiente m es el número que multiplica a x: ${m}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Pendiente de Función Afín',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `¿Cuál es el coeficiente de posición o intercepto "n" en la función afín f(x) = ${m}x + ${n}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: n.toString(),
          explanation: `El término independiente n = ${n} indica dónde corta al eje Y: (0, ${n}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Intercepto en Y',
        };
      } else {
        const ans = m * xVal + n;
        return {
          id: qId,
          prompt: `Evalúa la función afín f(x) = ${m}x + ${n} para x = ${xVal}:`,
          context: `f(${xVal}) = ?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `f(${xVal}) = (${m} × ${xVal}) + ${n} = ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Evaluar Función Afín',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const yOut = m * xVal + n;
        return {
          id: qId,
          prompt: `Dada la función afín f(x) = ${m}x + ${n}, ¿qué valor debe ir en "?" en la tabla?`,
          visualType: 'table_data',
          visualData: {
            title: `Función Afín f(x) = ${m}x + ${n}`,
            headers: ['x', '0', '1', '2', String(xVal)],
            rows: [['f(x)', String(n), String(m + n), String(2 * m + n), '?']],
          },
          questionType: 'numeric',
          correctAnswer: yOut.toString(),
          explanation: `f(${xVal}) = ${m}(${xVal}) + ${n} = ${yOut}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Evaluación Función Afín',
        };
      } else if (sub === 1) {
        const yOut = m * xVal + n;
        return {
          id: qId,
          prompt: `Para la función afín f(x) = ${m}x + ${n}, ¿qué valor de x produce f(x) = ${yOut}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: xVal.toString(),
          explanation: `${m}x + ${n} = ${yOut} ➔ ${m}x = ${m * xVal} ➔ x = ${xVal}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Preimagen Función Afín',
        };
      } else {
        const correct = `f(x) = ${m}x + ${n}`;
        return {
          id: qId,
          prompt: `Observa los valores de la tabla. ¿Qué expresión algebraica corresponde a esta función afín?`,
          visualType: 'table_data',
          visualData: {
            title: 'Identificar Función Afín',
            headers: ['x', '0', '1', '2', '3'],
            rows: [['f(x)', String(n), String(m + n), String(2 * m + n), String(3 * m + n)]],
          },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`f(x) = ${n}x + ${m}`, `f(x) = ${m}x`, `f(x) = ${m + n}x`]),
          correctAnswer: correct,
          explanation: `En x = 0 vale ${n} (intercepto) y avanza de ${m} en ${m} por cada unidad de x (pendiente): ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Regla desde Tabla',
        };
      }
    } else {
      const fijo = randChoice([800, 1000, 1200, 1500]);
      const varKm = randChoice([400, 500, 600]);
      const km = randInt(4, 12);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Un servicio de reparto cobra una tarifa fija de ${formatCLP(fijo)} más ${formatCLP(varKm)} por kilómetro recorrido. ¿Cuánto cuesta un envío de ${km} km?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: (varKm * km + fijo).toString(),
          explanation: `f(${km}) = ${varKm}×${km} + ${fijo} = ${formatCLP(varKm * km + fijo)}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas Función Afín',
        };
      } else if (sub === 1) {
        const total = varKm * km + fijo;
        return {
          id: qId,
          prompt: `Con la tarifa f(x) = ${varKm}x + ${fijo}, un cliente pagó ${formatCLP(total)}. ¿Cuántos kilómetros recorrió el envío?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(km),
          explanation: `(${total} − ${fijo}) ÷ ${varKm} = ${total - fijo} ÷ ${varKm} = ${km} km.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Despejar en Función Afín',
        };
      } else {
        const ini = randChoice([120, 200, 350]);
        const rate = randInt(5, 15);
        const correct = `f(t) = ${ini} - ${rate}t`;
        return {
          id: qId,
          prompt: `Un estanque comienza con ${ini} litros de agua y pierde ${rate} litros cada minuto "t". ¿Qué función afín representa los litros restantes tras t minutos?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`f(t) = ${ini} + ${rate}t`, `f(t) = ${rate}t - ${ini}`, `f(t) = ${rate}t`]),
          correctAnswer: correct,
          explanation: `Parte en ${ini} (término fijo) y disminuye en ${rate} por cada minuto t: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Modelar Decrecimiento Afín',
        };
      }
    }
  },

  // =========================================================
  // 8° BÁSICO OA 08 & OA 09: Ecuaciones e Inecuaciones en Z/Q
  // =========================================================
  '8_basico::OA 08': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const x = randInt(2, 12);
    if (level === 'facil') {
      const a = randInt(2, 5);
      const b = randInt(3, 12);
      if (sub === 0) {
        const c = a * x + b;
        return {
          id: qId,
          prompt: `Resuelve la ecuación lineal de primer grado:`,
          context: `${a}x + ${b} = ${c}`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: x.toString(),
          explanation: `${a}x = ${c} - ${b} = ${a * x} ➔ x = ${x}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ecuaciones Lineales',
        };
      } else if (sub === 1) {
        const c = a * x - b;
        return {
          id: qId,
          prompt: `Despeja la incógnita x en la ecuación con sustracción:`,
          context: `${a}x - ${b} = ${c}`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: x.toString(),
          explanation: `${a}x = ${c} + ${b} = ${a * x} ➔ x = ${x}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ecuación ax - b = c',
        };
      } else {
        const c = a * x + b;
        return {
          id: qId,
          prompt: `¿Cuál de los siguientes valores de x satisface la ecuación ${a}x + ${b} = ${c}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(x), [String(x + 2), String(Math.max(1, x - 1)), String(x + 4)]),
          correctAnswer: String(x),
          explanation: `Al sustituir x = ${x}: ${a}(${x}) + ${b} = ${c}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Comprobar Solución',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const c = randInt(2, 5);
        const a = c + randInt(1, 4);
        const b = randInt(2, 10);
        const d = (a - c) * x + b;
        return {
          id: qId,
          prompt: `Resuelve la ecuación con incógnita en ambos lados:`,
          context: `${a}x + ${b} = ${c}x + ${d}`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: x.toString(),
          explanation: `${a}x - ${c}x = ${d} - ${b} ➔ ${a - c}x = ${d - b} ➔ x = ${x}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ecuaciones ax + b = cx + d',
        };
      } else if (sub === 1) {
        const a = randInt(2, 5);
        const b = randInt(2, 7);
        const rhs = a * (x + b);
        return {
          id: qId,
          prompt: `Resuelve la ecuación aplicando propiedad distributiva:`,
          context: `${a}(x + ${b}) = ${rhs}`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: x.toString(),
          explanation: `Dividiendo por ${a}: x + ${b} = ${x + b} ➔ x = ${x}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ecuaciones con Paréntesis',
        };
      } else {
        const den = randChoice([2, 3, 4, 5]);
        const mult = randInt(2, 7);
        const xSol = den * mult;
        const b = randInt(3, 10);
        const rhs = mult + b;
        return {
          id: qId,
          prompt: `Encuentra el valor de x en la ecuación con coeficiente fraccionario:`,
          context: `x/${den} + ${b} = ${rhs}`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(xSol),
          explanation: `x/${den} = ${rhs} − ${b} = ${mult} ➔ x = ${mult} × ${den} = ${xSol}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ecuaciones en Q',
        };
      }
    } else {
      const name = randChoice(CHILEAN_NAMES);
      if (sub === 0) {
        const den = randChoice([2, 3, 4, 5]);
        const xMult = randInt(2, 6) * den;
        const extra = randInt(3, 12);
        const total = xMult / den + extra;
        return {
          id: qId,
          prompt: `La ${den === 2 ? 'mitad' : den === 3 ? 'tercera parte' : den === 4 ? 'cuarta parte' : 'quinta parte'} de un número racional "x" aumentada en ${extra} equivale a ${total}. ¿Cuál es el valor de x?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: xMult.toString(),
          explanation: `x/${den} = ${total} - ${extra} = ${xMult / den} ➔ x = ${xMult / den} × ${den} = ${xMult}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Ecuaciones Fraccionarias',
        };
      } else if (sub === 1) {
        const ancho = randInt(4, 10);
        const extraLargo = randInt(2, 6);
        const perim = 2 * (ancho + (ancho + extraLargo));
        return {
          id: qId,
          prompt: `El largo de un rectángulo mide ${extraLargo} cm más que su ancho x. Si el perímetro total es ${perim} cm, ¿cuántos centímetros mide el ancho x?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: ancho.toString(),
          explanation: `4x + ${2 * extraLargo} = ${perim} ➔ 4x = ${perim - 2 * extraLargo} ➔ x = ${ancho} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Ecuación Geométrica',
        };
      } else {
        const coefA = randInt(3, 6);
        const coefB = randInt(1, coefA - 1);
        const diffX = randInt(3, 9);
        const constR = (coefA - coefB) * diffX - 4;
        return {
          id: qId,
          prompt: `${name} plantea el acertijo: "${coefA} veces mi número x, menos 4, da lo mismo que ${coefB} veces mi número más ${constR}". ¿Cuál es el número x?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: diffX.toString(),
          explanation: `${coefA}x − 4 = ${coefB}x + ${constR} ➔ (${coefA} − ${coefB})x = ${constR + 4} ➔ x = ${diffX}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Modelado Ecuación Lineal',
        };
      }
    }
  },

  '8_basico::OA 09': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const sub = absV % 3;
    const a = randInt(2, 5);
    const threshold = randInt(3, 11);
    const b = randInt(2, 9);
    const isLt = absV % 2 === 0;
    const op = isLt ? '<' : '>';
    const otherOp = isLt ? '>' : '<';
    if (level === 'facil') {
      if (sub === 0) {
        const rhs = a * threshold + b;
        const correct = `x ${op} ${threshold}`;
        return {
          id: qId,
          prompt: `Resuelve la inecuación lineal:`,
          context: `${a}x + ${b} ${op} ${rhs}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`x ${otherOp} ${threshold}`, `x ${op} ${threshold + 2}`, `x = ${threshold}`]),
          correctAnswer: correct,
          explanation: `${a}x ${op} ${rhs - b} ➔ x ${op} ${threshold}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Inecuaciones Lineales',
        };
      } else if (sub === 1) {
        const rhs = a * threshold - b;
        const valid = isLt ? threshold - randInt(1, 2) : threshold + randInt(1, 3);
        const bad1 = threshold;
        const bad2 = isLt ? threshold + 2 : Math.max(0, threshold - 2);
        const bad3 = isLt ? threshold + 4 : Math.max(-2, threshold - 4);
        return {
          id: qId,
          prompt: `¿Cuál de estos valores de x pertenece al conjunto solución de ${a}x - ${b} ${op} ${rhs}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(String(valid), [String(bad1), String(bad2), String(bad3)]),
          correctAnswer: String(valid),
          explanation: `La solución es x ${op} ${threshold}; solo ${valid} la cumple.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Comprobar Inecuación',
        };
      } else {
        const ans = isLt ? threshold - 1 : threshold + 1;
        return {
          id: qId,
          prompt: `Si ${a}x ${op} ${a * threshold}, ¿cuál es el ${isLt ? 'MAYOR' : 'MENOR'} número entero que cumple la desigualdad?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `x ${op} ${threshold} tiene como entero ${isLt ? 'inmediatamente menor' : 'inmediatamente mayor'} al número ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Enteros en Inecuación',
        };
      }
    } else if (level === 'medio') {
      if (sub === 0) {
        const negA = -a;
        const rhs = negA * threshold;
        const correct = `x ${otherOp} ${threshold}`;
        return {
          id: qId,
          prompt: `Resuelve la inecuación:`,
          context: `${negA}x ${op} ${rhs}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`x ${op} ${threshold}`, `x ${otherOp} -${threshold}`, `x ${op} -${threshold}`]),
          correctAnswer: correct,
          explanation: `Al dividir ambos lados por ${negA} (negativo), el signo ${op} se invierte a ${otherOp}: ${correct}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Signo Negativo en Inecuaciones',
        };
      } else if (sub === 1) {
        const c = randInt(2, 4);
        const bigA = c + randInt(2, 4);
        const rhs = (bigA - c) * threshold + b;
        const correct = `x ${op} ${threshold}`;
        return {
          id: qId,
          prompt: `Despeja x reduciendo la inecuación con incógnita a ambos lados (${bigA}x + ${b} ${op} ${c}x + ${rhs}):`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`x ${otherOp} ${threshold}`, `x ${op} ${threshold + 2}`, `x = ${threshold}`]),
          correctAnswer: correct,
          explanation: `${bigA - c}x ${op} ${rhs - b} ➔ x ${op} ${threshold}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Incógnita en Ambos Lados',
        };
      } else {
        const rhs = a * (threshold + 2);
        const correct = `x ${op} ${threshold}`;
        return {
          id: qId,
          prompt: `Resuelve la inecuación con paréntesis ${a}(x + 2) ${op} ${rhs}:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [`x ${op} ${threshold + 2}`, `x ${otherOp} ${threshold}`, `x ${op} ${threshold - 2}`]),
          correctAnswer: correct,
          explanation: `x + 2 ${op} ${threshold + 2} ➔ x ${op} ${threshold}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Inecuación con Paréntesis',
        };
      }
    } else {
      const name = randChoice(CHILEAN_NAMES);
      if (sub === 0) {
        const precio = randChoice([800, 1200, 1500]);
        const base = randChoice([1000, 2000]);
        const maxK = randInt(4, 9);
        const tope = precio * maxK + base + 300;
        return {
          id: qId,
          prompt: `${name} tiene menos de ${formatCLP(tope)} para comprar "x" entradas de ${formatCLP(precio)} cada una, más ${formatCLP(base)} de colación. ¿Cuál es el MAYOR número entero de entradas que puede comprar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: maxK.toString(),
          explanation: `${precio}x < ${tope - base} ➔ la mayor cantidad entera de entradas es ${maxK}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas con Inecuaciones',
        };
      } else if (sub === 1) {
        const minK = randInt(5, 12);
        const fijo = randChoice([3000, 4000, 5000]);
        const bono = randChoice([500, 1000]);
        const meta = fijo + bono * (minK - 1) + 200;
        return {
          id: qId,
          prompt: `Un repartidor recibe ${formatCLP(fijo)} base más ${formatCLP(bono)} por cada paquete entregado "x". Si quiere ganar MÁS de ${formatCLP(meta)}, ¿cuántos paquetes como MÍNIMO debe entregar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(minK),
          explanation: `${bono}x > ${meta - fijo} ➔ necesita al menos ${minK} paquetes.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Mínimo en Inecuaciones',
        };
      } else {
        const pesoCaja = randChoice([15, 20, 25]);
        const cargaFija = randChoice([120, 150, 200]);
        const maxPeso = randChoice([450, 500, 600]);
        const correct = `${pesoCaja}x + ${cargaFija} < ${maxPeso}`;
        return {
          id: qId,
          prompt: `Un ascensor admite estrictamente menos de ${maxPeso} kg. Si ya lleva ${cargaFija} kg y se cargarán "x" cajas de ${pesoCaja} kg cada una, ¿qué inecuación modela la situación?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(correct, [
            `${pesoCaja}x + ${cargaFija} > ${maxPeso}`,
            `${cargaFija}x + ${pesoCaja} < ${maxPeso}`,
            `${pesoCaja}x - ${cargaFija} < ${maxPeso}`,
          ]),
          correctAnswer: correct,
          explanation: `Peso total = ${pesoCaja}x + ${cargaFija}, que debe ser menor que (<) ${maxPeso}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Modelar Inecuaciones',
        };
      }
    }
  },
};

// =========================================================================
// Shared specialized builders used above
// =========================================================================
function makeMoneyQuestion(
  level: 'facil' | 'medio' | 'dificil',
  oa: LearningObjective,
  qId: string,
  v: number,
  isFourthGrade: boolean
): Question {
  const absV = Math.abs(v);
  const name = randChoice(CHILEAN_NAMES);
  const items = [
    { item: 'cuaderno', price: randChoice([850, 950, 1200, 1450]) },
    { item: 'lápiz pasta', price: randChoice([350, 450, 500, 650]) },
    { item: 'jugo natural', price: randChoice([600, 750, 800, 900]) },
    { item: 'colación escolar', price: randChoice([1100, 1300, 1500, 1800]) },
  ];
  const it1 = items[absV % items.length];
  const it2 = items[(absV + 1) % items.length];

  if (level === 'facil') {
    const sub = absV % 3;
    if (sub === 0) {
      const qty = randInt(2, 5);
      const total = it1.price * qty;
      return {
        id: qId,
        prompt: `En el quiosco escolar, un(a) ${it1.item} cuesta ${formatCLP(it1.price)}. ¿Cuánto cuestan ${qty} unidades iguales?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: total.toString(),
        explanation: `${qty} × ${formatCLP(it1.price)} = ${formatCLP(total)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Compras con Pesos ($)',
      };
    } else if (sub === 1) {
      const total = it1.price + it2.price;
      return {
        id: qId,
        prompt: `${name} compró un(a) ${it1.item} a ${formatCLP(it1.price)} y un(a) ${it2.item} a ${formatCLP(it2.price)}. ¿Cuánto pagó en total?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: total.toString(),
        explanation: `${formatCLP(it1.price)} + ${formatCLP(it2.price)} = ${formatCLP(total)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Total de Compra ($)',
      };
    } else {
      const n500 = randInt(1, 5);
      const n100 = randInt(2, 9);
      const totalMonedas = n500 * 500 + n100 * 100;
      return {
        id: qId,
        prompt: `${name} juntó ${n500} moneda(s) de $500 y ${n100} monedas de $100 en su alcancía. ¿Cuánto dinero tiene en total?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: totalMonedas.toString(),
        explanation: `(${n500} × $500) + (${n100} × $100) = ${formatCLP(n500 * 500)} + ${formatCLP(n100 * 100)} = ${formatCLP(totalMonedas)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Conteo de Monedas ($)',
      };
    }
  } else if (level === 'medio') {
    const sub = absV % 3;
    if (sub === 0) {
      const paid = isFourthGrade ? 10000 : 5000;
      const gasto = it1.price + it2.price;
      const vuelto = paid - gasto;
      return {
        id: qId,
        prompt: `${name} compró un(a) ${it1.item} de ${formatCLP(it1.price)} y un(a) ${it2.item} de ${formatCLP(it2.price)}. Si pagó con un billete de ${formatCLP(paid)}, ¿cuánto dinero recibió de vuelto?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: vuelto.toString(),
        explanation: `Total compra: ${formatCLP(gasto)}. Vuelto: ${formatCLP(paid)} - ${formatCLP(gasto)} = ${formatCLP(vuelto)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Cálculo de Vuelto ($)',
      };
    } else if (sub === 1) {
      const caro = it1.price >= it2.price ? it1 : it2;
      const barato = it1.price >= it2.price ? it2 : it1;
      const dif = caro.price - barato.price;
      return {
        id: qId,
        prompt: `En la lista de útiles, un(a) ${caro.item} cuesta ${formatCLP(caro.price)} y un(a) ${barato.item} cuesta ${formatCLP(barato.price)}. ¿Cuál es la diferencia de precio entre ambos?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: dif.toString(),
        explanation: `${formatCLP(caro.price)} − ${formatCLP(barato.price)} = ${formatCLP(dif)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Diferencia de Precios ($)',
      };
    } else {
      const qty = randInt(2, 4);
      const subtotal = qty * it1.price;
      const falta = randChoice([400, 500, 600, 800]);
      const tiene = subtotal - falta;
      return {
        id: qId,
        prompt: `${name} quiere comprar ${qty} ${it1.item}s de ${formatCLP(it1.price)} cada uno, pero solo tiene ${formatCLP(tiene)}. ¿Cuánto dinero le falta para completar la compra?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: falta.toString(),
        explanation: `La compra cuesta ${qty} × ${formatCLP(it1.price)} = ${formatCLP(subtotal)}. Faltan ${formatCLP(subtotal)} − ${formatCLP(tiene)} = ${formatCLP(falta)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Dinero Faltante ($)',
      };
    }
  } else {
    const sub = absV % 3;
    const qty = randInt(2, 4);
    const billetes = isFourthGrade ? randChoice([10000, 20000]) : 5000;
    const total = qty * it1.price + it2.price;
    const diff = billetes - total;
    if (sub === 0) {
      return {
        id: qId,
        prompt: `${name} fue a ${randChoice(CHILEAN_PLACES)} con ${formatCLP(billetes)}. Compró ${qty} ${it1.item}s a ${formatCLP(it1.price)} cada uno y un(a) ${it2.item} de ${formatCLP(it2.price)}. ¿Cuánto dinero le quedó al final?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: diff.toString(),
        explanation: `Gasto: (${qty} × ${formatCLP(it1.price)}) + ${formatCLP(it2.price)} = ${formatCLP(total)}. Saldo: ${formatCLP(billetes)} - ${formatCLP(total)} = ${formatCLP(diff)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Presupuestos con Pesos ($)',
      };
    } else if (sub === 1) {
      const amigos = randChoice([2, 3, 4]);
      const porPersona = randChoice([450, 600, 750, 900]);
      const cuentaTotal = amigos * porPersona;
      return {
        id: qId,
        prompt: `${amigos} compañeros reunieron en partes iguales el dinero necesario para comprar un regalo escolar de ${formatCLP(cuentaTotal)}. ¿Cuánto dinero aportó cada uno?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: porPersona.toString(),
        explanation: `${formatCLP(cuentaTotal)} ÷ ${amigos} = ${formatCLP(porPersona)} por persona.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Reparto de Gastos ($)',
      };
    } else {
      const cuota = randChoice([500, 600, 800, 1000]);
      const semanas = randInt(4, 7);
      const precioMeta = cuota * semanas + randChoice([300, 500, 700]);
      const ahorrado = cuota * semanas;
      const restante = precioMeta - ahorrado;
      return {
        id: qId,
        prompt: `Para comprar un juego didáctico de ${formatCLP(precioMeta)}, ${name} ahorró ${formatCLP(cuota)} por semana durante ${semanas} semanas. ¿Cuánto dinero le falta aún por reunir?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: restante.toString(),
        explanation: `Ahorró ${semanas} × ${formatCLP(cuota)} = ${formatCLP(ahorrado)}. Le faltan ${formatCLP(precioMeta)} − ${formatCLP(ahorrado)} = ${formatCLP(restante)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Ahorro y Metas ($)',
      };
    }
  }
}

function makeMixedImproperQuestion(
  level: 'facil' | 'medio' | 'dificil',
  oa: LearningObjective,
  qId: string,
  v: number
): Question {
  const absV = Math.abs(v);
  const den = randChoice([2, 3, 4, 5, 6, 8]);
  const whole = randInt(1, 4);
  const rem = randInt(1, den - 1);
  const imp = whole * den + rem;

  const sub = absV % 3;
  if (level === 'facil') {
    if (sub === 0) {
      const correct = `${imp}/${den}`;
      return {
        id: qId,
        prompt: `Convierte el número mixto ${whole} ${rem}/${den} a fracción impropia:`,
        context: `${whole} ${rem}/${den} = ?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(correct, [`${whole + rem}/${den}`, `${imp + 1}/${den}`, `${whole * rem}/${den}`, `${imp}/${den + 1}`]),
        correctAnswer: correct,
        explanation: `(${whole} × ${den}) + ${rem} = ${imp}, manteniendo denominador ${den}: ${correct}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Mixto a Impropia',
      };
    } else if (sub === 1) {
      return {
        id: qId,
        prompt: `Al transformar ${whole} ${rem}/${den} a fracción impropia (?/${den}), ¿qué número va en el numerador?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(imp),
        explanation: `(${whole} × ${den}) + ${rem} = ${imp}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Numerador Impropio',
      };
    } else {
      const correct = `${imp}/${den}`;
      return {
        id: qId,
        prompt: `¿Cuál de las siguientes fracciones es IMPROPIA?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(correct, [`1/${den}`, `${den - 1}/${den}`, `${Math.max(1, rem)}/${den + 3}`]),
        correctAnswer: correct,
        explanation: `${imp}/${den} tiene numerador ${imp} > denominador ${den}, por lo tanto supera 1 entero.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Identificar Fracción Impropia',
      };
    }
  } else if (level === 'medio') {
    if (sub === 0) {
      const correct = `${whole} ${rem}/${den}`;
      return {
        id: qId,
        prompt: `Expresa la fracción impropia ${imp}/${den} como número mixto:`,
        context: `${imp}/${den} = ?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(
          correct,
          [`${whole + 1} ${rem}/${den}`, `${whole} ${Math.max(1, rem - 1)}/${den}`, `${rem} ${whole}/${den}`],
          [`${whole + 2} ${rem}/${den}`, `${whole} ${rem}/${den + 1}`, `${whole + 1} ${rem}/${den + 2}`]
        ),
        correctAnswer: correct,
        explanation: `${imp} ÷ ${den} = ${whole} enteros y sobran ${rem}, por lo tanto es ${correct}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Impropia a Número Mixto',
      };
    } else if (sub === 1) {
      const correct = `Entre ${whole} y ${whole + 1}`;
      return {
        id: qId,
        prompt: `En la recta numérica, ¿entre qué dos números naturales consecutivos se ubica la fracción impropia ${imp}/${den}?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(correct, [
          `Entre ${Math.max(0, whole - 1)} y ${whole}`,
          `Entre ${whole + 1} y ${whole + 2}`,
          `Entre ${whole + 2} y ${whole + 3}`,
        ]),
        correctAnswer: correct,
        explanation: `${imp}/${den} = ${whole} ${rem}/${den}, que es mayor que ${whole} y menor que ${whole + 1}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Recta Numérica',
      };
    } else {
      const altImp = imp + 2;
      const correct = `${altImp}/${den}`;
      return {
        id: qId,
        prompt: `Compara el número mixto ${whole} ${rem}/${den} con la fracción impropia ${altImp}/${den}. ¿Cuál representa la cantidad MAYOR?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(correct, [`${whole} ${rem}/${den}`, 'Valen exactamente lo mismo', 'No se pueden comparar']),
        correctAnswer: correct,
        explanation: `${whole} ${rem}/${den} equivale a ${imp}/${den}, que es menor que ${altImp}/${den}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Comparar Mixto e Impropia',
      };
    }
  } else {
    const name = randChoice(CHILEAN_NAMES);
    if (sub === 0) {
      const correct = `${whole} ${rem}/${den}`;
      return {
        id: qId,
        prompt: `${name} compró ${imp}/${den} kg de queso en el almacén. ¿Cómo se expresa esa cantidad como número mixto?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(
          correct,
          [`${whole + 1} ${rem}/${den}`, `${whole} ${rem}/${den + 1}`, `${rem} ${whole}/${den}`],
          [`${whole + 2} ${rem}/${den}`, `${whole + 1} ${rem}/${den + 2}`, `${whole} 1/${den + 3}`]
        ),
        correctAnswer: correct,
        explanation: `${imp} ÷ ${den} da ${whole} kg enteros y ${rem}/${den} kg adicionales: ${correct}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Mixtos en Contexto',
      };
    } else if (sub === 1) {
      return {
        id: qId,
        prompt: `Una receta de pan pide ${whole} ${rem}/${den} tazas de harina. Si la taza medidora es de 1/${den} de taza, ¿cuántas medidas de 1/${den} necesita llenar ${name} en total?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(imp),
        explanation: `${whole} ${rem}/${den} = ${imp}/${den}, así que necesita ${imp} medidas de 1/${den}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Mixto en Fracciones Unitarias',
      };
    } else {
      const correct = `${whole} ${rem}/${den}`;
      return {
        id: qId,
        prompt: `Para una convivencia se cortaron tortas en ${den} trozos iguales cada una y se repartieron ${imp} trozos en total. ¿Cuántas tortas completas y fracción extra se repartieron?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(correct, [
          `${whole + 1} ${rem}/${den}`,
          `${whole} ${Math.max(1, rem)}/${den + 1}`,
          `${rem} ${whole}/${den}`,
        ], [`${whole + 2} 1/${den}`]),
        correctAnswer: correct,
        explanation: `${imp} ÷ ${den} = ${whole} tortas completas y ${rem}/${den} de otra torta.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Reparto con Números Mixtos',
      };
    }
  }
}

function makeDecimalConceptQuestion(
  level: 'facil' | 'medio' | 'dificil',
  oa: LearningObjective,
  qId: string,
  v: number,
  includeThousandths: boolean
): Question {
  const absV = Math.abs(v);
  if (level === 'facil') {
    const sub = absV % 3;
    const isCent = absV % 2 === 1;
    const val = includeThousandths && absV % 3 === 2
      ? randInt(105, 985) / 1000
      : isCent
        ? randInt(11, 98) / 100
        : randInt(1, 9) / 10;
    const denom = includeThousandths && absV % 3 === 2 ? 1000 : isCent ? 100 : 10;
    const numer = Math.round(val * denom);
    if (sub === 0) {
      return {
        id: qId,
        prompt: `¿Qué número decimal corresponde a la fracción decimal ${numer}/${denom}?`,
        context: `${numer}/${denom} = ?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(val),
        explanation: `${numer} dividido en ${denom} da ${formatDec(val)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Lectura de Decimales',
      };
    } else if (sub === 1) {
      const whole = randInt(1, 9);
      const fracPart = isCent ? randInt(12, 89) : randInt(2, 9);
      const unitWord = isCent ? 'centésimos' : 'décimos';
      const decVal = isCent ? Number(`${whole}.${fracPart}`) : Number(`${whole}.${fracPart}`);
      return {
        id: qId,
        prompt: `¿Cómo se escribe en cifras el número decimal "${whole} enteros y ${fracPart} ${unitWord}"?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(decVal),
        explanation: `${whole} antes de la coma y ${fracPart} en el lugar de los ${unitWord}: ${formatDec(decVal)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Escritura de Decimales',
      };
    } else {
      const correct = `${numer}/${denom}`;
      const wrongDen = denom === 10 ? 100 : 10;
      return {
        id: qId,
        prompt: `Selecciona la fracción decimal equivalente al número ${formatDec(val)}:`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(correct, [`${numer}/${wrongDen}`, `${denom}/${numer}`, `${numer + 1}/${denom}`]),
        correctAnswer: correct,
        explanation: `La última cifra decimal marca el denominador (${denom}), por lo que ${formatDec(val)} = ${correct}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Decimal a Fracción Decimal',
      };
    }
  } else if (level === 'medio') {
    const sub = absV % 4;
    const base = randInt(1, 14);
    if (sub === 0 || sub === 1) {
      const c1 = Math.round((base + randInt(2, 9) / 100) * 100) / 100;
      const c2 = Math.round((base + randInt(11, 39) / 100) * 100) / 100;
      const c3 = Math.round((base + randInt(41, 69) / 100) * 100) / 100;
      const c4 = includeThousandths
        ? Math.round((base + randInt(715, 955) / 1000) * 1000) / 1000
        : Math.round((base + randInt(71, 98) / 100) * 100) / 100;
      const cand = [c1, c2, c3, c4];
      const askMax = sub === 0;
      const ans = askMax ? c4 : c1;
      const listTxt = [...cand].sort(() => Math.random() - 0.5).map(formatDec).join(' — ');
      return {
        id: qId,
        prompt: `Al comparar los números decimales (${listTxt}), ¿cuál tiene el valor ${askMax ? 'MAYOR' : 'MENOR'}?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(formatDec(ans), cand.filter(x => x !== ans).map(formatDec)),
        correctAnswer: formatDec(ans),
        explanation: `Comparando dígito a dígito (enteros, décimos, centésimos${includeThousandths ? ', milésimos' : ''}), el ${askMax ? 'mayor' : 'menor'} es ${formatDec(ans)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Comparación y Orden Decimal',
      };
    } else if (sub === 2) {
      const d = randInt(1, 8);
      const c = randInt(1, 9);
      const m = randInt(2, 9);
      const val = includeThousandths ? Number(`${base}.${d}${c}${m}`) : Number(`${base}.${d}${c}`);
      const askPlace = includeThousandths ? randChoice(['décimos', 'centésimos', 'milésimos']) : randChoice(['décimos', 'centésimos']);
      const ans = askPlace === 'décimos' ? d : askPlace === 'centésimos' ? c : m;
      return {
        id: qId,
        prompt: `En el número decimal ${formatDec(val)}, ¿qué dígito ocupa el lugar de los ${askPlace.toUpperCase()}?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(ans),
        explanation: `Después de la coma: el 1° dígito son los décimos (${d}), el 2° los centésimos (${c})${includeThousandths ? ` y el 3° los milésimos (${m})` : ''}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Valor Posicional Decimal',
      };
    } else {
      const dec1 = randInt(1, 7) / 10;
      const mid = Math.round((base + dec1 + 0.05) * 100) / 100;
      const lo = Math.round((base + dec1) * 100) / 100;
      const hi = Math.round((base + dec1 + 0.1) * 100) / 100;
      return {
        id: qId,
        prompt: `¿Qué número decimal se ubica EXACTAMENTE entre ${formatDec(lo)} y ${formatDec(hi)} en la recta numérica?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(formatDec(mid), [
          formatDec(Math.round((lo - 0.05) * 100) / 100),
          formatDec(Math.round((hi + 0.05) * 100) / 100),
          formatDec(Math.round((hi + 0.15) * 100) / 100),
        ]),
        correctAnswer: formatDec(mid),
        explanation: `${formatDec(lo)} = ${formatDec(lo)}0 y ${formatDec(hi)} = ${formatDec(hi)}0; justo al centro está ${formatDec(mid)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Recta Numérica Decimal',
      };
    }
  } else {
    const sub = absV % 3;
    const d1 = randInt(12, 35) / 10;
    const d2 = Math.round((d1 + 0.08) * 100) / 100;
    const d3 = Math.round((d1 + 0.15) * 100) / 100;
    if (sub === 0) {
      const ans = formatDec(d3);
      return {
        id: qId,
        prompt: `En salto largo escolar, Camila saltó ${formatDec(d1)} m, Tomás ${formatDec(d3)} m y Diego ${formatDec(d2)} m. ¿Cuál fue la mayor marca lograda?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(ans, [formatDec(d1), formatDec(d2), formatDec(Math.round((d1 - 0.1) * 100) / 100)]),
        correctAnswer: ans,
        explanation: `Ordenando de menor a mayor: ${formatDec(d1)} < ${formatDec(d2)} < ${formatDec(d3)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Orden en Contexto',
      };
    } else if (sub === 1) {
      const tBase = randInt(12, 16);
      const t1 = Math.round((tBase + randInt(11, 29) / 100) * 100) / 100;
      const t2 = Math.round((t1 + 0.14) * 100) / 100;
      const t3 = Math.round((t1 + 0.35) * 100) / 100;
      const ans = formatDec(t1);
      return {
        id: qId,
        prompt: `En la carrera de 100 metros planos, Mateo tardó ${formatDec(t2)} s, Sofía ${formatDec(t1)} s y Lucas ${formatDec(t3)} s. ¿Qué tiempo logró el PRIMER lugar (menor tiempo)?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(ans, [formatDec(t2), formatDec(t3), formatDec(Math.round((t3 + 0.1) * 100) / 100)]),
        correctAnswer: ans,
        explanation: `El corredor más rápido hace el menor tiempo: ${formatDec(t1)} s < ${formatDec(t2)} s < ${formatDec(t3)} s.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Comparar Tiempos Decimales',
      };
    } else {
      const p1 = Math.round((d1) * 100) / 100;
      const p2 = Math.round((d1 + 0.09) * 100) / 100;
      const p3 = Math.round((d1 + 0.24) * 100) / 100;
      const correct = `${formatDec(p1)} < ${formatDec(p2)} < ${formatDec(p3)}`;
      return {
        id: qId,
        prompt: `Ordena de MENOR a MAYOR las siguientes masas registradas en kg: ${formatDec(p3)}, ${formatDec(p1)} y ${formatDec(p2)}.`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(correct, [
          `${formatDec(p3)} < ${formatDec(p2)} < ${formatDec(p1)}`,
          `${formatDec(p2)} < ${formatDec(p1)} < ${formatDec(p3)}`,
          `${formatDec(p1)} < ${formatDec(p3)} < ${formatDec(p2)}`,
        ]),
        correctAnswer: correct,
        explanation: `Comparando primero los décimos y luego los centésimos: ${correct}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Ordenar Decimales',
      };
    }
  }
}

function makeDecimalAddSubQuestion(
  level: 'facil' | 'medio' | 'dificil',
  oa: LearningObjective,
  qId: string,
  v: number,
  includeThousandths: boolean
): Question {
  const absV = Math.abs(v);
  const scale = includeThousandths ? 1000 : 100;
  const a = randInt(120, 650) / (includeThousandths ? 1000 : 100) + randInt(1, 5);
  const b = randInt(110, 480) / (includeThousandths ? 1000 : 100) + randInt(0, 3);
  const ra = Math.round(a * scale) / scale;
  const rb = Math.round(b * scale) / scale;
  const sum = Math.round((ra + rb) * scale) / scale;
  const big = Math.max(ra, rb);
  const small = Math.min(ra, rb);
  const diff = Math.round((big - small) * scale) / scale;
  const sub = absV % 3;

  if (level === 'facil') {
    if (sub === 0) {
      return {
        id: qId,
        prompt: `Resuelve la adición de números decimales:`,
        context: `${formatDec(ra)} + ${formatDec(rb)} = ?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(sum),
        explanation: `Alineando la coma decimal: ${formatDec(ra)} + ${formatDec(rb)} = ${formatDec(sum)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Adición Decimal',
      };
    } else if (sub === 1) {
      return {
        id: qId,
        prompt: `Calcula la sustracción de números decimales alineando la coma:`,
        context: `${formatDec(big)} - ${formatDec(small)} = ?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(diff),
        explanation: `Alineando la coma decimal: ${formatDec(big)} - ${formatDec(small)} = ${formatDec(diff)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Sustracción Decimal',
      };
    } else {
      const correct = formatDec(sum);
      const d1 = formatDec(Math.round((sum + 0.1) * scale) / scale);
      const d2 = formatDec(Math.round((sum + 1) * scale) / scale);
      const d3 = formatDec(Math.max(0.1, Math.round((sum - 0.1) * scale) / scale));
      return {
        id: qId,
        prompt: `¿Cuál es el resultado correcto de sumar ${formatDec(ra)} + ${formatDec(rb)}?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(correct, [d1, d2, d3]),
        correctAnswer: correct,
        explanation: `Al alinear las comas y sumar décimos y centésimos se obtiene ${correct}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Selección Adición Decimal',
      };
    }
  } else if (level === 'medio') {
    if (sub === 0) {
      return {
        id: qId,
        prompt: `Encuentra el número decimal que falta para completar la igualdad:`,
        context: `${formatDec(small)} + [ ? ] = ${formatDec(big)}`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(diff),
        explanation: `${formatDec(big)} - ${formatDec(small)} = ${formatDec(diff)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Sumando Faltante Decimal',
      };
    } else if (sub === 1) {
      return {
        id: qId,
        prompt: `¿Qué sustraendo decimal falta en [ ? ] para que se cumpla la resta?`,
        context: `${formatDec(big)} - [ ? ] = ${formatDec(small)}`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(diff),
        explanation: `${formatDec(big)} - ${formatDec(small)} = ${formatDec(diff)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Sustraendo Faltante Decimal',
      };
    } else {
      const rc = Math.round((randInt(25, 95) / 100) * scale) / scale;
      const comb = Math.round((sum - rc) * scale) / scale;
      return {
        id: qId,
        prompt: `Calcula la operación combinada de adición y sustracción decimal:`,
        context: `${formatDec(ra)} + ${formatDec(rb)} - ${formatDec(rc)} = ?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(comb),
        explanation: `${formatDec(ra)} + ${formatDec(rb)} = ${formatDec(sum)}, y ${formatDec(sum)} - ${formatDec(rc)} = ${formatDec(comb)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Suma y Resta Combinada',
      };
    }
  } else {
    const name = randChoice(CHILEAN_NAMES);
    if (sub === 0) {
      return {
        id: qId,
        prompt: `Una cinta medía ${formatDec(big)} m y ${name} cortó ${formatDec(small)} m para una maqueta. ¿Cuántos metros de cinta quedaron?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(diff),
        explanation: `${formatDec(big)} - ${formatDec(small)} = ${formatDec(diff)} m.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Problemas de Sustracción Decimal',
      };
    } else if (sub === 1) {
      return {
        id: qId,
        prompt: `${name} compró ${formatDec(ra)} kg de manzanas y ${formatDec(rb)} kg de naranjas. ¿Cuántos kilogramos de fruta compró en total?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(sum),
        explanation: `${formatDec(ra)} + ${formatDec(rb)} = ${formatDec(sum)} kg.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Problemas de Adición Decimal',
      };
    } else {
      const initCap = Math.round((randInt(450, 850) / 100) * scale) / scale;
      const p1 = Math.round((randInt(110, 210) / 100) * scale) / scale;
      const p2 = Math.round((randInt(90, 180) / 100) * scale) / scale;
      const rem = Math.round((initCap - p1 - p2) * scale) / scale;
      return {
        id: qId,
        prompt: `Un bidón tenía ${formatDec(initCap)} litros de agua. ${name} usó ${formatDec(p1)} litros en la mañana y ${formatDec(p2)} litros en la tarde. ¿Cuántos litros quedaron en el bidón?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(rem),
        explanation: `Se usaron ${formatDec(p1)} + ${formatDec(p2)} = ${formatDec(Math.round((p1 + p2) * scale) / scale)} L. Quedan ${formatDec(initCap)} - ${formatDec(Math.round((p1 + p2) * scale) / scale)} = ${formatDec(rem)} L.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Problemas Multi-paso Decimal',
      };
    }
  }
}

function makeUnlikeFractionAddSub(
  level: 'facil' | 'medio' | 'dificil',
  oa: LearningObjective,
  qId: string,
  v: number,
  includeMixed: boolean
): Question {
  const absV = Math.abs(v);
  const pairs = [
    { n1: 1, d1: 2, n2: 1, d2: 4 },
    { n1: 1, d1: 3, n2: 1, d2: 6 },
    { n1: 2, d1: 3, n2: 1, d2: 6 },
    { n1: 1, d1: 2, n2: 1, d2: 3 },
    { n1: 3, d1: 4, n2: 1, d2: 8 },
    { n1: 2, d1: 5, n2: 3, d2: 10 },
    { n1: 5, d1: 6, n2: 1, d2: 3 },
    { n1: 3, d1: 4, n2: 1, d2: 6 },
    { n1: 1, d1: 2, n2: 3, d2: 8 },
    { n1: 1, d1: 4, n2: 1, d2: 5 },
    { n1: 2, d1: 3, n2: 1, d2: 4 },
    { n1: 3, d1: 5, n2: 1, d2: 2 },
    { n1: 5, d1: 8, n2: 1, d2: 4 },
    { n1: 3, d1: 10, n2: 2, d2: 5 },
    { n1: 7, d1: 12, n2: 1, d2: 4 },
    { n1: 5, d1: 6, n2: 1, d2: 4 },
    { n1: 2, d1: 3, n2: 1, d2: 9 },
    { n1: 4, d1: 5, n2: 1, d2: 10 },
    { n1: 3, d1: 8, n2: 1, d2: 6 },
    { n1: 1, d1: 3, n2: 1, d2: 5 },
    { n1: 3, d1: 4, n2: 2, d2: 5 },
    { n1: 5, d1: 12, n2: 1, d2: 3 },
    { n1: 7, d1: 8, n2: 1, d2: 4 },
    { n1: 4, d1: 9, n2: 1, d2: 3 },
  ];
  const p = pairs[absV % pairs.length];
  const numSum = p.n1 * p.d2 + p.n2 * p.d1;
  const numDiff = p.n1 * p.d2 - p.n2 * p.d1;
  const den = p.d1 * p.d2;

  const sub = absV % 3;
  const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
  const lcm = (p.d1 * p.d2) / gcd(p.d1, p.d2);

  if (level === 'facil') {
    if (sub === 0) {
      const res = simplifyFrac(numSum, den);
      return {
        id: qId,
        prompt: `Calcula la suma de fracciones con distinto denominador y simplifica si es posible:`,
        context: `${p.n1}/${p.d1} + ${p.n2}/${p.d2} = ?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(res.str, [
          `${p.n1 + p.n2}/${p.d1 + p.d2}`,
          `${res.n + 1}/${res.d}`,
          `${res.n}/${res.d + 2}`,
        ]),
        correctAnswer: res.str,
        explanation: `Amplificamos al denominador común para sumar: ${p.n1}/${p.d1} + ${p.n2}/${p.d2} = ${res.str}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Suma Distinto Denominador',
      };
    } else if (sub === 1) {
      return {
        id: qId,
        prompt: `Para sumar ${p.n1}/${p.d1} y ${p.n2}/${p.d2}, ¿cuál es el mínimo común denominador?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(lcm),
        explanation: `El mínimo común múltiplo entre ${p.d1} y ${p.d2} es ${lcm}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Mínimo Común Denominador',
      };
    } else {
      const dLow = randChoice([2, 3, 4, 5]);
      const dHigh = dLow * 2;
      const nHigh = randInt(3, dHigh - 1);
      const safeNum = nHigh > 2 ? nHigh : dHigh - 1;
      const safeRes = simplifyFrac(safeNum - 2, dHigh);
      return {
        id: qId,
        prompt: `Resta las fracciones amplificando primero a denominador común ${dHigh}:`,
        context: `${safeNum}/${dHigh} - 1/${dLow} = ?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(safeRes.str, [
          `${Math.max(1, safeNum - 1)}/${dHigh - dLow}`,
          `${safeRes.n + 1}/${safeRes.d + 1}`,
          `${safeNum + 2}/${dHigh}`,
        ], ['1/8', '3/8', '1/6', '5/12']),
        correctAnswer: safeRes.str,
        explanation: `1/${dLow} = 2/${dHigh}. Entonces ${safeNum}/${dHigh} − 2/${dHigh} = ${safeRes.str}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Resta Distinto Denominador',
      };
    }
  } else if (level === 'medio') {
    if (sub === 0) {
      const res = simplifyFrac(numSum, den);
      return {
        id: qId,
        prompt: `Calcula la adición y simplifica al máximo:`,
        context: `${p.n1}/${p.d1} + ${p.n2}/${p.d2} = ?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(res.str, [
          `${p.n1 + p.n2}/${p.d1 + p.d2}`,
          `${res.n + 1}/${res.d}`,
          `${res.n}/${res.d + 1}`,
        ]),
        correctAnswer: res.str,
        explanation: `Usando el mínimo común múltiplo de los denominadores se obtiene ${res.str}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Suma Distinto Denominador',
      };
    } else if (sub === 1) {
      const res = simplifyFrac(Math.abs(numDiff), den);
      return {
        id: qId,
        prompt: `Calcula la sustracción igualando denominadores:`,
        context: numDiff < 0 ? `${p.n2}/${p.d2} - ${p.n1}/${p.d1} = ?` : `${p.n1}/${p.d1} - ${p.n2}/${p.d2} = ?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(res.str, [
          `${Math.abs(p.n1 - p.n2) + 1}/${p.d1 + p.d2}`,
          `${res.n + 1}/${res.d}`,
          `${res.n}/${res.d + 1}`,
        ]),
        correctAnswer: res.str,
        explanation: `Igualando denominadores a ${lcm} y restando los numeradores resulta ${res.str}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Resta Distinto Denominador',
      };
    } else {
      const sumRes = simplifyFrac(numSum, den);
      const ansFrac = simplifyFrac(p.n2, p.d2).str;
      return {
        id: qId,
        prompt: `¿Qué fracción falta en [ ? ] para que se cumpla la adición ${p.n1}/${p.d1} + [ ? ] = ${sumRes.str}?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(ansFrac, [
          `${p.n2 + 1}/${p.d2 + 1}`,
          `${p.n1}/${p.d1}`,
          `${sumRes.n}/${sumRes.d}`,
        ], ['1/3', '1/5', '2/7']),
        correctAnswer: ansFrac,
        explanation: `${sumRes.str} − ${p.n1}/${p.d1} = ${ansFrac}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Fracción Faltante',
      };
    }
  } else {
    const name = randChoice(CHILEAN_NAMES);
    if (sub === 0) {
      if (includeMixed) {
        const e1 = randInt(1, 3);
        const e2 = randInt(1, 2);
        const sumFrac = simplifyFrac(numSum, den);
        const totalE = e1 + e2 + (sumFrac.n > sumFrac.d ? 1 : 0);
        const remN = sumFrac.n > sumFrac.d ? sumFrac.n - sumFrac.d : sumFrac.n;
        const ans = remN === 0 ? `${totalE}` : `${totalE} ${remN}/${sumFrac.d}`;
        return {
          id: qId,
          prompt: `${name} mezcló ${e1} ${p.n1}/${p.d1} L de agua con ${e2} ${p.n2}/${p.d2} L de jugo concentrado. ¿Cuántos litros de mezcla preparó en total?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            `${e1 + e2} ${p.n1 + p.n2}/${p.d1 + p.d2}`,
            `${totalE + 1} ${Math.max(1, remN)}/${sumFrac.d}`,
            `${totalE} ${Math.max(1, remN)}/${sumFrac.d + 1}`,
          ]),
          correctAnswer: ans,
          explanation: `Sumamos enteros (${e1} + ${e2}) y fracciones (${p.n1}/${p.d1} + ${p.n2}/${p.d2}) = ${ans} L.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas con Números Mixtos',
        };
      }
      const res = simplifyFrac(numSum, den);
      return {
        id: qId,
        prompt: `${name} caminó ${p.n1}/${p.d1} km en la mañana y ${p.n2}/${p.d2} km en la tarde. ¿Qué fracción de kilómetro recorrió en total?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(res.str, [
          `${p.n1 + p.n2}/${p.d1 + p.d2}`,
          `${res.n + 1}/${res.d}`,
          `${res.n}/${res.d + 1}`,
        ]),
        correctAnswer: res.str,
        explanation: `${p.n1}/${p.d1} + ${p.n2}/${p.d2} = ${res.str} km.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Problemas con Fracciones',
      };
    } else if (sub === 1) {
      const f1 = numDiff >= 0 ? `${p.n1}/${p.d1}` : `${p.n2}/${p.d2}`;
      const f2 = numDiff >= 0 ? `${p.n2}/${p.d2}` : `${p.n1}/${p.d1}`;
      const diffRes = simplifyFrac(Math.abs(numDiff), den);
      return {
        id: qId,
        prompt: `De un rollo con ${f1} m de cinta, ${name} cortó ${f2} m para envolver un regalo. ¿Cuántos metros de cinta quedaron en el rollo?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(diffRes.str, [
          `${Math.abs(p.n1 - p.n2) + 1}/${p.d1 + p.d2}`,
          `${diffRes.n + 1}/${diffRes.d}`,
          `${diffRes.n}/${diffRes.d + 2}`,
        ], ['1/6', '1/8', '1/12']),
        correctAnswer: diffRes.str,
        explanation: `${f1} − ${f2} = ${diffRes.str} m.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Resta en Problemas',
      };
    } else {
      const remNum = den - numSum;
      if (remNum > 0) {
        const remRes = simplifyFrac(remNum, den);
        return {
          id: qId,
          prompt: `En una jornada de estudio, ${name} dedicó ${p.n1}/${p.d1} del tiempo a Matemática y ${p.n2}/${p.d2} a Lenguaje. ¿Qué fracción del tiempo restante dedicó a Ciencias?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(remRes.str, [
            simplifyFrac(numSum, den).str,
            `${remRes.n + 1}/${remRes.d}`,
            `${remRes.n}/${remRes.d + 2}`,
          ], ['1/3', '1/4', '1/6']),
          correctAnswer: remRes.str,
          explanation: `1 − (${p.n1}/${p.d1} + ${p.n2}/${p.d2}) = ${remRes.str}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Fracción Restante del Entero',
        };
      }
      const res = simplifyFrac(numSum, den);
      return {
        id: qId,
        prompt: `En un paseo, un grupo recorrió ${p.n1}/${p.d1} del sendero antes de almorzar y ${p.n2}/${p.d2} después. ¿Cuánto recorrieron en total?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(res.str, [
          `${p.n1 + p.n2}/${p.d1 + p.d2}`,
          `${res.n + 1}/${res.d}`,
          `${res.n}/${res.d + 1}`,
        ]),
        correctAnswer: res.str,
        explanation: `${p.n1}/${p.d1} + ${p.n2}/${p.d2} = ${res.str}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Recorridos Fraccionarios',
      };
    }
  }
}

function makeFracDecAddSubProblems(
  level: 'facil' | 'medio' | 'dificil',
  oa: LearningObjective,
  qId: string,
  v: number,
  allowMixed: boolean
): Question {
  const absV = Math.abs(v);
  const name = randChoice(CHILEAN_NAMES);
  if (level === 'facil') {
    const sub = absV % 3;
    if (sub === 0) {
      const a = randInt(125, 485) / 100;
      const b = randInt(105, 345) / 100;
      const res = Math.round((a + b) * 100) / 100;
      return {
        id: qId,
        prompt: `${name} compró ${formatDec(a)} kg de tomates y ${formatDec(b)} kg de paltas en ${randChoice(CHILEAN_PLACES)}. ¿Cuántos kilogramos compró en total?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(res),
        explanation: `${formatDec(a)} + ${formatDec(b)} = ${formatDec(res)} kg.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Suma de Decimales en Contexto',
      };
    } else if (sub === 1) {
      const big = randInt(320, 650) / 100;
      const small = randInt(105, 290) / 100;
      const res = Math.round((big - small) * 100) / 100;
      return {
        id: qId,
        prompt: `${name} tenía una botella con ${formatDec(big)} L de jugo y sirvió ${formatDec(small)} L. ¿Cuántos litros quedaron en la botella?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(res),
        explanation: `${formatDec(big)} - ${formatDec(small)} = ${formatDec(res)} L.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Resta de Decimales en Contexto',
      };
    } else {
      return makeUnlikeFractionAddSub(level, oa, qId, v, allowMixed);
    }
  }
  if (absV % 2 === 0) {
    const a = randInt(125, 485) / 100;
    const b = randInt(105, 345) / 100;
    const isSub = absV % 4 === 2;
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    const res = isSub ? Math.round((big - small) * 100) / 100 : Math.round((a + b) * 100) / 100;
    return {
      id: qId,
      prompt: isSub
        ? `${name} tenía una botella con ${formatDec(big)} L de jugo y sirvió ${formatDec(small)} L. ¿Cuántos litros quedaron en la botella?`
        : `${name} compró ${formatDec(a)} kg de tomates y ${formatDec(b)} kg de paltas en ${randChoice(CHILEAN_PLACES)}. ¿Cuántos kilogramos compró en total?`,
      visualType: 'none',
      questionType: 'numeric',
      correctAnswer: formatDec(res),
      explanation: isSub
        ? `${formatDec(big)} - ${formatDec(small)} = ${formatDec(res)} L.`
        : `${formatDec(a)} + ${formatDec(b)} = ${formatDec(res)} kg.`,
      oaCode: oa.code,
      difficulty: level,
      categoryLabel: isSub ? 'Nivel 2: Sustracción Decimal en Contexto' : 'Nivel 2: Adición Decimal en Contexto',
    };
  } else {
    return makeUnlikeFractionAddSub(level, oa, qId, v, allowMixed);
  }
}

function makeAlgebraicLanguageQuestion(
  level: 'facil' | 'medio' | 'dificil',
  oa: LearningObjective,
  qId: string,
  v: number,
  is7th: boolean
): Question {
  const absV = Math.abs(v);
  const x = randInt(2, 12);
  const m = randInt(2, 7);
  const n = randInt(1, 14);

  if (level === 'facil') {
    const sub = absV % 3;
    if (sub === 0) {
      const phrases = [
        { desc: `El doble de un número x aumentado en ${n}`, ans: `2x + ${n}`, w: [`x + ${n + 2}`, `2(x - ${n})`, `x² + ${n}`] },
        { desc: `El triple de un número x disminuido en ${n}`, ans: `3x - ${n}`, w: [`3x + ${n}`, `${n} - 3x`, `x - ${3 * n}`] },
        { desc: `La mitad de un número x más ${n}`, ans: `x/2 + ${n}`, w: [`2x + ${n}`, `x + ${n}/2`, `x/2 - ${n}`] },
        { desc: `${m} veces un número n disminuido en ${n}`, ans: `${m}n - ${n}`, w: [`${m}n + ${n}`, `${n}n - ${m}`, `${m}(n + ${n})`] },
      ];
      const p = phrases[Math.floor(absV / 3) % phrases.length];
      return {
        id: qId,
        prompt: `¿Qué expresión algebraica traduce correctamente la frase "${p.desc}"?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(p.ans, p.w, ['2n + 5', '5n - 3', 'n/2 + 1']),
        correctAnswer: p.ans,
        explanation: `Traducimos paso a paso cada operación indicada: ${p.ans}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Traducción Algebraica',
      };
    } else if (sub === 1) {
      const sideVar = randChoice(['a', 'x', 'L']);
      const perimType = absV % 2 === 0;
      const ans = perimType ? `4${sideVar}` : `3${sideVar}`;
      return {
        id: qId,
        prompt: perimType
          ? `Si la medida de cada lado de un cuadrado se representa con la letra "${sideVar}", ¿qué expresión algebraica generaliza su perímetro?`
          : `Un triángulo equilátero tiene sus tres lados de igual medida "${sideVar}". ¿Qué expresión representa su perímetro?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(ans, [`${sideVar} + 4`, `2${sideVar}`, `${sideVar}²`, `6${sideVar}`]),
        correctAnswer: ans,
        explanation: perimType
          ? `Un cuadrado tiene 4 lados iguales: ${sideVar} + ${sideVar} + ${sideVar} + ${sideVar} = 4${sideVar}.`
          : `Un triángulo equilátero tiene 3 lados iguales: ${sideVar} + ${sideVar} + ${sideVar} = 3${sideVar}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Generalización Geométrica',
      };
    } else {
      const phrasesInv = [
        { expr: `x + ${n}`, ans: `Un número aumentado en ${n}`, w: [`${n} veces un número`, `Un número disminuido en ${n}`, `La mitad de ${n}`] },
        { expr: `${m}n`, ans: `${m} veces un número n`, w: [`Un número n aumentado en ${m}`, `Un número disminuido en ${m}`, `La ${m}-ésima parte de n`] },
        { expr: `2x − 1`, ans: `El doble de un número disminuido en 1`, w: [`El doble de 1 menos x`, `La mitad de x menos 1`, `x aumentado en 2`] },
      ];
      const pi = phrasesInv[Math.floor(absV / 3) % phrasesInv.length];
      return {
        id: qId,
        prompt: `¿Qué enunciado verbal corresponde a la expresión algebraica "${pi.expr}"?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(pi.ans, pi.w),
        correctAnswer: pi.ans,
        explanation: `La expresión ${pi.expr} se lee: "${pi.ans}".`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Lectura de Expresiones',
      };
    }
  } else if (level === 'medio') {
    const sub = absV % 3;
    if (sub === 0) {
      const ans = m * x + n;
      return {
        id: qId,
        prompt: `Calcula el valor numérico de la expresión algebraica ${m}x + ${n} cuando x = ${x}:`,
        context: `Si x = ${x}, entonces ${m}x + ${n} = ?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: ans.toString(),
        explanation: `Reemplazamos x por ${x}: (${m} × ${x}) + ${n} = ${ans}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Valorización Algebraica',
      };
    } else if (sub === 1) {
      const bigX = Math.max(x, Math.ceil((n + 3) / m));
      const ans = m * bigX - n;
      return {
        id: qId,
        prompt: `Evalúa la expresión ${m}n − ${n} reemplazando la letra n por ${bigX}:`,
        context: `Si n = ${bigX}, entonces ${m}n - ${n} = ?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: ans.toString(),
        explanation: `(${m} × ${bigX}) − ${n} = ${m * bigX} − ${n} = ${ans}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Evaluar con Sustracción',
      };
    } else {
      const target = m * x + n;
      return {
        id: qId,
        prompt: `Si la expresión ${m}x + ${n} toma el valor ${target}, ¿qué número natural representa "x"?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(x),
        explanation: `Probando o despejando: (${target} − ${n}) ÷ ${m} = ${x}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Valor Faltante Algebraico',
      };
    }
  } else {
    const sub = absV % 3;
    if (sub === 0) {
      const correct = is7th ? '2(a + b)' : '4a';
      return {
        id: qId,
        prompt: is7th
          ? `¿Qué expresión algebraica generaliza el PERÍMETRO de cualquier rectángulo de largo "a" y ancho "b"?`
          : `¿Qué expresión algebraica generaliza el PERÍMETRO de cualquier cuadrado de lado "a"?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(correct, is7th ? ['a · b', 'a + b', '4ab'] : ['a²', '2a', 'a + 4']),
        correctAnswer: correct,
        explanation: is7th
          ? `Un rectángulo tiene 2 largos y 2 anchos: 2a + 2b = 2(a + b).`
          : `Un cuadrado tiene 4 lados iguales de longitud a: a + a + a + a = 4a.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Generalización Geométrica',
      };
    } else if (sub === 1) {
      const valY = randInt(2, 6);
      const ans = 2 * x + 3 * valY;
      return {
        id: qId,
        prompt: `El costo de comprar "x" cuadernos a $2.000 y "y" lápices a $3.000 (en miles de pesos) se expresa como 2x + 3y. Si x = ${x} e y = ${valY}, ¿cuál es el valor numérico de la expresión?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: ans.toString(),
        explanation: `(2 × ${x}) + (3 × ${valY}) = ${2 * x} + ${3 * valY} = ${ans}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Valorización en Contexto',
      };
    } else {
      const ageAdd = randInt(3, 9);
      const correct = is7th ? `2(x + ${ageAdd})` : `x + ${ageAdd}`;
      return {
        id: qId,
        prompt: is7th
          ? `Si la edad actual de Sofía es "x" años, ¿qué expresión representa el DOBLE de la edad que tendrá en ${ageAdd} años más?`
          : `Si hoy Camila tiene "x" años, ¿qué expresión representa la edad que tendrá dentro de ${ageAdd} años?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(
          correct,
          is7th
            ? [`2x + ${ageAdd}`, `x + ${2 * ageAdd}`, `2x - ${ageAdd}`]
            : [`${ageAdd}x`, `x - ${ageAdd}`, `2x + ${ageAdd}`]
        ),
        correctAnswer: correct,
        explanation: is7th
          ? `En ${ageAdd} años tendrá (x + ${ageAdd}); su doble es 2(x + ${ageAdd}).`
          : `Sumamos ${ageAdd} años a su edad actual x: ${correct}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Modelar en Lenguaje Algebraico',
      };
    }
  }
}

function make7thFracDecMultDiv(
  level: 'facil' | 'medio' | 'dificil',
  oa: LearningObjective,
  qId: string,
  v: number,
  isProblemFocus: boolean
): Question {
  const absV = Math.abs(v);
  const name = randChoice(CHILEAN_NAMES);
  if (level === 'facil' && !isProblemFocus) {
    const sub = absV % 3;
    if (sub === 0) {
      const n1 = randInt(1, 5);
      const d1 = randChoice([2, 3, 4, 5, 6]);
      const n2 = randInt(1, 5);
      const d2 = randChoice([2, 3, 5, 7]);
      const res = simplifyFrac(n1 * n2, d1 * d2);
      return {
        id: qId,
        prompt: `Calcula la multiplicación de fracciones positivas y simplifica si corresponde:`,
        context: `${n1}/${d1} × ${n2}/${d2} = ?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(
          res.str,
          [`${n1 * n2}/${d1 + d2}`, `${n1 + n2}/${d1 * d2}`, `${res.n + 1}/${res.d + 2}`],
          ['1/2', '2/3', '3/4', '3/5', '5/6']
        ),
        correctAnswer: res.str,
        explanation: `Multiplicamos numerador por numerador (${n1}×${n2}) y denominador por denominador (${d1}×${d2}) y simplificamos: ${res.str}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Multiplicación de Fracciones',
      };
    } else if (sub === 1) {
      const a = randInt(12, 48) / 10;
      const b = randChoice([0.5, 1.5, 2.5, 0.2, 0.4]);
      const prod = Math.round(a * b * 100) / 100;
      return {
        id: qId,
        prompt: `Calcula la multiplicación de decimales positivos:`,
        context: `${formatDec(a)} × ${formatDec(b)} = ?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(prod),
        explanation: `${formatDec(a)} × ${formatDec(b)} = ${formatDec(prod)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Multiplicación Decimal Positiva',
      };
    } else {
      const n1 = randInt(1, 4);
      const d1 = randChoice([2, 3, 5]);
      const ent = d1 * randInt(2, 6);
      const ans = (n1 * ent) / d1;
      return {
        id: qId,
        prompt: `Calcula el producto de una fracción por un número natural:`,
        context: `${n1}/${d1} × ${ent} = ?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: ans.toString(),
        explanation: `(${n1} × ${ent}) ÷ ${d1} = ${ans}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Fracción × Natural',
      };
    }
  } else if (level === 'medio' && !isProblemFocus) {
    const sub = absV % 3;
    if (sub === 0) {
      const n1 = randInt(1, 5);
      const d1 = randChoice([2, 3, 4, 5]);
      const n2 = randInt(1, 4);
      const d2 = randChoice([2, 3, 5]);
      const res = simplifyFrac(n1 * d2, d1 * n2);
      return {
        id: qId,
        prompt: `Calcula la división de fracciones:`,
        context: `${n1}/${d1} ÷ ${n2}/${d2} = ?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(
          res.str,
          [
            simplifyFrac(n1 * n2, d1 * d2).str,
            simplifyFrac(d1 * n2, n1 * d2).str,
            `${res.n + 1}/${res.d + 2}`,
          ],
          ['1/2', '2/3', '3/4', '5/6', '4/3']
        ),
        correctAnswer: res.str,
        explanation: `${n1}/${d1} × ${d2}/${n2} = ${res.str}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: División de Fracciones',
      };
    } else if (sub === 1) {
      const q = randInt(4, 18);
      const div = randChoice([0.2, 0.25, 0.4, 0.5, 0.8]);
      const dividend = Math.round(q * div * 100) / 100;
      return {
        id: qId,
        prompt: `Calcula la división de decimales positivos:`,
        context: `${formatDec(dividend)} ÷ ${formatDec(div)} = ?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: q.toString(),
        explanation: `${formatDec(dividend)} ÷ ${formatDec(div)} = ${q}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: División de Decimales',
      };
    } else {
      const frac = randChoice([
        { str: '1/2', dec: 0.5 },
        { str: '1/4', dec: 0.25 },
        { str: '3/4', dec: 0.75 },
        { str: '2/5', dec: 0.4 },
      ]);
      const mult = randChoice([0.4, 0.8, 1.2, 1.6, 2.4]);
      const ans = Math.round(frac.dec * mult * 100) / 100;
      return {
        id: qId,
        prompt: `Multiplica la fracción y el número decimal expresando el resultado como decimal:`,
        context: `${frac.str} × ${formatDec(mult)} = ?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(ans),
        explanation: `${frac.str} = ${formatDec(frac.dec)}, y ${formatDec(frac.dec)} × ${formatDec(mult)} = ${formatDec(ans)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Producto Mixto Fracción y Decimal',
      };
    }
  } else {
    const sub = absV % 3;
    if (sub === 0) {
      const porcion = randChoice([
        { str: '1/4', d: 4 },
        { str: '1/2', d: 2 },
        { str: '3/4', d: 4, n: 3 },
      ]);
      if (porcion.str === '3/4') {
        const litros = 3 * randInt(2, 5);
        const vasos = (litros * 4) / 3;
        return {
          id: qId,
          prompt: `${name} tiene ${litros} litros de jugo natural y los reparte en botellas de 3/4 de litro cada una. ¿Cuántas botellas completas llena?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: vasos.toString(),
          explanation: `${litros} ÷ (3/4) = ${litros} × (4/3) = ${vasos} botellas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas División en Q+',
        };
      }
      const litros = randInt(2, 6);
      const vasos = litros * porcion.d;
      return {
        id: qId,
        prompt: `¿Cuántos vasos de ${porcion.str} de litro se pueden llenar exactamente con ${litros} litros de agua?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: vasos.toString(),
        explanation: `${litros} ÷ (${porcion.str}) = ${litros} × ${porcion.d} = ${vasos} vasos.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Problemas División en Q+',
      };
    } else if (sub === 1) {
      const kg = randChoice([0.5, 1.5, 2.5, 3.5]);
      const precioKg = randChoice([1200, 1600, 2000, 2400]);
      const total = Math.round(kg * precioKg);
      return {
        id: qId,
        prompt: `En ${randChoice(CHILEAN_PLACES)}, el kilogramo de tomates de Azapa cuesta ${formatCLP(precioKg)}. ¿Cuánto pagará ${name} por ${formatDec(kg)} kg?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: total.toString(),
        explanation: `${formatDec(kg)} × ${formatCLP(precioKg)} = ${formatCLP(total)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Problemas Multiplicación en Q+',
      };
    } else {
      const d1 = randChoice([2, 4, 5]);
      const n1 = randInt(1, d1 - 1);
      const d2 = randChoice([3, 4]);
      const n2 = randInt(1, d2 - 1);
      const res = simplifyFrac(n1 * n2, d1 * d2);
      return {
        id: qId,
        prompt: `${name} pintó ${n1}/${d1} de un mural rectangular, pero ${n2}/${d2} de esa parte pintada corresponde a cielo azul. ¿Qué fracción del mural total representa el cielo azul?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(res.str, [`${n1 + n2}/${d1 + d2}`, simplifyFrac(n1 * d2, d1 * n2).str, `${res.n + 1}/${res.d + 1}`]),
        correctAnswer: res.str,
        explanation: `Calculamos una fracción de otra multiplicando: (${n1}/${d1}) × (${n2}/${d2}) = ${res.str}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Fracción de una Fracción',
      };
    }
  }
}

function make7thPercentages(
  level: 'facil' | 'medio' | 'dificil',
  oa: LearningObjective,
  qId: string,
  v: number
): Question {
  const absV = Math.abs(v);
  const sub = absV % 3;
  if (level === 'facil') {
    if (sub === 0) {
      const pct = randChoice([10, 15, 20, 25, 30, 40, 50, 75]);
      const base = randInt(2, 30) * 1000;
      const ans = (base * pct) / 100;
      return {
        id: qId,
        prompt: `Calcula el ${pct}% de ${formatCLP(base)}:`,
        context: `${pct}% de ${formatCLP(base)} = ?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: ans.toString(),
        explanation: `(${pct} × ${base}) ÷ 100 = ${formatCLP(ans)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Cálculo de Porcentajes',
      };
    } else if (sub === 1) {
      const eq = [
        { p: '25%', f: '1/4', w: ['1/2', '1/5', '2/5'] },
        { p: '50%', f: '1/2', w: ['1/4', '1/5', '3/4'] },
        { p: '75%', f: '3/4', w: ['2/3', '1/4', '4/5'] },
        { p: '20%', f: '1/5', w: ['1/4', '1/10', '2/5'] },
        { p: '10%', f: '1/10', w: ['1/5', '1/2', '1/20'] },
        { p: '40%', f: '2/5', w: ['1/4', '3/5', '1/5'] },
      ][Math.floor(absV / 3) % 6];
      return {
        id: qId,
        prompt: `¿Qué fracción irreductible representa exactamente el porcentaje ${eq.p}?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(eq.f, eq.w),
        correctAnswer: eq.f,
        explanation: `${eq.p} = ${eq.p.replace('%', '')}/100, que al simplificar equivale a ${eq.f}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Porcentaje como Fracción',
      };
    } else {
      const tot = randChoice([20, 25, 40, 50]);
      const pct = randChoice([20, 40, 60, 80]);
      const part = (tot * pct) / 100;
      return {
        id: qId,
        prompt: `En un cuestionario de ${tot} preguntas, un estudiante respondió correctamente ${part}. ¿Qué porcentaje de acierto obtuvo (solo el número sin %)?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(pct),
        explanation: `(${part} ÷ ${tot}) × 100 = ${pct}%.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Hallar el Porcentaje',
      };
    }
  } else if (level === 'medio') {
    if (sub === 0) {
      const neto = randInt(2, 20) * 1000;
      const iva = Math.round(neto * 0.19);
      return {
        id: qId,
        prompt: `Un producto tiene un valor neto de ${formatCLP(neto)}. Si en Chile el IVA corresponde al 19%, ¿cuánto dinero corresponde solo al IVA?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(iva),
        explanation: `19% de ${formatCLP(neto)} = ${formatCLP(iva)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Cálculo de IVA (19%)',
      };
    } else if (sub === 1) {
      const neto = randInt(2, 20) * 1000;
      const iva = Math.round(neto * 0.19);
      const total = neto + iva;
      return {
        id: qId,
        prompt: `Un teclado cuesta ${formatCLP(neto)} valor neto más 19% de IVA. ¿Cuál es el precio final con IVA incluido?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(total),
        explanation: `IVA = ${formatCLP(iva)}. Precio final = ${formatCLP(neto)} + ${formatCLP(iva)} = ${formatCLP(total)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Precio Final con IVA',
      };
    } else {
      const pct = randChoice([15, 20, 25, 30, 40]);
      const base = randInt(4, 25) * 1000;
      const desc = (base * pct) / 100;
      return {
        id: qId,
        prompt: `Una chaqueta de ${formatCLP(base)} tiene un ${pct}% de descuento. ¿Cuál es su precio final con el descuento aplicado?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: (base - desc).toString(),
        explanation: `Descuento: ${formatCLP(desc)}. Precio final: ${formatCLP(base - desc)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Descuentos',
      };
    }
  } else {
    if (sub === 0) {
      const cap = randInt(2, 10) * 10000;
      const tasa = randChoice([4, 5, 6, 8, 10]);
      const anos = randInt(2, 4);
      const interes = Math.round((cap * tasa * anos) / 100);
      return {
        id: qId,
        prompt: `Una cuenta de ahorro deposita ${formatCLP(cap)} con un interés simple anual del ${tasa}%. ¿Cuánto dinero ganará solo por concepto de intereses en ${anos} años?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: interes.toString(),
        explanation: `Interés simple = Capital × tasa × años = ${cap} × ${tasa}% × ${anos} = ${formatCLP(interes)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Interés Simple',
      };
    } else if (sub === 1) {
      const totalAlumnos = randInt(3, 9) * 100;
      const pct = randChoice([20, 25, 30, 40]);
      const part = (totalAlumnos * pct) / 100;
      return {
        id: qId,
        prompt: `El ${pct}% de los estudiantes de un liceo corresponde a ${part} alumnos que participan en talleres deportivos. ¿Cuántos estudiantes tiene el liceo en total (100%)?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(totalAlumnos),
        explanation: `(${part} × 100) ÷ ${pct} = ${totalAlumnos} estudiantes.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Hallar el 100%',
      };
    } else {
      const base = randInt(4, 15) * 1000;
      const pct = randChoice([15, 20, 25, 30, 40]);
      const finalPrice = base - (base * pct) / 100;
      return {
        id: qId,
        prompt: `Unas zapatillas tenían un precio normal de ${formatCLP(base)} y en liquidación quedaron en ${formatCLP(finalPrice)}. ¿Qué porcentaje de descuento se aplicó (solo número sin %)?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(pct),
        explanation: `Rebaja = ${formatCLP(base - finalPrice)}. (${base - finalPrice} ÷ ${base}) × 100 = ${pct}%.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Porcentaje de Descuento',
      };
    }
  }
}

function make8thPercentVariations(
  level: 'facil' | 'medio' | 'dificil',
  oa: LearningObjective,
  qId: string,
  v: number
): Question {
  const absV = Math.abs(v);
  const sub = absV % 3;
  if (level === 'facil') {
    const pct = randChoice([10, 15, 20, 25, 30]);
    const base = randInt(4, 25) * 1000;
    if (sub === 0) {
      const ans = base * (1 + pct / 100);
      return {
        id: qId,
        prompt: `El precio de ${formatCLP(base)} sube un ${pct}%. ¿Cuál es el nuevo precio aplicando el factor ${formatDec(1 + pct / 100)}?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: Math.round(ans).toString(),
        explanation: `${formatCLP(base)} × ${formatDec(1 + pct / 100)} = ${formatCLP(ans)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Aumento Porcentual',
      };
    } else if (sub === 1) {
      const ans = base * (1 - pct / 100);
      return {
        id: qId,
        prompt: `El monto inicial de ${formatCLP(base)} disminuye en un ${pct}%. ¿Cuál es el valor resultante usando el índice ${formatDec(1 - pct / 100)}?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: Math.round(ans).toString(),
        explanation: `${formatCLP(base)} × ${formatDec(1 - pct / 100)} = ${formatCLP(ans)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Disminución Porcentual',
      };
    } else {
      const isUp = absV % 2 === 0;
      const factor = formatDec(isUp ? 1 + pct / 100 : 1 - pct / 100);
      return {
        id: qId,
        prompt: `¿Por qué factor decimal se debe multiplicar un valor inicial para calcular directamente ${isUp ? `un aumento del ${pct}%` : `un descuento del ${pct}%`}?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(factor, [
          formatDec(isUp ? 1 - pct / 100 : 1 + pct / 100),
          formatDec(pct / 100),
          formatDec(1 + pct / 10),
        ]),
        correctAnswer: factor,
        explanation: `${isUp ? `1 + ${formatDec(pct / 100)}` : `1 − ${formatDec(pct / 100)}`} = ${factor}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Factor de Variación',
      };
    }
  } else if (level === 'medio') {
    const base = randInt(5, 20) * 1000;
    const pctVar = randChoice([10, 20, 25, 30, 50]);
    if (sub === 0) {
      const nuevo = base + (base * pctVar) / 100;
      return {
        id: qId,
        prompt: `Un producto costaba ${formatCLP(base)} y subió a ${formatCLP(nuevo)}. ¿De cuánto fue el porcentaje de aumento (solo número sin %)?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: pctVar.toString(),
        explanation: `Aumento = ${formatCLP(nuevo - base)}. (${nuevo - base} ÷ ${base}) × 100 = ${pctVar}%.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Cálculo de Aumento %',
      };
    } else if (sub === 1) {
      const nuevo = base - (base * pctVar) / 100;
      return {
        id: qId,
        prompt: `El precio original de ${formatCLP(base)} bajó en oferta a ${formatCLP(nuevo)}. ¿Qué porcentaje de descuento se aplicó (solo número sin %)?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: pctVar.toString(),
        explanation: `Rebaja = ${formatCLP(base - nuevo)}. (${base - nuevo} ÷ ${base}) × 100 = ${pctVar}%.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Cálculo de Descuento %',
      };
    } else {
      const orig = randInt(4, 18) * 1000;
      const pct = randChoice([20, 25, 50]);
      const finalVal = Math.round(orig * (1 + pct / 100));
      return {
        id: qId,
        prompt: `Después de aplicar un reajuste del +${pct}%, el precio final quedó en ${formatCLP(finalVal)}. ¿Cuál era el precio original antes del alza?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(orig),
        explanation: `${formatCLP(finalVal)} ÷ ${formatDec(1 + pct / 100)} = ${formatCLP(orig)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Precio Original Previo',
      };
    }
  } else {
    const base = 10000 * randInt(1, 5);
    const p1 = randChoice([10, 20]);
    const p2 = randChoice([10, 25]);
    if (sub === 0) {
      const paso1 = base * (1 + p1 / 100);
      const paso2 = Math.round(paso1 * (1 - p2 / 100));
      return {
        id: qId,
        prompt: `El precio de una bicicleta era ${formatCLP(base)}. Primero subió un ${p1}% en temporada alta y luego bajó un ${p2}% en liquidación. ¿Cuál fue su precio final en pesos?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: paso2.toString(),
        explanation: `Tras +${p1}% queda en ${formatCLP(paso1)}. Luego aplicando -${p2}% sobre ${formatCLP(paso1)} resulta ${formatCLP(paso2)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Variaciones Sucesivas',
      };
    } else if (sub === 1) {
      const pctNeto = p1 + p2 + (p1 * p2) / 100;
      return {
        id: qId,
        prompt: `Un servicio sube un ${p1}% en enero y vuelve a subir otro ${p2}% en julio sobre el nuevo valor. ¿Cuál fue el porcentaje TOTAL de aumento acumulado (ejemplo: 32 o 32,5)?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: formatDec(pctNeto),
        explanation: `Factor total: ${formatDec(1 + p1 / 100)} × ${formatDec(1 + p2 / 100)} = ${formatDec((1 + p1 / 100) * (1 + p2 / 100))}, es decir un aumento acumulado de ${formatDec(pctNeto)}%.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: Alzas Sucesivas Acumuladas',
      };
    } else {
      const neto = randInt(2, 10) * 10000;
      const conIva = Math.round(neto * 1.19);
      const desc = randChoice([10, 20]);
      const finalP = Math.round(conIva * (1 - desc / 100));
      return {
        id: qId,
        prompt: `Una compra tiene valor neto de ${formatCLP(neto)}. Primero se le recarga el 19% de IVA y luego se aplica un ${desc}% de descuento al total con IVA. ¿Cuánto se paga finalmente?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(finalP),
        explanation: `Con IVA: ${formatCLP(neto)} × 1,19 = ${formatCLP(conIva)}. Con ${desc}% de descuento: ${formatCLP(conIva)} × ${formatDec(1 - desc / 100)} = ${formatCLP(finalP)}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 3: IVA y Descuento Encadenado',
      };
    }
  }
}

export function generateSpecializedNumbersAlgebraQuestion(
  level: 'facil' | 'medio' | 'dificil',
  grade: GradeLevel,
  oa: LearningObjective,
  qId: string,
  variant: number
): Question | null {
  const fn = GENERATORS[makeKey(grade, oa.code)];
  return fn ? fn(level, oa, qId, variant) : null;
}
