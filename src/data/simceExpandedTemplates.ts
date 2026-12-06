import {
  SimceTemplate,
  makeItem,
  numericOptions,
  buildOptions,
  fmtCLP,
  fmtInt,
  fmtDec,
  gcd,
  lcm,
  NAMES,
} from './simceGeneratorHelpers';
import { toSuperscript as sup } from '../utils/mathFormatting';

// ===========================================================================
// 4° BÁSICO · EXPANSIÓN (+42 arquetipos paramétricos across 5 axes)
// ===========================================================================
export const EXPANDED_TEMPLATES_4B: SimceTemplate[] = [
  // --- NÚMEROS Y OPERACIONES (+9) ---
  {
    key: '4b-exp-num-redondeo-centena',
    grade: '4_basico',
    axis: 'numeros_operaciones',
    difficulty: 'facil',
    build: (rng, id) => {
      const um = rng.int(1, 8);
      const c = rng.int(1, 8);
      const d = rng.choice([1, 2, 3, 6, 7, 8, 9]);
      const u = rng.int(1, 9);
      const num = um * 1000 + c * 100 + d * 10 + u;
      const ans = d >= 5 ? um * 1000 + (c + 1) * 100 : um * 1000 + c * 100;
      const altWrong = d >= 5 ? um * 1000 + c * 100 : um * 1000 + (c + 1) * 100;
      const { options, correctAnswer } = numericOptions(
        ans,
        [altWrong - ans, 1000, -1000, (um * 1000 + c * 100 + d * 10) - ans],
        fmtInt,
        rng
      );
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 01',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Redondeo a la centena',
        prompt: `¿Cuál es el resultado de redondear el número ${fmtInt(num)} a la centena más cercana?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Al redondear ${fmtInt(num)} a la centena, miramos la decena (${d}): como es ${d >= 5 ? 'mayor o igual que 5, aproximamos hacia arriba' : 'menor que 5, mantenemos la centena'}, quedando ${fmtInt(ans)}.`,
      });
    },
  },
  {
    key: '4b-exp-num-orden-mayor',
    grade: '4_basico',
    axis: 'numeros_operaciones',
    difficulty: 'facil',
    build: (rng, id) => {
      const base = rng.int(3, 7) * 1000;
      const c1 = rng.int(1, 8);
      const a = base + c1 * 100 + rng.int(10, 49);
      const b = base + c1 * 100 + rng.int(51, 89);
      const c = base + (c1 + 1) * 100 + rng.int(11, 39);
      const d = base + Math.max(0, c1 - 1) * 100 + 95;
      const nums = rng.shuffle([a, b, c, d]);
      const ans = Math.max(a, b, c, d);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 01',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Comparación y orden hasta 10 000',
        prompt: `¿Cuál de los siguientes números es el MAYOR: ${nums.map(fmtInt).join(' · ')}?`,
        visualType: 'none',
        options: nums.map(fmtInt),
        correctAnswer: fmtInt(ans),
        explanation: `Comparando primero las unidades de mil y luego las centenas, el mayor es ${fmtInt(ans)}.`,
      });
    },
  },
  {
    key: '4b-exp-num-mult-decena',
    grade: '4_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const boxes = rng.int(4, 9);
      const perBox = rng.choice([20, 30, 40, 50, 60]);
      const item = rng.choice(['lápices de colores', 'hojas blancas', 'plumones', 'fichas de conteo']);
      const ans = boxes * perBox;
      const { options, correctAnswer } = numericOptions(ans, [boxes + perBox - ans, 20, -20, ans * 9], v => `${fmtInt(v)} ${item}`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 05',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Multiplicación por múltiplos de 10',
        prompt: `En la biblioteca llegaron ${boxes} cajas iguales con ${perBox} ${item} cada una. ¿Cuántos ${item} llegaron en total?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Calculamos ${boxes} × ${perBox} = ${fmtInt(ans)} ${item}.`,
      });
    },
  },
  {
    key: '4b-exp-num-suma-fracciones',
    grade: '4_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const den = rng.choice([5, 6, 8, 10]);
      const n1 = rng.int(1, Math.floor(den / 2));
      const n2 = rng.int(1, den - n1 - 1);
      const ansNum = n1 + n2;
      const correct = `${ansNum}/${den}`;
      const options = buildOptions(
        correct,
        [`${ansNum}/${den * 2}`, `${ansNum + 1}/${den}`, `${Math.max(1, ansNum - 1)}/${den}`, `${den}/${ansNum}`],
        rng
      );
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 09',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Adición de fracciones de igual denominador',
        prompt: `Sofía leyó ${n1}/${den} de un libro el sábado y ${n2}/${den} el domingo. ¿Qué fracción del libro leyó en total durante el fin de semana?`,
        visualType: 'fraction_bar',
        visualData: { numerator: ansNum, denominator: den },
        options,
        correctAnswer: correct,
        explanation: `Al sumar fracciones de igual denominador se suman los numeradores y se conserva el denominador: ${n1}/${den} + ${n2}/${den} = ${correct}.`,
      });
    },
  },
  {
    key: '4b-exp-num-resta-reserva',
    grade: '4_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const total = rng.int(4, 8) * 1000 + rng.int(1, 3) * 100 + rng.int(12, 35);
      const sub = rng.int(1, 3) * 1000 + rng.int(5, 8) * 100 + rng.int(46, 89);
      const ans = total - sub;
      const { options, correctAnswer } = numericOptions(ans, [100, -100, 1000, 200], fmtInt, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 03',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Sustracción con canje hasta 10 000',
        prompt: `A una feria científica asistieron ${fmtInt(total)} personas el sábado y ${fmtInt(sub)} personas el domingo. ¿Cuántas personas más asistieron el sábado que el domingo?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Restamos con canje: ${fmtInt(total)} − ${fmtInt(sub)} = ${fmtInt(ans)} personas.`,
      });
    },
  },
  {
    key: '4b-exp-num-mitad-doble',
    grade: '4_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const name = rng.choice(NAMES);
      const base = rng.int(14, 38) * 2;
      const triple = base * 3;
      const half = base / 2;
      const total = base + half;
      const { options, correctAnswer } = numericOptions(total, [triple - total, half - total, 6, -4], v => `${v} láminas`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 05',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Mitades y cálculo combinado',
        prompt: `${name} tiene ${base} láminas de un álbum y su primo tiene la mitad de esa cantidad. ¿Cuántas láminas tienen entre los dos?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `La mitad de ${base} es ${half}. Entre los dos reúnen ${base} + ${half} = ${total} láminas.`,
      });
    },
  },
  {
    key: '4b-exp-num-escritura-palabras',
    grade: '4_basico',
    axis: 'numeros_operaciones',
    difficulty: 'facil',
    build: (rng, id) => {
      const cases = [
        { words: 'cuatro mil treinta y cinco', num: 4035, alts: [4350, 4305, 4053] },
        { words: 'siete mil doscientos ocho', num: 7208, alts: [7280, 7028, 7802] },
        { words: 'cinco mil noventa y dos', num: 5092, alts: [5920, 5902, 5029] },
        { words: 'ocho mil cuatrocientos seis', num: 8406, alts: [8460, 8046, 8604] },
        { words: 'tres mil setecientos uno', num: 3701, alts: [3710, 3071, 3107] },
      ];
      const pick = rng.choice(cases);
      const correct = fmtInt(pick.num);
      const options = buildOptions(correct, pick.alts.map(fmtInt), rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 01',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Lectura y escritura de números',
        prompt: `¿Cómo se escribe con cifras el número "${pick.words}"?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `"${pick.words}" corresponde al número ${correct}.`,
      });
    },
  },
  {
    key: '4b-exp-num-decimal-comparar',
    grade: '4_basico',
    axis: 'numeros_operaciones',
    difficulty: 'dificil',
    build: (rng, id) => {
      const whole = rng.int(2, 6);
      const d1 = rng.int(1, 4);
      const d2 = rng.int(6, 9);
      const vA = whole + d1 / 10;
      const vB = whole + d2 / 10;
      const vC = whole - 1 + 0.9;
      const vD = whole + 0.05;
      const arr = rng.shuffle([vA, vB, vC, vD]);
      const ans = Math.max(...arr);
      const correct = `${fmtDec(ans)} m`;
      const options = arr.map(v => `${fmtDec(v)} m`);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 11',
        difficulty: 'dificil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Comparación de decimales',
        prompt: `En una prueba de salto largo, cuatro estudiantes obtuvieron las marcas: ${options.join(' · ')}. ¿Quién logró el salto más largo?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Al comparar los enteros y luego los décimos (y centésimos), la mayor marca es ${correct}.`,
      });
    },
  },
  {
    key: '4b-exp-num-billetes-monedas',
    grade: '4_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const b2000 = rng.int(1, 3);
      const b1000 = rng.int(1, 4);
      const m500 = rng.int(1, 3);
      const m100 = rng.int(2, 6);
      const total = b2000 * 2000 + b1000 * 1000 + m500 * 500 + m100 * 100;
      const { options, correctAnswer } = numericOptions(total, [500, -500, 1000, -100], fmtCLP, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 03',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Conteo de dinero chileno',
        prompt: `Matilde reunió en su alcancía ${b2000} billete(s) de $2 000, ${b1000} billete(s) de $1 000, ${m500} moneda(s) de $500 y ${m100} monedas de $100. ¿Cuánto dinero reunió en total?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `${fmtCLP(b2000 * 2000)} + ${fmtCLP(b1000 * 1000)} + ${fmtCLP(m500 * 500)} + ${fmtCLP(m100 * 100)} = ${fmtCLP(total)}.`,
      });
    },
  },

  // --- PATRONES Y ÁLGEBRA (+8) ---
  {
    key: '4b-exp-alg-patron-decreciente',
    grade: '4_basico',
    axis: 'patrones_algebra',
    difficulty: 'facil',
    build: (rng, id) => {
      const step = rng.choice([6, 7, 8, 9, 12]);
      const start = rng.int(65, 98);
      const seq = [start, start - step, start - 2 * step, start - 3 * step];
      const ans = start - 4 * step;
      const { options, correctAnswer } = numericOptions(ans, [step, -step, 2, -2], fmtInt, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 13',
        difficulty: 'facil',
        simceSkill: 'Modelar',
        simceSource: 'SIMCE 4° Básico · Patrones numéricos decrecientes',
        prompt: `Observa la secuencia descendente: ${seq.join(', ')}, ____. ¿Qué número continúa en el espacio en blanco?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Cada término disminuye en ${step}. Así, ${seq[3]} − ${step} = ${ans}.`,
      });
    },
  },
  {
    key: '4b-exp-alg-simbolo-suma',
    grade: '4_basico',
    axis: 'patrones_algebra',
    difficulty: 'medio',
    build: (rng, id) => {
      const star = rng.int(7, 19);
      const extra = rng.int(4, 15);
      const total = star + star + extra;
      const { options, correctAnswer } = numericOptions(star, [extra, 2, -2, total - star], fmtInt, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 14',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Ecuaciones con íconos',
        prompt: `Si ★ + ★ + ${extra} = ${total}, ¿qué número representa el símbolo ★?`,
        visualType: 'balance_equation',
        visualData: { left: `2★ + ${extra}`, right: String(total), operator: '=' },
        options,
        correctAnswer,
        explanation: `Restamos ${extra} a ${total}: ${total - extra}. Como hay dos ★ iguales, dividimos ${total - extra} : 2 = ${star}.`,
      });
    },
  },
  {
    key: '4b-exp-alg-patron-palitos',
    grade: '4_basico',
    axis: 'patrones_algebra',
    difficulty: 'dificil',
    build: (rng, id) => {
      const base = rng.choice([4, 5, 6]);
      const step = rng.choice([3, 4]);
      const f1 = base;
      const f2 = base + step;
      const f3 = base + 2 * step;
      const ans = base + 4 * step; // Figura 5
      const { options, correctAnswer } = numericOptions(ans, [-step, step, 2 * step, -2], v => `${v} palitos`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 13',
        difficulty: 'dificil',
        simceSkill: 'Modelar',
        simceSource: 'SIMCE 4° Básico · Patrón geométrico creciente',
        prompt: `Para armar figuras con palitos de fósforo se usaron: Figura 1 = ${f1} palitos, Figura 2 = ${f2} palitos, Figura 3 = ${f3} palitos. Si el patrón continúa igual, ¿cuántos palitos necesitará la Figura 5?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Cada figura agrega ${step} palitos. Figura 4 = ${f3 + step} palitos, Figura 5 = ${f3 + step} + ${step} = ${ans} palitos.`,
      });
    },
  },
  {
    key: '4b-exp-alg-ecuacion-contexto',
    grade: '4_basico',
    axis: 'patrones_algebra',
    difficulty: 'medio',
    build: (rng, id) => {
      const name = rng.choice(NAMES);
      const initial = rng.int(18, 42);
      const total = rng.int(55, 89);
      const ans = total - initial;
      const { options, correctAnswer } = numericOptions(ans, [initial + total - ans, 5, -5, 10], v => `${v} páginas`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 14',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Ecuación aditiva en contexto',
        prompt: `${name} leyó ${initial} páginas de un cuento ayer y hoy leyó algunas páginas más hasta completar ${total} páginas en total. ¿Qué cantidad de páginas leyó hoy?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Planteamos ${initial} + x = ${total}. Despejamos x = ${total} − ${initial} = ${ans} páginas.`,
      });
    },
  },
  {
    key: '4b-exp-alg-desigualdad-verdadera',
    grade: '4_basico',
    axis: 'patrones_algebra',
    difficulty: 'medio',
    build: (rng, id) => {
      const a = rng.int(12, 24);
      const b = rng.int(7, 15);
      const sum = a + b;
      const correct = `${a} + ${b} < ${sum + 4}`;
      const options = buildOptions(
        correct,
        [`${a} + ${b} > ${sum + 6}`, `${a} + ${b} = ${sum + 2}`, `${a} + ${b} < ${sum - 3}`],
        rng
      );
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 14',
        difficulty: 'medio',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 4° Básico · Comprobación de desigualdades',
        prompt: '¿Cuál de las siguientes expresiones numéricas es VERDADERA?',
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Como ${a} + ${b} = ${sum}, y ${sum} es menor que ${sum + 4}, la expresión ${correct} es verdadera.`,
      });
    },
  },
  {
    key: '4b-exp-alg-balanza-equilibrio-ambos',
    grade: '4_basico',
    axis: 'patrones_algebra',
    difficulty: 'dificil',
    build: (rng, id) => {
      const leftAdd = rng.int(6, 15);
      const rightA = rng.int(14, 24);
      const rightB = rng.int(10, 18);
      const ans = rightA + rightB - leftAdd;
      const { options, correctAnswer } = numericOptions(ans, [leftAdd, -3, 3, rightA + rightB - ans], v => `${v} kg`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 14',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Balanza equilibrada',
        prompt: `Una balanza está en equilibrio. En el platillo izquierdo hay una bolsa de x kg junto a una pesa de ${leftAdd} kg. En el platillo derecho hay pesas de ${rightA} kg y ${rightB} kg. ¿Cuánto pesa la bolsa x?`,
        visualType: 'balance_equation',
        visualData: { left: `x + ${leftAdd}`, right: `${rightA} + ${rightB}`, operator: '=' },
        options,
        correctAnswer,
        explanation: `El platillo derecho suma ${rightA} + ${rightB} = ${rightA + rightB} kg. Luego x = ${rightA + rightB} − ${leftAdd} = ${ans} kg.`,
      });
    },
  },
  {
    key: '4b-exp-alg-regla-doble-mas',
    grade: '4_basico',
    axis: 'patrones_algebra',
    difficulty: 'dificil',
    build: (rng, id) => {
      const add = rng.choice([1, 2, 3, 5]);
      const e1 = 2;
      const e2 = 4;
      const e3 = 6;
      const e4 = 9;
      const ans = 2 * e4 + add;
      const { options, correctAnswer } = numericOptions(ans, [-add, 2, -2, e4 + add - ans], fmtInt, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 13',
        difficulty: 'dificil',
        simceSkill: 'Modelar',
        simceSource: 'SIMCE 4° Básico · Máquina de entrada y salida',
        prompt: 'Una máquina transforma los números según una regla fija en la tabla. ¿Qué número debe salir cuando entra el 9?',
        visualType: 'table_data',
        visualData: {
          title: 'Regla Entrada → Salida',
          headers: ['Entrada', 'Salida'],
          rows: [
            [String(e1), String(2 * e1 + add)],
            [String(e2), String(2 * e2 + add)],
            [String(e3), String(2 * e3 + add)],
            [String(e4), '?'],
          ],
        },
        options,
        correctAnswer,
        explanation: `La regla multiplica la entrada por 2 y suma ${add}. Para 9: (2 × 9) + ${add} = ${ans}.`,
      });
    },
  },
  {
    key: '4b-exp-alg-recta-numero-faltante',
    grade: '4_basico',
    axis: 'patrones_algebra',
    difficulty: 'facil',
    build: (rng, id) => {
      const start = rng.choice([120, 240, 350, 500]);
      const step = rng.choice([25, 30, 40, 50]);
      const nums = [start, start + step, start + 2 * step, start + 3 * step];
      const missing = nums[2];
      const { options, correctAnswer } = numericOptions(missing, [step, -step, 10, -10], fmtInt, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 13',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Secuencia en recta numérica',
        prompt: 'En la recta numérica los números aumentan siempre en la misma cantidad. ¿Qué número va en el signo ? ?',
        visualType: 'number_line',
        visualData: { numbers: nums, missing },
        options,
        correctAnswer,
        explanation: `Cada marca avanza de ${step} en ${step}. Después de ${nums[1]} viene ${nums[1]} + ${step} = ${missing}.`,
      });
    },
  },

  // --- GEOMETRÍA (+8) ---
  {
    key: '4b-exp-geo-piramide-elementos',
    grade: '4_basico',
    axis: 'geometria',
    difficulty: 'medio',
    build: (rng, id) => {
      const cases = [
        { name: 'pirámide de base cuadrada', ask: 'vértices', ans: 5, dist: ['4', '6', '8'], exp: 'Tiene 4 vértices en la base cuadrada más 1 cúspide superior: 5 vértices.' },
        { name: 'pirámide de base cuadrada', ask: 'aristas', ans: 8, dist: ['5', '6', '12'], exp: 'Tiene 4 aristas en la base y 4 aristas laterales que suben a la cúspide: 8 aristas.' },
        { name: 'pirámide de base triangular', ask: 'caras en total', ans: 4, dist: ['3', '5', '6'], exp: 'Tiene 1 base triangular y 3 caras laterales triangulares: 4 caras en total.' },
        { name: 'prisma de base triangular', ask: 'vértices', ans: 6, dist: ['5', '8', '9'], exp: 'Tiene 3 vértices en la base inferior y 3 en la superior: 6 vértices.' },
      ];
      const c = rng.choice(cases);
      const correct = String(c.ans);
      const options = buildOptions(correct, c.dist, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'geometria',
        oaCode: 'OA 16',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Elementos de cuerpos geométricos',
        prompt: `¿Cuántos(as) ${c.ask} tiene una ${c.name}?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: c.exp,
      });
    },
  },
  {
    key: '4b-exp-geo-rectas-paralelas-perpendiculares',
    grade: '4_basico',
    axis: 'geometria',
    difficulty: 'facil',
    build: (rng, id) => {
      const askPerp = rng.next() > 0.5;
      const correct = askPerp ? 'Rectas perpendiculares' : 'Rectas paralelas';
      const options = buildOptions(
        correct,
        ['Rectas paralelas', 'Rectas perpendiculares', 'Rectas curvas', 'Segmentos oblicuos'],
        rng
      );
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'geometria',
        oaCode: 'OA 16',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Posición relativa de rectas',
        prompt: askPerp
          ? 'En las esquinas de una ventana rectangular, los bordes se cruzan formando exactamente ángulos rectos (90°). ¿Cómo se llaman dos rectas que se cruzan formando un ángulo recto?'
          : 'Los rieles de una vía de tren mantienen siempre la misma distancia entre sí y nunca se cruzan. ¿Qué nombre reciben dos rectas con esa característica?',
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: askPerp
          ? 'Dos rectas que se intersecan formando un ángulo de 90° son rectas perpendiculares.'
          : 'Dos rectas en un mismo plano que nunca se intersecan y conservan la misma distancia son rectas paralelas.',
      });
    },
  },
  {
    key: '4b-exp-geo-giro-grados',
    grade: '4_basico',
    axis: 'geometria',
    difficulty: 'medio',
    build: (rng, id) => {
      const turns = rng.choice([
        { desc: 'un cuarto de vuelta', deg: 90, exp: 'Una vuelta completa mide 360°, y un cuarto de vuelta equivale a 360° : 4 = 90°.' },
        { desc: 'media vuelta', deg: 180, exp: 'Una vuelta completa mide 360°, y media vuelta equivale a 360° : 2 = 180°.' },
        { desc: 'tres cuartos de vuelta', deg: 270, exp: 'Cada cuarto de vuelta mide 90°, por lo tanto tres cuartos equivalen a 3 × 90° = 270°.' },
      ]);
      const correct = `${turns.deg}°`;
      const options = buildOptions(correct, ['45°', '90°', '180°', '270°', '360°'], rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'geometria',
        oaCode: 'OA 18',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Rotaciones y ángulos de giro',
        prompt: `Si una figura gira ${turns.desc} alrededor de uno de sus vértices, ¿cuántos grados rotó en total?`,
        visualType: 'angle_figure',
        visualData: { kind: 'angle_arc', degrees: turns.deg, label: '?' },
        options,
        correctAnswer: correct,
        explanation: turns.exp,
      });
    },
  },
  {
    key: '4b-exp-geo-angulo-clasificar',
    grade: '4_basico',
    axis: 'geometria',
    difficulty: 'facil',
    build: (rng, id) => {
      const cases = [
        { deg: rng.choice([35, 48, 62, 75]), kind: 'Ángulo agudo', exp: 'Mide menos de 90°, por lo tanto es un ángulo agudo.' },
        { deg: 90, kind: 'Ángulo recto', exp: 'Mide exactamente 90°, por lo tanto es un ángulo recto.' },
        { deg: rng.choice([112, 128, 145, 160]), kind: 'Ángulo obtuso', exp: 'Mide más de 90° y menos de 180°, por lo tanto es un ángulo obtuso.' },
      ];
      const pick = rng.choice(cases);
      const options = buildOptions(pick.kind, ['Ángulo agudo', 'Ángulo recto', 'Ángulo obtuso', 'Ángulo extendido'], rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'geometria',
        oaCode: 'OA 19',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Clasificación de ángulos',
        prompt: `Observa la abertura del ángulo dibujado, que mide ${pick.deg}°. ¿Cómo se clasifica este ángulo?`,
        visualType: 'angle_figure',
        visualData: { kind: 'angle_arc', degrees: pick.deg },
        options,
        correctAnswer: pick.kind,
        explanation: `${pick.deg}°: ${pick.exp}`,
      });
    },
  },
  {
    key: '4b-exp-geo-coordenadas-cuadricula',
    grade: '4_basico',
    axis: 'geometria',
    difficulty: 'medio',
    build: (rng, id) => {
      const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
      const cIdx = rng.int(1, 3);
      const row = rng.int(2, 4);
      const dRight = rng.int(1, 2);
      const dUp = rng.int(1, 2);
      const endCol = cols[cIdx + dRight];
      const endRow = row + dUp;
      const correct = `(${endCol}, ${endRow})`;
      const options = buildOptions(
        correct,
        [
          `(${cols[Math.max(0, cIdx - dRight)]}, ${endRow})`,
          `(${endCol}, ${Math.max(1, row - dUp)})`,
          `(${cols[cIdx + dUp]}, ${row + dRight})`,
        ],
        rng
      );
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'geometria',
        oaCode: 'OA 15',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Localización en cuadrícula',
        prompt: `En un plano con columnas A a F (de izquierda a derecha) y filas 1 a 6 (de abajo hacia arriba), un tesoro está en la casilla (${cols[cIdx]}, ${row}). Si avanzas ${dRight} casilla(s) a la derecha y ${dUp} casilla(s) hacia arriba, ¿en qué coordenada quedas?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Desde la columna ${cols[cIdx]} avanzamos ${dRight} lugares a la derecha → ${endCol}. Desde la fila ${row} subimos ${dUp} → ${endRow}. Quedamos en ${correct}.`,
      });
    },
  },
  {
    key: '4b-exp-geo-lados-triangulo',
    grade: '4_basico',
    axis: 'geometria',
    difficulty: 'medio',
    build: (rng, id) => {
      const side = rng.int(6, 15);
      const perim = side * 3;
      const { options, correctAnswer } = numericOptions(side, [perim - side, 3, -2, 6], v => `${v} cm`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'geometria',
        oaCode: 'OA 16',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Triángulo equilátero y perímetro',
        prompt: `Un banderín con forma de triángulo equilátero (todos sus lados de igual longitud) tiene un perímetro total de ${perim} cm. ¿Cuánto mide cada uno de sus lados?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Como los 3 lados miden lo mismo, dividimos ${perim} : 3 = ${side} cm.`,
      });
    },
  },
  {
    key: '4b-exp-geo-reflexion-espejo',
    grade: '4_basico',
    axis: 'geometria',
    difficulty: 'dificil',
    build: (rng, id) => {
      const cases = [
        {
          prompt: 'Si reflejas la letra "L" respecto a una línea vertical (como frente a un espejo colocado a su derecha), ¿qué sucede con su orientación y tamaño?',
          correct: 'Mantiene su tamaño y forma, pero su base apunta hacia el lado contrario',
          alts: [
            'Aumenta al doble su tamaño original',
            'Se invierte de arriba hacia abajo',
            'Cambia el número de ángulos rectos',
          ],
          exp: 'Una reflexión es una transformación isométrica: conserva tamaño y forma, pero invierte la orientación respecto del eje de simetría.',
        },
        {
          prompt: 'Un triángulo se traslada 4 unidades a la derecha y 2 hacia arriba en una cuadrícula. ¿Qué cambia en el triángulo después de trasladarlo?',
          correct: 'Solo cambia su posición en la cuadrícula',
          alts: [
            'Aumenta la medida de sus lados',
            'Cambia su área y su perímetro',
            'Sus ángulos interiores pasan a ser distintos',
          ],
          exp: 'La traslación solo desplaza la figura de lugar; su forma, tamaño, área y ángulos se mantienen intactos.',
        },
      ];
      const pick = rng.choice(cases);
      const options = buildOptions(pick.correct, pick.alts, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'geometria',
        oaCode: 'OA 18',
        difficulty: 'dificil',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 4° Básico · Propiedades de isometrías',
        prompt: pick.prompt,
        visualType: 'none',
        options,
        correctAnswer: pick.correct,
        explanation: pick.exp,
      });
    },
  },
  {
    key: '4b-exp-geo-comparar-poligonos',
    grade: '4_basico',
    axis: 'geometria',
    difficulty: 'facil',
    build: (rng, id) => {
      const shapes = [
        { name: 'hexágono', sides: 6, diff: 'Un hexágono tiene 6 lados y 6 vértices.' },
        { name: 'octágono', sides: 8, diff: 'Un octágono tiene 8 lados y 8 vértices.' },
        { name: 'cuadrilátero', sides: 4, diff: 'Todo cuadrilátero tiene 4 lados y 4 vértices.' },
      ];
      const pick = rng.choice(shapes);
      const correct = `${pick.sides} lados`;
      const options = buildOptions(correct, ['4 lados', '5 lados', '6 lados', '8 lados'], rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'geometria',
        oaCode: 'OA 16',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Clasificación de polígonos',
        prompt: `Una señalética escolar tiene forma de ${pick.name} regular. ¿Cuántos lados tiene en total?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: pick.diff,
      });
    },
  },

  // --- MEDICIÓN (+8) ---
  {
    key: '4b-exp-med-horas-a-minutos',
    grade: '4_basico',
    axis: 'medicion',
    difficulty: 'facil',
    build: (rng, id) => {
      const hrs = rng.int(1, 3);
      const mins = rng.choice([15, 20, 30, 40, 45]);
      const ans = hrs * 60 + mins;
      const { options, correctAnswer } = numericOptions(ans, [hrs * 100 + mins - ans, 30, -20, 60], v => `${v} minutos`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'medicion',
        oaCode: 'OA 21',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Conversión horas y minutos',
        prompt: `Una película infantil dura exactamente ${hrs} hora(s) y ${mins} minutos. ¿Cuántos minutos dura en total?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Como 1 hora = 60 minutos, calculamos (${hrs} × 60) + ${mins} = ${hrs * 60} + ${mins} = ${ans} minutos.`,
      });
    },
  },
  {
    key: '4b-exp-med-litros-mililitros',
    grade: '4_basico',
    axis: 'medicion',
    difficulty: 'medio',
    build: (rng, id) => {
      const liters = rng.int(2, 5);
      const ml = liters * 1000;
      const { options, correctAnswer } = numericOptions(ml, [liters * 100 - ml, -500, 1000, liters * 10 - ml], v => `${fmtInt(v)} mL`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'medicion',
        oaCode: 'OA 24',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Conversión litros a mililitros',
        prompt: `Un bidón de agua tiene una capacidad de ${liters} litros. ¿A cuántos mililitros (mL) equivale esa capacidad?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Cada litro equivale a 1 000 mL. Por lo tanto, ${liters} × 1 000 = ${fmtInt(ml)} mL.`,
      });
    },
  },
  {
    key: '4b-exp-med-lado-desde-area',
    grade: '4_basico',
    axis: 'medicion',
    difficulty: 'dificil',
    build: (rng, id) => {
      const w = rng.int(6, 12);
      const h = rng.int(3, 7);
      const area = w * h;
      const { options, correctAnswer } = numericOptions(h, [area - w - h, 2, -1, 4], v => `${v} m`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'medicion',
        oaCode: 'OA 23',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Lado faltante a partir del área',
        prompt: `Un huerto rectangular tiene un área de ${area} m². Si su largo mide ${w} m, ¿cuánto mide su ancho?`,
        visualType: 'geometry_shape',
        visualData: { shape: 'rectangulo', width: w, height: '?', unit: 'm' },
        options,
        correctAnswer,
        explanation: `Área = largo × ancho. Dividimos ${area} : ${w} = ${h} m.`,
      });
    },
  },
  {
    key: '4b-exp-med-diferencia-perimetros',
    grade: '4_basico',
    axis: 'medicion',
    difficulty: 'medio',
    build: (rng, id) => {
      const s1 = rng.int(7, 12);
      const s2 = rng.int(4, s1 - 2);
      const p1 = 4 * s1;
      const p2 = 4 * s2;
      const diff = p1 - p2;
      const { options, correctAnswer } = numericOptions(diff, [s1 - s2 - diff, 4, -4, 8], v => `${v} cm`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'medicion',
        oaCode: 'OA 22',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Comparación de perímetros',
        prompt: `Un marco cuadrado A tiene lados de ${s1} cm y un marco cuadrado B tiene lados de ${s2} cm. ¿Cuántos centímetros más mide el perímetro del marco A que el del marco B?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Perímetro A = 4 × ${s1} = ${p1} cm. Perímetro B = 4 × ${s2} = ${p2} cm. Diferencia = ${p1} − ${p2} = ${diff} cm.`,
      });
    },
  },
  {
    key: '4b-exp-med-unidad-adecuada',
    grade: '4_basico',
    axis: 'medicion',
    difficulty: 'facil',
    build: (rng, id) => {
      const cases = [
        { q: 'la distancia por carretera entre Santiago y Valparaíso', ans: 'Kilómetros (km)', exp: 'Las distancias entre ciudades se miden en kilómetros.' },
        { q: 'el grosor de una moneda de $100', ans: 'Milímetros (mm)', exp: 'Las longitudes muy pequeñas como el grosor de una moneda se expresan en milímetros.' },
        { q: 'la altura de una puerta de la sala de clases', ans: 'Metros (m)', exp: 'Una puerta mide aproximadamente 2 metros, por lo que el metro es la unidad más adecuada.' },
        { q: 'el largo de un lápiz grafito nuevo', ans: 'Centímetros (cm)', exp: 'Un lápiz mide cerca de 18 cm, siendo el centímetro la unidad más práctica.' },
      ];
      const c = rng.choice(cases);
      const options = buildOptions(c.ans, ['Milímetros (mm)', 'Centímetros (cm)', 'Metros (m)', 'Kilómetros (km)'], rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'medicion',
        oaCode: 'OA 22',
        difficulty: 'facil',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 4° Básico · Selección de unidades de longitud',
        prompt: `¿Cuál es la unidad de medida más adecuada para expresar ${c.q}?`,
        visualType: 'none',
        options,
        correctAnswer: c.ans,
        explanation: c.exp,
      });
    },
  },
  {
    key: '4b-exp-med-area-cuadrado',
    grade: '4_basico',
    axis: 'medicion',
    difficulty: 'facil',
    build: (rng, id) => {
      const s = rng.int(5, 11);
      const area = s * s;
      const { options, correctAnswer } = numericOptions(area, [4 * s - area, 2 * s - area, 5, -4], v => `${v} cm²`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'medicion',
        oaCode: 'OA 23',
        difficulty: 'facil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Área del cuadrado',
        prompt: `Una baldosa cuadrada mide ${s} cm por cada lado. ¿Cuál es su área?`,
        visualType: 'geometry_shape',
        visualData: { shape: 'cuadrado', width: s, height: s, unit: 'cm' },
        options,
        correctAnswer,
        explanation: `El área del cuadrado es lado × lado = ${s} × ${s} = ${area} cm². (${4 * s} cm es el perímetro).`,
      });
    },
  },
  {
    key: '4b-exp-med-suma-masas',
    grade: '4_basico',
    axis: 'medicion',
    difficulty: 'medio',
    build: (rng, id) => {
      const kg = rng.int(2, 4);
      const gExtra = rng.choice([250, 500, 750]);
      const ans = kg * 1000 + gExtra;
      const { options, correctAnswer } = numericOptions(ans, [-500, 500, kg * 100 + gExtra - ans, 1000], v => `${fmtInt(v)} g`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'medicion',
        oaCode: 'OA 24',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Conversión kg y gramos',
        prompt: `Una mochila con libros pesa exactamente ${kg} kg y ${gExtra} g. ¿Cuál es la masa total de la mochila expresada en gramos?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Como 1 kg = 1 000 g, ${kg} kg son ${fmtInt(kg * 1000)} g. Sumando ${gExtra} g obtenemos ${fmtInt(ans)} g.`,
      });
    },
  },
  {
    key: '4b-exp-med-mismo-perimetro-distinta-area',
    grade: '4_basico',
    axis: 'medicion',
    difficulty: 'dificil',
    build: (rng, id) => {
      const side = rng.choice([6, 8]); // perimeter 24 or 32
      const p = 4 * side;
      const rectW = side + 2;
      const rectH = side - 2;
      const sqArea = side * side;
      const rectArea = rectW * rectH;
      const diff = sqArea - rectArea;
      const { options, correctAnswer } = numericOptions(diff, [2, 4, 8, rectArea - diff], v => `${v} cm²`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'medicion',
        oaCode: 'OA 23',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Relación perímetro y área',
        prompt: `Un cuadrado de lado ${side} cm y un rectángulo de ${rectW} cm de largo por ${rectH} cm de ancho tienen el mismo perímetro (${p} cm). ¿En cuántos cm² es mayor el área del cuadrado que la del rectángulo?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Área cuadrado = ${side} × ${side} = ${sqArea} cm². Área rectángulo = ${rectW} × ${rectH} = ${rectArea} cm². Diferencia = ${sqArea} − ${rectArea} = ${diff} cm².`,
      });
    },
  },

  // --- DATOS Y PROBABILIDADES (+9) ---
  {
    key: '4b-exp-dat-barras-doble-comparar',
    grade: '4_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'talleres_cursos',
    build: (rng, id) => {
      const topics = ['Robótica', 'Ajedrez', 'Huerto'];
      const vA = [rng.int(8, 15), rng.int(10, 18), rng.int(6, 14)];
      const vB = [rng.int(10, 18), rng.int(6, 14), rng.int(9, 17)];
      const sumA = vA[0] + vA[1] + vA[2];
      const sumB = vB[0] + vB[1] + vB[2];
      const diff = Math.abs(sumA - sumB);
      const who = sumA >= sumB ? '4°A' : '4°B';
      const ans = diff === 0 ? 1 : diff;
      const finalVA = diff === 0 ? [vA[0] + 1, vA[1], vA[2]] : vA;
      const { options, correctAnswer } = numericOptions(ans, [2, 4, -1, 6], v => `${v} estudiantes`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 27',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Gráfico de barras dobles',
        prompt: `El gráfico compara la participación de 4°A y 4°B en tres talleres. ¿Por cuántos estudiantes supera ${diff === 0 ? '4°A' : who} al otro curso en el total de los tres talleres?`,
        visualType: 'double_bar_chart',
        visualData: {
          title: 'Participación en Talleres',
          unit: 'est.',
          seriesA: '4°A',
          seriesB: '4°B',
          items: topics.map((label, i) => ({ label, valueA: finalVA[i], valueB: vB[i] })),
        },
        options,
        correctAnswer,
        explanation: `4°A suma ${finalVA.join(' + ')} = ${finalVA.reduce((a, b) => a + b, 0)} y 4°B suma ${vB.join(' + ')} = ${sumB}. La diferencia es ${ans} estudiante(s).`,
      });
    },
  },
  {
    key: '4b-exp-dat-tabla-dato-faltante',
    grade: '4_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'colaciones_frutas',
    build: (rng, id) => {
      const a = rng.int(7, 13);
      const b = rng.int(6, 12);
      const c = rng.int(5, 11);
      const missing = rng.int(4, 10);
      const total = a + b + c + missing;
      const { options, correctAnswer } = numericOptions(missing, [a, 3, -2, total - missing], fmtInt, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 25',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Completar tabla de conteo',
        prompt: `Se encuestó en total a ${total} estudiantes sobre su fruta favorita para la colación. ¿Cuál es la cantidad faltante (?) correspondiente a Naranja?`,
        visualType: 'table_data',
        visualData: {
          title: 'Fruta Favorita en Colación',
          headers: ['Fruta', 'Estudiantes'],
          rows: [
            ['Manzana', String(a)],
            ['Plátano', String(b)],
            ['Naranja', '?'],
            ['Pera', String(c)],
          ],
        },
        options,
        correctAnswer,
        explanation: `Sumamos los datos conocidos: ${a} + ${b} + ${c} = ${a + b + c}. Restamos al total: ${total} − ${a + b + c} = ${missing}.`,
      });
    },
  },
  {
    key: '4b-exp-dat-ruleta-probabilidad',
    grade: '4_basico',
    axis: 'datos_probabilidades',
    difficulty: 'facil',
    themeTag: 'ruleta_colores',
    build: (rng, id) => {
      const v1 = rng.int(35, 50);
      const v2 = rng.int(20, 30);
      const v3 = 100 - v1 - v2 - 10;
      const v4 = 10;
      const askLeast = rng.next() > 0.5;
      const correct = askLeast ? 'Amarillo' : 'Azul';
      const options = buildOptions(correct, ['Azul', 'Verde', 'Rojo', 'Amarillo'], rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 26',
        difficulty: 'facil',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 4° Básico · Comparación de posibilidades en ruleta',
        prompt: `Al hacer girar esta ruleta circular, ¿en qué color es ${askLeast ? 'MENOS probable' : 'MÁS probable'} que se detenga la flecha?`,
        visualType: 'pie_chart',
        visualData: {
          title: 'Ruleta de Colores',
          displayMode: 'percent',
          items: [
            { label: 'Azul', value: v1, color: '#0284c7' },
            { label: 'Verde', value: v2, color: '#10b981' },
            { label: 'Rojo', value: v3, color: '#ef4444' },
            { label: 'Amarillo', value: v4, color: '#f59e0b' },
          ],
        },
        options,
        correctAnswer: correct,
        explanation: askLeast
          ? `Amarillo ocupa el menor porcentaje (${v4}%), por lo que es el menos probable.`
          : `Azul ocupa la mayor superficie (${v1}%), por lo que es el más probable.`,
      });
    },
  },
  {
    key: '4b-exp-dat-linea-cambio',
    grade: '4_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'temperatura_semana',
    build: (rng, id) => {
      const temps = [rng.int(14, 18), rng.int(19, 23), rng.int(16, 20), rng.int(24, 28)];
      const maxT = Math.max(...temps);
      const minT = Math.min(...temps);
      const diff = maxT - minT;
      const { options, correctAnswer } = numericOptions(diff, [2, -2, 4, maxT - diff], v => `${v} °C`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 27',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Lectura de gráfico de líneas',
        prompt: 'El gráfico muestra la temperatura máxima registrada en cuatro días. ¿Cuál fue la diferencia entre la temperatura más alta y la más baja?',
        visualType: 'line_chart',
        visualData: {
          title: 'Temperatura Máxima',
          unit: '°C',
          items: [
            { label: 'Lun', value: temps[0] },
            { label: 'Mar', value: temps[1] },
            { label: 'Mié', value: temps[2] },
            { label: 'Jue', value: temps[3] },
          ],
        },
        options,
        correctAnswer,
        explanation: `La mayor temperatura fue ${maxT} °C y la menor ${minT} °C. La diferencia es ${maxT} − ${minT} = ${diff} °C.`,
      });
    },
  },
  {
    key: '4b-exp-dat-pictograma-diferencia',
    grade: '4_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'arboles_plantados',
    build: (rng, id) => {
      const scale = rng.choice([3, 5, 10]);
      const cA = rng.int(4, 7);
      const cB = rng.int(2, cA - 1);
      const diff = (cA - cB) * scale;
      const { options, correctAnswer } = numericOptions(diff, [cA - cB - diff, scale, -scale, 2 * scale], v => `${v} árboles`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 27',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 4° Básico · Comparación en pictograma',
        prompt: `En un pictograma de reforestación, cada ícono 🌳 representa ${scale} árboles plantados. Si 4°A tiene ${cA} íconos y 4°B tiene ${cB} íconos, ¿cuántos árboles más plantó 4°A que 4°B?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `4°A tiene ${cA} − ${cB} = ${cA - cB} íconos más que 4°B. Multiplicando por ${scale}: ${cA - cB} × ${scale} = ${diff} árboles.`,
      });
    },
  },
  {
    key: '4b-exp-dat-tabla-transporte-total',
    grade: '4_basico',
    axis: 'datos_probabilidades',
    difficulty: 'facil',
    themeTag: 'transporte_escolar',
    build: (rng, id) => {
      const aPie = rng.int(8, 15);
      const bici = rng.int(3, 8);
      const bus = rng.int(6, 12);
      const auto = rng.int(5, 11);
      const ans = aPie + bici;
      const { options, correctAnswer } = numericOptions(ans, [bus + auto - ans, 3, -2, aPie + bici + bus - ans], v => `${v} estudiantes`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 25',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 4° Básico · Interpretación de tablas',
        prompt: 'La tabla registra cómo llegan los estudiantes al colegio. ¿Cuántos estudiantes llegan caminando o en bicicleta?',
        visualType: 'table_data',
        visualData: {
          title: 'Medio de Transporte al Colegio',
          headers: ['Transporte', 'Cantidad'],
          rows: [
            ['Caminando', String(aPie)],
            ['Bicicleta', String(bici)],
            ['Furgón / Bus', String(bus)],
            ['Auto particular', String(auto)],
          ],
        },
        options,
        correctAnswer,
        explanation: `Sumamos quienes llegan caminando (${aPie}) y en bicicleta (${bici}): ${aPie} + ${bici} = ${ans} estudiantes.`,
      });
    },
  },
  {
    key: '4b-exp-dat-afirmacion-verdadera',
    grade: '4_basico',
    axis: 'datos_probabilidades',
    difficulty: 'dificil',
    themeTag: 'deportes_barras',
    build: (rng, id) => {
      const v1 = rng.int(12, 16);
      const v2 = v1 * 2;
      const v3 = rng.int(8, 11);
      const v4 = rng.int(18, 22);
      const correct = 'El total de inscritos en Básquetbol es exactamente el doble que en Fútbol';
      const options = buildOptions(
        correct,
        [
          'Tenis tuvo más inscritos que Natación',
          'Fútbol fue el deporte menos elegido',
          'En total participaron menos de 30 estudiantes',
        ],
        rng
      );
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 27',
        difficulty: 'dificil',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 4° Básico · Análisis crítico de gráfico',
        prompt: 'Observa el gráfico de deportes favoritos. ¿Cuál de las siguientes afirmaciones es VERDADERA?',
        visualType: 'bar_chart',
        visualData: {
          title: 'Deportes Elegidos',
          unit: 'est.',
          items: [
            { label: 'Fútbol', value: v1 },
            { label: 'Básquetbol', value: v2 },
            { label: 'Tenis', value: v3 },
            { label: 'Natación', value: v4 },
          ],
        },
        options,
        correctAnswer: correct,
        explanation: `Básquetbol tiene ${v2} estudiantes y Fútbol tiene ${v1}, y ${v2} es exactamente el doble de ${v1}.`,
      });
    },
  },
  {
    key: '4b-exp-dat-ordenar-eventos-azar',
    grade: '4_basico',
    axis: 'datos_probabilidades',
    difficulty: 'dificil',
    themeTag: 'caja_bolitas',
    build: (rng, id) => {
      const r = rng.int(7, 11);
      const b = rng.int(3, 5);
      const g = 1;
      const correct = `Verde (${g}), Azul (${b}), Roja (${r})`;
      const options = buildOptions(
        correct,
        [
          `Roja (${r}), Azul (${b}), Verde (${g})`,
          `Azul (${b}), Verde (${g}), Roja (${r})`,
          `Verde (${g}), Roja (${r}), Azul (${b})`,
        ],
        rng
      );
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 26',
        difficulty: 'dificil',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 4° Básico · Orden de posibilidades',
        prompt: `Una caja contiene ${r} bolitas rojas, ${b} azules y ${g} verde. Si se extrae una bolita sin mirar, ¿cómo se ordenan los colores de MENOS probable a MÁS probable?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `A menor cantidad de bolitas, menor probabilidad de salir: primero Verde (${g}), luego Azul (${b}) y finalmente Roja (${r}).`,
      });
    },
  },
  {
    key: '4b-exp-dat-moneda-combinacion',
    grade: '4_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'monedas_dado',
    build: (rng, id) => {
      const dieFaces = rng.choice([4, 6]);
      const ans = 2 * dieFaces;
      const { options, correctAnswer } = numericOptions(ans, [2 + dieFaces - ans, 2, -2, dieFaces - ans], v => `${v} resultados`, rng);
      return makeItem({
        id,
        grade: '4_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 26',
        difficulty: 'medio',
        simceSkill: 'Modelar',
        simceSource: 'SIMCE 4° Básico · Resultados posibles de experimento',
        prompt: `Se lanza una moneda (Cara o Sello) y un dado numerado del 1 al ${dieFaces}. ¿Cuántos resultados distintos en total se pueden obtener?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Cada una de las 2 opciones de la moneda se combina con los ${dieFaces} números del dado: 2 × ${dieFaces} = ${ans} resultados.`,
      });
    },
  },
];

// ===========================================================================
// 6° BÁSICO · EXPANSIÓN (+42 arquetipos paramétricos across 5 axes)
// ===========================================================================
export const EXPANDED_TEMPLATES_6B: SimceTemplate[] = [
  // --- NÚMEROS Y OPERACIONES (+9) ---
  {
    key: '6b-exp-num-porcentaje-equiv',
    grade: '6_basico',
    axis: 'numeros_operaciones',
    difficulty: 'facil',
    build: (rng, id) => {
      const cases = [
        { pct: 25, frac: '1/4', alts: ['1/2', '1/5', '2/5'] },
        { pct: 20, frac: '1/5', alts: ['1/4', '1/2', '2/5'] },
        { pct: 50, frac: '1/2', alts: ['1/4', '1/5', '3/4'] },
        { pct: 75, frac: '3/4', alts: ['1/4', '2/3', '4/5'] },
        { pct: 40, frac: '2/5', alts: ['1/4', '3/5', '4/5'] },
      ];
      const pick = rng.choice(cases);
      const options = buildOptions(pick.frac, pick.alts, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 04',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Porcentaje como fracción irreducible',
        prompt: `¿Qué fracción irreducible representa exactamente al ${pick.pct}% de una cantidad?`,
        visualType: 'none',
        options,
        correctAnswer: pick.frac,
        explanation: `${pick.pct}% equivale a ${pick.pct}/100, que al simplificar al máximo resulta ${pick.frac}.`,
      });
    },
  },
  {
    key: '6b-exp-num-razon-receta',
    grade: '6_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const a = rng.int(2, 4);
      const b = rng.int(3, 6);
      const mult = rng.int(3, 6);
      const usedA = a * mult;
      const ans = b * mult;
      const { options, correctAnswer } = numericOptions(ans, [b + mult - ans, a * mult - ans, 3, -3], v => `${v} tazas`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 03',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Razones equivalentes en recetas',
        prompt: `Para preparar una mezcla de jugo, la razón entre tazas de pulpa y tazas de agua es ${a} : ${b}. Si se usan ${usedA} tazas de pulpa, ¿cuántas tazas de agua se necesitan para mantener la proporción?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Como ${usedA} = ${a} × ${mult}, multiplicamos el segundo término por ${mult}: ${b} × ${mult} = ${ans} tazas.`,
      });
    },
  },
  {
    key: '6b-exp-num-decimal-por-100',
    grade: '6_basico',
    axis: 'numeros_operaciones',
    difficulty: 'facil',
    build: (rng, id) => {
      const n = rng.int(12, 89) / 10;
      const factor = rng.choice([10, 100, 1000]);
      const ans = Math.round(n * factor);
      const { options, correctAnswer } = numericOptions(ans, [ans * 9, Math.round(ans * 0.1) - ans, 10, -10], fmtInt, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 07',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Multiplicación de decimales por potencias de 10',
        prompt: `¿Cuál es el resultado de calcular ${fmtDec(n, 1)} · ${fmtInt(factor)}?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Al multiplicar por ${fmtInt(factor)}, la coma decimal se desplaza a la derecha, obteniendo ${fmtInt(ans)}.`,
      });
    },
  },
  {
    key: '6b-exp-num-division-decimal-natural',
    grade: '6_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const divs = rng.choice([4, 5, 6, 8]);
      const each = rng.int(12, 35) / 10;
      const total = Number((divs * each).toFixed(1));
      const correct = `${fmtDec(each, 1)} m`;
      const options = buildOptions(
        correct,
        [`${fmtDec(each + 0.5, 1)} m`, `${fmtDec(each * 10, 1)} m`, `${fmtDec(Math.max(0.2, each - 0.4), 1)} m`],
        rng
      );
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 07',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · División de decimal por natural',
        prompt: `Una cuerda de ${fmtDec(total, 1)} m de largo se corta en ${divs} trozos exactamente iguales. ¿Cuánto mide cada trozo?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Dividimos ${fmtDec(total, 1)} : ${divs} = ${correct}.`,
      });
    },
  },
  {
    key: '6b-exp-num-mixtos-suma',
    grade: '6_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const w1 = rng.int(1, 3);
      const w2 = rng.int(1, 2);
      const num1 = 1;
      const den1 = 2;
      const num2 = rng.choice([1, 3]);
      const den2 = 4;
      // w1 + 1/2 + w2 + num2/4 = (w1 + w2) + (2 + num2)/4
      const totalQuarters = 2 + num2;
      const extraWhole = Math.floor(totalQuarters / 4);
      const remQ = totalQuarters % 4;
      const finalW = w1 + w2 + extraWhole;
      const correct = `${finalW} ${remQ}/4 kg`;
      const options = buildOptions(
        correct,
        [`${w1 + w2} ${remQ}/4 kg`, `${finalW} ${Math.max(1, 4 - remQ)}/4 kg`, `${finalW + 1} 1/4 kg`],
        rng
      );
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 08',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Adición de números mixtos',
        prompt: `En una compra se llevaron ${w1} 1/2 kg de papas y ${w2} ${num2}/4 kg de zanahorias. ¿Cuál es la masa total de la compra?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Convertimos 1/2 = 2/4. Sumamos: ${w1} + ${w2} = ${w1 + w2} enteros y 2/4 + ${num2}/4 = ${totalQuarters}/4 = ${extraWhole} ${remQ}/4. Total: ${correct}.`,
      });
    },
  },
  {
    key: '6b-exp-num-porcentaje-recargo',
    grade: '6_basico',
    axis: 'numeros_operaciones',
    difficulty: 'dificil',
    build: (rng, id) => {
      const base = rng.choice([4000, 6000, 8000, 12000, 15000]);
      const pct = rng.choice([10, 15, 20, 25]);
      const inc = (base * pct) / 100;
      const ans = base + inc;
      const { options, correctAnswer } = numericOptions(ans, [inc - ans, base - inc - ans, 500, -500], fmtCLP, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 04',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Aumento porcentual',
        prompt: `Una entrada al parque costaba ${fmtCLP(base)} y subió un ${pct}% para la temporada de verano. ¿Cuál es su nuevo precio?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `El ${pct}% de ${fmtCLP(base)} es ${fmtCLP(inc)}. Sumando el alza: ${fmtCLP(base)} + ${fmtCLP(inc)} = ${fmtCLP(ans)}.`,
      });
    },
  },
  {
    key: '6b-exp-num-frecuencia-buses',
    grade: '6_basico',
    axis: 'numeros_operaciones',
    difficulty: 'dificil',
    build: (rng, id) => {
      const pairs = [
        [12, 18],
        [15, 20],
        [10, 15],
        [8, 12],
        [9, 12],
      ];
      const [a, b] = rng.choice(pairs);
      const ans = lcm(a, b);
      const { options, correctAnswer } = numericOptions(ans, [a + b - ans, gcd(a, b) - ans, 10, -6], v => `${v} minutos`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 01',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Mínimo común múltiplo en contexto',
        prompt: `Dos recorridos de buses salen juntos desde el terminal a las 08:00 horas. El bus A sale cada ${a} minutos y el bus B cada ${b} minutos. ¿Después de cuántos minutos volverán a salir juntos por primera vez?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `El primer encuentro simultáneo corresponde al mínimo común múltiplo: mcm(${a}, ${b}) = ${ans} minutos.`,
      });
    },
  },
  {
    key: '6b-exp-num-orden-frac-dec',
    grade: '6_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const cases = [
        { list: ['0,45', '1/2', '0,8', '3/4'], correct: '1/2' },
        { list: ['0,25', '1/5', '0,3', '1/2'], correct: '0,25' },
        { list: ['0,6', '3/4', '0,9', '4/5'], correct: '3/4' },
      ];
      // Ask which is the second smallest in order!
      const c = rng.choice(cases);
      const items = rng.shuffle(c.list);
      const options = buildOptions(c.correct, c.list, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 05',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Orden de racionales positivos',
        prompt: `Al ordenar de MENOR a MAYOR los números ${items.join(' · ')}, ¿cuál queda en el segundo lugar?`,
        visualType: 'none',
        options,
        correctAnswer: c.correct,
        explanation: `Expresando las fracciones en forma decimal y ordenando de menor a mayor, el segundo término es ${c.correct}.`,
      });
    },
  },
  {
    key: '6b-exp-num-mcd-reparto',
    grade: '6_basico',
    axis: 'numeros_operaciones',
    difficulty: 'dificil',
    build: (rng, id) => {
      const factor = rng.choice([6, 8, 12]);
      const a = factor * rng.choice([2, 3]);
      const b = factor * rng.choice([4, 5]);
      const ans = gcd(a, b);
      const { options, correctAnswer } = numericOptions(ans, [2, -2, factor === 6 ? 12 : 4, a - ans], v => `${v} bolsas`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 01',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Máximo común divisor',
        prompt: `Se quieren armar la mayor cantidad posible de bolsas iguales con ${a} chocolates y ${b} caramelos, sin que sobre ninguno. ¿Cuántas bolsas se pueden armar como máximo?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `La mayor cantidad de bolsas iguales corresponde al máximo común divisor: MCD(${a}, ${b}) = ${ans} bolsas.`,
      });
    },
  },

  // --- PATRONES Y ÁLGEBRA (+8) ---
  {
    key: '6b-exp-alg-valorizar-dos-var',
    grade: '6_basico',
    axis: 'patrones_algebra',
    difficulty: 'facil',
    build: (rng, id) => {
      const c1 = rng.int(2, 5);
      const c2 = rng.int(2, 4);
      const a = rng.int(3, 7);
      const b = rng.int(2, 6);
      const ans = c1 * a + c2 * b;
      const { options, correctAnswer } = numericOptions(ans, [c1 + a + c2 + b - ans, c1 * b + c2 * a - ans, 4, -3], fmtInt, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 10',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Valorización de expresiones',
        prompt: `Si a = ${a} y b = ${b}, ¿cuál es el valor numérico de la expresión ${c1}a + ${c2}b?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Reemplazamos: ${c1}·(${a}) + ${c2}·(${b}) = ${c1 * a} + ${c2 * b} = ${ans}.`,
      });
    },
  },
  {
    key: '6b-exp-alg-traducir-enunciado',
    grade: '6_basico',
    axis: 'patrones_algebra',
    difficulty: 'medio',
    build: (rng, id) => {
      const mult = rng.choice([2, 3, 4]);
      const add = rng.int(5, 14);
      const res = rng.int(25, 48);
      const multWord = mult === 2 ? 'el doble' : mult === 3 ? 'el triple' : 'el cuádruple';
      const correct = `${mult}x + ${add} = ${res}`;
      const options = buildOptions(
        correct,
        [`${mult}x − ${add} = ${res}`, `x/${mult} + ${add} = ${res}`, `${mult}(x + ${add}) = ${res}`],
        rng
      );
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 11',
        difficulty: 'medio',
        simceSkill: 'Modelar',
        simceSource: 'SIMCE 6° Básico · Lenguaje algebraico a ecuación',
        prompt: `¿Qué ecuación representa la frase: "${multWord} de un número x, aumentado en ${add}, es igual a ${res}"?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `"${multWord} de x" es ${mult}x, "aumentado en ${add}" es + ${add}, y "es igual a ${res}" es = ${res}: ${correct}.`,
      });
    },
  },
  {
    key: '6b-exp-alg-ecuacion-parentesis',
    grade: '6_basico',
    axis: 'patrones_algebra',
    difficulty: 'dificil',
    build: (rng, id) => {
      const k = rng.int(2, 4);
      const x = rng.int(4, 11);
      const b = rng.int(2, 7);
      const rhs = k * (x + b);
      const { options, correctAnswer } = numericOptions(x, [b, -2, 3, (rhs - b) / k > 0 ? Math.round((rhs - b) / k) - x : 5], fmtInt, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 11',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Ecuaciones lineales',
        prompt: `¿Cuál es la solución de la ecuación ${k}(x + ${b}) = ${rhs}?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Dividimos ambos lados por ${k}: x + ${b} = ${rhs / k}. Luego x = ${rhs / k} − ${b} = ${x}.`,
      });
    },
  },
  {
    key: '6b-exp-alg-problema-edades',
    grade: '6_basico',
    axis: 'patrones_algebra',
    difficulty: 'medio',
    build: (rng, id) => {
      const younger = rng.int(9, 15);
      const diff = rng.int(4, 9);
      const sum = younger + (younger + diff);
      const { options, correctAnswer } = numericOptions(younger, [diff, younger + diff - younger, 2, -2], v => `${v} años`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 11',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Planteamiento de problemas',
        prompt: `La suma de las edades de dos hermanos es ${sum} años. Si el mayor tiene ${diff} años más que el menor, ¿cuántos años tiene el hermano menor?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Si x es la edad del menor, x + (x + ${diff}) = ${sum} → 2x = ${sum - diff} → x = ${younger} años.`,
      });
    },
  },
  {
    key: '6b-exp-alg-patron-triangular',
    grade: '6_basico',
    axis: 'patrones_algebra',
    difficulty: 'dificil',
    build: (rng, id) => {
      // Números triangulares: 1, 3, 6, 10, 15, 21
      const askPos = rng.choice([5, 6]);
      const ans = (askPos * (askPos + 1)) / 2;
      const { options, correctAnswer } = numericOptions(ans, [-askPos, askPos, 3, -2], v => `${v} círculos`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 09',
        difficulty: 'dificil',
        simceSkill: 'Modelar',
        simceSource: 'SIMCE 6° Básico · Secuencias no lineales',
        prompt: `En una secuencia de figuras: Figura 1 = 1 círculo, Figura 2 = 3 círculos, Figura 3 = 6 círculos, Figura 4 = 10 círculos. Siguiendo este patrón, ¿cuántos círculos tendrá la Figura ${askPos}?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Las diferencias crecen de 1 en 1 (+2, +3, +4, +5, +6). La Figura ${askPos} tiene ${ans} círculos.`,
      });
    },
  },
  {
    key: '6b-exp-alg-termino-desde-tabla',
    grade: '6_basico',
    axis: 'patrones_algebra',
    difficulty: 'medio',
    build: (rng, id) => {
      const m = rng.int(3, 6);
      const b = rng.int(1, 5);
      const correct = `${m}n + ${b}`;
      const options = buildOptions(correct, [`${m + 1}n + ${b}`, `${m}n − ${b}`, `n + ${m + b}`], rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 09',
        difficulty: 'medio',
        simceSkill: 'Modelar',
        simceSource: 'SIMCE 6° Básico · Regla general de una tabla',
        prompt: '¿Qué expresión algebraica determina la salida en función de la posición n en la siguiente tabla?',
        visualType: 'table_data',
        visualData: {
          title: 'Secuencia Numérica',
          headers: ['Posición (n)', 'Valor'],
          rows: [
            ['1', String(m * 1 + b)],
            ['2', String(m * 2 + b)],
            ['3', String(m * 3 + b)],
            ['4', String(m * 4 + b)],
          ],
        },
        options,
        correctAnswer: correct,
        explanation: `El valor aumenta de ${m} en ${m} (parte proporcional ${m}n), y en n = 1 vale ${m} + ${b} = ${m + b}. La fórmula es ${correct}.`,
      });
    },
  },
  {
    key: '6b-exp-alg-perimetro-algebraico',
    grade: '6_basico',
    axis: 'patrones_algebra',
    difficulty: 'medio',
    build: (rng, id) => {
      const diff = rng.int(3, 8);
      const w = rng.int(7, 14);
      const h = w - diff;
      const p = 2 * (w + h);
      const { options, correctAnswer } = numericOptions(w, [h - w, 2, -2, 4], v => `${v} cm`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 11',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Ecuación con perímetro',
        prompt: `El largo de un rectángulo mide ${diff} cm más que su ancho. Si el perímetro total del rectángulo es ${p} cm, ¿cuánto mide su largo?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Si el ancho es x, el largo es x + ${diff}. 2(x + x + ${diff}) = ${p} → 2x + ${diff} = ${p / 2} → x = ${h} cm. Luego el largo mide ${h} + ${diff} = ${w} cm.`,
      });
    },
  },
  {
    key: '6b-exp-alg-ecuacion-balanza-multiple',
    grade: '6_basico',
    axis: 'patrones_algebra',
    difficulty: 'facil',
    build: (rng, id) => {
      const coef = rng.int(3, 5);
      const x = rng.int(4, 12);
      const add = rng.int(5, 14);
      const right = coef * x + add;
      const { options, correctAnswer } = numericOptions(x, [2, -2, add, 4], fmtInt, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 11',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Ecuación en balanza',
        prompt: `La balanza muestra una igualdad en equilibrio. ¿Qué valor debe tener x para que se mantenga el equilibrio?`,
        visualType: 'balance_equation',
        visualData: { left: `${coef}x + ${add}`, right: String(right), operator: '=' },
        options,
        correctAnswer,
        explanation: `Restamos ${add} en ambos lados: ${coef}x = ${right - add}. Dividiendo por ${coef}: x = ${x}.`,
      });
    },
  },

  // --- GEOMETRÍA (+8) ---
  {
    key: '6b-exp-geo-triangulo-rectangulo-agudo',
    grade: '6_basico',
    axis: 'geometria',
    difficulty: 'facil',
    build: (rng, id) => {
      const a = rng.int(24, 62);
      const ans = 90 - a;
      const { options, correctAnswer } = numericOptions(ans, [180 - a - ans, 10, -10, 5], v => `${v}°`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'geometria',
        oaCode: 'OA 17',
        difficulty: 'facil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Ángulos en triángulo rectángulo',
        prompt: `En un triángulo rectángulo (que tiene un ángulo de 90°), uno de sus ángulos agudos mide ${a}°. ¿Cuánto mide el otro ángulo agudo?`,
        visualType: 'angle_figure',
        visualData: { kind: 'triangle_angles', a: 90, b: a },
        options,
        correctAnswer,
        explanation: `Los ángulos interiores suman 180°. Como uno es 90°, los dos agudos suman 90°: 90° − ${a}° = ${ans}°.`,
      });
    },
  },
  {
    key: '6b-exp-geo-desigualdad-triangular',
    grade: '6_basico',
    axis: 'geometria',
    difficulty: 'dificil',
    build: (rng, id) => {
      const a = rng.int(5, 8);
      const b = rng.int(6, 9);
      const validC = a + b - 2;
      const correct = `${a} cm, ${b} cm y ${validC} cm`;
      const options = buildOptions(
        correct,
        [
          `${a} cm, ${b} cm y ${a + b} cm`,
          `${a} cm, ${b} cm y ${a + b + 3} cm`,
          `${a} cm, ${b} cm y ${Math.abs(a - b)} cm`,
        ],
        rng
      );
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'geometria',
        oaCode: 'OA 12',
        difficulty: 'dificil',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 6° Básico · Construcción de triángulos',
        prompt: '¿Con cuál de los siguientes tríos de medidas de segmentos SÍ es posible construir un triángulo?',
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Por la desigualdad triangular, la suma de los dos lados menores debe ser estrictamente mayor que el tercer lado: ${a} + ${b} = ${a + b} > ${validC}.`,
      });
    },
  },
  {
    key: '6b-exp-geo-angulos-punto',
    grade: '6_basico',
    axis: 'geometria',
    difficulty: 'medio',
    build: (rng, id) => {
      const a = rng.int(85, 125);
      const b = rng.int(75, 115);
      const c = rng.int(60, 95);
      const ans = 360 - a - b - c;
      const { options, correctAnswer } = numericOptions(ans, [180 - ans, 15, -15, 20], v => `${v}°`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'geometria',
        oaCode: 'OA 16',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Ángulos alrededor de un punto',
        prompt: `Cuatro ángulos contiguos se unen en un mismo punto completando una vuelta entera (360°). Si tres de ellos miden ${a}°, ${b}° y ${c}°, ¿cuánto mide el cuarto ángulo?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `La suma alrededor de un punto es 360°: 360° − (${a}° + ${b}° + ${c}°) = ${ans}°.`,
      });
    },
  },
  {
    key: '6b-exp-geo-suplementarios-algebra',
    grade: '6_basico',
    axis: 'geometria',
    difficulty: 'dificil',
    build: (rng, id) => {
      const diff = rng.choice([20, 30, 40]);
      const smaller = (180 - diff) / 2;
      const larger = smaller + diff;
      const { options, correctAnswer } = numericOptions(larger, [smaller - larger, 10, -10, diff - larger], v => `${v}°`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'geometria',
        oaCode: 'OA 16',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Ángulos suplementarios',
        prompt: `Dos ángulos suplementarios (suman 180°) cumplen que uno mide ${diff}° más que el otro. ¿Cuánto mide el ángulo MAYOR?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `x + (x + ${diff}) = 180° → 2x = ${180 - diff}° → x = ${smaller}°. El ángulo mayor mide ${smaller}° + ${diff}° = ${larger}°.`,
      });
    },
  },
  {
    key: '6b-exp-geo-clasificar-triangulo',
    grade: '6_basico',
    axis: 'geometria',
    difficulty: 'facil',
    build: (rng, id) => {
      const cases = [
        { a: 60, b: 60, c: 60, ans: 'Equilátero y acutángulo', exp: 'Sus tres ángulos de 60° son agudos e iguales, por lo que sus tres lados también son iguales.' },
        { a: 90, b: 45, c: 45, ans: 'Isósceles y rectángulo', exp: 'Tiene un ángulo de 90° (rectángulo) y dos ángulos iguales de 45° (dos lados iguales → isósceles).' },
        { a: 110, b: 40, c: 30, ans: 'Escaleno y obtusángulo', exp: 'Tiene un ángulo obtuso (110°) y sus tres ángulos distintos implican tres lados de distinta medida (escaleno).' },
      ];
      const p = rng.choice(cases);
      const options = buildOptions(
        p.ans,
        ['Equilátero y acutángulo', 'Isósceles y rectángulo', 'Escaleno y obtusángulo', 'Equilátero y rectángulo'],
        rng
      );
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'geometria',
        oaCode: 'OA 12',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Clasificación de triángulos',
        prompt: `Un triángulo tiene ángulos interiores de ${p.a}°, ${p.b}° y ${p.c}°. ¿Cómo se clasifica según sus lados y ángulos?`,
        visualType: 'none',
        options,
        correctAnswer: p.ans,
        explanation: p.exp,
      });
    },
  },
  {
    key: '6b-exp-geo-cuadrilatero-faltante',
    grade: '6_basico',
    axis: 'geometria',
    difficulty: 'medio',
    build: (rng, id) => {
      const a = rng.int(75, 105);
      const b = rng.int(80, 110);
      const c = rng.int(65, 95);
      const ans = 360 - a - b - c;
      const { options, correctAnswer } = numericOptions(ans, [180 - ans, 12, -12, 20], v => `${v}°`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'geometria',
        oaCode: 'OA 17',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Suma angular de cuadriláteros',
        prompt: `Tres ángulos interiores de un cuadrilátero miden ${a}°, ${b}° y ${c}°. ¿Cuánto mide su cuarto ángulo interior?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `En todo cuadrilátero la suma de ángulos interiores es 360°: 360° − (${a}° + ${b}° + ${c}°) = ${ans}°.`,
      });
    },
  },
  {
    key: '6b-exp-geo-plano-cartesiano-distancia',
    grade: '6_basico',
    axis: 'geometria',
    difficulty: 'medio',
    build: (rng, id) => {
      const x1 = rng.int(1, 4);
      const y1 = rng.int(2, 6);
      const dx = rng.int(3, 8);
      const x2 = x1 + dx;
      const { options, correctAnswer } = numericOptions(dx, [y1 - dx, 2, -1, 4], v => `${v} unidades`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'geometria',
        oaCode: 'OA 14',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Coordenadas en primer cuadrante',
        prompt: `En el plano cartesiano, el punto A está en (${x1}, ${y1}) y el punto B está en (${x2}, ${y1}). ¿Cuántas unidades mide el segmento horizontal AB?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Como comparten la coordenada y = ${y1}, la distancia horizontal es ${x2} − ${x1} = ${dx} unidades.`,
      });
    },
  },
  {
    key: '6b-exp-geo-redes-poliedros',
    grade: '6_basico',
    axis: 'geometria',
    difficulty: 'facil',
    build: (rng, id) => {
      const cases = [
        { net: '2 rectángulos iguales de 4×6 cm, 2 de 4×3 cm y 2 de 6×3 cm', ans: 'Paralelepípedo rectangular' },
        { net: '6 cuadrados exactamente iguales unidos por sus bordes', ans: 'Cubo' },
        { net: '1 cuadrado central y 4 triángulos iguales pegados a sus lados', ans: 'Pirámide de base cuadrada' },
        { net: '2 triángulos iguales y 3 rectángulos', ans: 'Prisma triangular' },
      ];
      const p = rng.choice(cases);
      const options = buildOptions(
        p.ans,
        ['Cubo', 'Paralelepípedo rectangular', 'Pirámide de base cuadrada', 'Prisma triangular'],
        rng
      );
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'geometria',
        oaCode: 'OA 13',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Redes de cuerpos geométricos',
        prompt: `Una red plana armada en cartulina está formada por ${p.net}. ¿Qué cuerpo geométrico se obtiene al doblarla y cerrarla?`,
        visualType: 'none',
        options,
        correctAnswer: p.ans,
        explanation: `Las caras descritas (${p.net}) corresponden exactamente a la red de un(a) ${p.ans}.`,
      });
    },
  },

  // --- MEDICIÓN (+8) ---
  {
    key: '6b-exp-med-area-triangulo-contexto',
    grade: '6_basico',
    axis: 'medicion',
    difficulty: 'facil',
    build: (rng, id) => {
      const b = rng.int(6, 14) * 2;
      const h = rng.int(5, 11);
      const area = (b * h) / 2;
      const { options, correctAnswer } = numericOptions(area, [b * h - area, b + h - area, 6, -4], v => `${v} m²`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'medicion',
        oaCode: 'OA 18',
        difficulty: 'facil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Área de triángulos',
        prompt: `La vela triangular de un bote mide ${b} m de base y ${h} m de altura. ¿Cuál es el área de la vela?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Área del triángulo = (base × altura) : 2 = (${b} × ${h}) : 2 = ${area} m².`,
      });
    },
  },
  {
    key: '6b-exp-med-volumen-litros',
    grade: '6_basico',
    axis: 'medicion',
    difficulty: 'dificil',
    build: (rng, id) => {
      const l = rng.choice([20, 25, 30, 40]);
      const w = rng.choice([10, 20]);
      const h = rng.choice([10, 15, 20]);
      const cm3 = l * w * h;
      const liters = cm3 / 1000;
      const { options, correctAnswer } = numericOptions(liters, [cm3 - liters, 2, -1, 4], v => `${fmtInt(v)} litros`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'medicion',
        oaCode: 'OA 19',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Volumen y capacidad (1 000 cm³ = 1 L)',
        prompt: `Un acuario rectangular mide ${l} cm de largo, ${w} cm de ancho y ${h} cm de alto. Sabiendo que 1 litro equivale a 1 000 cm³, ¿cuántos litros de agua caben como máximo en el acuario?`,
        visualType: 'cube_prism',
        visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
        options,
        correctAnswer,
        explanation: `Volumen = ${l} × ${w} × ${h} = ${fmtInt(cm3)} cm³. Dividiendo por 1 000: ${liters} litros.`,
      });
    },
  },
  {
    key: '6b-exp-med-arista-desde-area-cubo',
    grade: '6_basico',
    axis: 'medicion',
    difficulty: 'dificil',
    build: (rng, id) => {
      const a = rng.int(3, 8);
      const areaTotal = 6 * a * a;
      const { options, correctAnswer } = numericOptions(a, [a * a - a, 2, -1, 3], v => `${v} cm`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'medicion',
        oaCode: 'OA 18',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Área total del cubo (problema inverso)',
        prompt: `El área total de la superficie de un cubo es ${areaTotal} cm². ¿Cuánto mide la arista del cubo?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Cada una de las 6 caras mide ${areaTotal} : 6 = ${a * a} cm². Como ${a} × ${a} = ${a * a}, la arista mide ${a} cm.`,
      });
    },
  },
  {
    key: '6b-exp-med-comparar-volumenes',
    grade: '6_basico',
    axis: 'medicion',
    difficulty: 'medio',
    build: (rng, id) => {
      const v1 = 6 * 4 * 5; // 120
      const w2 = rng.int(7, 9);
      const d2 = 4;
      const h2 = 5;
      const v2 = w2 * d2 * h2;
      const diff = v2 - v1;
      const { options, correctAnswer } = numericOptions(diff, [10, -10, 20, w2 - diff], v => `${v} cm³`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'medicion',
        oaCode: 'OA 19',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Comparación de volúmenes',
        prompt: `La caja A mide 6 cm × 4 cm × 5 cm y la caja B mide ${w2} cm × ${d2} cm × ${h2} cm. ¿Cuántos cm³ más de volumen tiene la caja B que la caja A?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Volumen A = 120 cm³. Volumen B = ${w2} × ${d2} × ${h2} = ${v2} cm³. Diferencia = ${v2} − 120 = ${diff} cm³.`,
      });
    },
  },
  {
    key: '6b-exp-med-area-compuesta',
    grade: '6_basico',
    axis: 'medicion',
    difficulty: 'dificil',
    build: (rng, id) => {
      const w1 = rng.int(6, 10);
      const h1 = rng.int(3, 5);
      const w2 = rng.int(3, 5);
      const h2 = rng.int(4, 6);
      const area = w1 * h1 + w2 * h2;
      const { options, correctAnswer } = numericOptions(area, [6, -6, 10, w1 * h1 - area], v => `${v} cm²`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'medicion',
        oaCode: 'OA 18',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Área de figuras compuestas',
        prompt: `Una terraza con forma de "L" se divide en dos rectángulos sin superposición: uno de ${w1} m × ${h1} m y otro de ${w2} m × ${h2} m. ¿Cuál es el área total de la terraza (en m², expresada numéricamente)?`,
        visualType: 'none',
        options: options.map(o => o.replace('cm²', 'm²')),
        correctAnswer: correctAnswer.replace('cm²', 'm²'),
        explanation: `Sumamos ambas áreas: (${w1} × ${h1}) + (${w2} × ${h2}) = ${w1 * h1} + ${w2 * h2} = ${area} m².`,
      });
    },
  },
  {
    key: '6b-exp-med-area-trapecio-jardin',
    grade: '6_basico',
    axis: 'medicion',
    difficulty: 'medio',
    build: (rng, id) => {
      const B = rng.int(10, 16);
      const b = rng.int(4, 8);
      const h = rng.choice([4, 6, 8]);
      const area = ((B + b) * h) / 2;
      const { options, correctAnswer } = numericOptions(area, [(B + b) * h - area, 4, -4, 8], v => `${v} m²`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'medicion',
        oaCode: 'OA 18',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Área del trapecio',
        prompt: `Un patio con forma de trapecio tiene bases paralelas de ${B} m y ${b} m, y una altura de ${h} m. ¿Cuál es su área?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Área del trapecio = ((${B} + ${b}) × ${h}) : 2 = (${B + b} × ${h}) : 2 = ${area} m².`,
      });
    },
  },
  {
    key: '6b-exp-med-area-lateral-prisma',
    grade: '6_basico',
    axis: 'medicion',
    difficulty: 'medio',
    build: (rng, id) => {
      const l = rng.int(5, 8);
      const w = rng.int(3, 5);
      const h = rng.int(4, 7);
      const lateral = 2 * h * (l + w);
      const total = lateral + 2 * l * w;
      const { options, correctAnswer } = numericOptions(lateral, [total - lateral, l * w * h - lateral, 8, -8], v => `${v} cm²`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'medicion',
        oaCode: 'OA 18',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Área lateral de paralelepípedo',
        prompt: `Se quiere forrar solo las 4 caras laterales (sin tapa ni base) de una caja rectangular de ${l} cm de largo, ${w} cm de ancho y ${h} cm de alto. ¿Cuántos cm² de papel se necesitan como mínimo?`,
        visualType: 'cube_prism',
        visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
        options,
        correctAnswer,
        explanation: `Las 4 caras laterales miden 2×(${l}×${h}) + 2×(${w}×${h}) = ${2 * l * h} + ${2 * w * h} = ${lateral} cm².`,
      });
    },
  },
  {
    key: '6b-exp-med-duplicar-arista-volumen',
    grade: '6_basico',
    axis: 'medicion',
    difficulty: 'dificil',
    build: (rng, id) => {
      const a = rng.int(2, 4);
      const vOrig = a * a * a;
      const vDouble = (2 * a) * (2 * a) * (2 * a);
      const correct = 'Aumenta 8 veces (se multiplica por 8)';
      const options = buildOptions(
        correct,
        [
          'Se duplica (aumenta 2 veces)',
          'Aumenta 4 veces (se cuadruplica)',
          'Aumenta 6 veces',
        ],
        rng
      );
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'medicion',
        oaCode: 'OA 19',
        difficulty: 'dificil',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 6° Básico · Cambio de escala en volumen',
        prompt: `Si un cubo tiene arista ${a} cm (volumen ${vOrig} cm³) y duplicamos la medida de su arista a ${2 * a} cm (volumen ${vDouble} cm³), ¿qué ocurre con su volumen?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Al duplicar cada una de las 3 dimensiones (largo, ancho y alto), el volumen se multiplica por 2 × 2 × 2 = 8 veces.`,
      });
    },
  },

  // --- DATOS Y PROBABILIDADES (+9) ---
  {
    key: '6b-exp-dat-circular-porcentaje-faltante',
    grade: '6_basico',
    axis: 'datos_probabilidades',
    difficulty: 'facil',
    themeTag: 'circular_presupuesto',
    build: (rng, id) => {
      const p1 = rng.choice([30, 35, 40]);
      const p2 = rng.choice([20, 25]);
      const p3 = rng.choice([15, 20]);
      const ans = 100 - p1 - p2 - p3;
      const { options, correctAnswer } = numericOptions(ans, [5, -5, 10, p1 - ans], v => `${v}%`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 24',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Gráfico circular porcentual',
        prompt: 'El gráfico circular distribuye el tiempo libre semanal de un grupo de estudiantes. ¿Qué porcentaje corresponde a "Lectura"?',
        visualType: 'pie_chart',
        visualData: {
          title: 'Uso del Tiempo Libre',
          displayMode: 'percent',
          items: [
            { label: 'Deporte', value: p1 },
            { label: 'Música', value: p2 },
            { label: 'Videojuegos', value: p3 },
            { label: 'Lectura', value: ans, isUnknown: true },
          ],
        },
        options,
        correctAnswer,
        explanation: `El círculo completo representa el 100%: 100% − (${p1}% + ${p2}% + ${p3}%) = ${ans}%.`,
      });
    },
  },
  {
    key: '6b-exp-dat-mediana-par',
    grade: '6_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'puntajes_mediana',
    build: (rng, id) => {
      const base = rng.int(10, 18);
      const mid1 = base + 3;
      const mid2 = base + 5; // even gap so median is integer!
      const raw = rng.shuffle([base, base + 1, mid1, mid2, base + 8, base + 10]);
      const ans = (mid1 + mid2) / 2;
      const { options, correctAnswer } = numericOptions(ans, [-1, 1, 2, -2], fmtInt, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 22',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Mediana con cantidad par de datos',
        prompt: `Las notas de puntos obtenidas por 6 estudiantes en un desafío fueron: ${raw.join(', ')}. ¿Cuál es la mediana de estos puntajes?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Ordenando los 6 datos de menor a mayor, los dos valores centrales son ${mid1} y ${mid2}. Su promedio es (${mid1} + ${mid2}) : 2 = ${ans}.`,
      });
    },
  },
  {
    key: '6b-exp-dat-linea-mayor-alza',
    grade: '6_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'ventas_mensuales',
    build: (rng, id) => {
      const v1 = rng.int(20, 30);
      const v2 = v1 + 5;
      const v3 = v2 + 18; // biggest jump: Mar -> Abr
      const v4 = v3 + 4;
      const correct = 'De marzo a abril';
      const options = buildOptions(
        correct,
        ['De febrero a marzo', 'De abril a mayo', 'De febrero a mayo'],
        rng
      );
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 24',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Variación en gráfico de líneas',
        prompt: 'El gráfico de líneas muestra la cantidad de cuadernos vendidos en una librería escolar entre febrero y mayo. ¿Entre qué meses consecutivos ocurrió el MAYOR aumento de ventas?',
        visualType: 'line_chart',
        visualData: {
          title: 'Ventas Mensuales de Cuadernos',
          unit: 'unid.',
          items: [
            { label: 'Feb', value: v1 },
            { label: 'Mar', value: v2 },
            { label: 'Abr', value: v3 },
            { label: 'May', value: v4 },
          ],
        },
        options,
        correctAnswer: correct,
        explanation: `De feb a mar subió 5; de mar a abr subió 18 (${v2} → ${v3}); de abr a may subió 4. El mayor aumento fue de marzo a abril.`,
      });
    },
  },
  {
    key: '6b-exp-dat-probabilidad-complementaria',
    grade: '6_basico',
    axis: 'datos_probabilidades',
    difficulty: 'dificil',
    themeTag: 'probabilidad_cartas',
    build: (rng, id) => {
      const red = rng.int(4, 7);
      const blue = rng.int(3, 6);
      const yellow = rng.int(2, 5);
      const total = red + blue + yellow;
      const notYellow = red + blue;
      const g = gcd(notYellow, total);
      const correct = `${notYellow / g}/${total / g}`;
      const options = buildOptions(
        correct,
        [`${yellow}/${total}`, `${red}/${total}`, `${blue}/${total}`, `${notYellow}/${total + 2}`],
        rng
      );
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 23',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Probabilidad como fracción irreducible',
        prompt: `En una tómbola hay ${red} bolitas rojas, ${blue} azules y ${yellow} amarillas. Al extraer una bolita al azar, ¿cuál es la probabilidad (simplificada) de que NO sea amarilla?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Casos totales = ${total}. No amarillas = ${red} + ${blue} = ${notYellow}. Fracción = ${notYellow}/${total}, simplificada a ${correct}.`,
      });
    },
  },
  {
    key: '6b-exp-dat-circular-cantidad',
    grade: '6_basico',
    axis: 'datos_probabilidades',
    difficulty: 'dificil',
    themeTag: 'circular_encuesta_n',
    build: (rng, id) => {
      const totalEst = rng.choice([40, 60, 80, 120]);
      const pctTarget = rng.choice([25, 30, 35]);
      const ans = (totalEst * pctTarget) / 100;
      const { options, correctAnswer } = numericOptions(ans, [pctTarget - ans, 5, -5, 10], v => `${v} estudiantes`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 24',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Cálculo de frecuencia desde gráfico circular',
        prompt: `Se encuestó a ${totalEst} estudiantes sobre su taller artístico favorito. Según el gráfico circular, ¿cuántos estudiantes eligieron Teatro (${pctTarget}%)?`,
        visualType: 'pie_chart',
        visualData: {
          title: 'Taller Artístico Favorito',
          displayMode: 'percent',
          items: [
            { label: 'Teatro', value: pctTarget },
            { label: 'Danza', value: 45 - pctTarget + 15 },
            { label: 'Coro', value: 40 - 15 },
            { label: 'Cine', value: 15 },
          ],
        },
        options,
        correctAnswer,
        explanation: `Calculamos el ${pctTarget}% de ${totalEst}: (${pctTarget} × ${totalEst}) : 100 = ${ans} estudiantes.`,
      });
    },
  },
  {
    key: '6b-exp-dat-comparar-promedios',
    grade: '6_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'notas_dos_grupos',
    build: (rng, id) => {
      const gA = [5, 6, 7, 6]; // avg 6.0
      const gB = [4, 5, 6, 5]; // avg 5.0
      const shift = rng.choice([0, 1]);
      const aVals = gA.map(v => v + shift);
      const bVals = gB.map(v => v + shift);
      const avgA = 6 + shift;
      const avgB = 5 + shift;
      const ans = avgA - avgB;
      const { options, correctAnswer } = numericOptions(ans, [1, 2, 3, 4], v => `${v} punto(s)`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 22',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Comparación de medias',
        prompt: `El equipo Alfa obtuvo los puntajes ${aVals.join(', ')} y el equipo Beta obtuvo ${bVals.join(', ')}. ¿Por cuántos puntos supera el promedio de Alfa al promedio de Beta?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Promedio Alfa = ${avgA}. Promedio Beta = ${avgB}. Diferencia = ${avgA} − ${avgB} = ${ans} punto(s).`,
      });
    },
  },
  {
    key: '6b-exp-dat-tabla-frecuencia-relativa',
    grade: '6_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'clima_dias',
    build: (rng, id) => {
      const sol = rng.choice([12, 15, 18]);
      const nub = rng.choice([6, 9]);
      const llu = 30 - sol - nub;
      const pctSol = Math.round((sol / 30) * 100);
      const { options, correctAnswer } = numericOptions(pctSol, [sol - pctSol, 10, -10, 5], v => `${v}%`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 24',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Frecuencia relativa porcentual',
        prompt: 'La tabla resume el estado del tiempo durante los 30 días de un mes. ¿Qué porcentaje de los días estuvieron soleados?',
        visualType: 'table_data',
        visualData: {
          title: 'Registro Climático (30 días)',
          headers: ['Estado del tiempo', 'Días'],
          rows: [
            ['Soleado', String(sol)],
            ['Nublado', String(nub)],
            ['Lluvioso', String(llu)],
          ],
        },
        options,
        correctAnswer,
        explanation: `${sol} de 30 días corresponden a ${sol}/30 = ${sol / 3}/10 = ${pctSol}%.`,
      });
    },
  },
  {
    key: '6b-exp-dat-dado-multiplo',
    grade: '6_basico',
    axis: 'datos_probabilidades',
    difficulty: 'facil',
    themeTag: 'dado_6_caras',
    build: (rng, id) => {
      const cases = [
        { desc: 'un número mayor que 4', fav: 2, frac: '1/3', exp: 'Los números mayores que 4 en un dado son {5, 6}: 2 de 6 = 1/3.' },
        { desc: 'un múltiplo de 3', fav: 2, frac: '1/3', exp: 'Los múltiplos de 3 en un dado son {3, 6}: 2 de 6 = 1/3.' },
        { desc: 'un número impar', fav: 3, frac: '1/2', exp: 'Los impares en un dado son {1, 3, 5}: 3 de 6 = 1/2.' },
        { desc: 'un divisor de 6', fav: 4, frac: '2/3', exp: 'Los divisores de 6 son {1, 2, 3, 6}: 4 de 6 = 2/3.' },
      ];
      const c = rng.choice(cases);
      const options = buildOptions(c.frac, ['1/6', '1/3', '1/2', '2/3', '5/6'], rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 23',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Probabilidad clásica en dado',
        prompt: `Al lanzar un dado equilibrado de 6 caras, ¿cuál es la probabilidad simplificada de obtener ${c.desc}?`,
        visualType: 'none',
        options,
        correctAnswer: c.frac,
        explanation: c.exp,
      });
    },
  },
  {
    key: '6b-exp-dat-rango-datos',
    grade: '6_basico',
    axis: 'datos_probabilidades',
    difficulty: 'facil',
    themeTag: 'estaturas_rango',
    build: (rng, id) => {
      const minH = rng.int(134, 144);
      const maxH = rng.int(156, 168);
      const vals = rng.shuffle([minH, minH + 4, minH + 9, maxH - 5, maxH]);
      const range = maxH - minH;
      const { options, correctAnswer } = numericOptions(range, [4, -4, 6, -3], v => `${v} cm`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 22',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Rango de un conjunto de datos',
        prompt: `Las estaturas (en cm) de cinco amigos son: ${vals.join(', ')}. ¿Cuál es el rango de este conjunto de datos?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `El rango es la diferencia entre el dato mayor (${maxH}) y el dato menor (${minH}): ${maxH} − ${minH} = ${range} cm.`,
      });
    },
  },
  {
    key: '6b-exp-dat-puntos-comparar',
    grade: '6_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'dot_plot_comparacion',
    build: (rng, id) => {
      const ctx = rng.choice([
        { title: 'Minutos de lectura diaria', axisLabel: 'Minutos diarios', unit: 'min', gA: '6° A', gB: '6° B', min: 10 },
        { title: 'Libros leídos en el año', axisLabel: 'Cantidad de libros', unit: 'libros', gA: 'Taller 1', gB: 'Taller 2', min: 1 },
        { title: 'Goles por partido del torneo', axisLabel: 'Goles por partido', unit: 'goles', gA: 'Equipo Norte', gB: 'Equipo Sur', min: 0 },
        { title: 'Días de ejercicio semanal', axisLabel: 'Días por semana', unit: 'días', gA: 'Grupo AM', gB: 'Grupo PM', min: 1 },
      ]);
      const min = ctx.min;
      const max = min + 5;
      const modeA = min + rng.choice([1, 2]);
      const modeB = min + rng.choice([3, 4]);
      const ticks = [0, 1, 2, 3, 4, 5].map(d => min + d);
      const ptsA = ticks.map(val => ({
        value: val,
        count: val === modeA ? 5 : val === min + 5 ? 0 : 1,
      }));
      const ptsB = ticks.map(val => ({
        value: val,
        count: val === modeB ? 5 : val === min ? 0 : 1,
      }));
      const askB = rng.choice([true, false]);
      const targetName = askB ? ctx.gB : ctx.gA;
      const ansMode = askB ? modeB : modeA;
      const otherMode = askB ? modeA : modeB;
      const { options, correctAnswer } = numericOptions(
        ansMode,
        [otherMode - ansMode || 2, -1, 1, 2],
        v => `${v} ${ctx.unit}`,
        rng
      );
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 22',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 6° Básico · Moda comparada en diagramas de puntos',
        prompt: `En los diagramas de puntos "${ctx.title}", ¿cuál es la MODA del grupo ${targetName}?`,
        visualType: 'dot_plot',
        visualData: {
          title: ctx.title,
          axisLabel: ctx.axisLabel,
          keyLabel: '× = 1 dato',
          marker: 'cross',
          min,
          max,
          groups: [
            { name: ctx.gA, points: ptsA },
            { name: ctx.gB, points: ptsB },
          ],
        },
        options,
        correctAnswer,
        explanation: `En ${targetName}, el valor ${ansMode} concentra 5 marcas (×), superando a todos los demás valores.`,
      });
    },
  },
  {
    key: '6b-exp-dat-tallo-hojas-mediana',
    grade: '6_basico',
    axis: 'datos_probabilidades',
    difficulty: 'dificil',
    themeTag: 'tallo_hojas_mediana',
    build: (rng, id) => {
      const ctx = rng.choice([
        { title: 'Edades en taller comunitario', unit: 'años', group: 'Grupo A' },
        { title: 'Puntajes en desafío escolar', unit: 'puntos', group: '6° Básico B' },
        { title: 'Minutos de traslado al colegio', unit: 'min', group: 'Curso 6°A' },
        { title: 'Cantidad de hojas leídas ayer', unit: 'hojas', group: 'Club Lector' },
      ]);
      const vals = [
        10 + rng.int(2, 5),
        10 + rng.int(7, 9),
        20 + rng.int(0, 2),
        20 + rng.int(3, 5),
        20 + rng.int(6, 9),
        30 + rng.int(1, 4),
        30 + rng.int(5, 8),
        40 + rng.int(0, 3),
        40 + rng.int(5, 9),
      ].sort((a, b) => a - b); // 9 items -> median is vals[4]
      const median = vals[4];
      const rows = [1, 2, 3, 4].map(st => ({
        stem: st,
        leaves: vals.filter(x => Math.floor(x / 10) === st).map(x => x % 10),
      }));
      const { options, correctAnswer } = numericOptions(median, [-2, 2, vals[3] - median || -3, vals[5] - median || 3], v => `${v} ${ctx.unit}`, rng);
      return makeItem({
        id,
        grade: '6_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 22',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 6° Básico · Mediana en diagrama de tallo y hojas',
        prompt: `El diagrama de tallo y hojas "${ctx.title}" (${ctx.group}) muestra 9 datos ordenados. ¿Cuál es la MEDIANA?`,
        visualType: 'stem_leaf',
        visualData: {
          mode: 'single',
          title: `${ctx.title} · ${ctx.group}`,
          keyLabel: `Clave: 1 | ${vals[0] % 10} = ${vals[0]} ${ctx.unit}`,
          rows,
        },
        options,
        correctAnswer,
        explanation: `Con 9 datos ordenados, el 5° valor ocupa el lugar central. Contando desde el menor (${vals[0]}), el 5° dato es ${median} ${ctx.unit}.`,
      });
    },
  },
];

// ===========================================================================
// 8° BÁSICO · EXPANSIÓN (+42 arquetipos paramétricos across 5 axes)
// ===========================================================================
export const EXPANDED_TEMPLATES_8B: SimceTemplate[] = [
  // --- NÚMEROS Y OPERACIONES (+9) ---
  {
    key: '8b-exp-num-potencia-de-potencia',
    grade: '8_basico',
    axis: 'numeros_operaciones',
    difficulty: 'facil',
    build: (rng, id) => {
      const base = rng.choice([2, 3, 5]);
      const m = rng.int(2, 4);
      const n = rng.int(2, 3);
      const exp = m * n;
      const correct = `${base}${sup(exp)}`;
      const options = buildOptions(correct, [`${base}${sup(m + n)}`, `${base * n}${sup(m)}`, `${base}${sup(exp + 1)}`], rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 03',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 8° Básico · Propiedad potencia de una potencia',
        prompt: `¿Cuál de las siguientes potencias equivale a (${base}${sup(m)})${sup(n)}?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `En la potencia de una potencia se conserva la base y se multiplican los exponentes (${m}·${n} = ${exp}): ${correct}.`,
      });
    },
  },
  {
    key: '8b-exp-num-proporcion-inversa',
    grade: '8_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const w1 = rng.choice([3, 4, 6]);
      const d1 = rng.choice([8, 12, 10]);
      const prod = w1 * d1;
      const w2 = w1 * 2;
      const d2 = prod / w2;
      const { options, correctAnswer } = numericOptions(d2, [d1 * 2 - d2, 2, -1, 4], v => `${v} días`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 02',
        difficulty: 'medio',
        simceSkill: 'Modelar',
        simceSource: 'SIMCE 8° Básico · Proporcionalidad inversa',
        prompt: `Un equipo de ${w1} pintores demora ${d1} días en pintar un gimnasio escolar. Si trabajaran ${w2} pintores al mismo ritmo, ¿cuántos días demorarían en total?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Es proporcionalidad inversa: al duplicar los pintores, el tiempo se reduce a la mitad (${prod} : ${w2} = ${d2} días).`,
      });
    },
  },
  {
    key: '8b-exp-num-raiz-lado-terreno',
    grade: '8_basico',
    axis: 'numeros_operaciones',
    difficulty: 'facil',
    build: (rng, id) => {
      const side = rng.int(11, 18);
      const area = side * side;
      const perim = 4 * side;
      const { options, correctAnswer } = numericOptions(perim, [side - perim, 8, -8, 12], v => `${v} m`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 04',
        difficulty: 'facil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Raíces cuadradas en contexto geométrico',
        prompt: `Un terreno cuadrado tiene una superficie exacta de ${area} m². ¿Cuántos metros de reja se necesitan para cercar todo su perímetro?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `El lado es √${area} = ${side} m. Luego su perímetro es 4 × ${side} = ${perim} m.`,
      });
    },
  },
  {
    key: '8b-exp-num-racionales-suma-resta',
    grade: '8_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const cases = [
        { expr: '−3/4 + 1/2', ans: '−1/4', alts: ['1/4', '−2/6', '−5/4'], exp: '−3/4 + 2/4 = −1/4.' },
        { expr: '−2/3 + 5/6', ans: '1/6', alts: ['−1/6', '3/9', '−7/6'], exp: '−4/6 + 5/6 = 1/6.' },
        { expr: '1/3 − 5/6', ans: '−1/2', alts: ['1/2', '−4/3', '−2/3'], exp: '2/6 − 5/6 = −3/6 = −1/2.' },
        { expr: '−3/5 − 1/10', ans: '−7/10', alts: ['−4/15', '−5/10', '7/10'], exp: '−6/10 − 1/10 = −7/10.' },
      ];
      const c = rng.choice(cases);
      const options = buildOptions(c.ans, c.alts, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 02',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Operatoria en los racionales',
        prompt: `¿Cuál es el resultado simplificado de la operación ${c.expr}?`,
        visualType: 'none',
        options,
        correctAnswer: c.ans,
        explanation: c.exp,
      });
    },
  },
  {
    key: '8b-exp-num-igual-exponente',
    grade: '8_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const a = rng.choice([2, 3, 4]);
      const b = rng.choice([5, 7]);
      const n = rng.int(3, 5);
      const prod = a * b;
      const correct = `${prod}${sup(n)}`;
      const options = buildOptions(correct, [`${prod}${sup(2 * n)}`, `${a + b}${sup(n)}`, `${prod}${sup(n + 1)}`], rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 03',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 8° Básico · Multiplicación de potencias de igual exponente',
        prompt: `¿Qué potencia equivale a ${a}${sup(n)} · ${b}${sup(n)}?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Al multiplicar potencias de igual exponente, se multiplican las bases y se conserva el exponente: (${a} · ${b})${sup(n)} = ${correct}.`,
      });
    },
  },
  {
    key: '8b-exp-num-variacion-porcentual-neta',
    grade: '8_basico',
    axis: 'numeros_operaciones',
    difficulty: 'dificil',
    build: (rng, id) => {
      const pct = rng.choice([10, 20]);
      const finalPct = (1 + pct / 100) * (1 - pct / 100) * 100;
      const drop = Math.round(100 - finalPct);
      const correct = `Disminuye en un ${drop}%`;
      const options = buildOptions(
        correct,
        ['Queda exactamente igual al precio inicial', `Aumenta en un ${drop}%`, `Disminuye en un ${2 * pct}%`],
        rng
      );
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 05',
        difficulty: 'dificil',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 8° Básico · Porcentajes compuestos',
        prompt: `Un producto sube primero un ${pct}% y a la semana siguiente baja un ${pct}% respecto al nuevo precio. Comparado con el precio original, ¿qué sucede finalmente?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Si partimos de $100: al subir ${pct}% queda en $${100 + pct}; luego al bajar ${pct}% queda en $${finalPct}. En neto disminuye un ${drop}%.`,
      });
    },
  },
  {
    key: '8b-exp-num-intervalo-raiz',
    grade: '8_basico',
    axis: 'numeros_operaciones',
    difficulty: 'medio',
    build: (rng, id) => {
      const k = rng.int(5, 9);
      const n = k * k + rng.int(2, 2 * k - 1);
      const correct = `Entre ${k} y ${k + 1}`;
      const options = buildOptions(
        correct,
        [`Entre ${k - 1} y ${k}`, `Entre ${k + 1} y ${k + 2}`, `Entre ${k + 2} y ${k + 3}`],
        rng
      );
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 04',
        difficulty: 'medio',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 8° Básico · Acotación de raíces cuadradas',
        prompt: `¿Entre qué par de números enteros consecutivos se ubica √${n} en la recta numérica?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Como ${k}² = ${k * k} < ${n} < ${(k + 1) * (k + 1)} = ${k + 1}², se cumple que ${k} < √${n} < ${k + 1}.`,
      });
    },
  },
  {
    key: '8b-exp-num-enteros-submarino',
    grade: '8_basico',
    axis: 'numeros_operaciones',
    difficulty: 'facil',
    build: (rng, id) => {
      const depth = -rng.int(120, 240);
      const up = rng.int(35, 75);
      const down = rng.int(20, 50);
      const ans = depth + up - down;
      const { options, correctAnswer } = numericOptions(ans, [depth - up + down - ans, 20, -20, 40], v => `${v} m`, rng, true);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 01',
        difficulty: 'facil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Enteros y niveles respecto al mar',
        prompt: `Un submarino está a ${depth} m respecto del nivel del mar. Sube ${up} m y luego vuelve a descender ${down} m. ¿A qué profundidad queda ubicado?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `${depth} + ${up} − ${down} = ${ans} m.`,
      });
    },
  },
  {
    key: '8b-exp-num-producto-enteros-signos',
    grade: '8_basico',
    axis: 'numeros_operaciones',
    difficulty: 'dificil',
    build: (rng, id) => {
      const a = -rng.int(4, 8);
      const b = rng.int(3, 6);
      const c = -rng.int(2, 5);
      const ans = a * b - c * 4;
      const { options, correctAnswer } = numericOptions(ans, [-ans * 2, 8, -8, 12], fmtInt, rng, true);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'numeros_operaciones',
        oaCode: 'OA 01',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Regla de signos combinada',
        prompt: `¿Cuál es el valor de la expresión (${a}) · ${b} − (${c}) · 4?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `(${a}) · ${b} = ${a * b} y (${c}) · 4 = ${c * 4}. Luego ${a * b} − (${c * 4}) = ${a * b} + ${-c * 4} = ${ans}.`,
      });
    },
  },

  // --- PATRONES Y ÁLGEBRA (+8) ---
  {
    key: '8b-exp-alg-pendiente-dos-puntos',
    grade: '8_basico',
    axis: 'patrones_algebra',
    difficulty: 'medio',
    build: (rng, id) => {
      const m = rng.choice([2, 3, -2, 4]);
      const b = rng.int(-3, 5);
      const x1 = 1;
      const x2 = 4;
      const y1 = m * x1 + b;
      const y2 = m * x2 + b;
      const { options, correctAnswer } = numericOptions(m, [-m, 1, -1, 2], fmtInt, rng, true);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 10',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 8° Básico · Pendiente de la función afín',
        prompt: `Una recta pasa por los puntos (${x1}, ${y1}) y (${x2}, ${y2}). ¿Cuál es el valor de su pendiente m?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `m = (${y2} − ${y1}) / (${x2} − ${x1}) = ${y2 - y1} / ${x2 - x1} = ${m}.`,
      });
    },
  },
  {
    key: '8b-exp-alg-cuadrado-binomio',
    grade: '8_basico',
    axis: 'patrones_algebra',
    difficulty: 'medio',
    build: (rng, id) => {
      const a = rng.int(2, 6);
      const isMinus = rng.next() > 0.5;
      const sign = isMinus ? '−' : '+';
      const correct = `x² ${sign} ${2 * a}x + ${a * a}`;
      const options = buildOptions(
        correct,
        [
          `x² + ${a * a}`,
          `x² ${sign} ${a}x + ${a * a}`,
          `x² ${isMinus ? '+' : '−'} ${2 * a}x + ${a * a}`,
        ],
        rng
      );
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 06',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 8° Básico · Cuadrado de binomio',
        prompt: `¿Cuál es la expresión desarrollada de (x ${sign} ${a})²?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Aplicamos (x ${sign} a)² = x² ${sign} 2ax + a² = ${correct}.`,
      });
    },
  },
  {
    key: '8b-exp-alg-suma-por-diferencia',
    grade: '8_basico',
    axis: 'patrones_algebra',
    difficulty: 'facil',
    build: (rng, id) => {
      const a = rng.int(3, 9);
      const correct = `x² − ${a * a}`;
      const options = buildOptions(
        correct,
        [`x² + ${a * a}`, `x² − ${2 * a}x − ${a * a}`, `x² − ${2 * a}`],
        rng
      );
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 06',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 8° Básico · Producto suma por diferencia',
        prompt: `¿Cuál es el resultado de multiplicar (x + ${a})(x − ${a})?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `El producto de una suma por su diferencia es el cuadrado del primero menos el cuadrado del segundo: x² − ${a}² = ${correct}.`,
      });
    },
  },
  {
    key: '8b-exp-alg-interseccion-tarifas',
    grade: '8_basico',
    axis: 'patrones_algebra',
    difficulty: 'dificil',
    build: (rng, id) => {
      // Plan A: fixed + rateA * x; Plan B: rateB * x
      const xCross = rng.choice([10, 12, 15, 20]);
      const rateA = rng.choice([200, 300]);
      const rateB = rateA + 200;
      const fixedA = (rateB - rateA) * xCross;
      const { options, correctAnswer } = numericOptions(xCross, [-4, 4, 5, 10], v => `${v} viajes`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 10',
        difficulty: 'dificil',
        simceSkill: 'Modelar',
        simceSource: 'SIMCE 8° Básico · Comparación de funciones lineales y afines',
        prompt: `El Plan A cobra un cargo fijo de ${fmtCLP(fixedA)} más ${fmtCLP(rateA)} por viaje. El Plan B cobra ${fmtCLP(rateB)} por viaje sin cargo fijo. ¿Para qué cantidad de viajes ambos planes cuestan exactamente lo mismo?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Igualamos ${fixedA} + ${rateA}x = ${rateB}x → ${fixedA} = ${rateB - rateA}x → x = ${xCross} viajes.`,
      });
    },
  },
  {
    key: '8b-exp-alg-distinguir-lineal-afin',
    grade: '8_basico',
    axis: 'patrones_algebra',
    difficulty: 'facil',
    build: (rng, id) => {
      const m = rng.int(2, 5);
      const b = rng.int(1, 6);
      const correct = `f(x) = ${m}x`;
      const options = buildOptions(
        correct,
        [`g(x) = ${m}x + ${b}`, `h(x) = ${m}x − ${b}`, `p(x) = x² + ${b}`],
        rng
      );
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 07',
        difficulty: 'facil',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 8° Básico · Función lineal vs afín',
        prompt: '¿Cuál de las siguientes funciones pasa por el origen (0, 0) y representa una relación de proporcionalidad directa (función lineal)?',
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Una función lineal tiene la forma f(x) = mx (con coeficiente de posición igual a 0), pasando por (0, 0): ${correct}.`,
      });
    },
  },
  {
    key: '8b-exp-alg-inecuacion-negativa',
    grade: '8_basico',
    axis: 'patrones_algebra',
    difficulty: 'dificil',
    build: (rng, id) => {
      const xBound = rng.int(2, 6);
      const k = rng.choice([2, 3]);
      const c = rng.int(10, 18);
      const rhs = c - k * xBound;
      // c - k x >= rhs => -kx >= -k*xBound => x <= xBound
      const correct = `x ≤ ${xBound}`;
      const options = buildOptions(
        correct,
        [`x ≥ ${xBound}`, `x ≤ −${xBound}`, `x < ${xBound + 2}`],
        rng
      );
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 09',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Inecuación con coeficiente negativo',
        prompt: `¿Cuál es el conjunto solución de la inecuación ${c} − ${k}x ≥ ${rhs}?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `−${k}x ≥ ${rhs - c}. Al dividir ambos lados por −${k} se invierte el sentido de la desigualdad: ${correct}.`,
      });
    },
  },
  {
    key: '8b-exp-alg-despejar-formula',
    grade: '8_basico',
    axis: 'patrones_algebra',
    difficulty: 'medio',
    build: (rng, id) => {
      const m = rng.int(4, 9);
      const b = rng.int(5, 15);
      const y = m * rng.int(3, 8) + b;
      const x = (y - b) / m;
      const { options, correctAnswer } = numericOptions(x, [2, -2, 4, (y + b) / m > 0 ? Math.round((y + b) / m) - x : 5], fmtInt, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 08',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Preimagen en función afín',
        prompt: `Dada la función f(x) = ${m}x + ${b}, ¿para qué valor de x se obtiene f(x) = ${y}?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Resolvemos ${m}x + ${b} = ${y} → ${m}x = ${y - b} → x = ${x}.`,
      });
    },
  },
  {
    key: '8b-exp-alg-factorizacion-diferencia-cuadrados',
    grade: '8_basico',
    axis: 'patrones_algebra',
    difficulty: 'dificil',
    build: (rng, id) => {
      const k = rng.int(4, 10);
      const correct = `(x + ${k})(x − ${k})`;
      const options = buildOptions(
        correct,
        [`(x − ${k})²`, `(x + ${k})²`, `(x + ${k * k})(x − 1)`],
        rng
      );
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'patrones_algebra',
        oaCode: 'OA 06',
        difficulty: 'dificil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 8° Básico · Factorización de diferencia de cuadrados',
        prompt: `Al factorizar completamente la expresión x² − ${k * k}, ¿qué producto se obtiene?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Es una diferencia de cuadrados (x² − ${k}²), cuya factorización es ${correct}.`,
      });
    },
  },

  // --- GEOMETRÍA (+8) ---
  {
    key: '8b-exp-geo-diagonal-rectangulo',
    grade: '8_basico',
    axis: 'geometria',
    difficulty: 'medio',
    build: (rng, id) => {
      const triples = [
        [6, 8, 10],
        [9, 12, 15],
        [5, 12, 13],
        [8, 15, 17],
      ];
      const [a, b, c] = rng.choice(triples);
      const { options, correctAnswer } = numericOptions(c, [a + b - c, 2, -2, 4], v => `${v} cm`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'geometria',
        oaCode: 'OA 12',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Diagonal de rectángulo por Pitágoras',
        prompt: `Una pantalla rectangular mide ${b} cm de ancho y ${a} cm de alto. ¿Cuánto mide su diagonal?`,
        visualType: 'geometry_shape',
        visualData: { shape: 'triangulo_rectangulo', legA: a, legB: b, unit: 'cm' },
        options,
        correctAnswer,
        explanation: `La diagonal forma la hipotenusa de un triángulo rectángulo: d = √(${a}² + ${b}²) = √${a * a + b * b} = ${c} cm.`,
      });
    },
  },
  {
    key: '8b-exp-geo-verificar-triangulo-rectangulo',
    grade: '8_basico',
    axis: 'geometria',
    difficulty: 'dificil',
    build: (rng, id) => {
      const valid = rng.choice([
        '5 cm, 12 cm y 13 cm',
        '6 cm, 8 cm y 10 cm',
        '9 cm, 12 cm y 15 cm',
      ]);
      const options = buildOptions(
        valid,
        ['4 cm, 5 cm y 6 cm', '7 cm, 8 cm y 10 cm', '5 cm, 7 cm y 9 cm'],
        rng
      );
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'geometria',
        oaCode: 'OA 12',
        difficulty: 'dificil',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 8° Básico · Recíproco del Teorema de Pitágoras',
        prompt: '¿Cuál de los siguientes tríos de medidas corresponde a los lados de un triángulo RECTÁNGULO?',
        visualType: 'none',
        options,
        correctAnswer: valid,
        explanation: `En ${valid}, la suma de los cuadrados de los dos lados menores es exactamente igual al cuadrado del lado mayor.`,
      });
    },
  },
  {
    key: '8b-exp-geo-rotacion-90-origen',
    grade: '8_basico',
    axis: 'geometria',
    difficulty: 'medio',
    build: (rng, id) => {
      const x = rng.int(2, 6);
      const y = rng.int(1, 5);
      // Rotación 90° antihoraria respecto al origen: (x, y) -> (-y, x)
      const correct = `(−${y}, ${x})`;
      const options = buildOptions(
        correct,
        [`(${y}, −${x})`, `(−${x}, −${y})`, `(${y}, ${x})`],
        rng
      );
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'geometria',
        oaCode: 'OA 13',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 8° Básico · Rotación en el plano cartesiano',
        prompt: `Si el punto P(${x}, ${y}) se rota en 90° en sentido antihorario respecto del origen (0, 0), ¿cuáles son las coordenadas de su imagen P'?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `Una rotación de 90° antihoraria en torno al origen transforma (x, y) en (−y, x): ${correct}.`,
      });
    },
  },
  {
    key: '8b-exp-geo-reflexion-ejes',
    grade: '8_basico',
    axis: 'geometria',
    difficulty: 'facil',
    build: (rng, id) => {
      const x = rng.int(2, 7);
      const y = rng.int(2, 7);
      const axisX = rng.next() > 0.5;
      const correct = axisX ? `(${x}, −${y})` : `(−${x}, ${y})`;
      const options = buildOptions(
        correct,
        [`(${x}, −${y})`, `(−${x}, ${y})`, `(−${x}, −${y})`, `(${y}, ${x})`],
        rng
      );
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'geometria',
        oaCode: 'OA 13',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 8° Básico · Reflexión axial en plano cartesiano',
        prompt: `El punto A(${x}, ${y}) se refleja respecto del ${axisX ? 'eje X (horizontal)' : 'eje Y (vertical)'}. ¿Cuáles son las coordenadas del punto reflejado A'?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: axisX
          ? `Al reflejar respecto del eje X se mantiene x y cambia de signo y: (${x}, −${y}).`
          : `Al reflejar respecto del eje Y cambia de signo x y se mantiene y: (−${x}, ${y}).`,
      });
    },
  },
  {
    key: '8b-exp-geo-homotecia-razon-areas',
    grade: '8_basico',
    axis: 'geometria',
    difficulty: 'dificil',
    build: (rng, id) => {
      const k = rng.choice([2, 3]);
      const baseArea = rng.int(5, 12);
      const ans = baseArea * k * k;
      const { options, correctAnswer } = numericOptions(ans, [baseArea * k - ans, baseArea + k - ans, 6, -6], v => `${v} cm²`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'geometria',
        oaCode: 'OA 14',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Homotecia y razón entre áreas',
        prompt: `Un triángulo de área ${baseArea} cm² se transforma mediante una homotecia de razón k = ${k}. ¿Cuál es el área de la figura homotética resultante?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `En una homotecia de razón k = ${k}, las longitudes se multiplican por ${k} y el área por k² = ${k * k}: ${baseArea} × ${k * k} = ${ans} cm².`,
      });
    },
  },
  {
    key: '8b-exp-geo-altura-isosceles',
    grade: '8_basico',
    axis: 'geometria',
    difficulty: 'dificil',
    build: (rng, id) => {
      const cases = [
        { side: 5, base: 6, h: 4 },
        { side: 10, base: 12, h: 8 },
        { side: 13, base: 10, h: 12 },
      ];
      const c = rng.choice(cases);
      const halfBase = c.base / 2;
      const { options, correctAnswer } = numericOptions(c.h, [halfBase - c.h, 2, -1, 3], v => `${v} cm`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'geometria',
        oaCode: 'OA 12',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Altura mediante Pitágoras',
        prompt: `Un triángulo isósceles tiene lados iguales de ${c.side} cm y su base mide ${c.base} cm. ¿Cuánto mide la altura trazada hacia la base?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `La altura divide la base en dos segmentos de ${halfBase} cm. Aplicamos Pitágoras: h = √(${c.side}² − ${halfBase}²) = ${c.h} cm.`,
      });
    },
  },
  {
    key: '8b-exp-geo-angulo-poligono-regular',
    grade: '8_basico',
    axis: 'geometria',
    difficulty: 'medio',
    build: (rng, id) => {
      const cases = [
        { name: 'hexágono regular (6 lados)', n: 6, sum: 720, each: 120 },
        { name: 'pentágono regular (5 lados)', n: 5, sum: 540, each: 108 },
        { name: 'octágono regular (8 lados)', n: 8, sum: 1080, each: 135 },
      ];
      const p = rng.choice(cases);
      const { options, correctAnswer } = numericOptions(p.each, [15, -15, 360 / p.n - p.each, 10], v => `${v}°`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'geometria',
        oaCode: 'OA 11',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Ángulos interiores en polígonos regulares',
        prompt: `¿Cuánto mide cada ángulo interior de un ${p.name}?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Suma interior = (${p.n} − 2) × 180° = ${p.sum}°. Dividiendo por ${p.n}: ${p.sum}° : ${p.n} = ${p.each}°.`,
      });
    },
  },
  {
    key: '8b-exp-geo-homotecia-reduccion',
    grade: '8_basico',
    axis: 'geometria',
    difficulty: 'facil',
    build: (rng, id) => {
      const orig = rng.choice([12, 16, 20, 24]);
      const kStr = rng.choice(['0,5', '0,25']);
      const kNum = kStr === '0,5' ? 0.5 : 0.25;
      const ans = orig * kNum;
      const { options, correctAnswer } = numericOptions(ans, [orig * 2 - ans, 2, -2, 4], v => `${v} cm`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'geometria',
        oaCode: 'OA 14',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 8° Básico · Homotecia de reducción',
        prompt: `A un polígono cuyo lado mide ${orig} cm se le aplica una homotecia de razón k = ${kStr}. ¿Cuánto mide el lado correspondiente en la figura resultante?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Multiplicamos la longitud por la razón k: ${orig} × ${kStr} = ${ans} cm (es una reducción porque 0 < k < 1).`,
      });
    },
  },

  // --- MEDICIÓN (+8) ---
  {
    key: '8b-exp-med-radio-desde-area',
    grade: '8_basico',
    axis: 'medicion',
    difficulty: 'medio',
    build: (rng, id) => {
      const r = rng.int(3, 8);
      const areaCoef = r * r;
      const { options, correctAnswer } = numericOptions(r, [areaCoef / 2 - r, 2, -1, 3], v => `${v} cm`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'medicion',
        oaCode: 'OA 11',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Despeje de radio desde área circular',
        prompt: `El área de un círculo es exactamente ${areaCoef}π cm². ¿Cuánto mide su radio r?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Como A = πr² = ${areaCoef}π, entonces r² = ${areaCoef}, luego r = √${areaCoef} = ${r} cm.`,
      });
    },
  },
  {
    key: '8b-exp-med-cilindro-area-total',
    grade: '8_basico',
    axis: 'medicion',
    difficulty: 'dificil',
    build: (rng, id) => {
      const r = rng.int(2, 4);
      const h = rng.int(5, 9);
      // Area total = 2πr² + 2πrh = 2r(r + h) π
      const coef = 2 * r * (r + h);
      const lateralCoef = 2 * r * h;
      const volCoef = r * r * h;
      const { options, correctAnswer } = numericOptions(coef, [lateralCoef - coef, volCoef - coef, 8, -6], v => `${v}π cm²`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'medicion',
        oaCode: 'OA 11',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Área total del cilindro',
        prompt: `¿Cuál es el área TOTAL (dos tapas circulares más manto lateral) de un cilindro de radio r = ${r} cm y altura h = ${h} cm?`,
        visualType: 'cube_prism',
        visualData: { kind: 'cylinder', radius: r, height: h, unit: 'cm' },
        options,
        correctAnswer,
        explanation: `Área bases = 2π(${r}²) = ${2 * r * r}π. Área lateral = 2π(${r})(${h}) = ${lateralCoef}π. Suma total = ${coef}π cm².`,
      });
    },
  },
  {
    key: '8b-exp-med-arco-semicircunferencia',
    grade: '8_basico',
    axis: 'medicion',
    difficulty: 'medio',
    build: (rng, id) => {
      const r = rng.choice([4, 6, 8, 10]);
      // P = πr + 2r (semicírculo con diámetro), con π ≈ 3
      const perim = 3 * r + 2 * r; // 5r
      const { options, correctAnswer } = numericOptions(perim, [3 * r - perim, 6 * r - perim, 4, -4], v => `${v} cm`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'medicion',
        oaCode: 'OA 11',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Perímetro de semicírculo',
        prompt: `Calcula el perímetro total (curva más diámetro) de un semicírculo de radio ${r} cm. (Usa π ≈ 3).`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Arco semicircular = π·r = 3 × ${r} = ${3 * r} cm. Diámetro = 2 × ${r} = ${2 * r} cm. Perímetro = ${3 * r} + ${2 * r} = ${perim} cm.`,
      });
    },
  },
  {
    key: '8b-exp-med-prisma-altura',
    grade: '8_basico',
    axis: 'medicion',
    difficulty: 'medio',
    build: (rng, id) => {
      const baseArea = rng.choice([12, 15, 18, 24]);
      const h = rng.int(5, 11);
      const vol = baseArea * h;
      const { options, correctAnswer } = numericOptions(h, [2, -2, 4, baseArea - h], v => `${v} cm`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'medicion',
        oaCode: 'OA 11',
        difficulty: 'medio',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Altura de prisma desde área basal',
        prompt: `Un prisma recto tiene un volumen de ${vol} cm³ y el área de su base triangular es ${baseArea} cm². ¿Cuánto mide la altura del prisma?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Volumen = Área_base × altura → h = ${vol} : ${baseArea} = ${h} cm.`,
      });
    },
  },
  {
    key: '8b-exp-med-circulo-en-cuadrado',
    grade: '8_basico',
    axis: 'medicion',
    difficulty: 'dificil',
    build: (rng, id) => {
      const r = rng.choice([3, 4, 5]);
      const side = 2 * r;
      const sqArea = side * side;
      const circArea = 3 * r * r; // π ≈ 3
      const diff = sqArea - circArea; // r²
      const { options, correctAnswer } = numericOptions(diff, [circArea - diff, sqArea - diff, 5, -3], v => `${v} cm²`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'medicion',
        oaCode: 'OA 11',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Área sombreada círculo inscrito',
        prompt: `Un círculo de radio ${r} cm está inscrito exactamente dentro de un cuadrado de lado ${side} cm. Usando π ≈ 3, ¿cuál es el área de la región del cuadrado que queda fuera del círculo?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Área cuadrado = ${side}² = ${sqArea} cm². Área círculo = 3 × ${r}² = ${circArea} cm². Área exterior = ${sqArea} − ${circArea} = ${diff} cm².`,
      });
    },
  },
  {
    key: '8b-exp-med-diametro-desde-perimetro',
    grade: '8_basico',
    axis: 'medicion',
    difficulty: 'facil',
    build: (rng, id) => {
      const d = rng.int(6, 16);
      const perim = 3 * d; // π ≈ 3
      const { options, correctAnswer } = numericOptions(d, [d / 2 - d, 3, -2, 5], v => `${v} m`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'medicion',
        oaCode: 'OA 11',
        difficulty: 'facil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Diámetro de circunferencia',
        prompt: `Una pista circular tiene un contorno (perímetro) de ${perim} m. Considerando π ≈ 3, ¿cuánto mide su diámetro?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `P = π · d → ${perim} = 3 · d → d = ${perim} : 3 = ${d} m.`,
      });
    },
  },
  {
    key: '8b-exp-med-cilindro-capacidad-litros',
    grade: '8_basico',
    axis: 'medicion',
    difficulty: 'dificil',
    build: (rng, id) => {
      const r = 10; // cm -> πr² = 300 cm²
      const h = rng.choice([20, 30, 40]); // cm
      const volCm3 = 3 * r * r * h;
      const liters = volCm3 / 1000;
      const { options, correctAnswer } = numericOptions(liters, [3, -2, 6, 4], v => `${v} litros`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'medicion',
        oaCode: 'OA 11',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Capacidad de estanque cilíndrico',
        prompt: `Un tambor cilíndrico mide ${r} cm de radio y ${h} cm de altura. Usando π ≈ 3 y sabiendo que 1 litro = 1 000 cm³, ¿cuántos litros de agua puede contener?`,
        visualType: 'cube_prism',
        visualData: { kind: 'cylinder', radius: r, height: h, unit: 'cm' },
        options,
        correctAnswer,
        explanation: `Volumen = 3 × 10² × ${h} = ${fmtInt(volCm3)} cm³. Dividiendo por 1 000: ${liters} litros.`,
      });
    },
  },
  {
    key: '8b-exp-med-cilindro-area-lateral-pi3',
    grade: '8_basico',
    axis: 'medicion',
    difficulty: 'facil',
    build: (rng, id) => {
      const r = rng.int(3, 6);
      const h = rng.int(5, 10);
      const ans = 2 * 3 * r * h;
      const { options, correctAnswer } = numericOptions(ans, [3 * r * h - ans, 12, -12, 24], v => `${v} cm²`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'medicion',
        oaCode: 'OA 11',
        difficulty: 'facil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Área lateral con π ≈ 3',
        prompt: `Calcula el área de la etiqueta que envuelve exactamente la cara lateral de un tarro cilíndrico de radio ${r} cm y altura ${h} cm. (Usa π ≈ 3).`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Área lateral = 2·π·r·h = 2 × 3 × ${r} × ${h} = ${ans} cm².`,
      });
    },
  },

  // --- DATOS Y PROBABILIDADES (+9) ---
  {
    key: '8b-exp-dat-caja-comparacion',
    grade: '8_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'diagrama_cajon',
    build: (rng, id) => {
      const minV = rng.int(40, 48);
      const q1 = minV + 8;
      const med = q1 + 7;
      const q3 = med + 9;
      const maxV = q3 + 10;
      const correct = 'Al menos el 50% de los datos es mayor o igual que la mediana';
      const options = buildOptions(
        correct,
        [
          'El 75% de los datos es menor que el primer cuartil Q1',
          'La mediana siempre es igual al promedio aritmético',
          'Entre Q1 y Q3 se concentra solo el 25% de los datos',
        ],
        rng
      );
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 15',
        difficulty: 'medio',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 8° Básico · Interpretación de cuartiles',
        prompt: `En los puntajes de un ensayo (mínimo ${minV}, Q1 = ${q1}, mediana = ${med}, Q3 = ${q3}, máximo ${maxV}), ¿qué afirmación es SIEMPRE verdadera?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `La mediana (${med}) divide los datos ordenados en dos mitades iguales: al menos el 50% alcanza ese valor o lo supera.`,
      });
    },
  },
  {
    key: '8b-exp-dat-principio-multiplicativo-digitos',
    grade: '8_basico',
    axis: 'datos_probabilidades',
    difficulty: 'dificil',
    themeTag: 'claves_sin_repeticion',
    build: (rng, id) => {
      const n = rng.choice([4, 5]);
      // 3-digit codes without repetition from n distinct digits: n*(n-1)*(n-2)
      const ans = n * (n - 1) * (n - 2);
      const { options, correctAnswer } = numericOptions(ans, [n * n * n - ans, 6, -6, 12], v => `${v} claves`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 17',
        difficulty: 'dificil',
        simceSkill: 'Modelar',
        simceSource: 'SIMCE 8° Básico · Principio multiplicativo sin repetición',
        prompt: `Con ${n} dígitos distintos se desean formar claves de 3 cifras SIN repetir dígitos. ¿Cuántas claves diferentes se pueden crear?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Para la 1ª cifra hay ${n} opciones, para la 2ª quedan ${n - 1} y para la 3ª quedan ${n - 2}: ${n} × ${n - 1} × ${n - 2} = ${ans} claves.`,
      });
    },
  },
  {
    key: '8b-exp-dat-probabilidad-sin-reposicion',
    grade: '8_basico',
    axis: 'datos_probabilidades',
    difficulty: 'dificil',
    themeTag: 'bolitas_sin_reposicion',
    build: (rng, id) => {
      // 3 rojas y 2 azules (total 5) -> sacar 2 rojas sin reposición: (3/5)*(2/4) = 3/10
      // 4 rojas y 2 azules (total 6) -> sacar 2 rojas sin reposición: (4/6)*(3/5) = 2/5
      const cases = [
        { r: 3, a: 2, ans: '3/10', alts: ['9/25', '3/5', '1/5'], exp: '1ª extracción: 3/5. Sin devolverla, quedan 2 rojas de 4: (3/5) · (2/4) = 6/20 = 3/10.' },
        { r: 4, a: 2, ans: '2/5', alts: ['4/9', '2/3', '1/3'], exp: '1ª extracción: 4/6 = 2/3. Quedan 3 rojas de 5: (2/3) · (3/5) = 2/5.' },
      ];
      const c = rng.choice(cases);
      const options = buildOptions(c.ans, c.alts, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 17',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Probabilidad sin reposición',
        prompt: `Una urna tiene ${c.r} fichas rojas y ${c.a} azules. Se extraen 2 fichas seguidas SIN reposición. ¿Cuál es la probabilidad de que ambas sean rojas?`,
        visualType: 'none',
        options,
        correctAnswer: c.ans,
        explanation: c.exp,
      });
    },
  },
  {
    key: '8b-exp-dat-efecto-constante-media',
    grade: '8_basico',
    axis: 'datos_probabilidades',
    difficulty: 'facil',
    themeTag: 'propiedades_media',
    build: (rng, id) => {
      const avg = rng.int(12, 22);
      const bonus = rng.int(3, 6);
      const ans = avg + bonus;
      const { options, correctAnswer } = numericOptions(ans, [-bonus, bonus, 2, -2], fmtInt, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 15',
        difficulty: 'facil',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 8° Básico · Propiedad lineal de la media',
        prompt: `El promedio de los puntajes de un curso en una prueba fue ${avg} puntos. Si el profesor suma exactamente ${bonus} puntos de bonificación a CADA estudiante, ¿cuál será el nuevo promedio del curso?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Al sumar una misma constante k a todos los datos, el promedio también aumenta en k: ${avg} + ${bonus} = ${ans}.`,
      });
    },
  },
  {
    key: '8b-exp-dat-al-menos-una-cara',
    grade: '8_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'monedas_al_menos_una',
    build: (rng, id) => {
      const coins = rng.choice([2, 3]);
      const den = Math.pow(2, coins);
      const num = den - 1;
      const correct = `${num}/${den}`;
      const options = buildOptions(correct, [`1/${den}`, `1/2`, `${num - 1}/${den}`], rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 17',
        difficulty: 'medio',
        simceSkill: 'Modelar',
        simceSource: 'SIMCE 8° Básico · Probabilidad del complemento',
        prompt: `Al lanzar ${coins} monedas equilibradas al mismo tiempo, ¿cuál es la probabilidad de obtener AL MENOS una "Cara"?`,
        visualType: 'none',
        options,
        correctAnswer: correct,
        explanation: `El único caso contrario es sacar puro Sello (1/${den}). Por complemento: 1 − 1/${den} = ${correct}.`,
      });
    },
  },
  {
    key: '8b-exp-dat-intervalo-modal',
    grade: '8_basico',
    axis: 'datos_probabilidades',
    difficulty: 'facil',
    themeTag: 'tabla_intervalos',
    build: (rng, id) => {
      const f1 = rng.int(4, 9);
      const f2 = rng.int(14, 21);
      const f3 = rng.int(7, 12);
      const f4 = rng.int(2, 6);
      const correct = '[20, 30[';
      const options = buildOptions(correct, ['[10, 20[', '[30, 40[', '[40, 50]'], rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 15',
        difficulty: 'facil',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 8° Básico · Tablas con datos agrupados',
        prompt: 'La tabla registra el tiempo diario (en minutos) que los estudiantes dedican a lectura. ¿Cuál es el intervalo modal?',
        visualType: 'table_data',
        visualData: {
          title: 'Tiempo de Lectura Diaria',
          headers: ['Tiempo (min)', 'Frecuencia'],
          rows: [
            ['[10, 20[', String(f1)],
            ['[20, 30[', String(f2)],
            ['[30, 40[', String(f3)],
            ['[40, 50]', String(f4)],
          ],
        },
        options,
        correctAnswer: correct,
        explanation: `El intervalo con mayor frecuencia (${f2} estudiantes) es [20, 30[.`,
      });
    },
  },
  {
    key: '8b-exp-dat-percentil-significado',
    grade: '8_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'percentil_interpretacion',
    build: (rng, id) => {
      const p = rng.choice([75, 80, 90]);
      const total = rng.choice([40, 60, 80]);
      const below = (total * p) / 100;
      const { options, correctAnswer } = numericOptions(below, [total - below - below, 10, -10, 5], v => `${v} estudiantes`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 16',
        difficulty: 'medio',
        simceSkill: 'Argumentar y comunicar',
        simceSource: 'SIMCE 8° Básico · Percentiles en población',
        prompt: `En un grupo de ${total} estudiantes, el percentil ${p} de los puntajes fue 580 puntos. ¿Cuántos estudiantes obtuvieron aproximadamente 580 puntos o menos?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `El percentil ${p} deja por debajo (o igual) al ${p}% del grupo: ${p}% de ${total} = ${below} estudiantes.`,
      });
    },
  },
  {
    key: '8b-exp-dat-media-ponderada-grupos',
    grade: '8_basico',
    axis: 'datos_probabilidades',
    difficulty: 'dificil',
    themeTag: 'media_combinada',
    build: (rng, id) => {
      const n1 = 10;
      const n2 = 20;
      const m1 = rng.choice([50, 56]);
      const m2 = m1 + 6;
      // (10*m1 + 20*(m1+6))/30 = m1 + 4
      const ans = m1 + 4;
      const { options, correctAnswer } = numericOptions(ans, [(m1 + m2) / 2 - ans, -2, 2, 4], v => `${v} pts`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 15',
        difficulty: 'dificil',
        simceSkill: 'Resolver problemas',
        simceSource: 'SIMCE 8° Básico · Media combinada de subgrupos',
        prompt: `Un taller tiene ${n1} alumnos de 8°A con promedio ${m1} pts y ${n2} alumnos de 8°B con promedio ${m2} pts. ¿Cuál es el promedio general de los ${n1 + n2} alumnos juntos?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `Suma total = (${n1}×${m1}) + (${n2}×${m2}) = ${n1 * m1 + n2 * m2}. Dividiendo entre ${n1 + n2}: ${ans} pts.`,
      });
    },
  },
  {
    key: '8b-exp-dat-rango-intercuartil-contexto',
    grade: '8_basico',
    axis: 'datos_probabilidades',
    difficulty: 'medio',
    themeTag: 'ric_dispersion',
    build: (rng, id) => {
      const q1 = rng.int(18, 25);
      const ric = rng.int(10, 18);
      const q3 = q1 + ric;
      const { options, correctAnswer } = numericOptions(ric, [q1 - ric, 4, -4, 6], v => `${v} puntos`, rng);
      return makeItem({
        id,
        grade: '8_basico',
        axis: 'datos_probabilidades',
        oaCode: 'OA 16',
        difficulty: 'medio',
        simceSkill: 'Representar',
        simceSource: 'SIMCE 8° Básico · Rango intercuartil',
        prompt: `En los resultados de una evaluación, el primer cuartil es Q1 = ${q1} puntos, la mediana es ${q1 + Math.floor(ric / 2)} puntos y el tercer cuartil es Q3 = ${q3} puntos. ¿Cuál es el rango intercuartil (RIC)?`,
        visualType: 'none',
        options,
        correctAnswer,
        explanation: `El rango intercuartil mide la dispersión del 50% central: RIC = Q3 − Q1 = ${q3} − ${q1} = ${ric} puntos.`,
      });
    },
  },
];
