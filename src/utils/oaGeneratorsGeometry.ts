import { GradeLevel, LearningObjective, Question } from '../types';
import {
  CHILEAN_NAMES,
  CHILEAN_PLACES,
  OAGenFn,
  formatDec,
  randChoice,
  randInt,
  uniqueMcOptions,
} from './oaGeneratorHelpers';

const makeKey = (grade: GradeLevel, code: string) => `${grade}::${code}`;

const GENERATORS: Record<string, OAGenFn> = {
  // =========================================================
  // 1° BÁSICO GEOMETRÍA: OA 13, OA 14, OA 15
  // =========================================================
  '1_basico::OA 13': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name1 = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const name2 = CHILEAN_NAMES[(absV + 5) % CHILEAN_NAMES.length];
    const name3 = CHILEAN_NAMES[(absV + 11) % CHILEAN_NAMES.length];
    const name4 = CHILEAN_NAMES[(absV + 17) % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        const pair = randChoice([
          ['el estuche', 'la mochila', 'arriba', 'debajo', 'de la mesa'],
          ['el florero', 'los zapatos', 'encima', 'debajo', 'de la silla'],
          ['el cuaderno', 'la regla', 'arriba', 'debajo', 'del escritorio'],
          ['el gato', 'las pantuflas', 'arriba', 'debajo', 'de la cama'],
          ['el plato', 'la caja', 'arriba', 'debajo', 'del mesón'],
          ['el reloj', 'el basurero', 'arriba', 'debajo', 'de la pared/repisa'],
        ]);
        const askTop = absV % 8 < 4;
        return {
          id: qId,
          prompt: `En el dormitorio de ${name1}, ${pair[0]} está ${pair[2]} ${pair[4]} y ${pair[1]} está ${pair[3]} ${pair[4]}. ¿Qué está ${askTop ? pair[2].toUpperCase() : pair[3].toUpperCase()} ${pair[4]}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(askTop ? pair[0] : pair[1], [askTop ? pair[1] : pair[0], 'Dentro del cajón', 'Detrás de la puerta']),
          correctAnswer: askTop ? pair[0] : pair[1],
          explanation: `El enunciado indica que ${askTop ? pair[0] : pair[1]} está ${askTop ? pair[2] : pair[3]} ${pair[4]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Arriba / Abajo',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `En la fila del recreo, ${name1} está justo DELANTE de ${name2}. Si miras la fila, ¿dónde está ${name2} respecto de ${name1}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Detrás de ${name1}`, [`Delante de ${name1}`, `Encima de ${name1}`, `Dentro de la sala`]),
          correctAnswer: `Detrás de ${name1}`,
          explanation: `Si ${name1} está delante de ${name2}, entonces ${name2} está detrás de ${name1}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Delante / Detrás',
        };
      } else if (sub === 2) {
        const obj = randChoice(['un lápiz', 'una moneda', 'un juguete', 'una goma', 'un libro', 'una manzana']);
        const cont = randChoice(['la cartuchera', 'la mochila', 'la caja', 'el cajón', 'el canasto']);
        const isIn = absV % 6 < 3;
        return {
          id: qId,
          prompt: `${name1} guardó ${obj} ${isIn ? 'DENTRO' : 'FUERA'} de ${cont}. ¿Dónde se encuentra ahora ${obj}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(isIn ? `Dentro de ${cont}` : `Fuera de ${cont}`, [
            isIn ? `Fuera de ${cont}` : `Dentro de ${cont}`,
            `Debajo de ${cont}`,
            `Encima del techo`,
          ]),
          correctAnswer: isIn ? `Dentro de ${cont}` : `Fuera de ${cont}`,
          explanation: `Al quedar ${isIn ? 'en el interior' : 'en el exterior'}, está ${isIn ? 'dentro' : 'fuera'} de ${cont}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Dentro / Fuera',
        };
      } else {
        const side = absV % 2 === 0 ? 'derecha' : 'izquierda';
        const comp = side === 'derecha' ? 'izquierda' : 'derecha';
        const act = randChoice(['pide la palabra levantando su mano', 'señala un dibujo con su brazo', 'sostiene su botella con su mano']);
        return {
          id: qId,
          prompt: `${name1} mira hacia la pizarra y ${act} ${side.toUpperCase()}. ¿Hacia qué lado de ${name1} queda su compañero sentado junto a ese brazo?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`A su ${side}`, [`A su ${comp}`, 'Detrás suyo', 'Debajo de la mesa']),
          correctAnswer: `A su ${side}`,
          explanation: `Ese lado corresponde a su ${side}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Izquierda / Derecha',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En la fila "${name1} — ${name2} — ${name3}" (mirando hacia ${name1}), ¿quién está ENTRE ${name1} y ${name3}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(name2, [name1, name3, 'Nadie']),
          correctAnswer: name2,
          explanation: `El orden muestra a ${name2} ubicado en el centro, entre ${name1} y ${name3}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ubicación Intermedia',
        };
      } else if (sub === 1) {
        const items = randChoice([
          ['cuaderno', 'lápiz', 'goma'],
          ['regla', 'tijera', 'pegamento'],
          ['libro', 'estuche', 'sacapuntas'],
          ['manzana', 'plátano', 'naranja'],
          ['auto rojo', 'camión azul', 'tren verde'],
        ]);
        const askRight = absV % 8 < 4;
        const ans = askRight ? items[2] : items[0];
        return {
          id: qId,
          prompt: `Sobre la mesa están ordenados de izquierda a derecha: ${items[0]}, ${items[1]} y ${items[2]}. ¿Qué objeto está a la ${askRight ? 'DERECHA' : 'IZQUIERDA'} de ${items[1]}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [items[1], askRight ? items[0] : items[2], 'Encima de todos']),
          correctAnswer: ans,
          explanation: `De izquierda a derecha: ${items[0]} está a la izquierda y ${items[2]} a la derecha de ${items[1]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Orden Izquierda-Derecha',
        };
      } else if (sub === 2) {
        const sets = randChoice([
          ['libros', 'cajas', 'pelotas'],
          ['peluches', 'juegos de mesa', 'patines'],
          ['tazas', 'platos', 'ollas'],
          ['cuadernos', 'carpetas', 'archivadores'],
        ]);
        const askAbove = absV % 2 === 0;
        const ans = askAbove ? sets[0] : sets[2];
        return {
          id: qId,
          prompt: `${name1} ordenó un estante de 3 pisos: arriba puso ${sets[0]}, al medio ${sets[1]} y abajo ${sets[2]}. ¿Qué quedó ${askAbove ? 'ARRIBA' : 'DEBAJO'} de ${sets[1]}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [sets[1], askAbove ? sets[2] : sets[0], 'Nada']),
          correctAnswer: ans,
          explanation: `${sets[0]} está arriba y ${sets[2]} está debajo de ${sets[1]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Niveles Verticales',
        };
      } else {
        const betweenCount = randInt(1, 3);
        const totalKids = betweenCount + 2;
        return {
          id: qId,
          prompt: `En una fila de ${totalKids} niños, ${name1} está primero y ${name2} está último. ¿Cuántos compañeros hay ENTRE ${name1} y ${name2}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(betweenCount),
          explanation: `Quitando al primero y al último de ${totalKids}: ${totalKids} − 2 = ${betweenCount}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Posiciones en Fila',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const items = randChoice([
          ['puerta', 'estante de cuentos'],
          ['pizarra', 'ventana del patio'],
          ['escritorio', 'casillero'],
          ['entrada', 'rincón de arte'],
        ]);
        const dir = absV % 2 === 0 ? 'izquierda' : 'derecha';
        const opp = dir === 'izquierda' ? 'derecha' : 'izquierda';
        return {
          id: qId,
          prompt: `${name1} camina hacia ${items[0]} y ve ${items[1]} a su ${dir}. Si ${name1} se da media vuelta mirando hacia atrás, ¿a qué lado suyo queda ahora ${items[1]}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`A su ${opp}`, [`A su ${dir}`, 'Encima del techo', 'Debajo de sus pies']),
          correctAnswer: `A su ${opp}`,
          explanation: `Al darse media vuelta (cambiar de dirección), lo que estaba a la ${dir} pasa a quedar a la ${opp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Cambio de Referencia',
        };
      } else if (sub === 1) {
        const askPos = absV % 2 === 0 ? 2 : 3;
        const target = askPos === 2 ? name2 : name3;
        return {
          id: qId,
          prompt: `En una fila de 4 niños: ${name1} está primero, luego ${name2}, después ${name3} y al final ${name4}. ¿Quién está ${askPos === 2 ? `detrás de ${name1} y delante de ${name3}` : `detrás de ${name2} y delante de ${name4}`}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(target, [name1, name2, name3, name4]),
          correctAnswer: target,
          explanation: `El orden es ${name1} → ${name2} → ${name3} → ${name4}, por lo que corresponde a ${target}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Orden en Fila',
        };
      } else if (sub === 2) {
        const dirWord = randChoice(['izquierda', 'derecha']);
        const steps = randInt(2, 5);
        return {
          id: qId,
          prompt: `En un tablero de casillas numeradas del 1 al 10, una ficha está en el 5. Si mueve ${steps} casilla${steps > 1 ? 's' : ''} hacia la ${dirWord} (${dirWord === 'derecha' ? 'sumando' : 'restando'}), ¿a qué casilla llega?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(dirWord === 'derecha' ? 5 + steps : 5 - steps),
          explanation: `${dirWord === 'derecha' ? `5 + ${steps} = ${5 + steps}` : `5 − ${steps} = ${5 - steps}`}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Movimientos en Recta',
        };
      } else {
        const objs = randChoice([
          ['el reloj', 'la ventana', 'la puerta'],
          ['el cuadro', 'el mapa', 'el calendario'],
          ['la planta', 'la lámpara', 'el libro'],
        ]);
        return {
          id: qId,
          prompt: `En una pared, ${objs[0]} está arriba de ${objs[1]}, y ${objs[1]} está arriba de ${objs[2]}. ¿Cuál de los tres objetos está MÁS ABAJO?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(objs[2], [objs[0], objs[1], 'Están todos a igual altura']),
          correctAnswer: objs[2],
          explanation: `De arriba hacia abajo el orden es ${objs[0]} → ${objs[1]} → ${objs[2]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Transitividad Espacial',
        };
      }
    }
  },

  '1_basico::OA 14': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const items3D = [
        { q: '¿Qué figura 3D tiene la misma forma que una pelota de fútbol o una naranja?', ans: 'Esfera', opts: ['Cubo', 'Cilindro', 'Cono'] },
        { q: '¿Qué figura 3D se parece a un dado de juego o una caja cuadrada?', ans: 'Cubo', opts: ['Esfera', 'Cono', 'Cilindro'] },
        { q: '¿Qué figura 3D tiene la forma de un tarro de leche o una pila AA?', ans: 'Cilindro', opts: ['Cubo', 'Esfera', 'Cono'] },
        { q: '¿Qué figura 3D se parece a un gorro de cumpleaños o un cono de helado?', ans: 'Cono', opts: ['Cilindro', 'Cubo', 'Esfera'] },
      ];
      const items2D = [
        { q: '¿Qué figura 2D plana tiene 3 lados rectos y 3 puntas (vértices)?', ans: 'Triángulo', opts: ['Círculo', 'Cuadrado', 'Rectángulo'] },
        { q: '¿Qué figura 2D tiene su borde completamente redondo sin puntas?', ans: 'Círculo', opts: ['Triángulo', 'Cuadrado', 'Rectángulo'] },
        { q: '¿Qué figura 2D tiene 4 lados rectos todos de igual longitud?', ans: 'Cuadrado', opts: ['Triángulo', 'Círculo', 'Óvalo'] },
        { q: '¿Qué figura 2D se parece a la forma de una puerta o la pizarra (4 lados, dos largos y dos más cortos)?', ans: 'Rectángulo', opts: ['Triángulo', 'Círculo', 'Pentágono'] },
      ];
      const sub = absV % 3;
      if (sub === 0) {
        const it = items3D[Math.floor(absV / 3) % items3D.length];
        return {
          id: qId,
          prompt: `${name} observa objetos de su sala: ${it.q}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(it.ans, it.opts),
          correctAnswer: it.ans,
          explanation: `La forma tridimensional descrita corresponde a ${it.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Cuerpos 3D del Entorno',
        };
      }
      if (sub === 1) {
        const it = items2D[Math.floor(absV / 3) % items2D.length];
        return {
          id: qId,
          prompt: `Observando láminas geométricas planas, ${it.q.charAt(0).toLowerCase() + it.q.slice(1)}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(it.ans, it.opts),
          correctAnswer: it.ans,
          explanation: `La figura plana descrita corresponde a ${it.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Figuras 2D Planas',
        };
      }
      const shapeData = randChoice([
        { q: 'un triángulo', sides: 3, shape: 'triangulo' },
        { q: 'un cuadrado', sides: 4, shape: 'cuadrado' },
        { q: 'un rectángulo', sides: 4, shape: 'rectangulo' },
        { q: 'un círculo', sides: 0, shape: 'circulo' },
      ]);
      const mult = randInt(2, 5);
      return {
        id: qId,
        prompt: `${name} dibujó ${mult} figuras iguales: cada una es ${shapeData.q}. ¿Cuántos lados rectos tiene UNA de esas figuras?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(shapeData.sides),
        explanation: `Un ${shapeData.q.replace('un ', '')} tiene ${shapeData.sides} lados rectos.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Lados de Figuras 2D',
      };
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const stamps = [
          { body: 'un cubo', trace: 'Un cuadrado', opts: ['Un círculo', 'Un triángulo', 'Una esfera'] },
          { body: 'un cilindro parado sobre su base', trace: 'Un círculo', opts: ['Un cuadrado', 'Un triángulo', 'Un rectángulo'] },
          { body: 'una caja rectangular (paralelepípedo) por su cara larga', trace: 'Un rectángulo', opts: ['Un círculo', 'Un triángulo', 'Un cono'] },
          { body: 'una pirámide de base cuadrada apoyada en un lado lateral', trace: 'Un triángulo', opts: ['Un círculo', 'Un cilindro', 'Un óvalo'] },
          { body: 'un cono apoyado por su base plana', trace: 'Un círculo', opts: ['Un cuadrado', 'Un rectángulo', 'Un triángulo'] },
        ];
        const st = stamps[Math.floor(absV / 4) % stamps.length];
        return {
          id: qId,
          prompt: `Si ${name} usa ${st.body} como timbre con témpera y lo marca en una hoja, ¿qué figura 2D queda impresa?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(st.trace, st.opts),
          correctAnswer: st.trace,
          explanation: `La huella plana de ${st.body} corresponde a: ${st.trace}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Huellas de 3D a 2D',
        };
      } else if (sub === 1) {
        const pairs = [
          { obj: 'una lata de bebida', ans: 'Cilindro', opts: ['Cubo', 'Esfera', 'Cono'] },
          { obj: 'una bolita de vidrio (canica)', ans: 'Esfera', opts: ['Cilindro', 'Cubo', 'Cono'] },
          { obj: 'un cubo Rubik', ans: 'Cubo', opts: ['Cilindro', 'Cono', 'Esfera'] },
          { obj: 'un embudo o gorro de fiesta', ans: 'Cono', opts: ['Cilindro', 'Cubo', 'Esfera'] },
          { obj: 'una caja de leche', ans: 'Paralelepípedo', opts: ['Esfera', 'Cono', 'Cilindro'] },
        ];
        const p = pairs[Math.floor(absV / 4) % pairs.length];
        return {
          id: qId,
          prompt: `¿A qué figura 3D se asemeja "${p.obj}" que encontró ${name}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(p.ans, p.opts),
          correctAnswer: p.ans,
          explanation: `Por su forma tridimensional, "${p.obj}" se asemeja a un ${p.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Objetos y Cuerpos 3D',
        };
      } else if (sub === 2) {
        const count = randInt(2, 6);
        const isTri = absV % 8 < 4;
        const perShape = isTri ? 3 : 4;
        return {
          id: qId,
          prompt: `${name} recortó ${count} ${isTri ? 'triángulos' : 'cuadrados'} de cartulina. ¿Cuántos lados rectos tienen en total entre todas las figuras?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(count * perShape),
          explanation: `${count} figuras × ${perShape} lados = ${count * perShape} lados.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo en Figuras 2D',
        };
      } else {
        const isFlat = absV % 2 === 0;
        const target = isFlat ? randChoice(['Cuadrado', 'Triángulo', 'Círculo', 'Rectángulo']) : randChoice(['Cubo', 'Esfera', 'Cilindro', 'Cono']);
        const wrong = isFlat ? ['Cubo', 'Esfera', 'Cilindro'] : ['Cuadrado', 'Triángulo', 'Rectángulo'];
        return {
          id: qId,
          prompt: `¿Cuál de los siguientes nombres corresponde a una figura ${isFlat ? '2D (plana, sin volumen)' : '3D (cuerpo geométrico con volumen)'}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(target, wrong),
          correctAnswer: target,
          explanation: `${target} es una figura ${isFlat ? '2D plana' : '3D con volumen'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Diferenciar 2D y 3D',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const rollQ = randChoice([
          { q: 'puede rodar por una rampa Y además tiene dos caras planas circulares', ans: 'Cilindro', opts: ['Cubo', 'Paralelepípedo', 'Cuadrado'] },
          { q: 'rueda en cualquier dirección y NO tiene caras planas', ans: 'Esfera', opts: ['Cubo', 'Cilindro', 'Cono'] },
          { q: 'puede rodar si se acuesta de lado y tiene 1 punta o cúspide y 1 base circular', ans: 'Cono', opts: ['Cubo', 'Esfera', 'Rectángulo'] },
          { q: 'NO puede rodar porque todas sus 6 caras son planas y cuadradas', ans: 'Cubo', opts: ['Cilindro', 'Esfera', 'Cono'] },
        ]);
        return {
          id: qId,
          prompt: `${name} investiga qué cuerpos ruedan: ¿qué figura 3D ${rollQ.q}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(rollQ.ans, rollQ.opts),
          correctAnswer: rollQ.ans,
          explanation: `Por sus superficies curvas/planas, la descripción corresponde a ${rollQ.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Rodar y Deslizar',
        };
      } else if (sub === 1) {
        const triC = randInt(1, 3);
        const sqC = randInt(1, 3);
        return {
          id: qId,
          prompt: `${name} construyó una casita pegando ${triC} triángulo${triC > 1 ? 's' : ''} y ${sqC} cuadrado${sqC > 1 ? 's' : ''} por separado. ¿Cuántas puntas (vértices) tenían todas las piezas antes de pegarlas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(triC * 3 + sqC * 4),
          explanation: `${triC} × 3 + ${sqC} × 4 = ${triC * 3 + sqC * 4} vértices.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Composición de Figuras 2D',
        };
      } else if (sub === 2) {
        const total = randInt(6, 12);
        const flat = randInt(2, total - 2);
        return {
          id: qId,
          prompt: `En la caja de geometría del salón hay ${total} cuerpos 3D en total. Si ${flat} son cubos o cajas que solo se deslizan, y el resto pueden rodar, ¿cuántos cuerpos pueden rodar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(total - flat),
          explanation: `${total} − ${flat} = ${total - flat} cuerpos que ruedan.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Clasificación 3D',
        };
      } else {
        const faceCount = absV % 2 === 0 ? 6 : 2;
        const body = faceCount === 6 ? 'un cubo' : 'un cilindro';
        return {
          id: qId,
          prompt: `¿Cuántas caras planas tiene ${body} en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(faceCount),
          explanation: `${body} tiene exactamente ${faceCount} caras planas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Caras Planas',
        };
      }
    }
  },

  '1_basico::OA 15': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const straightCases = [
        { q: 'los lados de un triángulo o un cuadrado', ans: 'Líneas rectas', opts: ['Líneas curvas', 'Líneas en espiral', 'Círculos'], exp: 'Los lados de cuadrados y triángulos son líneas rectas.' },
        { q: 'un trazo dibujado siguiendo el borde de una regla escolar', ans: 'Línea recta', opts: ['Línea curva', 'Onda', 'Espiral'], exp: 'La regla sirve para trazar líneas rectas.' },
        { q: 'el borde de una hoja rectangular de cuaderno', ans: 'Líneas rectas', opts: ['Líneas curvas', 'Líneas circulares', 'Arcos'], exp: 'Todos los bordes de un cuaderno son líneas rectas.' },
        { q: 'el trayecto estirado de una cuerda tensa entre dos postes', ans: 'Línea recta', opts: ['Línea curva', 'Círculo', 'Línea ondulada'], exp: 'Una cuerda bien tensada representa una línea recta.' },
      ];
      const curvedCases = [
        { q: 'el borde redondo de una moneda o un plato', ans: 'Línea curva', opts: ['Línea recta', 'Cuatro líneas rectas', 'Línea en zigzag'], exp: 'Un círculo tiene borde curvo.' },
        { q: 'las olas del mar o la forma de una letra "S"', ans: 'Líneas curvas', opts: ['Líneas rectas', 'Triángulos', 'Cuadrados'], exp: 'Las olas y la letra S cambian suavemente de dirección formando líneas curvas.' },
        { q: 'un aro o la rueda de una bicicleta', ans: 'Línea curva', opts: ['Línea recta', 'Línea quebrada recta', 'Cuatro segmentos rectos'], exp: 'El contorno de una rueda es una línea curva cerrada.' },
        { q: 'la forma de una sonrisa o un arco iris dibujado en papel', ans: 'Línea curva', opts: ['Línea recta', 'Un cuadrado', 'Dos rectas'], exp: 'Un arco cambia continuamente de dirección formando una línea curva.' },
      ];
      const sub = absV % 3;
      if (sub === 0) {
        const c = straightCases[Math.floor(absV / 3) % straightCases.length];
        return {
          id: qId,
          prompt: `${name} observa ${c.q}. ¿Qué tipo de línea representan?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(c.ans, c.opts),
          correctAnswer: c.ans,
          explanation: c.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reconocer Líneas Rectas',
        };
      }
      if (sub === 1) {
        const c = curvedCases[Math.floor(absV / 3) % curvedCases.length];
        return {
          id: qId,
          prompt: `Si repasas con tu dedo ${c.q}, ¿qué tipo de línea recorres?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(c.ans, c.opts),
          correctAnswer: c.ans,
          explanation: c.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reconocer Líneas Curvas',
        };
      }
      const straightCount = randInt(2, 7);
      const curveCount = randInt(2, 6);
      const askS = absV % 6 < 3;
      return {
        id: qId,
        prompt: `${name} dibujó en su cuaderno ${straightCount} líneas rectas y ${curveCount} líneas curvas. ¿Cuántas líneas ${askS ? 'RECTAS' : 'CURVAS'} dibujó?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(askS ? straightCount : curveCount),
        explanation: `El enunciado indica directamente ${askS ? straightCount : curveCount} líneas ${askS ? 'rectas' : 'curvas'}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Conteo de Líneas Rectas y Curvas',
      };
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const fig = randChoice([
          { n: 'un triángulo', r: 3, c: 0 },
          { n: 'un cuadrado', r: 4, c: 0 },
          { n: 'un rectángulo', r: 4, c: 0 },
          { n: 'un círculo', r: 0, c: 1 },
          { n: 'dos triángulos separados', r: 6, c: 0 },
          { n: 'dos cuadrados separados', r: 8, c: 0 },
        ]);
        return {
          id: qId,
          prompt: `Si ${name} repasa todo el contorno de ${fig.n} con lápiz rojo, ¿cuántas líneas RECTAS trazará?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(fig.r),
          explanation: `${fig.n} está formado por ${fig.r} líneas rectas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Líneas Rectas en Figuras',
        };
      } else if (sub === 1) {
        const letters = [
          { l: 'A', ans: 'Solo líneas rectas', opts: ['Solo líneas curvas', 'Líneas rectas y curvas', 'Ninguna línea'] },
          { l: 'O', ans: 'Solo línea curva', opts: ['Solo líneas rectas', 'Líneas rectas y curvas', 'Cuatro líneas rectas'] },
          { l: 'D', ans: 'Línea recta y línea curva', opts: ['Solo líneas rectas', 'Solo líneas curvas', 'Solo puntos'] },
          { l: 'B', ans: 'Línea recta y líneas curvas', opts: ['Solo líneas rectas', 'Solo líneas curvas', 'Tres líneas rectas'] },
          { l: 'E', ans: 'Solo líneas rectas', opts: ['Solo línea curva', 'Rectas y curvas', 'Una línea circular'] },
          { l: 'P', ans: 'Línea recta y línea curva', opts: ['Solo líneas rectas', 'Solo líneas curvas', 'Cuatro rectas'] },
        ];
        const lt = letters[Math.floor(absV / 4) % letters.length];
        return {
          id: qId,
          prompt: `${name} escribió la letra mayúscula de imprenta "${lt.l}". ¿Qué tipo de líneas usó para dibujarla?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(lt.ans, lt.opts),
          correctAnswer: lt.ans,
          explanation: `La forma de "${lt.l}" se traza con: ${lt.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Líneas en Letras',
        };
      } else if (sub === 2) {
        const rectas = randInt(3, 8);
        const curvas = randInt(2, 7);
        return {
          id: qId,
          prompt: `En un dibujo libre de ${name} hay ${rectas} líneas rectas y ${curvas} líneas curvas. ¿Cuántas líneas dibujó en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(rectas + curvas),
          explanation: `${rectas} + ${curvas} = ${rectas + curvas} líneas en total.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo de Líneas',
        };
      } else {
        const openClosed = randChoice([
          { q: 'una letra "C" dibujada en el cuaderno sin cerrar', ans: 'Línea curva abierta', opts: ['Línea curva cerrada', 'Línea recta cerrada', 'Cuatro líneas rectas'] },
          { q: 'un anillo completo (círculo cerrado)', ans: 'Línea curva cerrada', opts: ['Línea curva abierta', 'Línea recta abierta', 'Tres líneas rectas'] },
          { q: 'una letra "L" formada por dos trazos con regla', ans: 'Líneas rectas abiertas', opts: ['Línea curva cerrada', 'Línea curva abierta', 'Un círculo'] },
        ]);
        return {
          id: qId,
          prompt: `Observa ${openClosed.q}. ¿Cómo se describe ese trazo?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(openClosed.ans, openClosed.opts),
          correctAnswer: openClosed.ans,
          explanation: `Corresponde a ${openClosed.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Líneas Abiertas y Cerradas',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const nRect = randInt(2, 5);
        const nCirc = randInt(1, 4);
        return {
          id: qId,
          prompt: `${name} armó un trencito dibujando ${nRect} cuadrados (4 líneas rectas cada uno) y ${nCirc} ruedas circulares. ¿Cuántas líneas RECTAS hay en los ${nRect} cuadrados?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(nRect * 4),
          explanation: `Cada cuadrado aporta 4 líneas rectas (las ruedas son curvas): ${nRect} × 4 = ${nRect * 4}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Análisis de Dibujos',
        };
      } else if (sub === 1) {
        const totalLines = randInt(8, 16);
        const straight = randInt(3, totalLines - 3);
        return {
          id: qId,
          prompt: `En un cartel escolar hecho por ${name} se contaron ${totalLines} líneas en total. Si ${straight} son líneas rectas, ¿cuántas son líneas curvas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(totalLines - straight),
          explanation: `${totalLines} − ${straight} = ${totalLines - straight} líneas curvas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema de Conteo',
        };
      } else if (sub === 2) {
        const digit = randChoice([
          { d: '1', ans: 'Solo líneas rectas', opts: ['Solo líneas curvas', 'Línea recta y curva', 'Dos círculos'] },
          { d: '3', ans: 'Líneas curvas', opts: ['Solo líneas rectas', 'Cuatro segmentos rectos', 'Un triángulo'] },
          { d: '4', ans: 'Solo líneas rectas', opts: ['Solo líneas curvas', 'Dos líneas curvas', 'Un óvalo'] },
          { d: '7', ans: 'Solo líneas rectas', opts: ['Solo líneas curvas', 'Una espiral', 'Tres círculos'] },
          { d: '8', ans: 'Líneas curvas', opts: ['Solo líneas rectas', 'Cuatro líneas rectas', 'Cinco lados rectos'] },
        ]);
        return {
          id: qId,
          prompt: `¿Qué tipo de líneas forman el número "${digit.d}" escrito con trazos simples?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(digit.ans, digit.opts),
          correctAnswer: digit.ans,
          explanation: `El trazo del "${digit.d}" utiliza ${digit.ans.toLowerCase()}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Números y Líneas',
        };
      } else {
        const tri = randInt(2, 4);
        const sq = randInt(1, 3);
        return {
          id: qId,
          prompt: `Si dibujas ${tri} triángulos y ${sq} rectángulo${sq > 1 ? 's' : ''} separados, ¿cuántas líneas rectas trazaste en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(tri * 3 + sq * 4),
          explanation: `${tri} × 3 + ${sq} × 4 = ${tri * 3 + sq * 4} líneas rectas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conteo Combinado',
        };
      }
    }
  },

  // =========================================================
  // 2° BÁSICO GEOMETRÍA: OA 14, OA 15, OA 16
  // =========================================================
  '2_basico::OA 14': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name1 = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const name2 = CHILEAN_NAMES[(absV + 7) % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const pair = randChoice([
          ['su mochila', 'la ventana', 'izquierda', 'derecha'],
          ['su estuche', 'la puerta', 'izquierda', 'derecha'],
          ['el estante', 'el escritorio', 'derecha', 'izquierda'],
          ['el basurero', 'el casillero', 'izquierda', 'derecha'],
        ]);
        const askFirst = absV % 6 < 3;
        return {
          id: qId,
          prompt: `${name1} mira hacia el pizarrón. ${pair[0]} está a su ${pair[2]} y ${pair[1]} a su ${pair[3]}. ¿Hacia qué lado debe mirar para ver ${askFirst ? pair[0] : pair[1]}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Hacia su ${askFirst ? pair[2] : pair[3]}`, [
            `Hacia su ${askFirst ? pair[3] : pair[2]}`,
            'Hacia atrás',
            'Hacia el techo',
          ]),
          correctAnswer: `Hacia su ${askFirst ? pair[2] : pair[3]}`,
          explanation: `Según la ubicación dada desde ${name1}, queda hacia su ${askFirst ? pair[2] : pair[3]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Izquierda y Derecha',
        };
      } else if (sub === 1) {
        const pair = randChoice([
          ['el basurero', 'la puerta', 'la mesa del profesor', 'el pizarrón'],
          ['el reloj', 'la ventana', 'el estante', 'la biblioteca'],
          ['la planta', 'el pasillo', 'la silla', 'el escritorio'],
        ]);
        return {
          id: qId,
          prompt: `En la sala de ${name1}, ${pair[0]} está DETRÁS de ${pair[1]} y ${pair[2]} está DELANTE de ${pair[3]}. ¿Qué objeto está detrás de ${pair[1]}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(pair[0], [pair[2], pair[3], pair[1]]),
          correctAnswer: pair[0],
          explanation: `${pair[0]} está detrás de ${pair[1]}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Delante y Detrás',
        };
      } else {
        const steps = randInt(3, 9);
        const side = absV % 2 === 0 ? 'a la derecha' : 'a la izquierda';
        return {
          id: qId,
          prompt: `En la recta del patio, ${name1} está en la marca 10 y camina ${steps} pasos ${side} (${side.includes('derecha') ? 'aumentando' : 'disminuyendo'}). ¿A qué marca llega?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(side.includes('derecha') ? 10 + steps : 10 - steps),
          explanation: `${side.includes('derecha') ? `10 + ${steps} = ${10 + steps}` : `10 − ${steps} = ${10 - steps}`}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Trayectoria Directa',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const pA = randInt(2, 7);
        const pB = randInt(2, 7);
        return {
          id: qId,
          prompt: `En el plano del patio, ${name1} camina ${pA} pasos adelante y luego gira a la derecha para caminar ${pB} pasos más. ¿Cuántos pasos caminó en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(pA + pB),
          explanation: `${pA} + ${pB} = ${pA + pB} pasos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Trayectorias en el Plano',
        };
      } else if (sub === 1) {
        const colNames = ['A', 'B', 'C', 'D'];
        const c = randInt(0, 2);
        const r = randInt(1, 3);
        const moveR = randInt(1, 3 - c);
        const ansCol = colNames[c + moveR];
        return {
          id: qId,
          prompt: `En una cuadrícula simple, el tesoro está en la columna ${colNames[c]}, fila ${r}. Si avanzas ${moveR} casilla${moveR > 1 ? 's' : ''} a la derecha, ¿en qué columna quedas?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ansCol, colNames.filter(x => x !== ansCol)),
          correctAnswer: ansCol,
          explanation: `Avanzando ${moveR} columnas a la derecha desde ${colNames[c]} llegas a ${ansCol}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Cuadrícula Simple',
        };
      } else {
        const up = randInt(3, 8);
        const back = randInt(1, up - 1);
        return {
          id: qId,
          prompt: `${name1} sube ${up} escalones en la escalera de la escuela y luego baja ${back} para recoger un lápiz. ¿A qué altura de escalón quedó?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(up - back),
          explanation: `${up} − ${back} = ${up - back} escalones desde el suelo.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Desplazamientos Verticales',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const hand = absV % 8 < 4 ? 'derecha' : 'izquierda';
        const opp = hand === 'derecha' ? 'izquierda' : 'derecha';
        return {
          id: qId,
          prompt: `${name1} y ${name2} están parados frente a frente. Si ${name1} levanta su mano ${hand.toUpperCase()}, desde el punto de vista de ${name2}, ¿hacia qué lado de ${name2} queda esa mano?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Hacia la ${opp} de ${name2}`, [
            `Hacia la ${hand} de ${name2}`,
            'Hacia atrás de ambos',
            'Hacia el suelo',
          ]),
          correctAnswer: `Hacia la ${opp} de ${name2}`,
          explanation: `Al estar frente a frente, la ${hand} de uno coincide con la ${opp} del otro.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Perspectiva Frente a Frente',
        };
      } else if (sub === 1) {
        const a = randInt(3, 8);
        const b = randInt(2, 6);
        const totalIdaVuelta = (a + b) * 2;
        return {
          id: qId,
          prompt: `Para ir de su pupitre a la pizarra, ${name1} camina ${a} pasos al frente y ${b} a la derecha. ¿Cuántos pasos da en un viaje de IDA Y VUELTA por el mismo recorrido?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(totalIdaVuelta),
          explanation: `Ida: ${a} + ${b} = ${a + b}. Ida y vuelta: ${a + b} × 2 = ${totalIdaVuelta} pasos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Recorridos Ida y Vuelta',
        };
      } else if (sub === 2) {
        const start = randInt(2, 6);
        const right = randInt(4, 9);
        const left = randInt(1, 3);
        const pos = start + right - left;
        return {
          id: qId,
          prompt: `En un tablero numerado desde el 1, ${name1} pone su ficha en la casilla ${start}. Avanza ${right} a la derecha y luego retrocede ${left} a la izquierda. ¿En qué número termina?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(pos),
          explanation: `${start} + ${right} − ${left} = ${pos}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Posición Final',
        };
      } else {
        const side = absV % 2 === 0 ? 'izquierda' : 'derecha';
        const opp = side === 'izquierda' ? 'derecha' : 'izquierda';
        const obj = randChoice(['la mesa del profesor', 'la puerta', 'el diario mural', 'el armario']);
        return {
          id: qId,
          prompt: `Mirando al norte (pizarrón), ${obj} está a la ${side} de ${name1}. Si ${name1} se sienta de espaldas al pizarrón mirando al sur, ¿a qué lado suyo queda ahora ${obj}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`A su ${opp}`, [`A su ${side}`, 'Justo delante suyo', 'Encima suyo']),
          correctAnswer: `A su ${opp}`,
          explanation: `Al girar media vuelta cambia el referente: la ${side} pasa a ser su ${opp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Referente Invertido',
        };
      }
    }
  },

  '2_basico::OA 15': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 4;
      const figs = [
        { n: 'triángulo', l: 3, vert: 3 },
        { n: 'cuadrado', l: 4, vert: 4 },
        { n: 'rectángulo', l: 4, vert: 4 },
        { n: 'círculo', l: 0, vert: 0 },
      ];
      const fg = figs[Math.floor(absV / 4) % figs.length];
      if (sub === 0) {
        return {
          id: qId,
          prompt: `¿Cuántos LADOS tiene un ${fg.n}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(fg.l),
          explanation: `Un ${fg.n} tiene ${fg.l} lados rectos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lados de Figuras 2D',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `¿Cuántos VÉRTICES (esquinas) tiene un ${fg.n}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(fg.vert),
          explanation: `Un ${fg.n} tiene ${fg.vert} vértices.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Vértices de Figuras 2D',
        };
      } else if (sub === 2) {
        const count = randInt(2, 5);
        const fPick = randChoice([
          { n: 'triángulo', l: 3 },
          { n: 'cuadrado', l: 4 },
          { n: 'rectángulo', l: 4 },
        ]);
        return {
          id: qId,
          prompt: `${name} pegó ${count} ${fPick.n}s separados en su cuaderno. ¿Cuántos lados rectos tienen EN TOTAL?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(count * fPick.l),
          explanation: `${count} × ${fPick.l} = ${count * fPick.l} lados.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Suma de Lados',
        };
      } else {
        const riddles = [
          { q: 'Tengo 3 lados rectos y 3 vértices. ¿Qué figura 2D soy?', ans: 'Triángulo', opts: ['Cuadrado', 'Círculo', 'Rectángulo'] },
          { q: 'Tengo 4 lados iguales y 4 vértices. ¿Qué figura 2D soy?', ans: 'Cuadrado', opts: ['Triángulo', 'Círculo', 'Óvalo'] },
          { q: 'Tengo 4 lados rectos, dos más largos y dos más cortos iguales entre sí. ¿Qué figura 2D soy?', ans: 'Rectángulo', opts: ['Triángulo', 'Círculo', 'Cubo'] },
          { q: 'No tengo vértices ni lados rectos, mi borde es curvo. ¿Qué figura 2D soy?', ans: 'Círculo', opts: ['Cuadrado', 'Triángulo', 'Rectángulo'] },
        ];
        const rd = riddles[Math.floor(absV / 4) % riddles.length];
        return {
          id: qId,
          prompt: rd.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(rd.ans, rd.opts),
          correctAnswer: rd.ans,
          explanation: `La adivinanza describe un ${rd.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Identificación 2D',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const items = [
          { q: '¿Cuál es la diferencia entre un cuadrado y un rectángulo no cuadrado?', ans: 'El cuadrado tiene sus 4 lados iguales; el rectángulo tiene lados opuestos iguales', opts: ['El cuadrado tiene 3 lados y el rectángulo 4', 'El rectángulo no tiene vértices', 'El cuadrado tiene lados curvos'] },
          { q: '¿En qué se parecen un cuadrado y un rectángulo?', ans: 'Ambos tienen 4 lados rectos y 4 vértices en ángulo recto', opts: ['Ambos tienen 3 lados', 'Ambos tienen borde curvo', 'Ninguno tiene vértices'] },
          { q: '¿En qué se diferencia un triángulo de un rectángulo?', ans: 'El triángulo tiene 3 lados y 3 vértices; el rectángulo tiene 4 lados y 4 vértices', opts: ['El triángulo tiene borde curvo', 'El rectángulo tiene 5 lados', 'Ambos tienen 6 vértices'] },
          { q: '¿Qué figura 2D NO tiene ningún vértice ni lados rectos?', ans: 'El círculo', opts: ['El triángulo', 'El cuadrado', 'El rectángulo'] },
        ];
        const it = items[Math.floor(absV / 4) % items.length];
        return {
          id: qId,
          prompt: `${name} compara figuras: ${it.q}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(it.ans, it.opts),
          correctAnswer: it.ans,
          explanation: it.ans + '.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación de Figuras 2D',
        };
      } else if (sub === 1) {
        const side = randInt(3, 12);
        return {
          id: qId,
          prompt: `${name} construyó un cuadrado con palitos de helado y uno de sus lados mide ${side} cm. ¿Cuánto mide cualquiera de los otros 3 lados (en cm)?`,
          visualType: 'geometry_shape',
          visualData: { shape: 'cuadrado', side, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(side),
          explanation: `Un cuadrado tiene sus 4 lados de igual medida, así que cada lado mide ${side} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Propiedad del Cuadrado',
        };
      } else if (sub === 2) {
        const largo = randInt(7, 15);
        const ancho = randInt(3, 6);
        const askLargo = absV % 8 < 4;
        return {
          id: qId,
          prompt: `Un rectángulo mide ${largo} cm de largo y ${ancho} cm de ancho. ¿Cuánto mide el lado OPUESTO al ${askLargo ? `largo de ${largo} cm` : `ancho de ${ancho} cm`} (en cm)?`,
          visualType: 'geometry_shape',
          visualData: { shape: 'rectangulo', width: largo, height: ancho, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(askLargo ? largo : ancho),
          explanation: `En todo rectángulo los lados opuestos son iguales: mide ${askLargo ? largo : ancho} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Lados Opuestos del Rectángulo',
        };
      } else {
        const tri = randInt(2, 5);
        const sq = randInt(2, 5);
        return {
          id: qId,
          prompt: `${name} dibujó ${tri} triángulo${tri > 1 ? 's' : ''} y ${sq} cuadrado${sq > 1 ? 's' : ''}. ¿Cuántos vértices dibujó en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(tri * 3 + sq * 4),
          explanation: `${tri}×3 + ${sq}×4 = ${tri * 3 + sq * 4} vértices.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo Total de Vértices',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const count = randInt(2, 9);
        const isTri = absV % 8 < 4;
        const sides = isTri ? 3 : 4;
        return {
          id: qId,
          prompt: `Si ${name} dibuja ${count} ${isTri ? 'triángulos' : 'cuadrados'} separados sin que se toquen, ¿cuántos vértices habrá en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(count * sides),
          explanation: `${count} × ${sides} = ${count * sides} vértices.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conteo de Elementos 2D',
        };
      } else if (sub === 1) {
        const nRect = randInt(2, 6);
        const nCirc = randInt(2, 5);
        const totalLados = nRect * 4;
        return {
          id: qId,
          prompt: `${name} recortó ${nRect} rectángulos y ${nCirc} círculos para un collage. ¿Cuántos lados RECTOS tienen todas estas piezas juntas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(totalLados),
          explanation: `Solo los rectángulos tienen lados rectos (4 cada uno; los círculos tienen 0): ${nRect} × 4 = ${totalLados}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Clasificación de Bordes',
        };
      } else if (sub === 2) {
        const palitos = randChoice([12, 16, 20, 24, 28, 32]);
        const makeTri = absV % 3 === 0 && palitos % 3 === 0;
        const per = makeTri ? 3 : 4;
        return {
          id: qId,
          prompt: `${name} tiene ${palitos} fósforos iguales y arma ${makeTri ? 'triángulos' : 'cuadrados'} separados usando todos los fósforos. ¿Cuántas figuras logró armar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(palitos / per),
          explanation: `${palitos} ÷ ${per} = ${palitos / per} figuras.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Formación de Figuras',
        };
      } else {
        const lSide = randInt(3, 8);
        return {
          id: qId,
          prompt: `Si cortas un cuadrado de cartulina justo por una línea diagonal de esquina a esquina, ¿qué dos figuras 2D iguales obtienes?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`Dos triángulos iguales (con ${lSide} cm de cateto)`, [
            'Dos círculos iguales',
            'Dos cuadrados más pequeños',
            'Un círculo y un cubo',
          ]),
          correctAnswer: `Dos triángulos iguales (con ${lSide} cm de cateto)`,
          explanation: 'Al cortar un cuadrado por una diagonal se forman exactamente dos triángulos congruentes.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Descomposición de Figuras',
        };
      }
    }
  },

  '2_basico::OA 16': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 3;
      const bodies = [
        { q: 'una caja de zapatos o un ladrillo', ans: 'Paralelepípedo', opts: ['Esfera', 'Cono', 'Cilindro'], faces: 6, verts: 8, edges: 12 },
        { q: 'un dado o una caja con 6 caras cuadradas iguales', ans: 'Cubo', opts: ['Cono', 'Esfera', 'Cilindro'], faces: 6, verts: 8, edges: 12 },
        { q: 'una pelota que rueda en cualquier dirección', ans: 'Esfera', opts: ['Cubo', 'Paralelepípedo', 'Cono'], faces: 0, verts: 0, edges: 0 },
        { q: 'un tarro de conservas con dos bases redondas', ans: 'Cilindro', opts: ['Cubo', 'Esfera', 'Cono'], faces: 2, verts: 0, edges: 0 },
        { q: 'un gorro de cumpleaños con punta y base redonda', ans: 'Cono', opts: ['Cilindro', 'Cubo', 'Esfera'], faces: 1, verts: 1, edges: 0 },
      ];
      const b = bodies[Math.floor(absV / 3) % bodies.length];
      if (sub === 0) {
        return {
          id: qId,
          prompt: `${name} encontró ${b.q}. ¿A qué figura 3D corresponde?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(b.ans, b.opts),
          correctAnswer: b.ans,
          explanation: `Se asemeja a un/a ${b.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Cuerpos 3D del Entorno',
        };
      } else if (sub === 1) {
        const count = randInt(2, 5);
        const cubeOrBox = absV % 2 === 0 ? 'cubo' : 'paralelepípedo';
        return {
          id: qId,
          prompt: `${name} apiló ${count} bloques con forma de ${cubeOrBox}. ¿Cuántas caras planas tiene UNO de esos bloques?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: 3 + (count % 3), width: 3, height: cubeOrBox === 'cubo' ? 3 + (count % 3) : 2, unit: 'u' },
          questionType: 'numeric',
          correctAnswer: '6',
          explanation: `Todo ${cubeOrBox} tiene exactamente 6 caras planas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Caras de Prismas',
        };
      } else {
        const askFaces = absV % 4 === 0;
        const pick = randChoice([
          { name: 'esfera', f: 0, v: 0 },
          { name: 'cono', f: 1, v: 1 },
          { name: 'cilindro', f: 2, v: 0 },
          { name: 'cubo', f: 6, v: 8 },
        ]);
        return {
          id: qId,
          prompt: `Observa un/a ${pick.name}. ¿Cuántas ${askFaces ? 'CARAS PLANAS' : 'VÉRTICES (esquinas)'} tiene?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(askFaces ? pick.f : pick.v),
          explanation: `Un/a ${pick.name} tiene ${pick.f} cara(s) plana(s) y ${pick.v} vértice(s).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Conteo en 3D',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const n = randInt(2, 6);
        const isCubo = absV % 8 < 4;
        return {
          id: qId,
          prompt: `${name} tiene ${n} ${isCubo ? 'cubos' : 'paralelepípedos'} separados sobre su mesa. ¿Cuántas caras planas hay en total entre todos?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: 4, width: 3, height: isCubo ? 4 : 2, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(n * 6),
          explanation: `Cada uno tiene 6 caras planas: ${n} × 6 = ${n * 6} caras.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo de Caras 3D',
        };
      } else if (sub === 1) {
        const nCil = randInt(2, 7);
        const askCono = absV % 8 >= 4;
        return {
          id: qId,
          prompt: `Si ${name} junta ${nCil} ${askCono ? 'conos cerrados (1 cara plana circular cada uno)' : 'cilindros (2 caras planas circulares cada uno)'}, ¿cuántas caras planas circulares tienen en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(askCono ? nCil : nCil * 2),
          explanation: askCono ? `${nCil} × 1 = ${nCil} caras circulares.` : `${nCil} × 2 = ${nCil * 2} caras circulares.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Bases Circulares',
        };
      } else if (sub === 2) {
        const comparisons = [
          { q: '¿En qué se parecen un cubo y un paralelepípedo?', ans: 'Ambos tienen 6 caras planas, 8 vértices y 12 aristas', opts: ['Ambos tienen bases circulares', 'Ambos ruedan como una esfera', 'Uno tiene 3 caras y el otro 10'] },
          { q: '¿Cuál es la diferencia entre un cubo y un paralelepípedo común?', ans: 'El cubo tiene todas sus 6 caras cuadradas iguales; el paralelepípedo suele tener caras rectangulares', opts: ['El cubo tiene caras circulares', 'El paralelepípedo no tiene vértices', 'El cubo tiene solo 4 caras'] },
          { q: '¿En qué se parecen un cilindro y un cono?', ans: 'Ambos tienen superficie curva (pueden rodar) y caras circulares planas', opts: ['Ambos tienen 6 caras cuadradas', 'Ninguno puede rodar', 'Ambos tienen 8 vértices'] },
          { q: '¿Por qué un cubo tiene aristas y una esfera no?', ans: 'Porque las aristas se forman donde se unen dos caras planas y la esfera es toda curva', opts: ['Porque la esfera es plana', 'Porque el cubo no tiene vértices', 'Porque la esfera tiene 12 aristas escondidas'] },
        ];
        const c = comparisons[Math.floor(absV / 4) % comparisons.length];
        return {
          id: qId,
          prompt: c.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(c.ans, c.opts),
          correctAnswer: c.ans,
          explanation: c.ans + '.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación de Cuerpos 3D',
        };
      } else {
        const verts = randInt(2, 4);
        return {
          id: qId,
          prompt: `Si usas plasticina para hacer bolitas en cada vértice de ${verts} cubos separados (8 vértices por cubo), ¿cuántas bolitas de plasticina necesitas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(verts * 8),
          explanation: `${verts} × 8 = ${verts * 8} vértices en total.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Vértices de Cuerpos 3D',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const cubos = randInt(1, 3);
        const esferas = randInt(2, 5);
        return {
          id: qId,
          prompt: `En una bolsa hay ${cubos} cubo${cubos > 1 ? 's' : ''} y ${esferas} esfera${esferas > 1 ? 's' : ''}. Si cada cubo tiene 8 vértices y la esfera 0, ¿cuántos vértices hay en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(cubos * 8),
          explanation: `Solo los cubos aportan vértices: ${cubos} × 8 = ${cubos * 8}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problemas con 3D',
        };
      } else if (sub === 1) {
        const rollQs = [
          { q: 'tiene 12 aristas rectas y todas sus caras son cuadrados iguales', ans: 'Cubo', opts: ['Cilindro', 'Esfera', 'Cono'] },
          { q: 'no tiene vértices, tiene 2 caras planas circulares y 1 manto curvo', ans: 'Cilindro', opts: ['Cono', 'Cubo', 'Paralelepípedo'] },
          { q: 'tiene 1 sola cara plana circular, 1 superficie curva y 1 vértice (punta)', ans: 'Cono', opts: ['Cilindro', 'Esfera', 'Cubo'] },
          { q: 'no tiene caras planas, ni aristas, ni vértices', ans: 'Esfera', opts: ['Cono', 'Cilindro', 'Cubo'] },
        ];
        const r = rollQs[Math.floor(absV / 4) % rollQs.length];
        return {
          id: qId,
          prompt: `Adivina el cuerpo 3D: "${r.q}". ¿Qué cuerpo geométrico es?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(r.ans, r.opts),
          correctAnswer: r.ans,
          explanation: `Estas propiedades describen exactamente al ${r.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Adivinanzas 3D',
        };
      } else if (sub === 2) {
        const cajas = randInt(2, 5);
        const pFace = cajas * 6;
        return {
          id: qId,
          prompt: `${name} quiere pintar todas las caras de ${cajas} cajas rectangulares (paralelepípedos). ¿Cuántas caras en total debe pintar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(pFace),
          explanation: `Cada caja tiene 6 caras: ${cajas} × 6 = ${pFace} caras.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Caras Totales',
        };
      } else {
        const n = randInt(2, 4);
        return {
          id: qId,
          prompt: `Para armar el esqueleto de ${n} cubo${n > 1 ? 's' : ''} con bombillas (12 aristas por cubo), ¿cuántas bombillas se necesitan en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(n * 12),
          explanation: `${n} × 12 = ${n * 12} aristas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conteo de Aristas',
        };
      }
    }
  },

  // =========================================================
  // 3° BÁSICO GEOMETRÍA: OA 14, OA 15, OA 16, OA 17, OA 18
  // =========================================================
  '3_basico::OA 14': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
    const places = ['la biblioteca', 'el kiosco', 'la cancha', 'la enfermería', 'el gimnasio', 'el casino', 'el jardín', 'la sala de música'];
    if (level === 'facil') {
      const sub = absV % 3;
      const cIdx = randInt(0, 5);
      const row = randInt(1, 6);
      const place = places[absV % places.length];
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En el mapa cuadriculado (columnas A–F y filas 1–6), ${place} está en la columna ${cols[cIdx]} y fila ${row}. ¿Cómo se escribe su coordenada?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${cols[cIdx]}, ${row})`, [`(${row}, ${cols[cIdx]})`, `(${cols[(cIdx + 1) % 6]}, ${row})`, `(${cols[cIdx]}, ${(row % 6) + 1})`]),
          correctAnswer: `(${cols[cIdx]}, ${row})`,
          explanation: `Primero se indica la columna (${cols[cIdx]}) y luego la fila (${row}): (${cols[cIdx]}, ${row}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Coordenadas en Cuadrícula',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `En una cuadrícula de mapa, un punto está anotado como (${cols[cIdx]}, ${row}). ¿En qué número de FILA se ubica?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(row),
          explanation: `El segundo componente del par (${cols[cIdx]}, ${row}) indica la fila: ${row}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Leer Fila en Coordenada',
        };
      } else {
        return {
          id: qId,
          prompt: `Si en un mapa ${place} está ubicado en la casilla (${cols[cIdx]}, ${row}), ¿en qué COLUMNA se encuentra?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(cols[cIdx], cols.filter(x => x !== cols[cIdx]).slice(0, 3)),
          correctAnswer: cols[cIdx],
          explanation: `El primer componente (${cols[cIdx]}) indica la columna.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Leer Columna en Coordenada',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      const startCol = randInt(0, 2);
      const moveR = randInt(1, 3);
      const startRow = randInt(1, 3);
      const moveUp = randInt(1, 3);
      if (sub === 0) {
        const target = `(${cols[startCol + moveR]}, ${startRow + moveUp})`;
        return {
          id: qId,
          prompt: `En una cuadrícula (A–F, 1–6), estás en (${cols[startCol]}, ${startRow}). Avanzando ${moveR} columna(s) a la derecha y ${moveUp} fila(s) arriba, ¿a qué casilla llegas?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            target,
            [
              `(${cols[startCol]}, ${startRow + moveUp})`,
              `(${cols[startCol + moveR]}, ${startRow})`,
              `(${cols[Math.min(5, startCol + moveR + 1)]}, ${startRow + moveUp})`,
            ],
            ['(A, 1)', '(B, 6)', '(C, 2)', '(F, 4)']
          ),
          correctAnswer: target,
          explanation: `De columna ${cols[startCol]} avanzas ${moveR} a ${cols[startCol + moveR]}, y de fila ${startRow} subes ${moveUp} a ${startRow + moveUp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Desplazamiento en Mapa',
        };
      } else if (sub === 1) {
        const endCol = startCol + moveR;
        const endRow = startRow + moveUp;
        return {
          id: qId,
          prompt: `En el plano del tesoro, partes en (${cols[startCol]}, ${startRow}) y llegas a (${cols[endCol]}, ${endRow}) moviéndote primero en horizontal y luego en vertical. ¿Cuántas casillas avanzaste EN TOTAL?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(moveR + moveUp),
          explanation: `${moveR} columnas a la derecha + ${moveUp} filas arriba = ${moveR + moveUp} casillas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Distancia en Cuadrícula',
        };
      } else {
        const endC = randInt(2, 5);
        const backR = randInt(1, endC);
        const r = randInt(2, 6);
        const backD = randInt(1, r - 1);
        const res = `(${cols[endC - backR]}, ${r - backD})`;
        return {
          id: qId,
          prompt: `Desde la casilla (${cols[endC]}, ${r}), retrocedes ${backR} columna(s) a la izquierda y bajas ${backD} fila(s). ¿Dónde quedas?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(res, [
            `(${cols[endC]}, ${r - backD})`,
            `(${cols[endC - backR]}, ${r})`,
            `(${cols[Math.min(5, endC + 1)]}, ${r - backD})`,
          ], ['(A, 1)', '(D, 3)', '(E, 2)', '(F, 5)']),
          correctAnswer: res,
          explanation: `Retroceder ${backR} desde ${cols[endC]} da ${cols[endC - backR]}; bajar ${backD} desde ${r} da ${r - backD}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Retroceso en Mapa',
        };
      }
    } else {
      const sub = absV % 4;
      const stepsE = randInt(2, 8);
      const stepsN = randInt(1, 6);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Para ir de la Sala al Patio caminas ${stepsE} cuadras al Este y ${stepsN} cuadras al Norte. ¿Cuántas cuadras en total recorres de IDA Y VUELTA por el mismo camino?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String((stepsE + stepsN) * 2),
          explanation: `Ida: ${stepsE} + ${stepsN} = ${stepsE + stepsN}. Ida y vuelta: ${(stepsE + stepsN) * 2} cuadras.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Trayectorias Ida y Vuelta',
        };
      } else if (sub === 1) {
        const c1 = randInt(0, 2);
        const r1 = randInt(1, 3);
        const c2 = c1 + randInt(1, 3);
        const r2 = r1 + randInt(1, 3);
        const dC = c2 - c1;
        const dR = r2 - r1;
        return {
          id: qId,
          prompt: `En el mapa del barrio, el kiosco está en (${cols[c1]}, ${r1}) y la plaza en (${cols[c2]}, ${r2}). ¿Cuántas cuadras por las calles de la cuadrícula separan ambos lugares?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(dC + dR),
          explanation: `De ${cols[c1]} a ${cols[c2]} hay ${dC} cuadras; de ${r1} a ${r2} hay ${dR}. Total = ${dC + dR}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Distancia entre Puntos',
        };
      } else if (sub === 2) {
        const s1 = randInt(1, 4);
        const s2 = randInt(1, 4);
        const c0 = randInt(0, 1);
        const r0 = randInt(1, 2);
        const target = `(${cols[c0 + s1]}, ${r0 + s2})`;
        return {
          id: qId,
          prompt: `Un robot parte en (${cols[c0]}, ${r0}), da ${s1} pasos al Este y luego ${s2} pasos al Norte para cargar batería. ¿En qué coordenada carga batería?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(target, [
            `(${cols[c0 + s2]}, ${r0 + s1})`,
            `(${cols[c0]}, ${r0 + s2})`,
            `(${cols[c0 + s1]}, ${r0})`,
          ], ['(A, 1)', '(C, 5)', '(D, 2)', '(F, 6)']),
          correctAnswer: target,
          explanation: `Este (+${s1} columnas) → ${cols[c0 + s1]}; Norte (+${s2} filas) → ${r0 + s2}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Instrucciones de Mapa',
        };
      } else {
        const side = randInt(2, 5);
        return {
          id: qId,
          prompt: `Si dibujas en una cuadrícula un cuadrado de lado ${side} cuadritos y recorres todo su borde una vez hasta volver al punto inicial, ¿cuántos cuadritos caminas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(side * 4),
          explanation: `Un cuadrado tiene 4 lados iguales: 4 × ${side} = ${side * 4} cuadritos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Recorrido Cerrado',
        };
      }
    }
  },

  '3_basico::OA 15': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 4;
      const nets = [
        { q: '6 cuadrados iguales unidos en cruz', ans: 'Cubo', opts: ['Pirámide de base cuadrada', 'Cilindro', 'Cono'], exp: 'Un cubo tiene 6 caras cuadradas congruentes.' },
        { q: '1 cuadrado al centro y 4 triángulos en sus lados', ans: 'Pirámide de base cuadrada', opts: ['Cubo', 'Paralelepípedo', 'Cilindro'], exp: 'Base cuadrada y 4 triángulos forman una pirámide de base cuadrada.' },
        { q: '6 rectángulos (pares opuestos iguales)', ans: 'Paralelepípedo', opts: ['Cubo', 'Pirámide triangular', 'Esfera'], exp: 'Un paralelepípedo rectangular tiene 6 caras rectangulares.' },
        { q: '4 triángulos iguales (1 base triangular y 3 caras laterales)', ans: 'Pirámide de base triangular', opts: ['Cubo', 'Cilindro', 'Paralelepípedo'], exp: 'Una pirámide triangular (tetraedro) usa 4 triángulos.' },
        { q: '1 rectángulo curvo y 2 círculos en los extremos', ans: 'Cilindro', opts: ['Cubo', 'Cono', 'Pirámide'], exp: 'Al doblar el rectángulo y cerrar con 2 círculos se forma un cilindro.' },
        { q: '1 sector circular (abanico) y 1 base circular', ans: 'Cono', opts: ['Cilindro', 'Cubo', 'Pirámide'], exp: 'La red de un cono consta de un sector circular y un círculo.' },
      ];
      if (sub < 2) {
        const n = nets[Math.floor(absV / 2) % nets.length];
        return {
          id: qId,
          prompt: `${name} recortó una red 2D formada por ${n.q}. Al doblarla por sus líneas, ¿qué cuerpo 3D arma?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(n.ans, n.opts),
          correctAnswer: n.ans,
          explanation: n.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Identificar Redes 3D',
        };
      } else if (sub === 2) {
        const cubes = randInt(2, 6);
        return {
          id: qId,
          prompt: `Si necesitas recortar cuadrados iguales para armar la red de ${cubes} cubo${cubes > 1 ? 's' : ''} por separado, ¿cuántos cuadrados debes recortar en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(cubes * 6),
          explanation: `Cada cubo requiere 6 cuadrados: ${cubes} × 6 = ${cubes * 6} cuadrados.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Piezas de Redes',
        };
      } else {
        const pyr = randInt(2, 6);
        const askTri = absV % 8 < 4;
        return {
          id: qId,
          prompt: `Para armar ${pyr} pirámide${pyr > 1 ? 's' : ''} de base cuadrada (cada una usa 1 cuadrado y 4 triángulos), ¿cuántos ${askTri ? 'TRIÁNGULOS' : 'CUADRADOS'} necesitas?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(askTri ? pyr * 4 : pyr),
          explanation: askTri ? `${pyr} × 4 = ${pyr * 4} triángulos.` : `${pyr} × 1 = ${pyr} cuadrados.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Caras en Redes de Pirámides',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const qs = [
          { q: '¿Qué figuras 2D componen la red de una caja de fósforos (paralelepípedo)?', ans: '6 rectángulos (o 4 rectángulos y 2 cuadrados)', opts: ['4 triángulos y 1 cuadrado', '2 círculos y 1 rectángulo', '6 triángulos'] },
          { q: '¿Qué figuras 2D forman la red de una pirámide de base cuadrada?', ans: '4 triángulos y 1 cuadrado', opts: ['6 cuadrados', '3 triángulos y 2 cuadrados', '6 rectángulos'] },
          { q: '¿Qué figuras 2D forman la red de una pirámide de base triangular?', ans: '4 triángulos', opts: ['3 triángulos y 1 cuadrado', '6 cuadrados', '2 círculos y 1 rectángulo'] },
          { q: 'Si a la red de un cubo de 6 cuadrados le falta 1 cara para quedar abierta arriba (como una caja sin tapa), ¿cuántos cuadrados tiene esa red?', ans: '5 cuadrados', opts: ['4 cuadrados', '6 cuadrados', '8 cuadrados'] },
        ];
        const q = qs[Math.floor(absV / 4) % qs.length];
        return {
          id: qId,
          prompt: q.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(q.ans, q.opts),
          correctAnswer: q.ans,
          explanation: q.ans + '.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Composición de Redes',
        };
      } else if (sub === 1) {
        const nPrisms = randInt(2, 5);
        return {
          id: qId,
          prompt: `Si ${name} despliega ${nPrisms} cajas de zapatos (paralelepípedos cerrados) hasta dejar sus redes planas en el suelo, ¿cuántos rectángulos en total quedaron en el suelo?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(nPrisms * 6),
          explanation: `Cada caja cerrada tiene 6 caras rectangulares: ${nPrisms} × 6 = ${nPrisms * 6}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Despliegue de Cuerpos',
        };
      } else if (sub === 2) {
        const missing = randInt(1, 3);
        const total = 6;
        return {
          id: qId,
          prompt: `${name} quiere dibujar la red completa de un cubo pero solo alcanzó a dibujar ${total - missing} cuadrados. ¿Cuántos cuadrados le faltan para completar la red?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(missing),
          explanation: `Un cubo necesita 6 cuadrados: 6 − ${total - missing} = ${missing}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Completar Redes',
        };
      } else {
        const pyr = randInt(2, 5);
        return {
          id: qId,
          prompt: `En total, ¿cuántas figuras 2D (entre triángulos y cuadrados) tiene la red de ${pyr} pirámide${pyr > 1 ? 's' : ''} de base cuadrada?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(pyr * 5),
          explanation: `Cada pirámide de base cuadrada tiene 5 caras (1 cuadrado + 4 triángulos): ${pyr} × 5 = ${pyr * 5}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo Total de Caras',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const sq = randInt(6, 18);
        const tri = randInt(4, 12);
        const canCubes = Math.floor(sq / 6);
        return {
          id: qId,
          prompt: `${name} tiene ${sq} cuadrados de cartulina (sin triángulos). Si usa 6 cuadrados por cada cubo, ¿cuántos cubos completos puede armar?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(canCubes),
          explanation: `${sq} ÷ 6 = ${canCubes} cubo(s) completo(s) (y sobran ${sq % 6}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Armado con Material',
        };
      } else if (sub === 1) {
        const side = randInt(3, 12);
        return {
          id: qId,
          prompt: `En la red plana de un cubo, uno de sus cuadrados mide ${side} cm de lado. ¿Cuánto mide cada arista del cubo cuando se arma (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(side),
          explanation: `El lado de cada cuadrado de la red corresponde a una arista del cubo: ${side} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Medidas Red ↔ 3D',
        };
      } else if (sub === 2) {
        const numCubes = randInt(1, 3);
        const numPyrs = randInt(1, 3);
        return {
          id: qId,
          prompt: `${name} armará ${numCubes} cubo${numCubes > 1 ? 's' : ''} (6 cuadrados c/u) y ${numPyrs} pirámide${numPyrs > 1 ? 's' : ''} de base cuadrada (1 cuadrado y 4 triángulos c/u). ¿Cuántos CUADRADOS usará en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(numCubes * 6 + numPyrs),
          explanation: `${numCubes} × 6 + ${numPyrs} × 1 = ${numCubes * 6 + numPyrs} cuadrados.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Proyecto de Redes',
        };
      } else {
        const inv = randChoice([
          { q: 'Si una red plana tiene 5 cuadrados en línea recta seguidos y 1 cuadrado arriba, ¿por qué NO forma un cubo al doblarse?', ans: 'Porque 5 caras quedarían enrolladas superponiéndose en un mismo lado', opts: ['Porque le falta un triángulo', 'Porque un cubo tiene 8 caras', 'Porque solo las esferas tienen redes'] },
          { q: 'Al doblar una red de cubo en forma de cruz (4 cuadrados al centro y 1 a cada lado), ¿qué cara queda exactamente OPUESTA a la base?', ans: 'La cara separada por un cuadrado en la fila central (tapa superior)', opts: ['La cara vecina inmediata', 'Ninguna, quedan juntas', 'Una cara triangular'] },
        ]);
        return {
          id: qId,
          prompt: inv.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(inv.ans, inv.opts),
          correctAnswer: inv.ans,
          explanation: inv.ans + '.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Visualización de Redes',
        };
      }
    }
  },

  '3_basico::OA 16': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const bodies = [
      { name: 'Cubo', faces: 6, edges: 12, vertices: 8 },
      { name: 'Paralelepípedo', faces: 6, edges: 12, vertices: 8 },
      { name: 'Pirámide de base cuadrada', faces: 5, edges: 8, vertices: 5 },
      { name: 'Pirámide de base triangular', faces: 4, edges: 6, vertices: 4 },
      { name: 'Prisma triangular', faces: 5, edges: 9, vertices: 6 },
    ];
    const b = bodies[absV % bodies.length];
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 4;
      if (sub < 3) {
        const prop = (['caras', 'vértices', 'aristas'] as const)[sub];
        const cat = sub === 0
          ? 'Nivel 1: Caras de Cuerpos 3D'
          : sub === 1
          ? 'Nivel 1: Vértices de Cuerpos 3D'
          : 'Nivel 1: Aristas de Cuerpos 3D';
        const ans = prop === 'caras' ? b.faces : prop === 'vértices' ? b.vertices : b.edges;
        const mult = Math.floor(absV / 5) % 3 + 1;
        return {
          id: qId,
          prompt: mult === 1
            ? `¿Cuántas/os ${prop.toUpperCase()} tiene un/a ${b.name}?`
            : `${name} observa ${mult} cuerpos iguales con forma de ${b.name}. ¿Cuántas/os ${prop.toUpperCase()} tienen en total?`,
          visualType: mult === 1 && (b.name === 'Cubo' || b.name === 'Paralelepípedo') ? 'cube_prism' : 'none',
          visualData: { kind: 'prism', length: 4, width: 4, height: b.name === 'Cubo' ? 4 : 3, unit: 'u' },
          questionType: 'numeric',
          correctAnswer: String(ans * mult),
          explanation: `Un/a ${b.name} tiene ${ans} ${prop}; en ${mult} cuerpos hay ${ans} × ${mult} = ${ans * mult}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: cat,
        };
      }
      const roundQs = [
        { q: '¿Cuántas caras planas circulares tiene un cilindro?', ans: '2' },
        { q: '¿Cuántos vértices (cúspides) tiene un cono?', ans: '1' },
        { q: '¿Cuántas caras planas tiene una esfera?', ans: '0' },
        { q: '¿Cuántas caras planas circulares tiene un cono cerrado?', ans: '1' },
      ];
      const rq = roundQs[Math.floor(absV / 4) % roundQs.length];
      return {
        id: qId,
        prompt: rq.q,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: rq.ans,
        explanation: `La cantidad correcta es ${rq.ans}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Cuerpos Redondos',
      };
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const sum = b.faces + b.vertices;
        return {
          id: qId,
          prompt: `En un/a ${b.name}, ¿cuál es la suma de su número de CARAS más su número de VÉRTICES?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `${b.faces} caras + ${b.vertices} vértices = ${sum}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Suma de Caras y Vértices',
        };
      } else if (sub === 1) {
        const diff = b.edges - b.faces;
        return {
          id: qId,
          prompt: `En un/a ${b.name} (${b.edges} aristas y ${b.faces} caras), ¿cuántas aristas más que caras tiene?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${b.edges} − ${b.faces} = ${diff}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Aristas vs Caras',
        };
      } else if (sub === 2) {
        const mult = randInt(2, 5);
        return {
          id: qId,
          prompt: `Para construir el esqueleto de ${mult} ${b.name}s con palitos de fósforos, ¿cuántos palitos (aristas) necesitas en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(b.edges * mult),
          explanation: `Cada ${b.name} tiene ${b.edges} aristas: ${mult} × ${b.edges} = ${b.edges * mult}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo de Aristas',
        };
      } else {
        const sumAll = b.faces + b.edges + b.vertices;
        return {
          id: qId,
          prompt: `Calcula la suma total de CARAS + ARISTAS + VÉRTICES de un/a ${b.name}:`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(sumAll),
          explanation: `${b.faces} + ${b.edges} + ${b.vertices} = ${sumAll}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Todos los Elementos 3D',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const riddles = [
          { q: 'tiene exactamente 1 cara plana circular, 1 superficie curva y 1 cúspide (vértice)', ans: 'Cono', opts: ['Cilindro', 'Esfera', 'Pirámide de base cuadrada'] },
          { q: 'tiene 5 caras (1 cuadrada y 4 triangulares), 8 aristas y 5 vértices', ans: 'Pirámide de base cuadrada', opts: ['Cubo', 'Cono', 'Pirámide triangular'] },
          { q: 'tiene 5 caras (2 triangulares y 3 rectangulares), 9 aristas y 6 vértices', ans: 'Prisma triangular', opts: ['Pirámide de base cuadrada', 'Cubo', 'Cilindro'] },
          { q: 'tiene 4 caras triangulares, 6 aristas y 4 vértices', ans: 'Pirámide de base triangular', opts: ['Pirámide cuadrada', 'Cubo', 'Prisma triangular'] },
        ];
        const rd = riddles[Math.floor(absV / 4) % riddles.length];
        return {
          id: qId,
          prompt: `¿Cuál de estos cuerpos 3D ${rd.q}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(rd.ans, rd.opts),
          correctAnswer: rd.ans,
          explanation: `El cuerpo descrito es el/la ${rd.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Clasificación 3D',
        };
      } else if (sub === 1) {
        const n1 = randInt(1, 3);
        const n2 = randInt(1, 3);
        const verts = n1 * 8 + n2 * 5;
        return {
          id: qId,
          prompt: `${name} construyó modelos con ${n1} cubo${n1 > 1 ? 's' : ''} (8 vértices c/u) y ${n2} pirámide${n2 > 1 ? 's' : ''} de base cuadrada (5 vértices c/u). ¿Cuántas bolitas de plasticina usó en los vértices?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(verts),
          explanation: `${n1}×8 + ${n2}×5 = ${verts} vértices.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Modelado con Plasticina',
        };
      } else if (sub === 2) {
        const n1 = randInt(1, 3);
        const n2 = randInt(1, 3);
        const edgesTotal = n1 * 12 + n2 * 8;
        return {
          id: qId,
          prompt: `Para armar ${n1} paralelepípedo${n1 > 1 ? 's' : ''} (12 aristas c/u) y ${n2} pirámide${n2 > 1 ? 's' : ''} de base cuadrada (8 aristas c/u) con palitos, ¿cuántos palitos se ocupan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(edgesTotal),
          explanation: `${n1}×12 + ${n2}×8 = ${edgesTotal} palitos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Armado Combinado',
        };
      } else {
        const cFaces = randInt(2, 5);
        return {
          id: qId,
          prompt: `Si sumas las caras de ${cFaces} pirámides triangulares (4 caras c/u) y 1 cubo (6 caras), ¿cuántas caras planas hay en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(cFaces * 4 + 6),
          explanation: `${cFaces}×4 + 6 = ${cFaces * 4 + 6} caras.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Suma de Caras',
        };
      }
    }
  },

  '3_basico::OA 17': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const trans = [
          { q: 'mueves una ficha de ajedrez 4 casillas hacia el lado SIN girarla ni voltearla', ans: 'Traslación', opts: ['Rotación', 'Reflexión', 'Ampliación'], exp: 'Deslizar en línea recta sin girar ni voltear es una traslación.' },
          { q: 'un ascensor sube recto del piso 1 al piso 5 sin girar', ans: 'Traslación', opts: ['Rotación', 'Reflexión', 'Volteo'], exp: 'Movimiento en línea recta sin cambio de orientación: traslación.' },
          { q: 'empujas un cuaderno derecho sobre la mesa sin que dé vueltas', ans: 'Traslación', opts: ['Rotación', 'Reflexión', 'Inversión'], exp: 'Deslizar sin girar corresponde a traslación.' },
          { q: 'un tren se desliza por una vía recta sin cambiar la forma de sus vagones', ans: 'Traslación', opts: ['Rotación', 'Reflexión', 'Giro'], exp: 'El desplazamiento lineal sin rotación ni volteo es una traslación.' },
        ];
        const it = trans[Math.floor(absV / 3) % trans.length];
        return {
          id: qId,
          prompt: `${name} nota que cuando ${it.q}, se produce una:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(it.ans, it.opts),
          correctAnswer: it.ans,
          explanation: it.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reconocer Traslaciones',
        };
      } else if (sub === 1) {
        const rots = [
          { q: 'observas el giro de las aspas de un ventilador alrededor de su centro', ans: 'Rotación', opts: ['Traslación', 'Reflexión', 'Deslizamiento'], exp: 'Girar alrededor de un punto fijo es una rotación.' },
          { q: 'una puerta gira sobre sus bisagras al abrirse', ans: 'Rotación', opts: ['Traslación', 'Reflexión', 'Contracción'], exp: 'Gira en torno a un eje fijo (bisagra): rotación.' },
          { q: 'el minutero de un reloj avanza 15 minutos girando en el centro', ans: 'Rotación', opts: ['Traslación', 'Reflexión', 'Estiramiento'], exp: 'El reloj realiza un movimiento de giro o rotación.' },
          { q: 'giras la llave de una chapa alrededor de su centro', ans: 'Rotación', opts: ['Traslación', 'Reflexión', 'Espejo'], exp: 'Girar un objeto en torno a un punto fijo es rotación.' },
        ];
        const it = rots[Math.floor(absV / 3) % rots.length];
        return {
          id: qId,
          prompt: `¿Qué movimiento geométrico ocurre cuando ${it.q}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(it.ans, it.opts),
          correctAnswer: it.ans,
          explanation: it.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reconocer Rotaciones',
        };
      } else {
        const refs = [
          { q: 'te miras en un espejo plano y ves tu imagen invertida frente a ti', ans: 'Reflexión', opts: ['Traslación', 'Rotación', 'División'], exp: 'El efecto espejo es una reflexión.' },
          { q: 'doblas una hoja por la mitad y recortas una mariposa simétrica', ans: 'Reflexión', opts: ['Traslación', 'Rotación', 'Giro'], exp: 'Cada ala es la reflexión de la otra respecto al doblez.' },
          { q: 'un árbol se refleja sobre la superficie tranquila de un lago', ans: 'Reflexión', opts: ['Traslación', 'Rotación', 'Ampliación'], exp: 'La superficie del agua actúa como eje de reflexión.' },
          { q: 'imprimes con tinta una figura y doblas la hoja para calcarla al otro lado', ans: 'Reflexión', opts: ['Traslación', 'Rotación', 'Desplazamiento'], exp: 'El doblez crea una imagen simétrica por reflexión.' },
        ];
        const it = refs[Math.floor(absV / 3) % refs.length];
        return {
          id: qId,
          prompt: `Si ${it.q}, ¿qué transformación isométrica estás observando?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(it.ans, it.opts),
          correctAnswer: it.ans,
          explanation: it.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reconocer Reflexiones',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const right = randInt(2, 6);
        const up = randInt(2, 6);
        return {
          id: qId,
          prompt: `En una cuadrícula, ${name} aplica una TRASLACIÓN a un triángulo moviéndolo ${right} cuadritos a la derecha y ${up} cuadritos hacia arriba. ¿Cuántos cuadritos se desplazó en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(right + up),
          explanation: `${right} a la derecha + ${up} hacia arriba = ${right + up} cuadritos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Traslaciones en Cuadrícula',
        };
      } else if (sub === 1) {
        const side = randInt(3, 14);
        const tf = randChoice(['traslación', 'rotación de 90°', 'reflexión en un espejo']);
        return {
          id: qId,
          prompt: `Un cuadrado tiene lado de ${side} cm. Si ${name} le aplica una ${tf}, ¿cuántos cm mide el lado de la figura resultante?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(side),
          explanation: `Las traslaciones, rotaciones y reflexiones conservan exactamente el tamaño (${side} cm).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conservación de Forma y Tamaño',
        };
      } else if (sub === 2) {
        const deg = randChoice([90, 180, 270]);
        const frac = deg === 90 ? 'un cuarto de giro (90°)' : deg === 180 ? 'medio giro (180°)' : 'tres cuartos de giro (270°)';
        const dir = deg === 90 ? 'Hacia la derecha' : deg === 180 ? 'Hacia abajo' : 'Hacia la izquierda';
        return {
          id: qId,
          prompt: `Una flecha apunta hacia ARRIBA. Si ${name} la rota ${frac} en el sentido del reloj, ¿hacia dónde apunta ahora?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(dir, ['Hacia arriba', 'Hacia la derecha', 'Hacia abajo', 'Hacia la izquierda']),
          correctAnswer: dir,
          explanation: `Desde arriba en sentido horario: 90° → derecha, 180° → abajo, 270° → izquierda.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Giros y Rotación',
        };
      } else {
        const dist = randInt(2, 9);
        return {
          id: qId,
          prompt: `Una estrella dibujada está a ${dist} cuadritos a la izquierda de una línea espejo. Si la reflejas respecto a esa línea, ¿a cuántos cuadritos a la derecha del espejo queda?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(dist),
          explanation: `En una reflexión, el objeto y su imagen quedan a la misma distancia de la línea espejo: ${dist} cuadritos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Distancia al Eje de Reflexión',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const d1 = randInt(3, 8);
        const d2 = randInt(2, 7);
        return {
          id: qId,
          prompt: `${name} traslada un rombo ${d1} cuadritos a la derecha y luego lo vuelve a trasladar ${d2} cuadritos más a la derecha. ¿A cuántos cuadritos a la derecha de su posición inicial quedó?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(d1 + d2),
          explanation: `Sumando ambos desplazamientos: ${d1} + ${d2} = ${d1 + d2} cuadritos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Doble Traslación',
        };
      } else if (sub === 1) {
        const d = randInt(3, 10);
        return {
          id: qId,
          prompt: `Un punto A está a ${d} cm a la izquierda de un espejo vertical. ¿Qué distancia total en cm separa al punto A de su imagen reflejada A'?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(d * 2),
          explanation: `De A al espejo hay ${d} cm y del espejo a A' hay otros ${d} cm: ${d} + ${d} = ${d * 2} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Reflexión Compuesta',
        };
      } else if (sub === 2) {
        const letters = [
          { l: 'b', tf: 'se refleja en un espejo vertical', ans: 'd', opts: ['p', 'q', 'b'] },
          { l: 'p', tf: 'se refleja en un espejo vertical', ans: 'q', opts: ['d', 'b', 'p'] },
          { l: 'b', tf: 'se refleja en un espejo horizontal debajo', ans: 'p', opts: ['d', 'q', 'b'] },
          { l: 'M', tf: 'se rota 180° (media vuelta)', ans: 'W', opts: ['M', 'N', 'V'] },
        ];
        const lt = letters[Math.floor(absV / 4) % letters.length];
        return {
          id: qId,
          prompt: `Si la letra "${lt.l}" ${lt.tf}, ¿qué letra parece formarse?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(lt.ans, lt.opts),
          correctAnswer: lt.ans,
          explanation: `Al transformar "${lt.l}" como se describe se obtiene la forma de "${lt.ans}".`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Transformación de Letras',
        };
      } else {
        const turns = randInt(2, 5);
        return {
          id: qId,
          prompt: `Una rueda da ${turns} cuartos de vuelta (de 90° cada uno) en el mismo sentido. ¿Cuántos ángulos rectos de 90° giró en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(turns),
          explanation: `Cada cuarto de vuelta equivale a 1 ángulo recto de 90°, así que giró ${turns}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conteo de Giros',
        };
      }
    }
  },

  '3_basico::OA 18': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const deg = randChoice([45, 90]);
        const mult = randInt(1, 3);
        const promptTxt = deg === 90
          ? 'Observa el ángulo recto (como la esquina de un cuaderno). ¿Cuántos grados mide un ángulo recto?'
          : 'Observa este ángulo que es exactamente la mitad de un ángulo recto (90°). ¿Cuántos grados mide?';
        return {
          id: qId,
          prompt: mult === 1 ? promptTxt : `${promptTxt} (Caso #${(absV % 12) + 1})`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: deg, label: '?' },
          questionType: 'numeric',
          correctAnswer: String(deg),
          explanation: deg === 90 ? 'Un ángulo recto mide exactamente 90°.' : 'La mitad de 90° mide 45°.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulos de 45° y 90°',
        };
      } else if (sub === 1) {
        const refItems = [
          { obj: 'la esquina de una hoja rectangular', ans: '90° (ángulo recto)', opts: ['45° (mitad de recto)', '180° (extendido)', '0° (nulo)'] },
          { obj: 'la mitad exacta de la esquina de un cuadrado doblado diagonalmente', ans: '45° (mitad de ángulo recto)', opts: ['90° (ángulo recto)', '135° (mayor que recto)', '180°'] },
          { obj: 'las manecillas de un reloj cuando marca exactamente las 3:00', ans: '90° (ángulo recto)', opts: ['45°', '10°', '180°'] },
          { obj: 'las manecillas de un reloj cuando marca la 1:30 (aprox. mitad de ángulo recto al comparar)', ans: 'Menor que 90° (agudo)', opts: ['Igual a 90° (recto)', 'Mayor que 180°', '360°'] },
          { obj: 'una tijera muy abierta formando una esquina más ancha que un cuaderno', ans: 'Mayor que 90° (obtuso)', opts: ['Menor que 45°', 'Igual a 90° (recto)', 'Exactamente 45°'] },
        ];
        const ri = refItems[Math.floor(absV / 3) % refItems.length];
        return {
          id: qId,
          prompt: `Si comparas con la esquina de una hoja, ¿qué abertura tiene ${ri.obj}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ri.ans, ri.opts),
          correctAnswer: ri.ans,
          explanation: `Al comparar con el ángulo referente de 90°, corresponde a ${ri.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Referentes del Entorno',
        };
      } else {
        const count = randInt(2, 6);
        const isRect = absV % 2 === 0;
        const per = isRect ? 4 : 2;
        return {
          id: qId,
          prompt: isRect
            ? `Si dibujas ${count} cuadrados (con 4 ángulos rectos cada uno), ¿cuántos ángulos rectos de 90° hay en total?`
            : `Si dibujas ${count} escuadras o triángulos rectángulos (con 1 ángulo recto cada uno), ¿cuántos ángulos rectos hay en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(isRect ? count * 4 : count),
          explanation: `${isRect ? `${count} × 4 = ${count * 4}` : `${count} × 1 = ${count}`} ángulos rectos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulos Rectos en Figuras',
        };
      }
    } else if (level === 'medio') {
      const deg = randChoice([20, 30, 35, 45, 50, 60, 75, 90, 110, 120, 135, 150, 165]);
      const sub = absV % 3;
      if (sub === 0) {
        const ans = deg < 90 ? 'Menor que un ángulo recto (agudo)' : deg === 90 ? 'Igual a un ángulo recto (90°)' : 'Mayor que un ángulo recto (obtuso)';
        return {
          id: qId,
          prompt: `Compara este ángulo de ${deg}° con un ángulo recto (90°). ¿Cómo es su medida?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: deg, label: `${deg}°` },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            'Menor que un ángulo recto (agudo)',
            'Igual a un ángulo recto (90°)',
            'Mayor que un ángulo recto (obtuso)',
            'Mide exactamente 360°',
          ]),
          correctAnswer: ans,
          explanation: `Comparando ${deg}° con 90° resulta ${ans.toLowerCase()}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparar con 90°',
        };
      } else if (sub === 1) {
        const d = randChoice([25, 35, 40, 55, 65, 70, 80]);
        const diff = 90 - d;
        return {
          id: qId,
          prompt: `Un ángulo mide ${d}°. ¿Cuántos grados le faltan para llegar a formar un ángulo recto de 90°?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: d, label: `${d}°` },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `90° − ${d}° = ${diff}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Diferencia al Ángulo Recto',
        };
      } else {
        const big = randInt(100, 170);
        const diff = big - 90;
        return {
          id: qId,
          prompt: `Si una abertura mide ${big}° (más abierta que la esquina de una hoja), ¿por cuántos grados supera al ángulo recto de 90°?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: big, label: `${big}°` },
          questionType: 'numeric',
          correctAnswer: String(diff),
          explanation: `${big}° − 90° = ${diff}° por sobre el ángulo recto.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Exceso sobre 90°',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const figs = randInt(2, 7);
        const isRect = absV % 8 < 4;
        return {
          id: qId,
          prompt: `Cada ${isRect ? 'rectángulo' : 'cuadrado'} tiene 4 ángulos rectos (de 90°). ¿Cuántos ángulos rectos hay en total en ${figs} ${isRect ? 'rectángulos' : 'cuadrados'}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(figs * 4),
          explanation: `${figs} × 4 = ${figs * 4} ángulos rectos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conteo de Ángulos Rectos',
        };
      } else if (sub === 1) {
        const n45 = randChoice([2, 4, 6, 8]);
        return {
          id: qId,
          prompt: `Si juntas ${n45} ángulos de 45° uno al lado del otro, ¿cuántos ángulos rectos de 90° logras formar en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(n45 / 2),
          explanation: `Dos ángulos de 45° forman 90°: ${n45} ÷ 2 = ${n45 / 2} ángulo(s) recto(s).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Equivalencia 45° y 90°',
        };
      } else if (sub === 2) {
        const a1 = randInt(10, 70);
        const extra = 90 + a1;
        return {
          id: qId,
          prompt: `Un ángulo mide ${extra}°. ¿Cuántos grados MÁS que un ángulo recto (90°) mide?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: extra, label: `${extra}°` },
          questionType: 'numeric',
          correctAnswer: String(a1),
          explanation: `${extra}° − 90° = ${a1}° más que el ángulo recto.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Comparación Numérica con 90°',
        };
      } else {
        const nRectos = randChoice([2, 3, 4]);
        return {
          id: qId,
          prompt: `Si sumas ${nRectos} ángulos rectos de 90° cada uno, ¿cuántos grados obtienes en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(nRectos * 90),
          explanation: `${nRectos} × 90° = ${nRectos * 90}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Suma de Ángulos Rectos',
        };
      }
    }
  },

  // =========================================================
  // 4° BÁSICO GEOMETRÍA: OA 15, OA 16, OA 17, OA 18, OA 19
  // =========================================================
  '4_basico::OA 15': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
    const landmarks = ['el Museo de Arica', 'el Morro', 'la Plaza Colón', 'el Mercado Central', 'la Estación', 'la Escuela', 'el Parque', 'el Teatro'];
    const c1 = randInt(0, 4);
    const r1 = randInt(1, 5);
    if (level === 'facil') {
      const sub = absV % 3;
      const lm = landmarks[absV % landmarks.length];
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En un mapa cuadriculado (columnas A–F, filas 1–6), ${lm} está en la columna ${cols[c1]} y fila ${r1}. ¿Cuál es su coordenada absoluta?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${cols[c1]}, ${r1})`, [`(${r1}, ${cols[c1]})`, `(${cols[c1 + 1]}, ${r1})`, `(${cols[c1]}, ${r1 + 1})`]),
          correctAnswer: `(${cols[c1]}, ${r1})`,
          explanation: `Primero se escribe la letra de columna (${cols[c1]}) y luego la fila (${r1}): (${cols[c1]}, ${r1}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Localización Absoluta',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Observando el plano (A–F, 1–6), si ${lm} aparece en la coordenada (${cols[c1]}, ${r1}), ¿en qué número de fila está ubicado?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(r1),
          explanation: `En (${cols[c1]}, ${r1}), el segundo dato indica la fila ${r1}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Lectura de Fila',
        };
      } else {
        return {
          id: qId,
          prompt: `Si ${lm} se encuentra en (${cols[c1]}, ${r1}), ¿cuál es la coordenada de la casilla que está 1 columna justo al ESTE (derecha) de ${lm}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${cols[c1 + 1]}, ${r1})`, [`(${cols[c1]}, ${r1 + 1})`, `(${cols[Math.max(0, c1 - 1)]}, ${r1})`, `(${cols[c1 + 1]}, ${r1 + 1})`], ['(A, 1)', '(B, 6)', '(F, 2)']),
          correctAnswer: `(${cols[c1 + 1]}, ${r1})`,
          explanation: `Moverse 1 columna al Este cambia ${cols[c1]} a ${cols[c1 + 1]}, manteniendo la fila ${r1}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Casilla Vecina',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      const dc = randInt(1, 2);
      const dr = randInt(1, 2);
      const colStart = randInt(0, 3);
      const rowStart = randInt(1, 4);
      const ans = `(${cols[colStart + dc]}, ${rowStart + dr})`;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Si estás ubicado en (${cols[colStart]}, ${rowStart}) del plano y te mueves ${dc} columna(s) al Este y ${dr} fila(s) al Norte, ¿cuál es tu nueva ubicación?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            `(${cols[colStart]}, ${rowStart + dr})`,
            `(${cols[colStart + dc]}, ${rowStart})`,
            `(${cols[Math.max(0, colStart - dc)]}, ${rowStart + dr})`,
          ], ['(A, 1)', '(B, 5)', '(D, 2)', '(F, 4)']),
          correctAnswer: ans,
          explanation: `Desde ${cols[colStart]} avanzas ${dc} al Este → ${cols[colStart + dc]}; desde fila ${rowStart} subes ${dr} → ${rowStart + dr}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Orientación Cardinal',
        };
      } else if (sub === 1) {
        const moveW = randInt(1, 3);
        const startC = randInt(moveW, 5);
        const moveS = randInt(1, 3);
        const startR = randInt(moveS + 1, 6);
        const target = `(${cols[startC - moveW]}, ${startR - moveS})`;
        return {
          id: qId,
          prompt: `Partes desde (${cols[startC]}, ${startR}) y caminas ${moveW} columna(s) al Oeste (izquierda) y ${moveS} fila(s) al Sur (abajo). ¿A qué casilla llegas?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(target, [
            `(${cols[startC]}, ${startR - moveS})`,
            `(${cols[startC - moveW]}, ${startR})`,
            `(${cols[Math.min(5, startC + moveW)]}, ${startR - moveS})`,
          ], ['(A, 1)', '(B, 5)', '(E, 2)', '(F, 6)']),
          correctAnswer: target,
          explanation: `Oeste retrocede columnas (${cols[startC]} → ${cols[startC - moveW]}) y Sur baja filas (${startR} → ${startR - moveS}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Desplazamiento Oeste-Sur',
        };
      } else {
        const stepsN = randInt(2, 5);
        const stepsE = randInt(2, 5);
        return {
          id: qId,
          prompt: `En un plano de cuadras, para ir de (${cols[colStart]}, ${rowStart}) a (${cols[colStart + Math.min(2, stepsE)]}, ${rowStart + Math.min(2, stepsN)}) siguiendo líneas de la cuadrícula, ¿cuántas cuadras debes recorrer en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(Math.min(2, stepsE) + Math.min(2, stepsN)),
          explanation: `${Math.min(2, stepsE)} cuadras al Este + ${Math.min(2, stepsN)} al Norte = ${Math.min(2, stepsE) + Math.min(2, stepsN)} cuadras.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conteo de Cuadras',
        };
      }
    } else {
      const sub = absV % 3;
      const cA = randInt(0, 2);
      const cB = cA + randInt(1, 3);
      const rA = randInt(1, 3);
      const rB = rA + randInt(1, 3);
      const dist = (cB - cA) + (rB - rA);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En una cuadrícula de cuadras, la escuela está en (${cols[cA]}, ${rA}) y la plaza en (${cols[cB]}, ${rB}). Por el camino más corto en la cuadrícula, ¿cuántas cuadras las separan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(dist),
          explanation: `${cB - cA} columnas + ${rB - rA} filas = ${dist} cuadras.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Distancia en Cuadrícula',
        };
      } else if (sub === 1) {
        const stepM = randChoice([50, 100]);
        return {
          id: qId,
          prompt: `En un mapa cuadriculado donde cada lado de cuadrito representa ${stepM} metros, un repartidor va de (${cols[cA]}, ${rA}) hasta (${cols[cB]}, ${rB}) por las calles. ¿Cuántos metros recorre en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(dist * stepM),
          explanation: `Recorre ${dist} cuadritos de ${stepM} m: ${dist} × ${stepM} = ${dist * stepM} metros.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Distancia a Escala',
        };
      } else {
        const roundTrip = dist * 2;
        return {
          id: qId,
          prompt: `Camila parte en la esquina (${cols[cA]}, ${rA}), va hasta (${cols[cB]}, ${rB}) a buscar un libro y regresa al punto inicial por la cuadrícula. ¿Cuántas cuadras caminó ida y vuelta?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(roundTrip),
          explanation: `Ida son ${dist} cuadras; ida y vuelta son 2 × ${dist} = ${roundTrip} cuadras.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Trayecto Cerrado',
        };
      }
    }
  },

  '4_basico::OA 16': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const topViews = [
          { q: 'un CILINDRO parado sobre su base desde ARRIBA (planta)', ans: 'Un círculo', opts: ['Un rectángulo', 'Un triángulo', 'Un cuadrado'], exp: 'Desde arriba se ve la base circular del cilindro.' },
          { q: 'un CONO parado sobre su base desde ARRIBA (planta)', ans: 'Un círculo con su punto central (cúspide)', opts: ['Un cuadrado', 'Un rectángulo', 'Dos triángulos'], exp: 'Desde arriba se ve su base circular y la cúspide al centro.' },
          { q: 'una PIRÁMIDE de base cuadrada desde ARRIBA (planta)', ans: 'Un cuadrado con sus dos diagonales', opts: ['Un círculo', 'Un hexágono', 'Un rectángulo largo'], exp: 'Desde arriba se ve la base cuadrada y las aristas hacia la cúspide.' },
          { q: 'un CUBO exactamente desde ARRIBA (planta)', ans: 'Un cuadrado', opts: ['Un círculo', 'Un triángulo', 'Un pentágono'], exp: 'La cara superior del cubo es un cuadrado.' },
        ];
        const vw = topViews[Math.floor(absV / 3) % topViews.length];
        return {
          id: qId,
          prompt: `${name} mira ${vw.q}. ¿Qué figura 2D dibuja en su cuaderno?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(vw.ans, vw.opts),
          correctAnswer: vw.ans,
          explanation: vw.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Vista de Planta (Desde Arriba)',
        };
      } else if (sub === 1) {
        const frontViews = [
          { q: 'un CILINDRO parado sobre la mesa exactamente de FRENTE (elevación)', ans: 'Un rectángulo', opts: ['Un círculo', 'Un triángulo', 'Un rombo'], exp: 'De frente, el perfil de un cilindro recto se observa como un rectángulo.' },
          { q: 'un CONO parado sobre la mesa exactamente de FRENTE', ans: 'Un triángulo', opts: ['Un círculo', 'Un cuadrado', 'Un rectángulo'], exp: 'De frente, el perfil del cono forma un triángulo.' },
          { q: 'una PIRÁMIDE de base cuadrada exactamente de FRENTE', ans: 'Un triángulo', opts: ['Un círculo', 'Un cuadrado', 'Un pentágono'], exp: 'De frente se observa la cara triangular de la pirámide.' },
          { q: 'una caja rectangular (paralelepípedo) mirada de LADO', ans: 'Un rectángulo', opts: ['Un círculo', 'Un triángulo', 'Un hexágono'], exp: 'Las caras laterales de un paralelepípedo son rectángulos.' },
        ];
        const vw = frontViews[Math.floor(absV / 3) % frontViews.length];
        return {
          id: qId,
          prompt: `Al observar ${vw.q}, ¿qué figura plana aparece?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(vw.ans, vw.opts),
          correctAnswer: vw.ans,
          explanation: vw.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Vista Frontal (Elevación)',
        };
      } else {
        const propViews = [
          { q: '¿Qué figura 3D se ve exactamente como un CÍRCULO desde arriba, desde el frente y desde el lado?', ans: 'Una esfera', opts: ['Un cubo', 'Un cono', 'Una pirámide'], exp: 'La proyección de una esfera es siempre un círculo desde cualquier ángulo.' },
          { q: '¿Qué figura 3D se ve exactamente como un CUADRADO desde arriba, desde el frente y desde el lado?', ans: 'Un cubo', opts: ['Un cilindro', 'Un cono', 'Una esfera'], exp: 'Todas las caras de un cubo son cuadrados congruentes.' },
          { q: 'Si miras un CONO de frente, ¿cuántos lados rectos tiene el triángulo que ves?', ans: '3', opts: ['1', '4', '6'], exp: 'De frente el contorno del cono forma un triángulo de 3 lados.' },
          { q: 'Si miras una PIRÁMIDE cuadrada de frente, ¿cuántos vértices tiene el triángulo que ves?', ans: '3', opts: ['4', '5', '8'], exp: 'La vista frontal es un triángulo de 3 vértices.' },
        ];
        const pv = propViews[Math.floor(absV / 3) % propViews.length];
        return {
          id: qId,
          prompt: pv.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(pv.ans, pv.opts),
          correctAnswer: pv.ans,
          explanation: pv.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Comparar Vistas 2D',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const pairs = [
          { q: '¿Qué cuerpo 3D se ve como un RECTÁNGULO desde el frente y como un CÍRCULO desde arriba?', ans: 'Cilindro', opts: ['Cono', 'Cubo', 'Pirámide cuadrada'] },
          { q: '¿Qué cuerpo 3D se ve como un TRIÁNGULO desde el frente y como un CÍRCULO con punto central desde arriba?', ans: 'Cono', opts: ['Cilindro', 'Paralelepípedo', 'Esfera'] },
          { q: '¿Qué cuerpo 3D se ve como un TRIÁNGULO desde el frente y como un CUADRADO con diagonales desde arriba?', ans: 'Pirámide de base cuadrada', opts: ['Cilindro', 'Cono', 'Esfera'] },
          { q: '¿Qué cuerpo 3D se ve exactamente como un CÍRCULO desde frente, perfil y planta?', ans: 'Esfera', opts: ['Cono', 'Cilindro', 'Cubo'] },
          { q: '¿Qué cuerpo 3D se ve siempre como un CUADRADO en sus tres vistas principales (frente, perfil y planta)?', ans: 'Cubo', opts: ['Paralelepípedo rectangular', 'Cilindro', 'Pirámide'] },
        ];
        const p = pairs[Math.floor(absV / 3) % pairs.length];
        return {
          id: qId,
          prompt: `${name} debe adivinar un cuerpo oculto: ${p.q}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(p.ans, p.opts),
          correctAnswer: p.ans,
          explanation: `Las vistas descritas corresponden al ${p.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Deducir Cuerpo desde Vistas',
        };
      } else if (sub === 1) {
        const l = randInt(5, 12);
        const w = randInt(3, 6);
        const h = randInt(2, 5);
        const askTop = absV % 6 < 3;
        return {
          id: qId,
          prompt: `Un paralelepípedo mide ${l} cm de largo, ${w} cm de ancho y ${h} cm de alto. Si lo miras exactamente desde ${askTop ? 'ARRIBA (largo × ancho)' : 'EL FRENTE (largo × alto)'}, ¿qué dimensiones tiene el rectángulo que ves?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            askTop ? `${l} cm × ${w} cm` : `${l} cm × ${h} cm`,
            [
              askTop ? `${l} cm × ${h} cm` : `${l} cm × ${w} cm`,
              `${w} cm × ${h} cm`,
              `Un círculo de radio ${w} cm`,
            ]
          ),
          correctAnswer: askTop ? `${l} cm × ${w} cm` : `${l} cm × ${h} cm`,
          explanation: askTop ? `Desde arriba se ven largo (${l} cm) y ancho (${w} cm).` : `De frente se ven largo (${l} cm) y alto (${h} cm).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Dimensiones de Vistas',
        };
      } else {
        const r = randInt(3, 10);
        const h = randInt(6, 15);
        return {
          id: qId,
          prompt: `Un cilindro tiene base de radio ${r} cm (diámetro ${2 * r} cm) y altura ${h} cm. Si lo miras exactamente desde ARRIBA, ¿cuánto mide el diámetro del círculo que observas (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(2 * r),
          explanation: `Desde arriba se observa la base circular cuyo diámetro es 2 × ${r} = ${2 * r} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Medida de Vista Superior',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const baseL = randInt(2, 5);
        const hBlocks = randInt(2, 5);
        return {
          id: qId,
          prompt: `${name} apiló ${baseL} cubos en una fila horizontal y sobre cada uno puso ${hBlocks - 1} cubo(s) más formando una pared de ${baseL} cubos de ancho por ${hBlocks} de alto. ¿Cuántos cuadrados ves desde el FRENTE?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(baseL * hBlocks),
          explanation: `De frente se ve una cuadrícula de ${baseL} × ${hBlocks} = ${baseL * hBlocks} cuadrados.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Vistas de Construcciones con Cubos',
        };
      } else if (sub === 1) {
        const cols = randInt(2, 5);
        const rows = randInt(2, 4);
        return {
          id: qId,
          prompt: `En el suelo se forma una base rectangular de ${cols} cubos de largo por ${rows} cubos de fondo, y encima se ponen otros pisos de igual tamaño. ¿Cuántos cuadrados se observan exactamente desde ARRIBA (planta)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(cols * rows),
          explanation: `La vista superior muestra la planta de ${cols} × ${rows} = ${cols * rows} cuadrados.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Vista de Planta',
        };
      } else {
        const bodyVs = [
          { q: 'Si pones un CONO justo encima de un CILINDRO de igual diámetro y los miras de FRENTE, ¿qué combinación de figuras 2D ves?', ans: 'Un triángulo apoyado arriba de un rectángulo', opts: ['Dos círculos pegados', 'Un cuadrado arriba de un círculo', 'Solo un rectángulo'] },
          { q: 'Si pones una PIRÁMIDE DE BASE CUADRADA justo encima de un CUBO del mismo ancho y los miras de FRENTE, ¿qué ves?', ans: 'Un triángulo encima de un cuadrado', opts: ['Un círculo encima de un rectángulo', 'Dos triángulos', 'Solo un círculo'] },
          { q: 'Si miras de LADO una torre formada por 1 cubo grande abajo y 1 cubo pequeño centrado arriba, ¿qué ves?', ans: 'Un cuadrado pequeño sobre un cuadrado grande', opts: ['Un círculo sobre un triángulo', 'Solo un cubo grande', 'Tres círculos'] },
        ];
        const bv = bodyVs[Math.floor(absV / 3) % bodyVs.length];
        return {
          id: qId,
          prompt: bv.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(bv.ans, bv.opts),
          correctAnswer: bv.ans,
          explanation: `La proyección frontal combinada muestra: ${bv.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Cuerpos Compuestos',
        };
      }
    }
  },

  '4_basico::OA 17': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 3;
      const regularFigs = [
        { name: 'cuadrado', axes: 4, exp: 'El cuadrado tiene 4 ejes de simetría (2 medios y 2 diagonales).' },
        { name: 'triángulo equilátero (3 lados iguales)', axes: 3, exp: 'El triángulo equilátero tiene 3 ejes de simetría.' },
        { name: 'pentágono regular (5 lados iguales)', axes: 5, exp: 'Todo polígono regular de 5 lados tiene 5 ejes de simetría.' },
        { name: 'hexágono regular (6 lados iguales)', axes: 6, exp: 'Todo polígono regular de 6 lados tiene 6 ejes de simetría.' },
      ];
      const otherFigs = [
        { name: 'rectángulo (no cuadrado)', axes: 2, exp: 'El rectángulo tiene 2 ejes de simetría (vertical y horizontal).' },
        { name: 'triángulo isósceles (solo 2 lados iguales)', axes: 1, exp: 'Tiene exactamente 1 eje de simetría por su vértice principal.' },
        { name: 'triángulo escaleno (3 lados distintos)', axes: 0, exp: 'No tiene ningún eje de simetría.' },
        { name: 'rombo (no cuadrado)', axes: 2, exp: 'El rombo tiene 2 ejes de simetría correspondientes a sus diagonales.' },
      ];
      if (sub === 0) {
        const f = regularFigs[Math.floor(absV / 3) % regularFigs.length];
        return {
          id: qId,
          prompt: `¿Cuántas líneas (ejes) de simetría tiene un ${f.name}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(f.axes),
          explanation: f.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ejes en Polígonos Regulares',
        };
      }
      if (sub === 1) {
        const f = otherFigs[Math.floor(absV / 3) % otherFigs.length];
        return {
          id: qId,
          prompt: `Si doblas un ${f.name} para hacer coincidir sus dos mitades, ¿cuántos ejes de simetría distintos posee?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(f.axes),
          explanation: f.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Simetría en Triángulos y Cuadriláteros',
        };
      }
      const mult = randInt(2, 4);
      const fig2 = randChoice([
        { n: 'cuadrado', a: 4 },
        { n: 'rectángulo', a: 2 },
        { n: 'triángulo equilátero', a: 3 },
      ]);
      return {
        id: qId,
        prompt: `${name} dibujó ${mult} figuras congruentes (cada una es un ${fig2.n}). ¿Cuántos ejes de simetría tiene EN TOTAL si cuentas los de todas las figuras juntas?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(mult * fig2.a),
        explanation: `Cada ${fig2.n} aporta ${fig2.a} ejes: ${mult} × ${fig2.a} = ${mult * fig2.a}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Conteo Total de Ejes',
      };
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const letters = [
          { l: 'A', ans: '1 eje vertical', opts: ['Ninguno', '2 ejes (vertical y horizontal)', '4 ejes'] },
          { l: 'H', ans: '2 ejes (vertical y horizontal)', opts: ['Ninguno', '1 eje diagonal solamente', '4 ejes'] },
          { l: 'F', ans: 'Ningún eje de simetría', opts: ['1 eje vertical', '1 eje horizontal', '2 ejes'] },
          { l: 'M', ans: '1 eje vertical', opts: ['Ninguno', '1 eje horizontal', '2 ejes'] },
          { l: 'E', ans: '1 eje horizontal', opts: ['1 eje vertical', 'Ninguno', '2 ejes'] },
          { l: 'I', ans: '2 ejes (vertical y horizontal)', opts: ['Ninguno', '1 eje diagonal solamente', '3 ejes'] },
          { l: 'Z', ans: 'Ningún eje de simetría', opts: ['1 eje vertical', '1 eje horizontal', '2 ejes'] },
          { l: 'T', ans: '1 eje vertical', opts: ['1 eje horizontal', 'Ninguno', '2 ejes'] },
          { l: 'C', ans: '1 eje horizontal', opts: ['1 eje vertical', 'Ninguno', '2 ejes'] },
          { l: 'X', ans: '2 ejes (vertical y horizontal)', opts: ['Ninguno', '1 eje vertical solamente', '3 ejes'] },
          { l: 'W', ans: '1 eje vertical', opts: ['Ninguno', '1 eje horizontal', '2 ejes'] },
          { l: 'B', ans: '1 eje horizontal', opts: ['1 eje vertical', 'Ninguno', '2 ejes'] },
          { l: 'N', ans: 'Ningún eje de simetría', opts: ['1 eje vertical', '1 eje horizontal', '2 ejes'] },
        ];
        const lt = letters[Math.floor(absV / 3) % letters.length];
        return {
          id: qId,
          prompt: `${name} observa la letra mayúscula simétrica de imprenta "${lt.l}". ¿Cuántos y qué ejes de simetría posee?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(lt.ans, lt.opts),
          correctAnswer: lt.ans,
          explanation: `Al doblar la letra "${lt.l}", sus mitades coinciden exactamente según: ${lt.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Simetría en Letras',
        };
      } else if (sub === 1) {
        const nSides = randInt(5, 20);
        return {
          id: qId,
          prompt: `Un polígono regular tiene todos sus ${nSides} lados y ángulos exactamente iguales. ¿Cuántos ejes de simetría tiene?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(nSides),
          explanation: `Un polígono regular de ${nSides} lados tiene exactamente ${nSides} ejes de simetría.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Polígonos Regulares',
        };
      } else {
        const k = randInt(2, 6);
        const shape = randChoice([
          { n: 'pentágonos regulares (5 ejes c/u)', ax: 5 },
          { n: 'hexágonos regulares (6 ejes c/u)', ax: 6 },
          { n: 'octágonos regulares (8 ejes c/u)', ax: 8 },
          { n: 'triángulos isósceles no equiláteros (1 eje c/u)', ax: 1 },
          { n: 'rectángulos no cuadrados (2 ejes c/u)', ax: 2 },
        ]);
        return {
          id: qId,
          prompt: `En un mosaico escolar hay ${k} ${shape.n}. Si cuentas los ejes de simetría de cada figura por separado, ¿cuántos ejes hay en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(k * shape.ax),
          explanation: `${k} × ${shape.ax} = ${k * shape.ax} ejes de simetría.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Suma de Ejes en Figuras',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const dist = randInt(2, 12);
        const dir = absV % 2 === 0 ? ['izquierda', 'derecha'] : ['arriba', 'abajo'];
        return {
          id: qId,
          prompt: `Una figura simétrica se dobla por su eje. Si un vértice está a ${dist} cuadritos a la ${dir[0]} del eje, ¿a cuántos cuadritos al lado contrario (${dir[1]}) queda su vértice simétrico?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(dist),
          explanation: `El punto y su imagen siempre están a igual distancia del eje de simetría (${dist} cuadritos).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Distancia al Eje',
        };
      } else if (sub === 1) {
        const dist = randInt(3, 14);
        return {
          id: qId,
          prompt: `En la cuadrícula de ${name}, el punto P está a ${dist} cuadritos a la izquierda de un eje vertical de simetría. ¿Cuántos cuadritos separan al punto P de su punto simétrico P'?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(dist * 2),
          explanation: `La separación total es ${dist} + ${dist} = ${dist * 2} cuadritos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Separación P a P\'',
        };
      } else {
        const areaHalf = randInt(5, 25);
        return {
          id: qId,
          prompt: `Si una figura simétrica se dobla por su eje y una sola de sus mitades cubre ${areaHalf} cuadritos de área, ¿cuántos cuadritos cubre la figura completa?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(areaHalf * 2),
          explanation: `Ambas mitades son congruentes: 2 × ${areaHalf} = ${areaHalf * 2} cuadritos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Área de Figura Simétrica',
        };
      }
    }
  },

  '4_basico::OA 18': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        const steps = randInt(2, 9);
        const dir = randChoice(['a la derecha', 'hacia arriba', 'a la izquierda', 'hacia abajo']);
        return {
          id: qId,
          prompt: `Si trasladas un triángulo en una cuadrícula ${steps} cuadritos ${dir}, ¿cambia el tamaño o la forma del triángulo?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('No, mantiene exactamente la misma forma y tamaño', [
            'Sí, crece según los pasos avanzados',
            'Sí, se transforma en un cuadrado',
            'Sí, se reduce a la mitad',
          ]),
          correctAnswer: 'No, mantiene exactamente la misma forma y tamaño',
          explanation: 'La traslación es una isometría: mantiene forma y tamaño.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Propiedad de Traslación',
        };
      } else if (sub === 1) {
        const deg = randChoice([90, 180, 270]);
        return {
          id: qId,
          prompt: `Si ${name} hace girar una figura ${deg}° alrededor de uno de sus vértices, ¿qué transformación isométrica realizó?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Rotación', ['Traslación', 'Reflexión', 'Ampliación']),
          correctAnswer: 'Rotación',
          explanation: `Girar un ángulo (${deg}°) respecto a un punto es una rotación.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Identificar Rotación',
        };
      } else if (sub === 2) {
        const axis = randChoice(['vertical', 'horizontal', 'diagonal']);
        return {
          id: qId,
          prompt: `${name} dobló una cuadrícula por una línea ${axis} para obtener la imagen espejo de una bandera. ¿Qué transformación aplicó?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Reflexión', ['Traslación', 'Rotación', 'Duplicación de tamaño']),
          correctAnswer: 'Reflexión',
          explanation: `Obtener la imagen espejo respecto de un eje es una reflexión.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Identificar Reflexión',
        };
      } else {
        const side = randInt(4, 15);
        return {
          id: qId,
          prompt: `Un triángulo tiene un lado de ${side} cm. Si se traslada en el cuaderno sin girar, ¿cuánto mide ese lado en la nueva posición (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(side),
          explanation: `En toda traslación las medidas se conservan (${side} cm).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Conservación en Isometrías',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const side = randInt(3, 18);
        return {
          id: qId,
          prompt: `Un cuadrado de lado ${side} cm se traslada 6 cuadritos hacia arriba y luego se refleja respecto a un eje vertical. ¿Cuánto mide ahora el lado del cuadrado resultante (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(side),
          explanation: `Las isometrías no alteran medidas: sigue midiendo ${side} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Conservación de Medidas',
        };
      } else if (sub === 1) {
        const perim = randInt(12, 36);
        return {
          id: qId,
          prompt: `Un rectángulo de perímetro ${perim} cm sufre una rotación de 90°. ¿Cuál es el perímetro del rectángulo rotado (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(perim),
          explanation: `Al rotar se conserva la forma y medidas, por lo que el perímetro sigue siendo ${perim} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Perímetro e Isometrías',
        };
      } else {
        const ang = randInt(25, 80);
        return {
          id: qId,
          prompt: `Un ángulo de un triángulo mide ${ang}°. Si reflejamos todo el triángulo respecto a un eje vertical, ¿cuántos grados mide ese ángulo en la imagen?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ang),
          explanation: `La reflexión conserva las medidas angulares (${ang}°).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ángulos en Reflexión',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const deg = randChoice([90, 180, 270]);
        const startDir = randChoice([
          { name: 'ARRIBA', res90: 'Hacia la derecha', res180: 'Hacia abajo', res270: 'Hacia la izquierda' },
          { name: 'LA DERECHA', res90: 'Hacia abajo', res180: 'Hacia la izquierda', res270: 'Hacia arriba' },
          { name: 'ABAJO', res90: 'Hacia la izquierda', res180: 'Hacia arriba', res270: 'Hacia la derecha' },
          { name: 'LA IZQUIERDA', res90: 'Hacia arriba', res180: 'Hacia la derecha', res270: 'Hacia abajo' },
        ]);
        const desc = deg === 90 ? 'un cuarto de vuelta (90°)' : deg === 180 ? 'media vuelta (180°)' : 'tres cuartos de vuelta (270°)';
        const ans = deg === 90 ? startDir.res90 : deg === 180 ? startDir.res180 : startDir.res270;
        return {
          id: qId,
          prompt: `Si una flecha apunta hacia ${startDir.name} y la rotas ${desc} en sentido horario (como el reloj), ¿hacia dónde apunta ahora?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, ['Hacia arriba', 'Hacia la derecha', 'Hacia abajo', 'Hacia la izquierda']),
          correctAnswer: ans,
          explanation: `Al rotar ${deg}° horario desde ${startDir.name.toLowerCase()}, apunta ${ans.toLowerCase()}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Rotación Horaria',
        };
      } else if (sub === 1) {
        const dx1 = randInt(2, 7);
        const dx2 = randInt(2, 7);
        return {
          id: qId,
          prompt: `${name} traslada un punto ${dx1} cuadritos a la derecha y luego otros ${dx2} cuadritos en la misma dirección. ¿De cuántos cuadritos fue la traslación total equivalente?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(dx1 + dx2),
          explanation: `${dx1} + ${dx2} = ${dx1 + dx2} cuadritos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Composición de Traslaciones',
        };
      } else {
        const d = randInt(4, 15);
        return {
          id: qId,
          prompt: `El punto A está a ${d} cuadritos a la izquierda de un eje de simetría y se refleja obteniendo A'. ¿Qué distancia en cuadritos hay entre A y A'?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(d * 2),
          explanation: `${d} cuadritos hasta el eje + ${d} al otro lado = ${d * 2} cuadritos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Simetría y Distancia',
        };
      }
    }
  },

  '4_basico::OA 19': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const deg = randChoice([25, 35, 40, 60, 75, 110, 125, 140, 160]);
        const tipo = deg < 90 ? 'Agudo (menor que 90°)' : 'Obtuso (entre 90° y 180°)';
        return {
          id: qId,
          prompt: `Observa un ángulo que mide ${deg}°. ¿Cómo se clasifica según su medida?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: deg, label: `${deg}°` },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(tipo, ['Agudo (menor que 90°)', 'Recto (90°)', 'Obtuso (entre 90° y 180°)', 'Extendido (180°)']),
          correctAnswer: tipo,
          explanation: `Un ángulo de ${deg}° es ${tipo}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulos Agudos y Obtusos',
        };
      }
      if (sub === 1) {
        const fixedD = randChoice([45, 90, 180, 360]);
        const nameD = fixedD === 45 ? 'la mitad de un ángulo recto' : fixedD === 90 ? 'un ángulo recto' : fixedD === 180 ? 'un ángulo extendido (llano)' : 'un ángulo completo (vuelta entera)';
        return {
          id: qId,
          prompt: `¿Cuántos grados mide exactamente ${nameD}?`,
          visualType: fixedD < 360 ? 'angle_figure' : 'none',
          visualData: { kind: 'angle_arc', degrees: fixedD, label: '?' },
          questionType: 'numeric',
          correctAnswer: String(fixedD),
          explanation: `${nameD} mide ${fixedD}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Medidas Referentes',
        };
      }
      const clocks = [
        { q: 'las manecillas de un reloj análogo cuando marca exactamente las 3:00 en punto', deg: 90, ans: 'Recto (90°)', opts: ['Agudo (menor que 90°)', 'Obtuso (mayor que 90°)', 'Extendido (180°)'] },
        { q: 'las manecillas de un reloj cuando marca exactamente las 6:00 en punto', deg: 180, ans: 'Extendido (180°)', opts: ['Recto (90°)', 'Agudo (menor que 90°)', 'Obtuso (entre 90° y 180°)'] },
        { q: 'las manecillas de un reloj cuando marca las 2:00 en punto (60°)', deg: 60, ans: 'Agudo (menor que 90°)', opts: ['Recto (90°)', 'Obtuso (entre 90° y 180°)', 'Extendido (180°)'] },
        { q: 'las manecillas de un reloj cuando marca las 4:00 en punto (120°)', deg: 120, ans: 'Obtuso (entre 90° y 180°)', opts: ['Agudo (menor que 90°)', 'Recto (90°)', 'Extendido (180°)'] },
      ];
      const cl = clocks[Math.floor(absV / 3) % clocks.length];
      return {
        id: qId,
        prompt: `¿Qué tipo de ángulo forman ${cl.q}?`,
        visualType: 'angle_figure',
        visualData: { kind: 'angle_arc', degrees: cl.deg, label: `${cl.deg}°` },
        questionType: 'multiple_choice',
        options: uniqueMcOptions(cl.ans, cl.opts),
        correctAnswer: cl.ans,
        explanation: `Ese ángulo mide ${cl.deg}° y corresponde a ${cl.ans}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Ángulos en Situaciones Cotidianas',
      };
    } else if (level === 'medio') {
      const sub = absV % 3;
      const deg = randInt(3, 33) * 5; // 15..165 step 5
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Al medir un ángulo con el transportador, un rayo pasa por 0° y el otro marca exactamente ${deg}°. ¿Cuál es su medida en grados?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: deg, label: '?' },
          questionType: 'numeric',
          correctAnswer: String(deg),
          explanation: `Al partir desde 0°, la medida se lee directamente en ${deg}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Lectura del Transportador',
        };
      } else if (sub === 1) {
        const a1 = randInt(4, 16) * 10;
        const a2 = a1 + randInt(2, 6) * 5;
        return {
          id: qId,
          prompt: `Un ángulo mide ${a1}° y otro mide ${a2}°. ¿Por cuántos grados es mayor el segundo ángulo que el primero?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(a2 - a1),
          explanation: `${a2}° − ${a1}° = ${a2 - a1}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Comparación de Medidas',
        };
      } else {
        const d1 = randInt(20, 75);
        const d2 = randInt(20, 75);
        return {
          id: qId,
          prompt: `Si juntas un ángulo de ${d1}° con otro ángulo consecutivo de ${d2}°, ¿cuánto mide el ángulo total formado (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(d1 + d2),
          explanation: `${d1}° + ${d2}° = ${d1 + d2}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Construcción Aditiva de Ángulos',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const start = randChoice([10, 15, 20, 25, 30, 35, 40, 50]);
        const span = randInt(3, 22) * 5; // 15..110 step 5
        const end = start + span;
        return {
          id: qId,
          prompt: `Un estudiante apoyó el transportador fuera del cero: un lado quedó en ${start}° y el otro lado quedó en ${end}°. ¿Cuánto mide el ángulo (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(span),
          explanation: `Diferencia entre lecturas: ${end}° − ${start}° = ${span}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Medición sin Cero',
        };
      } else if (sub === 1) {
        const total = randChoice([90, 120, 150, 180]);
        const part = randInt(20, total - 15);
        return {
          id: qId,
          prompt: `Un ángulo grande de ${total}° está dividido en dos partes. Si una parte mide ${part}°, ¿cuántos grados mide la otra parte?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(total - part),
          explanation: `${total}° − ${part}° = ${total - part}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Resta de Ángulos',
        };
      } else {
        const hours = randInt(1, 5);
        return {
          id: qId,
          prompt: `En un reloj análogo, entre cada dos números seguidos (por ejemplo de las 12 a la 1) hay 30°. ¿Qué ángulo en grados forman las manecillas a las ${hours}:00 en punto?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(hours * 30),
          explanation: `De 12 a ${hours} hay ${hours} espacios de 30°: ${hours} × 30° = ${hours * 30}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Ángulos en el Reloj',
        };
      }
    }
  },

  // =========================================================
  // 5° BÁSICO GEOMETRÍA: OA 16, OA 17, OA 18
  // =========================================================
  '5_basico::OA 16': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    const x = randInt(1, 9);
    const y = randInt(1, 9);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En el primer cuadrante del plano cartesiano, ¿cuál par ordenado representa avanzar ${x} unidades en el eje X y subir ${y} unidades en el eje Y desde (0, 0)?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${x}, ${y})`, [`(${y}, ${x})`, `(0, ${x + y})`, `(${x + 1}, ${Math.max(0, y - 1)})`], ['(1, 3)', '(2, 5)', '(4, 1)', '(6, 2)']),
          correctAnswer: `(${x}, ${y})`,
          explanation: `Primero se escribe la coordenada horizontal X (${x}) y luego la vertical Y (${y}): (${x}, ${y}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Primer Cuadrante',
        };
      } else if (sub === 1) {
        const askX = absV % 6 < 3;
        return {
          id: qId,
          prompt: `El punto P está ubicado en (${x}, ${y}) del primer cuadrante. ¿Cuál es el valor de su coordenada ${askX ? 'X (horizontal / abscisa)' : 'Y (vertical / ordenada)'}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(askX ? x : y),
          explanation: `En (${x}, ${y}), el primer valor es X = ${x} y el segundo es Y = ${y}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Identificar X e Y',
        };
      } else {
        const onXAxis = absV % 2 === 0;
        const val = randInt(2, 9);
        const pt = onXAxis ? `(${val}, 0)` : `(0, ${val})`;
        return {
          id: qId,
          prompt: `${name} ubicó el punto ${pt} en el primer cuadrante. ¿Sobre qué parte del plano cartesiano se encuentra exactamente?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            onXAxis ? 'Sobre el eje horizontal X' : 'Sobre el eje vertical Y',
            [onXAxis ? 'Sobre el eje vertical Y' : 'Sobre el eje horizontal X', 'En el origen (0, 0)', 'Fuera del primer cuadrante']
          ),
          correctAnswer: onXAxis ? 'Sobre el eje horizontal X' : 'Sobre el eje vertical Y',
          explanation: onXAxis ? 'Cuando y = 0, el punto queda sobre el eje X.' : 'Cuando x = 0, el punto queda sobre el eje Y.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Puntos sobre los Ejes',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      const dx = randInt(2, 6);
      const dy = randInt(2, 6);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Un punto A está en (${x}, ${y}) del primer cuadrante. Si se traslada ${dx} unidades a la derecha y ${dy} unidades hacia arriba, ¿en qué punto queda?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${x + dx}, ${y + dy})`, [`(${x + dy}, ${y + dx})`, `(${Math.max(0, x - dx)}, ${y + dy})`, `(${x + dx}, ${y})`], ['(1, 2)', '(3, 7)', '(5, 4)', '(8, 3)']),
          correctAnswer: `(${x + dx}, ${y + dy})`,
          explanation: `(${x} + ${dx}, ${y} + ${dy}) = (${x + dx}, ${y + dy}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Movimiento en Primer Cuadrante',
        };
      } else if (sub === 1) {
        const x2 = x + dx;
        const y2 = y + dy;
        return {
          id: qId,
          prompt: `${name} movió un vértice desde (${x}, ${y}) hasta (${x2}, ${y2}) en el primer cuadrante. ¿Cuántas unidades en total avanzó (horizontal + vertical)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(dx + dy),
          explanation: `Avanzó ${dx} en X y ${dy} en Y: ${dx} + ${dy} = ${dx + dy} unidades.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Desplazamiento en Ejes',
        };
      } else {
        const xm = randInt(1, 7);
        const ym = randInt(1, 7);
        return {
          id: qId,
          prompt: `Un segmento une A(${xm}, ${ym}) con B(${xm + dx}, ${ym}) en el plano cartesiano. ¿Cuál es la longitud de ese segmento horizontal (en unidades)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(dx),
          explanation: `Al compartir la misma altura Y = ${ym}, la longitud es ${xm + dx} − ${xm} = ${dx}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Segmentos en el Plano',
        };
      }
    } else {
      const sub = absV % 3;
      const x1 = randInt(1, 5);
      const y1 = randInt(1, 5);
      const lado = randInt(3, 7);
      const alto = randInt(2, 6);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Tres vértices de un rectángulo en el primer cuadrante son A(${x1}, ${y1}), B(${x1 + lado}, ${y1}) y D(${x1}, ${y1 + alto}). ¿Cuáles son las coordenadas del cuarto vértice C?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(
            `(${x1 + lado}, ${y1 + alto})`,
            [`(${x1 + alto}, ${y1 + lado})`, `(${x1 + lado}, ${y1})`, `(${x1}, ${y1 + lado})`],
            ['(2, 5)', '(7, 4)', '(9, 6)', '(5, 8)']
          ),
          correctAnswer: `(${x1 + lado}, ${y1 + alto})`,
          explanation: `C comparte X con B (${x1 + lado}) e Y con D (${y1 + alto}): (${x1 + lado}, ${y1 + alto}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Figuras en el Plano',
        };
      } else if (sub === 1) {
        const perim = 2 * (lado + alto);
        return {
          id: qId,
          prompt: `Un rectángulo en el plano tiene vértices (${x1}, ${y1}), (${x1 + lado}, ${y1}), (${x1 + lado}, ${y1 + alto}) y (${x1}, ${y1 + alto}). ¿Cuál es su PERÍMETRO en unidades?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(perim),
          explanation: `Ancho = ${lado}, alto = ${alto}. Perímetro = 2×(${lado} + ${alto}) = ${perim}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Perímetro en el Plano',
        };
      } else {
        const area = lado * alto;
        return {
          id: qId,
          prompt: `En el primer cuadrante se dibuja un rectángulo con vértices (${x1}, ${y1}), (${x1 + lado}, ${y1}), (${x1 + lado}, ${y1 + alto}) y (${x1}, ${y1 + alto}). ¿Cuántas unidades cuadradas mide su ÁREA?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(area),
          explanation: `Base = ${lado}, altura = ${alto}. Área = ${lado} × ${alto} = ${area}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Área en el Plano',
        };
      }
    }
  },

  '5_basico::OA 17': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const parallelItems = [
        { q: 'dos líneas o lados de una ventana que nunca se cruzan y mantienen siempre la misma distancia', ans: 'Paralelos', opts: ['Perpendiculares', 'Secantes oblicuos', 'Curvos'], exp: 'Las líneas paralelas conservan distancia constante y no se intersecan.' },
        { q: 'la tapa superior y la base inferior de una caja de zapatos (paralelepípedo)', ans: 'Caras paralelas', opts: ['Caras perpendiculares', 'Caras secantes en una arista', 'Caras curvas'], exp: 'Están frente a frente y nunca se intersectan: son paralelas.' },
        { q: 'dos peldaños horizontales consecutivos de una escalera recta', ans: 'Segmentos paralelos', opts: ['Segmentos perpendiculares', 'Segmentos curvos', 'Ángulos agudos'], exp: 'Los peldaños van en la misma dirección manteniendo distancia.' },
      ];
      const perpItems = [
        { q: 'las dos líneas de la esquina de una hoja que se cortan formando exactamente 90°', ans: 'Perpendiculares', opts: ['Paralelos', 'Coincidentes', 'Divergentes'], exp: 'Las rectas perpendiculares se intersecan formando 90°.' },
        { q: 'el suelo de la sala y una de las paredes verticales de la esquina', ans: 'Planos perpendiculares (forman 90°)', opts: ['Planos paralelos', 'Planos que no se tocan', 'Planos circulares'], exp: 'El suelo y la pared forman un ángulo diedro de 90°.' },
        { q: 'el signo "+" formado por una barra horizontal y otra vertical a 90°', ans: 'Segmentos perpendiculares', opts: ['Segmentos paralelos', 'Segmentos sin intersección', 'Arcos'], exp: 'Se cortan en un punto formando ángulos de 90°.' },
      ];
      const sub = absV % 3;
      if (sub === 0) {
        const it = parallelItems[Math.floor(absV / 3) % parallelItems.length];
        return {
          id: qId,
          prompt: `${name} observa ${it.q}. ¿Cómo son entre sí?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(it.ans, it.opts),
          correctAnswer: it.ans,
          explanation: it.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reconocer Paralelismo',
        };
      }
      if (sub === 1) {
        const it = perpItems[Math.floor(absV / 3) % perpItems.length];
        return {
          id: qId,
          prompt: `Si dos rectas o superficies corresponden a ${it.q}, ¿qué relación geométrica cumplen?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(it.ans, it.opts),
          correctAnswer: it.ans,
          explanation: it.exp,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reconocer Perpendicularidad',
        };
      }
      const n = randInt(2, 6);
      const fig = randChoice([
        { name: 'rectángulos', pairs: 2 },
        { name: 'cuadrados', pairs: 2 },
        { name: 'romboides', pairs: 2 },
        { name: 'trapecios', pairs: 1 },
      ]);
      return {
        id: qId,
        prompt: `Si cada ${fig.name.slice(0, -1)} tiene ${fig.pairs} par(es) de lados paralelos, ¿cuántos pares de lados paralelos hay en ${n} ${fig.name}?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(n * fig.pairs),
        explanation: `${n} × ${fig.pairs} = ${n * fig.pairs} pares de lados paralelos.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Pares Paralelos en 2D',
      };
    } else if (level === 'medio') {
      const sub = absV % 4;
      if (sub === 0) {
        const shapes = [
          { q: '¿Cuántos pares de lados opuestos PARALELOS tiene un rectángulo o un romboide?', ans: '2' },
          { q: '¿Cuántos pares de lados PARALELOS tiene un trapecio común?', ans: '1' },
          { q: '¿Cuántos pares de lados PARALELOS tiene un triángulo cualquiera?', ans: '0' },
          { q: '¿Cuántos pares de lados opuestos PARALELOS tiene un hexágono regular?', ans: '3' },
        ];
        const s = shapes[Math.floor(absV / 4) % shapes.length];
        return {
          id: qId,
          prompt: s.q,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: s.ans,
          explanation: `Tiene ${s.ans} par(es) de lados paralelos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Paralelismo en Cuadriláteros',
        };
      } else if (sub === 1) {
        const mult = randInt(2, 5);
        const body = absV % 8 < 4 ? 'cubo' : 'paralelepípedo';
        return {
          id: qId,
          prompt: `Un ${body} tiene 3 pares de caras opuestas paralelas (arriba-abajo, frente-atrás, izquierda-derecha). ¿Cuántos pares de caras paralelas hay en ${mult} ${body}s?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: 4, width: 3, height: body === 'cubo' ? 4 : 2, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(mult * 3),
          explanation: `${mult} × 3 = ${mult * 3} pares de caras paralelas.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Caras Paralelas en 3D',
        };
      } else if (sub === 2) {
        const figs = [
          { n: 'un cuadrado o rectángulo', perp: 4 },
          { n: 'un triángulo rectángulo', perp: 1 },
          { n: 'un trapecio rectángulo', perp: 2 },
        ];
        const f = figs[Math.floor(absV / 4) % figs.length];
        const k = randInt(1, 4);
        return {
          id: qId,
          prompt: `¿Cuántos ángulos rectos de 90° (esquinas con lados perpendiculares) hay en ${k} figura${k > 1 ? 's' : ''} de tipo "${f.n}"?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(k * f.perp),
          explanation: `Cada uno tiene ${f.perp} esquina(s) perpendicular(es): ${k} × ${f.perp} = ${k * f.perp}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Lados Perpendiculares',
        };
      } else {
        const st = randChoice([
          { q: 'En el paralelepípedo de un edificio, la cara del techo y la cara de la pared frontal son:', ans: 'Perpendiculares', opts: ['Paralelas', 'Curvas', 'No se intersectan'] },
          { q: 'En un cubo, una arista vertical y una arista horizontal que nacen del mismo vértice son:', ans: 'Perpendiculares (90°)', opts: ['Paralelas', 'Alabeadas sin tocarse', 'Opuestas'] },
          { q: 'En un cubo, dos aristas verticales ubicadas en esquinas opuestas de la base son:', ans: 'Paralelas', opts: ['Perpendiculares', 'Secantes en 45°', 'Curvas'] },
        ]);
        return {
          id: qId,
          prompt: st.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(st.ans, st.opts),
          correctAnswer: st.ans,
          explanation: `Corresponde a: ${st.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Aristas y Caras 3D',
        };
      }
    } else {
      const sub = absV % 4;
      if (sub === 0) {
        const len = randInt(5, 16);
        return {
          id: qId,
          prompt: `En un rectángulo ABCD, el lado AB es paralelo al lado CD y el lado BC es perpendicular a AB. Si AB = ${len} cm, ¿cuánto mide su lado paralelo CD (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(len),
          explanation: `En todo rectángulo los lados paralelos opuestos tienen igual medida: CD = ${len} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Medidas con Lados Paralelos',
        };
      } else if (sub === 1) {
        const a = randInt(25, 70);
        return {
          id: qId,
          prompt: `Dos rectas L1 y L2 son PERPENDICULARES (se cortan en 90°). Si dividimos uno de sus ángulos rectos con un rayo formando un ángulo de ${a}°, ¿cuánto mide el otro ángulo restante del ángulo recto?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(90 - a),
          explanation: `Como son perpendiculares suman 90°: 90° − ${a}° = ${90 - a}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Perpendicularidad y Ángulos',
        };
      } else if (sub === 2) {
        const streets = [
          { q: 'En el plano de Arica, Av. 21 de Mayo y Av. Colón corren paralelas, y calle Sotomayor las cruza en forma perpendicular. ¿Qué relación hay entre Av. Colón y calle Sotomayor?', ans: 'Son perpendiculares (forman 90°)', opts: ['Son paralelas', 'No se cruzan nunca', 'Forman 180°'] },
          { q: 'Si la recta A es paralela a la recta B, y la recta B es paralela a la recta C (distintas entre sí), ¿cómo son A y C?', ans: 'Son paralelas entre sí', opts: ['Son perpendiculares', 'Forman un triángulo', 'Se cortan en 45°'] },
          { q: 'Si dos rectas distintas A y B son ambas perpendiculares a una misma recta horizontal H en el plano, ¿cómo son A y B entre sí?', ans: 'Son paralelas entre sí', opts: ['Se cruzan en 90°', 'Se tocan en un punto', 'Forman un círculo'] },
        ];
        const st = streets[Math.floor(absV / 4) % streets.length];
        return {
          id: qId,
          prompt: st.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(st.ans, st.opts),
          correctAnswer: st.ans,
          explanation: st.ans + '.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Razonamiento en el Plano',
        };
      } else {
        const nCubos = randInt(2, 5);
        return {
          id: qId,
          prompt: `En 1 cubo cada cara tiene 4 caras vecinas perpendiculares a ella. Si ${name} marca en ${nCubos} cubos la cara de arriba de cada uno, ¿cuántas caras laterales perpendiculares a la cara de arriba hay en total entre todos los cubos?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(nCubos * 4),
          explanation: `Cada cubo tiene 4 caras laterales perpendiculares a la superior: ${nCubos} × 4 = ${nCubos * 4}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Caras Perpendiculares en 3D',
        };
      }
    }
  },

  '5_basico::OA 18': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 4;
      if (sub === 0) {
        const tf = randChoice(['traslación', 'rotación', 'reflexión']);
        return {
          id: qId,
          prompt: `Si a una figura 2D se le aplica una ${tf}, ¿por qué la figura imagen resulta CONGRUENTE con la original?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('Porque conserva exactamente la misma forma y el mismo tamaño', [
            'Porque cambia su tamaño al doble',
            'Porque pierde la mitad de sus lados',
            'Porque cambia de triángulo a cuadrado',
          ]),
          correctAnswer: 'Porque conserva exactamente la misma forma y el mismo tamaño',
          explanation: `Toda ${tf} es una isometría que mantiene forma y tamaño (congruencia).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Concepto de Congruencia',
        };
      } else if (sub === 1) {
        const side = randInt(3, 19);
        const tf = randChoice(['traslada 5 unidades', 'rota 90°', 'refleja en un espejo']);
        return {
          id: qId,
          prompt: `Un cuadrado de lado ${side} cm se ${tf}. ¿Cuántos cm mide el lado del cuadrado congruente resultante?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(side),
          explanation: `Las figuras congruentes conservan sus medidas: ${side} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Congruencia tras Isometría',
        };
      } else if (sub === 2) {
        const ang = randInt(25, 85);
        return {
          id: qId,
          prompt: `Si dos triángulos son congruentes y en el primero un ángulo mide ${ang}°, ¿cuánto mide su ángulo correspondiente en el segundo triángulo (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ang),
          explanation: `En triángulos congruentes, los ángulos homólogos miden igual (${ang}°).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulos Congruentes',
        };
      } else {
        const area = randInt(8, 36);
        return {
          id: qId,
          prompt: `${name} dibujó un rectángulo de ${area} cm² de área y luego dibujó otro rectángulo CONGRUENTE tras girarlo 180°. ¿Cuál es el área de la segunda figura (en cm²)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(area),
          explanation: `Dos figuras congruentes tienen exactamente la misma área (${area} cm²).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Área en Congruencia',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      const b = randInt(5, 18);
      const c = randInt(4, 15);
      const a = randInt(4, 14);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `El triángulo ABC es congruente con el triángulo DEF tras una rotación. Si el lado AB mide ${b} cm y el lado BC mide ${c} cm, ¿cuánto mide el lado correspondiente DE (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(b),
          explanation: `Por congruencia, los lados correspondientes miden lo mismo: DE = AB = ${b} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Lados Correspondientes',
        };
      } else if (sub === 1) {
        const perim = a + b + c;
        return {
          id: qId,
          prompt: `Un triángulo tiene lados de ${a} cm, ${b} cm y ${c} cm. Se le aplica una reflexión obteniendo un triángulo congruente. ¿Cuál es el PERÍMETRO del nuevo triángulo (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(perim),
          explanation: `Mantiene los mismos lados: ${a} + ${b} + ${c} = ${perim} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Perímetro Congruente',
        };
      } else {
        const pairQs = [
          { q: 'Dos cuadrados: uno tiene 4 cm de lado y el otro 8 cm de lado. ¿Son congruentes?', ans: 'No, porque tienen distinto tamaño aunque tengan la misma forma', opts: ['Sí, porque ambos son cuadrados', 'Sí, porque 8 es el doble de 4', 'Solo si uno se gira'] },
          { q: 'Si recortas dos hojas iguales de un cuaderno y las superpones exactamente una encima de la otra, ¿son congruentes?', ans: 'Sí, porque coinciden exactamente en forma y tamaño', opts: ['No, porque están en distinto lugar', 'No, porque son rectángulos', 'Solo si se doblan por la mitad'] },
        ];
        const pq = pairQs[Math.floor(absV / 3) % pairQs.length];
        return {
          id: qId,
          prompt: pq.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(pq.ans, pq.opts),
          correctAnswer: pq.ans,
          explanation: pq.ans + '.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Identificar Congruencia',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const a = randInt(35, 78);
        return {
          id: qId,
          prompt: `Un cuadrilátero es reflejado respecto a una recta. Si uno de sus ángulos interiores medía ${a}°, ¿cuánto mide su ángulo homólogo en la figura imagen (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(a),
          explanation: `Las isometrías conservan las medidas de los ángulos (${a}°).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Conservación de Ángulos',
        };
      } else if (sub === 1) {
        const a1 = randInt(40, 75);
        const a2 = randInt(40, 75);
        const a3 = 180 - a1 - a2;
        return {
          id: qId,
          prompt: `Los triángulos PQR y STU son congruentes. Si en PQR el ángulo P mide ${a1}° y el ángulo Q mide ${a2}°, ¿cuánto mide el ángulo U (correspondiente a R) en grados?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(a3),
          explanation: `R = 180° − (${a1}° + ${a2}°) = ${a3}°, y por congruencia U = R = ${a3}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Deducción en Triángulos Congruentes',
        };
      } else {
        const perim = randInt(20, 48);
        const l1 = randInt(6, 10);
        const l2 = randInt(5, 9);
        const l3 = perim - l1 - l2;
        return {
          id: qId,
          prompt: `${name} tiene dos triángulos congruentes ΔABC y ΔMNO de perímetro ${perim} cm cada uno. Si MN = ${l1} cm y NO = ${l2} cm, ¿cuánto mide el lado AC del primer triángulo (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(l3),
          explanation: `MO = ${perim} − (${l1} + ${l2}) = ${l3} cm; por congruencia AC = MO = ${l3} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Lado Faltante por Congruencia',
        };
      }
    }
  },

  // =========================================================
  // 6° BÁSICO GEOMETRÍA: OA 12, OA 13, OA 14, OA 15, OA 16, OA 17
  // =========================================================
  '6_basico::OA 12': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const kinds = [
          { q: 'sus 3 lados de igual medida', ans: 'Equilátero', opts: ['Isósceles', 'Escaleno', 'Rectángulo'] },
          { q: 'exactamente 2 lados iguales y 1 distinto', ans: 'Isósceles', opts: ['Equilátero', 'Escaleno', 'Obtusángulo'] },
          { q: 'sus 3 lados de medidas diferentes entre sí', ans: 'Escaleno', opts: ['Equilátero', 'Isósceles', 'Acutángulo'] },
          { q: 'un ángulo interior exactamente de 90°', ans: 'Triángulo rectángulo', opts: ['Triángulo acutángulo', 'Triángulo obtusángulo', 'Triángulo equilátero'] },
          { q: 'sus 3 ángulos interiores menores que 90° (agudos)', ans: 'Triángulo acutángulo', opts: ['Triángulo rectángulo', 'Triángulo obtusángulo', 'Triángulo escaleno'] },
          { q: 'un ángulo interior mayor que 90° (obtuso)', ans: 'Triángulo obtusángulo', opts: ['Triángulo acutángulo', 'Triángulo rectángulo', 'Triángulo equilátero'] },
        ];
        const k = kinds[Math.floor(absV / 3) % kinds.length];
        return {
          id: qId,
          prompt: `Un triángulo que posee ${k.q} se clasifica como:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(k.ans, k.opts),
          correctAnswer: k.ans,
          explanation: `Según la clasificación de triángulos por lados y ángulos, corresponde a ${k.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Clasificación de Triángulos',
        };
      } else if (sub === 1) {
        const s = randInt(4, 15);
        const typeAsk = absV % 6 < 3 ? 'perímetro' : 'lado';
        return {
          id: qId,
          prompt: typeAsk === 'perímetro'
            ? `Un triángulo EQUILÁTERO tiene un lado de ${s} cm. ¿Cuál es su perímetro (en cm)?`
            : `El perímetro de un triángulo EQUILÁTERO es ${s * 3} cm. ¿Cuánto mide cada uno de sus lados (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(typeAsk === 'perímetro' ? s * 3 : s),
          explanation: `En un triángulo equilátero los 3 lados son iguales: ${typeAsk === 'perímetro' ? `3 × ${s} = ${s * 3}` : `${s * 3} ÷ 3 = ${s}`} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Triángulo Equilátero',
        };
      } else {
        const base = randInt(4, 10);
        const equalSide = randInt(6, 14);
        return {
          id: qId,
          prompt: `Un triángulo ISÓSCELES tiene dos lados iguales de ${equalSide} cm y una base distinta de ${base} cm. ¿Cuál es su perímetro (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(2 * equalSide + base),
          explanation: `${equalSide} + ${equalSide} + ${base} = ${2 * equalSide + base} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Triángulo Isósceles',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const valid = absV % 2 === 0;
        const a = randInt(4, 11);
        const b = randInt(4, 11);
        const c = valid ? a + b - randInt(2, 5) : a + b + randInt(1, 5);
        const ans = valid ? 'Sí, porque la suma de dos lados menores supera al mayor' : 'No, porque dos lados suman menos o igual que el tercero';
        return {
          id: qId,
          prompt: `${name} quiere armar un triángulo con tres varillas de ${a} cm, ${b} cm y ${c} cm. ¿Es posible construirlo?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, [
            'Sí, porque la suma de dos lados menores supera al mayor',
            'No, porque dos lados suman menos o igual que el tercero',
            'Sí, porque cualquier trío de medidas siempre forma un triángulo',
            'No, porque todos sus lados deben medir lo mismo',
          ]),
          correctAnswer: ans,
          explanation: `Desigualdad triangular: ${a} + ${b} = ${a + b} cm, que es ${valid ? 'mayor' : 'menor'} que ${c} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Desigualdad Triangular',
        };
      } else if (sub === 1) {
        const kind = absV % 6 < 3 ? 'rectángulo' : 'obtusángulo';
        const ang1 = kind === 'rectángulo' ? 90 : randInt(100, 125);
        const ang2 = randInt(25, 45);
        const ang3 = 180 - ang1 - ang2;
        const ans = kind === 'rectángulo' ? 'Rectángulo' : 'Obtusángulo';
        return {
          id: qId,
          prompt: `Si un triángulo tiene ángulos interiores de ${ang1}°, ${ang2}° y ${ang3}°, ¿cómo se clasifica según sus ángulos?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, ['Acutángulo', kind === 'rectángulo' ? 'Obtusángulo' : 'Rectángulo', 'Equilátero']),
          correctAnswer: ans,
          explanation: `Tiene un ángulo de ${ang1}° (${kind === 'rectángulo' ? 'igual a 90°' : 'mayor a 90°'}), por lo tanto es un triángulo ${kind}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Clasificación por Ángulos',
        };
      } else {
        const p = randInt(18, 34);
        const base = p % 2 === 0 ? randChoice([4, 6, 8]) : randChoice([5, 7, 9]);
        const equalS = (p - base) / 2;
        return {
          id: qId,
          prompt: `Un triángulo ISÓSCELES tiene un perímetro de ${p} cm y su base (lado distinto) mide ${base} cm. ¿Cuánto mide cada uno de sus dos lados iguales (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(equalS),
          explanation: `(${p} − ${base}) ÷ 2 = ${p - base} ÷ 2 = ${equalS} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Lados del Triángulo Isósceles',
        };
      }
    } else {
      const sub = absV % 3;
      const a = randInt(5, 14);
      const b = randInt(5, 14);
      if (sub === 0) {
        const maxInt = a + b - 1;
        return {
          id: qId,
          prompt: `Si dos lados de un triángulo miden ${a} cm y ${b} cm, ¿cuál es la MAYOR longitud entera (en cm) que puede tener el tercer lado para que el triángulo exista?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(maxInt),
          explanation: `El tercer lado debe ser menor que ${a} + ${b} = ${a + b} cm, así que el mayor entero posible es ${maxInt} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Límite Superior del Triángulo',
        };
      } else if (sub === 1) {
        const minInt = Math.abs(a - b) + 1;
        return {
          id: qId,
          prompt: `Dos lados de un triángulo miden ${a} cm y ${b} cm. ¿Cuál es la MENOR medida entera (en cm) que puede tener el tercer lado para cerrar el triángulo?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(minInt),
          explanation: `El tercer lado debe ser mayor que la diferencia |${a} − ${b}| = ${Math.abs(a - b)}, por lo tanto al menos ${minInt} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Límite Inferior del Triángulo',
        };
      } else {
        const perim = randInt(24, 54);
        const s = Math.floor(perim / 3);
        const exactP = s * 3;
        return {
          id: qId,
          prompt: `Con un alambre de ${exactP} cm de longitud se construye un triángulo equilátero y además se sabe que cada ángulo interior de un triángulo equilátero mide 60°. ¿Cuánto mide cada lado (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(s),
          explanation: `${exactP} ÷ 3 = ${s} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Construcción y Medida',
        };
      }
    }
  },

  '6_basico::OA 13': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      const a = randInt(2, 12);
      if (sub === 0) {
        const ans = 6 * a * a;
        return {
          id: qId,
          prompt: `Observa la red o desarrollo de un cubo de arista ${a} cm. ¿Cuál es el ÁREA TOTAL de su superficie (en cm²)?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: a, width: a, height: a, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `6 caras cuadradas de área ${a}×${a} = ${a * a} cm². Área total = 6 × ${a * a} = ${ans} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Superficie de Cubo (6a²)',
        };
      } else if (sub === 1) {
        const faceArea = a * a;
        return {
          id: qId,
          prompt: `La red de un cubo está formada por 6 cuadrados de ${a} cm de lado cada uno. ¿Cuál es el área de UNA sola de sus caras (en cm²)?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: a, width: a, height: a, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(faceArea),
          explanation: `Cada cara cuadrada mide ${a} × ${a} = ${faceArea} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Área de una Cara',
        };
      } else {
        const openBox = 5 * a * a;
        return {
          id: qId,
          prompt: `Para armar una caja cúbica SIN TAPA (solo 5 caras) de arista ${a} cm usando su red, ¿cuántos cm² de cartón se necesitan?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(openBox),
          explanation: `5 caras × (${a} × ${a}) = 5 × ${a * a} = ${openBox} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Caja sin Tapa',
        };
      }
    } else if (level === 'medio') {
      const l = randInt(4, 12);
      const w = randInt(3, 8);
      const h = randInt(2, 6);
      const sub = absV % 3;
      if (sub === 0) {
        const ans = 2 * (l * w + l * h + w * h);
        return {
          id: qId,
          prompt: `Calcula el ÁREA TOTAL de la superficie de un paralelepípedo (usando sus 6 caras rectangulares) de largo ${l} cm, ancho ${w} cm y alto ${h} cm (en cm²):`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `Área = 2×(${l}×${w} + ${l}×${h} + ${w}×${h}) = ${ans} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Superficie de Paralelepípedo',
        };
      } else if (sub === 1) {
        const bases = 2 * l * w;
        return {
          id: qId,
          prompt: `En la red de una caja rectangular de ${l} cm de largo, ${w} cm de ancho y ${h} cm de alto, ¿cuántos cm² suman ÚNICAMENTE la base inferior y la tapa superior juntas?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(bases),
          explanation: `Base y tapa miden ${l}×${w} = ${l * w} cm² cada una: 2 × ${l * w} = ${bases} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Área de Bases Opuestas',
        };
      } else {
        const lateralArea = 2 * (l * h + w * h);
        return {
          id: qId,
          prompt: `Una caja rectangular (paralelepípedo) mide ${l} cm de largo, ${w} cm de ancho y ${h} cm de alto. ¿Cuál es el ÁREA LATERAL (solo las 4 caras laterales verticales, sin base ni tapa) en cm²?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(lateralArea),
          explanation: `Área lateral = 2×(${l}×${h} + ${w}×${h}) = 2×(${l * h} + ${w * h}) = ${lateralArea} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Área Lateral de Prisma',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const a = randInt(2, 14);
        const areaTotal = 6 * a * a;
        return {
          id: qId,
          prompt: `La red completa de un cubo tiene un área total de ${areaTotal} cm². ¿Cuánto mide la arista de ese cubo (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(a),
          explanation: `Cada cara mide ${areaTotal} ÷ 6 = ${a * a} cm², así que la arista mide ${a} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Problema Inverso de Redes',
        };
      } else if (sub === 1) {
        const a1 = randInt(2, 6);
        const a2 = randInt(3, 8);
        const diff = Math.abs(6 * a2 * a2 - 6 * a1 * a1);
        return {
          id: qId,
          prompt: `Se forran dos cubos completos con papel: uno tiene arista ${a1} cm y el otro arista ${a2} cm. ¿Cuántos cm² de papel se usan ENTRE AMBOS cubos en total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(6 * a1 * a1 + 6 * a2 * a2),
          explanation: `6×${a1}² + 6×${a2}² = ${6 * a1 * a1} + ${6 * a2 * a2} = ${6 * a1 * a1 + 6 * a2 * a2} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Superficie Total Combinada',
        };
      } else {
        const l = randInt(5, 10);
        const w = randInt(4, 8);
        const h = randInt(3, 7);
        const total = 2 * (l * w + l * h + w * h);
        const noLid = total - l * w;
        return {
          id: qId,
          prompt: `Un acuario rectangular SIN TAPA mide ${l} cm de largo, ${w} cm de ancho y ${h} cm de alto. ¿Cuántos cm² de vidrio forman las 5 caras del acuario?`,
          visualType: 'cube_prism',
          visualData: { kind: 'prism', length: l, width: w, height: h, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(noLid),
          explanation: `Base (${l}×${w}) + 2×(${l}×${h}) + 2×(${w}×${h}) = ${noLid} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Caja Abierta',
        };
      }
    }
  },

  '6_basico::OA 14': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const name = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const mosaicType = randChoice(['baldosas cuadradas', 'hexágonos regulares', 'triángulos equiláteros', 'figuras congruentes']);
        return {
          id: qId,
          prompt: `${name} arma un teselado en el plano con ${mosaicType} sin huecos ni superposiciones. ¿Cuánto deben sumar todos los ángulos que se juntan en un vértice (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: '360',
          explanation: 'Alrededor de cada vértice, los ángulos completan un giro completo de 360°.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Condición de Teselado',
        };
      } else if (sub === 1) {
        const angle = randChoice([60, 90, 120]);
        const namePoly = angle === 60 ? 'triángulo equilátero' : angle === 90 ? 'cuadrado' : 'hexágono regular';
        const count = 360 / angle;
        return {
          id: qId,
          prompt: `En un teselado regular hecho con figuras de tipo "${namePoly}" (cuyo ángulo interior mide ${angle}°), ¿cuántas figuras se juntan en un mismo vértice para completar 360°?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(count),
          explanation: `360° ÷ ${angle}° = ${count} figuras por vértice.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Teselados Regulares',
        };
      } else {
        const qs = [
          { q: '¿Qué movimiento isométrico consiste en deslizar una baldosa sobre el plano sin girarla para continuar un teselado?', ans: 'Traslación', opts: ['Rotación', 'Ampliación', 'Deformación'] },
          { q: '¿Qué movimiento isométrico gira una figura alrededor de un vértice manteniendo su tamaño en un teselado?', ans: 'Rotación', opts: ['Traslación', 'Reflexión axial', 'Corte'] },
          { q: '¿Qué movimiento isométrico produce el reflejo espejo de una pieza en un teselado?', ans: 'Reflexión', opts: ['Traslación', 'Rotación', 'Multiplicación'] },
        ];
        const q = qs[Math.floor(absV / 3) % qs.length];
        return {
          id: qId,
          prompt: `${name} diseña un mosaico: ${q.q}`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(q.ans, q.opts),
          correctAnswer: q.ans,
          explanation: `Corresponde a la transformación isométrica: ${q.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Isometrías en Teselados',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const polys = [
          { q: '¿Qué tres polígonos regulares pueden formar teselados regulares por sí solos?', ans: 'Triángulo equilátero, cuadrado y hexágono regular', opts: ['Pentágono regular, hexágono y círculo', 'Triángulo, pentágono y octágono', 'Cuadrado, pentágono y decágono'] },
          { q: '¿Por qué un PENTÁGONO REGULAR (ángulo interior 108°) NO puede teselar el plano por sí solo?', ans: 'Porque 108° no divide exactamente a 360° (sobra un espacio de 36°)', opts: ['Porque sus lados son curvos', 'Porque tiene 5 vértices', 'Porque 108° es mayor que 360°'] },
          { q: '¿Por qué un OCTÁGONO REGULAR (ángulo interior 135°) NO puede teselar el plano por sí solo?', ans: 'Porque 135° no es divisor exacto de 360° (dos suman 270° y faltan 90°)', opts: ['Porque sus lados son desiguales', 'Porque suma 180°', 'Porque es una figura 3D'] },
          { q: '¿Pueden TODOS los triángulos (incluidos escalenos e isósceles) teselar el plano?', ans: 'Sí, porque al juntar dos copias invertidas forman un paralelogramo y sus 3 ángulos suman 180° (dos veces = 360°)', opts: ['No, solo el equilátero puede teselar', 'Solo si tienen un ángulo de 90°', 'No, siempre dejan huecos'] },
        ];
        const p = polys[Math.floor(absV / 3) % polys.length];
        return {
          id: qId,
          prompt: p.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(p.ans, p.opts),
          correctAnswer: p.ans,
          explanation: p.ans + '.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Polígonos que Teselan',
        };
      } else if (sub === 1) {
        const used = randChoice([
          { text: '2 cuadrados (90° cada uno) y 3 triángulos equiláteros (60° cada uno)', sum: 360, rem: 0 },
          { text: '1 hexágono regular (120°) y 2 cuadrados (90° cada uno)', sum: 300, rem: 60 },
          { text: '2 octágonos regulares (135° cada uno)', sum: 270, rem: 90 },
          { text: '3 pentágonos regulares (108° cada uno)', sum: 324, rem: 36 },
        ]);
        const target = used.rem === 0 ? 60 : used.rem;
        return {
          id: qId,
          prompt: used.rem === 0
            ? `En un vértice de un teselado semirregular se juntan 1 hexágono regular (120°) y 2 cuadrados (90° c/u). ¿Cuántos grados mide el ángulo de la pieza que falta para completar 360°?`
            : `Alrededor de un vértice se colocan ${used.text} (suman ${used.sum}°). ¿Cuántos grados faltan para completar el giro completo de 360°?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(used.rem === 0 ? 60 : used.rem),
          explanation: `360° − ${used.rem === 0 ? 300 : used.sum}° = ${target}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Teselado Semirregular',
        };
      } else {
        const side = randInt(2, 8);
        const count = randInt(4, 12);
        return {
          id: qId,
          prompt: `${name} cubre un mural con un teselado de ${count} baldosas cuadradas iguales de ${side} cm de lado (sin espacios ni superposición). ¿Cuál es el área total cubierta (en cm²)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(count * side * side),
          explanation: `Cada baldosa mide ${side}×${side} = ${side * side} cm². Total: ${count} × ${side * side} = ${count * side * side} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Área de Mosaicos',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const reg = randChoice([
          { name: 'hexágonos regulares (120°)', deg: 120, n: 3 },
          { name: 'triángulos equiláteros (60°)', deg: 60, n: 6 },
          { name: 'cuadrados (90°)', deg: 90, n: 4 },
        ]);
        return {
          id: qId,
          prompt: `En un teselado regular formado únicamente por ${reg.name}, ¿cuántas figuras se juntan exactamente alrededor de cada vértice?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(reg.n),
          explanation: `360° ÷ ${reg.deg}° = ${reg.n} polígonos por vértice.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Vértices de Teselados',
        };
      } else if (sub === 1) {
        const nOct = 2; // 2*135 = 270 -> remaining 90 (1 square)
        const nHex = randChoice([1, 2]);
        const ans = nHex === 1 ? 4 : 2; // 360 - 120 = 240 -> 4 triangles (60°); 360 - 240 = 120 -> 2 triangles (60°)
        return {
          id: qId,
          prompt: `En un teselado semirregular, en cada vértice ya hay ${nHex} hexágono(s) regular(es) de 120° cada uno. ¿Cuántos triángulos equiláteros (de 60° cada uno) caben en el espacio restante para completar 360°?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `Quedan 360° − ${nHex * 120}° = ${360 - nHex * 120}°. Dividido en 60°: ${ans} triángulos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Combinaciones en Vértices',
        };
      } else {
        const baseA = randInt(5, 16);
        const tiles = randInt(6, 15);
        return {
          id: qId,
          prompt: `Una baldosa triangular usada en un teselado tiene ${baseA} cm² de área. Si el diseño completo usa ${tiles} baldosas iguales sin dejar huecos, ¿qué área total (en cm²) cubre el teselado?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(baseA * tiles),
          explanation: `${tiles} × ${baseA} = ${baseA * tiles} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Área de Teselados',
        };
      }
    }
  },

  '6_basico::OA 15': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const classifyDeg = (deg: number) =>
      deg < 90 ? 'Agudo' : deg === 90 ? 'Recto' : deg < 180 ? 'Obtuso' : deg === 180 ? 'Extendido (o llano)' : deg < 360 ? 'Cóncavo (entre 180° y 360°)' : 'Completo';
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const deg = absV % 9 === 0 ? 90 : absV % 11 === 0 ? 180 : absV % 13 === 0 ? 360 : randInt(2, 34) * 5;
        const ans = classifyDeg(deg);
        return {
          id: qId,
          prompt: `Clasifica un ángulo que mide ${deg}°:`,
          visualType: deg < 360 ? 'angle_figure' : 'none',
          visualData: { kind: 'angle_arc', degrees: deg, label: `${deg}°` },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, ['Agudo', 'Recto', 'Obtuso', 'Extendido (o llano)', 'Completo']),
          correctAnswer: ans,
          explanation: `Un ángulo de ${deg}° se clasifica como ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Clasificación de Ángulos',
        };
      } else if (sub === 1) {
        const isAgudo = absV % 2 === 0;
        const agudoVal = randInt(15, 82);
        const obtusoVal = randInt(98, 172);
        const target = isAgudo ? `${agudoVal}°` : `${obtusoVal}°`;
        const wrong = isAgudo
          ? [`${obtusoVal}°`, '90°', '180°']
          : [`${agudoVal}°`, '90°', '180°'];
        return {
          id: qId,
          prompt: `¿Cuál de las siguientes medidas corresponde a un ángulo ${isAgudo ? 'AGUDO (menor que 90°)' : 'OBTUSO (entre 90° y 180°)'}?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(target, wrong),
          correctAnswer: target,
          explanation: `${target} cumple con la definición de ángulo ${isAgudo ? 'agudo' : 'obtuso'}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reconocer Medida por Tipo',
        };
      } else {
        const item = randChoice([
          { name: 'un ángulo RECTO', deg: 90 },
          { name: 'un ángulo EXTENDIDO o LLANO', deg: 180 },
          { name: 'un ángulo COMPLETO (giro total)', deg: 360 },
        ]);
        const nameCtx = CHILEAN_NAMES[absV % CHILEAN_NAMES.length];
        return {
          id: qId,
          prompt: `${nameCtx} necesita dibujar ${item.name}. ¿Cuántos grados exactos debe marcar en su transportador?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(item.deg),
          explanation: `Por definición, ${item.name.toLowerCase()} mide exactamente ${item.deg}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulos Referentes',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const deg = randInt(1, 35) * 5 + randChoice([0, 2, 3]);
        const safeDeg = deg === 90 ? 95 : deg === 180 ? 175 : deg;
        const ans = classifyDeg(safeDeg);
        return {
          id: qId,
          prompt: `Si construyes un ángulo de ${safeDeg}° con regla y transportador, ¿a qué categoría pertenece?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: safeDeg, label: `${safeDeg}°` },
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, ['Agudo', 'Recto', 'Obtuso', 'Extendido (o llano)', 'Completo']),
          correctAnswer: ans,
          explanation: `${safeDeg}° corresponde a un ángulo ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Clasificar Ángulos Construidos',
        };
      } else if (sub === 1) {
        const a = randInt(20, 80);
        const b = randInt(25, 85);
        const sum = a + b;
        const ans = classifyDeg(sum);
        return {
          id: qId,
          prompt: `Si construyes un ángulo de ${a}° y junto a él añades otro de ${b}°, el ángulo resultante de ${sum}° es:`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, ['Agudo', 'Recto', 'Obtuso', 'Extendido (o llano)']),
          correctAnswer: ans,
          explanation: `${a}° + ${b}° = ${sum}°, que es ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Suma y Clasificación',
        };
      } else {
        const target = randChoice([45, 60, 75, 90, 120, 135, 150, 180]);
        const drawn = randInt(15, target - 10);
        return {
          id: qId,
          prompt: `Para llegar a construir un ángulo de ${target}°, ya dibujaste un ángulo de ${drawn}°. ¿Cuántos grados debes agregar con el transportador?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(target - drawn),
          explanation: `${target}° − ${drawn}° = ${target - drawn}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Construcción de Ángulos',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const div = randChoice([2, 3, 4, 5, 6, 9, 10, 12]);
        const base = randChoice([180, 360]);
        const piece = base / div;
        return {
          id: qId,
          prompt: `Si divides un ángulo de ${base}° en ${div} ángulos iguales, ¿cuántos grados mide cada ángulo resultante?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(piece),
          explanation: `${base}° ÷ ${div} = ${piece}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Partición de Ángulos',
        };
      } else if (sub === 1) {
        const deg = randInt(195, 345);
        return {
          id: qId,
          prompt: `Al medir un ángulo obtuso/cóncavo que da casi toda la vuelta, mide ${deg}°. ¿Cuánto falta para completar un ángulo completo de 360° (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(360 - deg),
          explanation: `360° − ${deg}° = ${360 - deg}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Ángulo Completo',
        };
      } else {
        const a = randInt(25, 70);
        const mult = randInt(2, 4);
        const tot = a * mult;
        const ans = classifyDeg(tot);
        return {
          id: qId,
          prompt: `Si dibujas consecutivamente ${mult} ángulos iguales de ${a}° cada uno (${tot}° en total), ¿cómo se clasifica el ángulo total?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(ans, ['Agudo', 'Recto', 'Obtuso', 'Extendido (o llano)', 'Cóncavo (entre 180° y 360°)']),
          correctAnswer: ans,
          explanation: `${mult} × ${a}° = ${tot}° → ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Múltiplos de Ángulos',
        };
      }
    }
  },

  '6_basico::OA 16': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      const a = randInt(15, 78);
      if (sub === 0) {
        const ans = 90 - a;
        return {
          id: qId,
          prompt: `Dos ángulos son COMPLEMENTARIOS (suman 90°). Si uno mide ${a}°, ¿cuánto mide el otro ángulo (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `90° − ${a}° = ${ans}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulos Complementarios',
        };
      } else if (sub === 1) {
        const s = randInt(25, 155);
        return {
          id: qId,
          prompt: `Dos ángulos son SUPLEMENTARIOS (suman 180°). Si uno mide ${s}°, ¿cuánto mide el otro ángulo (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(180 - s),
          explanation: `180° − ${s}° = ${180 - s}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulos Suplementarios',
        };
      } else {
        const x = randInt(30, 145);
        return {
          id: qId,
          prompt: `Al cruzarse dos rectas, uno de los ángulos mide ${x}°. ¿Cuánto mide su ángulo OPUESTO POR EL VÉRTICE (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(x),
          explanation: `Los ángulos opuestos por el vértice son congruentes: ${x}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Opuestos por el Vértice',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      const a = randInt(32, 138);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Dos rectas se cortan en un punto formando cuatro ángulos. Si uno mide ${a}°, ¿cuánto mide su ángulo OPUESTO POR EL VÉRTICE (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(a),
          explanation: `Los ángulos opuestos por el vértice tienen igual medida (${a}°).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Opuestos por el Vértice',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Dos rectas paralelas son cortadas por una transversal formando un ángulo agudo de ${Math.min(a, 180 - a)}°. ¿Cuánto mide su ángulo CORRESPONDIENTE en la otra paralela (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(Math.min(a, 180 - a)),
          explanation: `Entre rectas paralelas, los ángulos correspondientes miden exactamente igual: ${Math.min(a, 180 - a)}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ángulos entre Paralelas',
        };
      } else {
        const ag = randInt(35, 78);
        return {
          id: qId,
          prompt: `Dos rectas paralelas L1 // L2 son cortadas por una transversal. Si un ángulo agudo mide ${ag}°, ¿cuánto mide el ángulo OBTUSO adyacente (suplementario) en la otra paralela?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(180 - ag),
          explanation: `Forman par suplementario: 180° − ${ag}° = ${180 - ag}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Paralelas y Suplementarios',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const a = randInt(35, 140);
        const adj = 180 - a;
        return {
          id: qId,
          prompt: `Dos rectas secantes se cortan formando un ángulo α = ${a}°. ¿Cuánto mide cada uno de sus ángulos adyacentes (suplementarios sobre la recta)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(adj),
          explanation: `180° − ${a}° = ${adj}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Rectas que se Cortan',
        };
      } else if (sub === 1) {
        const x = randInt(15, 55);
        const deg1 = 2 * x;
        const deg2 = 180 - deg1;
        return {
          id: qId,
          prompt: `Dos ángulos opuestos por el vértice miden (2x)° y ${deg1}°. ¿Cuánto mide cada uno de los ángulos suplementarios adyacentes a ellos (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(deg2),
          explanation: `Cada ángulo mide ${deg1}°; su suplementario adyacente mide 180° − ${deg1}° = ${deg2}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Ángulos en Cruce de Rectas',
        };
      } else {
        const alt = randInt(38, 82);
        return {
          id: qId,
          prompt: `Si L1 // L2 y una transversal forma un ángulo alterno interno de ${alt}°, ¿cuánto miden en conjunto ESE ángulo y su ángulo alterno interno congruente (suma de ambos en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(alt * 2),
          explanation: `Los alternos internos entre paralelas son iguales (${alt}° cada uno): ${alt}° + ${alt}° = ${alt * 2}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Alternos Internos',
        };
      }
    }
  },

  '6_basico::OA 17': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      const a = randInt(30, 80);
      const b = randInt(30, 80);
      const x = 180 - a - b;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `En el triángulo ABC, dos ángulos interiores miden ${a}° y ${b}°. ¿Cuánto mide el tercer ángulo x (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'triangle_angles', a, b },
          questionType: 'numeric',
          correctAnswer: String(x),
          explanation: `180° − (${a}° + ${b}°) = ${x}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulos en Triángulo',
        };
      } else if (sub === 1) {
        const eq = randInt(35, 82);
        return {
          id: qId,
          prompt: `Dos ángulos de un triángulo son iguales y miden ${eq}° cada uno. ¿Cuánto mide el tercer ángulo para completar los 180°?`,
          visualType: 'angle_figure',
          visualData: { kind: 'triangle_angles', a: eq, b: eq },
          questionType: 'numeric',
          correctAnswer: String(180 - 2 * eq),
          explanation: `180° − (${eq}° + ${eq}°) = ${180 - 2 * eq}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Triángulo con Ángulos Iguales',
        };
      } else {
        const ang = randInt(25, 78);
        return {
          id: qId,
          prompt: `En un triángulo RECTÁNGULO (tiene un ángulo de 90°), uno de los ángulos agudos mide ${ang}°. ¿Cuánto mide el otro ángulo agudo (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'triangle_angles', a: 90, b: ang },
          questionType: 'numeric',
          correctAnswer: String(90 - ang),
          explanation: `180° − 90° − ${ang}° = ${90 - ang}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Triángulo Rectángulo',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const a = randInt(65, 115);
        const b = randInt(65, 115);
        const c = randInt(55, 100);
        const d = 360 - a - b - c;
        return {
          id: qId,
          prompt: `En un cuadrilátero cualquiera, tres de sus ángulos interiores miden ${a}°, ${b}° y ${c}°. ¿Cuánto mide el cuarto ángulo interior (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(d),
          explanation: `360° − (${a}° + ${b}° + ${c}°) = ${d}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ángulos en Cuadrilátero',
        };
      } else if (sub === 1) {
        const baseAng = randInt(35, 75);
        const topAng = 180 - 2 * baseAng;
        return {
          id: qId,
          prompt: `En un triángulo ISÓSCELES, los dos ángulos de la base miden ${baseAng}° cada uno. ¿Cuánto mide el tercer ángulo superior (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'triangle_angles', a: baseAng, b: baseAng },
          questionType: 'numeric',
          correctAnswer: String(topAng),
          explanation: `180° − (${baseAng}° + ${baseAng}°) = ${topAng}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ángulos en Triángulo Isósceles',
        };
      } else {
        const ang1 = randInt(50, 125);
        return {
          id: qId,
          prompt: `En un paralelogramo (romboide), un ángulo interior mide ${ang1}°. ¿Cuánto mide el ángulo interior vecino (consecutivo) a él (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(180 - ang1),
          explanation: `En todo paralelogramo, dos ángulos consecutivos suman 180°: 180° − ${ang1}° = ${180 - ang1}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ángulos en Paralelogramo',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const top = randChoice([40, 50, 60, 70, 80, 90, 100, 110, 120]);
        const base = (180 - top) / 2;
        return {
          id: qId,
          prompt: `El ángulo distinto (vértice superior) de un triángulo ISÓSCELES mide ${top}°. ¿Cuánto mide CADA uno de los dos ángulos basales iguales (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(base),
          explanation: `(180° − ${top}°) ÷ 2 = ${180 - top}° ÷ 2 = ${base}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Triángulo Isósceles Inverso',
        };
      } else if (sub === 1) {
        const a = randInt(40, 75);
        const b = randInt(40, 75);
        const ext = a + b;
        return {
          id: qId,
          prompt: `En un triángulo, dos ángulos interiores miden ${a}° y ${b}°. ¿Cuánto mide el ÁNGULO EXTERIOR adyacente al tercer vértice (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ext),
          explanation: `El ángulo interior faltante mide ${180 - ext}° y su exterior suplementario mide ${a}° + ${b}° = ${ext}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Ángulo Exterior de Triángulo',
        };
      } else {
        const a = randInt(60, 105);
        const b = randInt(60, 105);
        const equalRem = (360 - a - b) % 2 === 0 ? (360 - a - b) / 2 : ((360 - a - (b + 1)) / 2);
        const bAdj = (360 - a - b) % 2 === 0 ? b : b + 1;
        return {
          id: qId,
          prompt: `Un cuadrilátero tiene dos ángulos de ${a}° y ${bAdj}°, y los otros dos ángulos tienen exactamente la MISMA medida. ¿Cuánto mide cada uno de esos dos ángulos iguales (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(equalRem),
          explanation: `360° − (${a}° + ${bAdj}°) = ${360 - a - bAdj}°; cada uno mide ${360 - a - bAdj}° ÷ 2 = ${equalRem}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Cuadrilátero con Incógnita',
        };
      }
    }
  },

  // =========================================================
  // 7° BÁSICO GEOMETRÍA: OA 10, OA 11, OA 12, OA 14
  // =========================================================
  '7_basico::OA 10': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      const polys = [
        { name: 'cuadrilátero (4 lados)', n: 4 },
        { name: 'pentágono (5 lados)', n: 5 },
        { name: 'hexágono (6 lados)', n: 6 },
        { name: 'heptágono (7 lados)', n: 7 },
        { name: 'octágono (8 lados)', n: 8 },
        { name: 'eneágono (9 lados)', n: 9 },
        { name: 'decágono (10 lados)', n: 10 },
        { name: 'dodecágono (12 lados)', n: 12 },
      ];
      const p = polys[absV % polys.length];
      if (sub === 0) {
        const sum = (p.n - 2) * 180;
        return {
          id: qId,
          prompt: `¿Cuánto suman todos los ángulos INTERIORES de un ${p.name}? (Fórmula: (n − 2) × 180°)`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(sum),
          explanation: `(${p.n} − 2) × 180° = ${p.n - 2} × 180° = ${sum}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Suma de Ángulos Interiores',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Al trazar todas las diagonales desde un solo vértice de un ${p.name}, ¿en cuántos triángulos queda dividido el polígono?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(p.n - 2),
          explanation: `Todo polígono convexo de n lados se triangula en n − 2 = ${p.n - 2} triángulos.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Triangulación de Polígonos',
        };
      } else {
        const ext = randInt(25, 130);
        return {
          id: qId,
          prompt: `En un polígono de ${p.n} lados, uno de sus ángulos interiores mide ${ext}°. ¿Cuánto mide el ángulo EXTERIOR suplementario en ese mismo vértice (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(180 - ext),
          explanation: `180° − ${ext}° = ${180 - ext}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ángulo Interior y Exterior',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const reg = [
          { name: 'triángulo equilátero (3 lados)', n: 3, int: 60 },
          { name: 'cuadrado (4 lados)', n: 4, int: 90 },
          { name: 'pentágono regular (5 lados)', n: 5, int: 108 },
          { name: 'hexágono regular (6 lados)', n: 6, int: 120 },
          { name: 'octágono regular (8 lados)', n: 8, int: 135 },
          { name: 'nonágono regular (9 lados)', n: 9, int: 140 },
          { name: 'decágono regular (10 lados)', n: 10, int: 144 },
          { name: 'dodecágono regular (12 lados)', n: 12, int: 150 },
        ];
        const r = reg[Math.floor(absV / 3) % reg.length];
        return {
          id: qId,
          prompt: `¿Cuánto mide CADA ángulo interior de un ${r.name} (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(r.int),
          explanation: `(${r.n} − 2) × 180° ÷ ${r.n} = ${r.int}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Polígono Regular (Interior)',
        };
      } else if (sub === 1) {
        const sides = randChoice([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20]);
        const ext = 360 / sides;
        return {
          id: qId,
          prompt: `En todo polígono convexo los ángulos exteriores suman 360°. ¿Cuánto mide cada ángulo exterior de un polígono regular de ${sides} lados (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ext),
          explanation: `360° ÷ ${sides} = ${ext}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ángulo Exterior Regular',
        };
      } else {
        const intAng = randInt(95, 158);
        const extAng = 180 - intAng;
        return {
          id: qId,
          prompt: `En un vértice de un polígono convexo, el ángulo interior mide ${intAng}°. ¿Cuánto mide el ángulo EXTERIOR adyacente (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(extAng),
          explanation: `180° − ${intAng}° = ${extAng}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Par Interior-Exterior',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const reg = [
          { n: 4, ext: 90 },
          { n: 5, ext: 72 },
          { n: 6, ext: 60 },
          { n: 8, ext: 45 },
          { n: 9, ext: 40 },
          { n: 10, ext: 36 },
          { n: 12, ext: 30 },
          { n: 15, ext: 24 },
          { n: 18, ext: 20 },
          { n: 20, ext: 18 },
        ];
        const r = reg[Math.floor(absV / 3) % reg.length];
        return {
          id: qId,
          prompt: `Cada ángulo exterior de un polígono regular mide ${r.ext}°. ¿Cuántos lados tiene ese polígono?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(r.n),
          explanation: `n = 360° ÷ ${r.ext}° = ${r.n} lados.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Determinar Lados (Exterior)',
        };
      } else if (sub === 1) {
        const n = randChoice([5, 6, 7, 8, 9, 10, 11, 12, 14, 15]);
        const sum = (n - 2) * 180;
        return {
          id: qId,
          prompt: `La suma de los ángulos interiores de cierto polígono es ${sum}°. ¿Cuántos lados tiene este polígono?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(n),
          explanation: `(n − 2) × 180 = ${sum} → n − 2 = ${n - 2} → n = ${n} lados.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Ecuación de Polígonos',
        };
      } else {
        // Pentagon interior angles sum = 540
        const a1 = randInt(95, 115);
        const a2 = randInt(95, 115);
        const a3 = randInt(95, 115);
        const a4 = randInt(95, 115);
        const a5 = 540 - (a1 + a2 + a3 + a4);
        return {
          id: qId,
          prompt: `Cuatro ángulos interiores de un pentágono (5 lados, suma 540°) miden ${a1}°, ${a2}°, ${a3}° y ${a4}°. ¿Cuánto mide el quinto ángulo interior (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(a5),
          explanation: `540° − (${a1}° + ${a2}° + ${a3}° + ${a4}°) = ${a5}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Ángulo Faltante en Pentágono',
        };
      }
    }
  },

  '7_basico::OA 11': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      const r = randInt(2, 18);
      if (sub === 0) {
        const askDiam = absV % 6 < 3;
        return {
          id: qId,
          prompt: askDiam
            ? `Una rueda tiene un radio de ${r} cm. ¿Cuánto mide su DIÁMETRO (en cm)?`
            : `Una tapa circular tiene un diámetro de ${2 * r} cm. ¿Cuánto mide su RADIO (en cm)?`,
          visualType: 'geometry_shape',
          visualData: { shape: 'circulo', radius: r, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: String(askDiam ? 2 * r : r),
          explanation: askDiam ? `2 × ${r} = ${2 * r} cm.` : `${2 * r} ÷ 2 = ${r} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Radio y Diámetro',
        };
      } else if (sub === 1) {
        const p = Math.round(2 * 3.14 * r * 100) / 100;
        return {
          id: qId,
          prompt: `Calcula el PERÍMETRO de la circunferencia de radio r = ${r} cm. (Usa π = 3,14):`,
          visualType: 'geometry_shape',
          visualData: { shape: 'circulo', radius: r, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: formatDec(p),
          explanation: `P = 2 × 3,14 × ${r} = ${formatDec(p)} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Perímetro del Círculo',
        };
      } else {
        const d = randInt(3, 18) * 2;
        const p = Math.round(3.14 * d * 100) / 100;
        return {
          id: qId,
          prompt: `Un plato circular tiene un diámetro d = ${d} cm. ¿Cuál es la longitud de su contorno (perímetro en cm)? Usa π = 3,14:`,
          visualType: 'geometry_shape',
          visualData: { shape: 'circulo', radius: d / 2, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: formatDec(p),
          explanation: `P = π × d = 3,14 × ${d} = ${formatDec(p)} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Perímetro con Diámetro',
        };
      }
    } else if (level === 'medio') {
      const r = randInt(2, 16);
      const sub = absV % 3;
      if (sub === 0) {
        const area = Math.round(3.14 * r * r * 100) / 100;
        return {
          id: qId,
          prompt: `Calcula el ÁREA del círculo de radio r = ${r} cm (en cm²). Usa π = 3,14:`,
          visualType: 'geometry_shape',
          visualData: { shape: 'circulo', radius: r, unit: 'cm' },
          questionType: 'numeric',
          correctAnswer: formatDec(area),
          explanation: `A = 3,14 × ${r}² = 3,14 × ${r * r} = ${formatDec(area)} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Área del Círculo',
        };
      } else if (sub === 1) {
        const d = 2 * r;
        const perim = Math.round(3.14 * d * 100) / 100;
        return {
          id: qId,
          prompt: `Una piscina circular tiene un diámetro de ${d} metros. ¿Cuántos metros de reja se necesitan para rodear todo su borde? (Usa π = 3,14)`,
          visualType: 'geometry_shape',
          visualData: { shape: 'circulo', radius: r, unit: 'm' },
          questionType: 'numeric',
          correctAnswer: formatDec(perim),
          explanation: `P = π × d = 3,14 × ${d} = ${formatDec(perim)} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Perímetro en Contexto',
        };
      } else {
        // Semicircle perimeter or half area
        const rEven = randChoice([2, 4, 6, 8, 10, 12, 14]);
        const halfArea = Math.round(0.5 * 3.14 * rEven * rEven * 100) / 100;
        return {
          id: qId,
          prompt: `Calcula el área de un SEMICÍRCULO (la mitad de un círculo) de radio r = ${rEven} cm, en cm². Usa π = 3,14:`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(halfArea),
          explanation: `(3,14 × ${rEven}²) ÷ 2 = ${formatDec(Math.round(3.14 * rEven * rEven * 100) / 100)} ÷ 2 = ${formatDec(halfArea)} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Área del Semicírculo',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const r = randInt(2, 18);
        const perim = Math.round(2 * 3.14 * r * 100) / 100;
        return {
          id: qId,
          prompt: `El perímetro de un reloj circular mide ${formatDec(perim)} cm. Usando π = 3,14, ¿cuánto mide su RADIO en cm?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(r),
          explanation: `r = ${formatDec(perim)} ÷ 6,28 = ${r} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Hallar el Radio',
        };
      } else if (sub === 1) {
        const r = randInt(2, 14);
        const area = Math.round(3.14 * r * r * 100) / 100;
        return {
          id: qId,
          prompt: `Una pizza familiar circular tiene ${2 * r} cm de DIÁMETRO. ¿Cuál es su área total en cm²? (Usa π = 3,14)`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(area),
          explanation: `Radio r = ${2 * r} ÷ 2 = ${r} cm. Luego A = 3,14 × ${r}² = ${formatDec(area)} cm².`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Área a partir del Diámetro',
        };
      } else {
        const r = randInt(2, 12);
        const laps = randInt(2, 5);
        const dist = Math.round(2 * 3.14 * r * laps * 100) / 100;
        return {
          id: qId,
          prompt: `Una pista circular de bicicleta tiene ${r} m de radio. Si un ciclista da ${laps} vueltas completas a la pista, ¿cuántos metros recorre? (Usa π = 3,14)`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: formatDec(dist),
          explanation: `1 vuelta = 2 × 3,14 × ${r} = ${formatDec(Math.round(2 * 3.14 * r * 100) / 100)} m. En ${laps} vueltas: ${formatDec(dist)} m.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Vueltas en Circunferencia',
        };
      }
    }
  },

  '7_basico::OA 12': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const items = [
          { q: '¿Qué es la BISECTRIZ de un ángulo?', ans: 'El rayo que divide al ángulo en dos ángulos exactamente iguales', opts: ['La recta perpendicular al lado opuesto desde un vértice', 'El segmento que une un vértice con el punto medio opuesto', 'Una recta paralela a la base'] },
          { q: '¿Qué es la ALTURA de un triángulo respecto de una base?', ans: 'El segmento perpendicular trazado desde un vértice hasta el lado opuesto (o su prolongación)', opts: ['La línea que divide un ángulo por la mitad sin formar 90°', 'Cualquier diagonal de un cuadrado', 'Un segmento paralelo a la base'] },
          { q: '¿Qué caracteriza a la SIMETRAL (mediatriz) de un segmento?', ans: 'Pasa por el punto medio del segmento formando un ángulo de 90°', opts: ['Pasa siempre por el origen (0,0)', 'Divide un lado en tres partes', 'Es paralela al segmento'] },
          { q: '¿Qué es la TRANSVERSAL DE GRAVEDAD (mediana) de un triángulo?', ans: 'El segmento que une un vértice con el punto medio del lado opuesto', opts: ['La recta paralela a la base por el vértice', 'Siempre forma 90° con el vértice', 'Divide un ángulo en 3 partes'] },
          { q: '¿Qué ángulo forma SIEMPRE una altura con la base (o su prolongación) en un triángulo?', ans: 'Un ángulo recto de 90°', opts: ['Un ángulo agudo de 45°', 'Un ángulo extendido de 180°', 'Un ángulo obtuso de 120°'] },
          { q: '¿Qué propiedad cumple todo punto P que pertenece a la simetral del segmento AB?', ans: 'Está a la misma distancia de A y de B (PA = PB)', opts: ['Siempre forma un ángulo obtuso con AB', 'Divide el ángulo en tres partes iguales', 'Está al doble de distancia de A que de B'] },
          { q: '¿Cuál elemento secundario divide un lado de un triángulo en dos segmentos de igual longitud sin exigir ángulo recto desde el vértice?', ans: 'Transversal de gravedad', opts: ['Bisectriz', 'Altura exterior', 'Diagonal mayor'] },
          { q: 'Si una recta corta a un segmento formando 90° exactamente en su centro, ¿qué elemento geométrico es?', ans: 'Simetral (mediatriz)', opts: ['Transversal oblicua', 'Bisectriz', 'Cuerda paralela'] },
        ];
        const it = items[Math.floor(absV / 3) % items.length];
        return {
          id: qId,
          prompt: it.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(it.ans, it.opts),
          correctAnswer: it.ans,
          explanation: it.ans + '.',
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Elementos Secundarios',
        };
      } else if (sub === 1) {
        const half = 12 + ((absV * 7 + randInt(0, 3)) % 68);
        const total = half * 2;
        return {
          id: qId,
          prompt: `Si trazas la BISECTRIZ de un ángulo que mide ${total}°, ¿cuántos grados mide cada una de las dos mitades iguales?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: total, label: `${total}°` },
          questionType: 'numeric',
          correctAnswer: String(half),
          explanation: `La bisectriz divide el ángulo en dos partes iguales: ${total}° ÷ 2 = ${half}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Bisectriz de un Ángulo',
        };
      } else {
        const halfSeg = 5 + ((absV * 3 + randInt(0, 2)) % 38);
        const seg = halfSeg * 2;
        return {
          id: qId,
          prompt: `Se traza la SIMETRAL (mediatriz) perpendicular del segmento AB que mide ${seg} cm, cortándolo en el punto medio M. ¿Cuánto mide AM (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(halfSeg),
          explanation: `La simetral pasa justo por el punto medio: ${seg} ÷ 2 = ${halfSeg} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Simetral y Punto Medio',
        };
      }
    } else if (level === 'medio') {
      const sub = absV % 3;
      const half = randInt(16, 72);
      const total = half * 2;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Se traza la BISECTRIZ de un ángulo que mide ${total}°. ¿Cuánto mide cada uno de los dos ángulos en que queda dividido (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: total, label: `${total}°` },
          questionType: 'numeric',
          correctAnswer: String(half),
          explanation: `${total}° ÷ 2 = ${half}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Cálculo con Bisectrices',
        };
      } else if (sub === 1) {
        return {
          id: qId,
          prompt: `Un rayo es BISECTRIZ de un ángulo AOB y forma dos ángulos iguales de ${half}° cada uno. ¿Cuánto mide el ángulo completo AOB (en grados)?`,
          visualType: 'angle_figure',
          visualData: { kind: 'angle_arc', degrees: total, label: '?' },
          questionType: 'numeric',
          correctAnswer: String(total),
          explanation: `2 × ${half}° = ${total}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Ángulo Completo con Bisectriz',
        };
      } else {
        const angA = randInt(30, 70);
        return {
          id: qId,
          prompt: `En un triángulo ABC se traza la ALTURA CD desde C hacia la base AB (formando 90° en D). Si el ángulo en A mide ${angA}°, ¿cuánto mide el ángulo ACD en el triángulo rectángulo ADC?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(90 - angA),
          explanation: `En el triángulo rectángulo ADC (con 90° en D): 180° − 90° − ${angA}° = ${90 - angA}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Cálculo con Alturas',
        };
      }
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const notables = [
          { q: '¿Cómo se llama el punto donde se intersectan las tres BISECTRICES de un triángulo (centro de la circunferencia inscrita)?', ans: 'Incentro', opts: ['Ortocentro', 'Circuncentro', 'Baricentro'] },
          { q: '¿Cómo se llama el punto donde se intersectan las tres ALTURAS de un triángulo?', ans: 'Ortocentro', opts: ['Incentro', 'Circuncentro', 'Baricentro'] },
          { q: '¿Cómo se llama el punto donde se intersectan las tres SIMETRALES (mediatrices) de un triángulo (centro de la circunferencia circunscrita)?', ans: 'Circuncentro', opts: ['Incentro', 'Ortocentro', 'Baricentro'] },
          { q: '¿Cómo se llama el punto donde se intersectan las tres TRANSVERSALES DE GRAVEDAD (centro de equilibrio)?', ans: 'Baricentro', opts: ['Incentro', 'Ortocentro', 'Circuncentro'] },
        ];
        const n = notables[Math.floor(absV / 3) % notables.length];
        return {
          id: qId,
          prompt: n.q,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(n.ans, n.opts),
          correctAnswer: n.ans,
          explanation: `Ese punto notable recibe el nombre de ${n.ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Puntos Notables del Triángulo',
        };
      } else if (sub === 1) {
        const sideB = randInt(4, 15) * 2;
        return {
          id: qId,
          prompt: `En el triángulo ABC, el lado BC mide ${sideB} cm. Si se traza la transversal de gravedad desde A hasta el punto medio M de BC, ¿cuánto mide el segmento BM (en cm)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(sideB / 2),
          explanation: `La transversal de gravedad llega al punto medio M: ${sideB} ÷ 2 = ${sideB / 2} cm.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Transversal de Gravedad',
        };
      } else {
        const angB = randInt(32, 76);
        const angC = randInt(32, 76);
        const angA = 180 - angB - angC;
        const evenAngA = angA % 2 === 0 ? angA : angA + 1;
        const adjC = angA % 2 === 0 ? angC : angC - 1;
        return {
          id: qId,
          prompt: `En un triángulo ABC, los ángulos B y C miden ${angB}° y ${adjC}°. Si se traza la BISECTRIZ del ángulo A, ¿cuánto mide cada mitad de ese ángulo A (en grados)?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(evenAngA / 2),
          explanation: `El ángulo A mide 180° − (${angB}° + ${adjC}°) = ${evenAngA}°. La bisectriz lo divide por la mitad: ${evenAngA / 2}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Bisectriz en Triángulos',
        };
      }
    }
  },

  '7_basico::OA 14': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      const x = randChoice([-8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 7, 9]);
      const y = randChoice([-7, -5, -4, -2, -1, 1, 2, 4, 6, 8]);
      const quad = x > 0 && y > 0 ? 'Cuadrante I (+, +)' : x < 0 && y > 0 ? 'Cuadrante II (-, +)' : x < 0 && y < 0 ? 'Cuadrante III (-, -)' : 'Cuadrante IV (+, -)';
      if (sub === 0) {
        return {
          id: qId,
          prompt: `¿En qué cuadrante del plano cartesiano se ubica el punto P(${x}, ${y})?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(quad, ['Cuadrante I (+, +)', 'Cuadrante II (-, +)', 'Cuadrante III (-, -)', 'Cuadrante IV (+, -)']),
          correctAnswer: quad,
          explanation: `x = ${x}, y = ${y} → ${quad}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Ubicación en Cuadrantes',
        };
      }
      if (sub === 1) {
        const onX = absV % 2 === 0;
        const px = onX ? x : 0;
        const py = onX ? 0 : y;
        const axisAns = onX ? 'Sobre el eje X (abscisas)' : 'Sobre el eje Y (ordenadas)';
        return {
          id: qId,
          prompt: `En el plano cartesiano, ¿dónde queda ubicado exactamente el punto R(${px}, ${py})?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(axisAns, [
            onX ? 'Sobre el eje Y (ordenadas)' : 'Sobre el eje X (abscisas)',
            'En el origen (0, 0)',
            'En el Cuadrante II (-, +)',
          ]),
          correctAnswer: axisAns,
          explanation: `Cuando ${onX ? 'y = 0' : 'x = 0'}, el punto queda ${axisAns.toLowerCase()}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Puntos sobre los Ejes',
        };
      }
      const askX = absV % 6 < 3;
      return {
        id: qId,
        prompt: `Observa el punto Q(${x}, ${y}) en el plano cartesiano. ¿Cuál es el valor de su ${askX ? 'abscisa (coordenada X)' : 'ordenada (coordenada Y)'}?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(askX ? x : y),
        explanation: `En Q(${x}, ${y}), la abscisa X es ${x} y la ordenada Y es ${y}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Abscisa y Ordenada',
      };
    } else if (level === 'medio') {
      const sub = absV % 3;
      const x0 = randInt(-6, 6);
      const y0 = randInt(-6, 6);
      const vx = randChoice([-5, -4, -3, -2, 2, 3, 4, 5]);
      const vy = randChoice([-5, -4, -2, 2, 3, 4, 5]);
      const xf = x0 + vx;
      const yf = y0 + vy;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Al punto A(${x0}, ${y0}) se le aplica el vector de traslación v⃗ = (${vx}, ${vy}). ¿Cuál es el punto resultante A'?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${xf}, ${yf})`, [
            `(${x0 - vx}, ${y0 - vy})`,
            `(${xf}, ${y0})`,
            `(${x0 + vy}, ${y0 + vx})`,
          ], ['(1, -2)', '(-3, 4)', '(2, 5)', '(-4, -1)']),
          correctAnswer: `(${xf}, ${yf})`,
          explanation: `(${x0} + (${vx}), ${y0} + (${vy})) = (${xf}, ${yf}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Imagen por Traslación',
        };
      }
      if (sub === 1) {
        const askDx = absV % 2 === 0;
        return {
          id: qId,
          prompt: `Un punto B(${x0}, ${y0}) se trasladó hasta llegar a B'(${xf}, ${yf}). ¿Cuál es el desplazamiento en ${askDx ? 'el eje X (vx)' : 'el eje Y (vy)'}?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(askDx ? vx : vy),
          explanation: `El vector de traslación es (${xf} − (${x0}), ${yf} − (${y0})) = (${vx}, ${vy}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Vector entre Dos Puntos',
        };
      }
      const askQuad = xf !== 0 && yf !== 0;
      const targetQuad = xf > 0 && yf > 0 ? 'Cuadrante I' : xf < 0 && yf > 0 ? 'Cuadrante II' : xf < 0 && yf < 0 ? 'Cuadrante III' : 'Cuadrante IV';
      return {
        id: qId,
        prompt: askQuad
          ? `Si trasladas el punto (${x0}, ${y0}) según el vector (${vx}, ${vy}), ¿en qué cuadrante queda el punto resultante (${xf}, ${yf})?`
          : `Un punto (${x0}, ${y0}) se traslada según el vector (${vx}, ${vy}). ¿Cuánto suman ambas coordenadas finales (X' + Y')?`,
        visualType: 'none',
        questionType: askQuad ? 'multiple_choice' : 'numeric',
        ...(askQuad ? { options: uniqueMcOptions(targetQuad, ['Cuadrante I', 'Cuadrante II', 'Cuadrante III', 'Cuadrante IV']) } : {}),
        correctAnswer: askQuad ? targetQuad : String(xf + yf),
        explanation: `El punto resultante es (${xf}, ${yf}).`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Análisis Traslacional',
      };
    } else {
      const sub = absV % 3;
      const ax = randInt(-5, 5);
      const ay = randInt(-5, 5);
      const bx = randInt(-6, 6);
      const by = randInt(-6, 6);
      const dx = bx - ax;
      const dy = by - ay;
      if (sub === 0 && (dx !== 0 || dy !== 0)) {
        return {
          id: qId,
          prompt: `Si un punto A(${ax}, ${ay}) se trasladó hasta quedar en B(${bx}, ${by}), ¿cuál fue el vector de desplazamiento AB⃗ aplicado?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${dx}, ${dy})`, [
            `(${-dx}, ${-dy})`,
            `(${ax + bx}, ${ay + by})`,
            `(${dy}, ${dx})`,
          ], ['(1, -2)', '(-3, 4)', '(2, 5)', '(-4, -1)']),
          correctAnswer: `(${dx}, ${dy})`,
          explanation: `Vector = B − A = (${dx}, ${dy}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Determinar el Vector',
        };
      } else if (sub === 1) {
        const coord = absV % 2 === 0 ? 'abscisa (coordenada X)' : 'ordenada (coordenada Y)';
        const ans = coord.startsWith('abscisa') ? bx : by;
        return {
          id: qId,
          prompt: `El punto M(${ax}, ${ay}) se traslada mediante el vector v⃗ = (${dx}, ${dy}). ¿Cuál es el valor de la ${coord} del punto resultante?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ans),
          explanation: `Punto resultante = (${bx}, ${by}), por lo que la ${coord} es ${ans}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Coordenadas con Enteros',
        };
      } else {
        const vx1 = randChoice([-3, -2, 2, 4]);
        const vy1 = randChoice([-3, 2, 3, -1]);
        const vx2 = randChoice([-2, 3, -4, 1]);
        const vy2 = randChoice([2, -3, 4, -2]);
        const resX = ax + vx1 + vx2;
        const resY = ay + vy1 + vy2;
        return {
          id: qId,
          prompt: `El punto P(${ax}, ${ay}) sufre dos traslaciones seguidas: primero u⃗ = (${vx1}, ${vy1}) y luego w⃗ = (${vx2}, ${vy2}). ¿Cuál es el punto final?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${resX}, ${resY})`, [
            `(${ax + vx1 - vx2}, ${ay + vy1 - vy2})`,
            `(${resY}, ${resX})`,
            `(${vx1 + vx2}, ${vy1 + vy2})`,
          ], ['(1, 2)', '(-2, 3)', '(4, -1)', '(-3, -4)']),
          correctAnswer: `(${resX}, ${resY})`,
          explanation: `Sumamos ambas traslaciones a (${ax}, ${ay}): (${resX}, ${resY}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Doble Vector',
        };
      }
    }
  },

  // =========================================================
  // 8° BÁSICO GEOMETRÍA: OA 13, OA 14
  // =========================================================
  '8_basico::OA 13': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    const x = randChoice([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8]);
    const y = randChoice([-6, -5, -3, -2, -1, 1, 2, 3, 4, 5, 7]);
    if (level === 'facil') {
      const sub = absV % 3;
      if (sub === 0) {
        const rx = x;
        const ry = -y;
        return {
          id: qId,
          prompt: `¿Cuáles son las coordenadas de P(${x}, ${y}) al REFLEJARLO respecto al EJE X?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${rx}, ${ry})`, [
            `(${-rx}, ${-ry})`,
            `(${y}, ${x})`,
            `(${x}, ${y})`,
          ], ['(1, -2)', '(-3, 5)', '(2, 4)', '(-4, -1)']),
          correctAnswer: `(${rx}, ${ry})`,
          explanation: `Al reflejar respecto al eje X cambia el signo de y: (${rx}, ${ry}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reflexión en Eje X',
        };
      }
      if (sub === 1) {
        const rx = -x;
        const ry = y;
        return {
          id: qId,
          prompt: `Si aplicas una simetría axial respecto al EJE Y sobre el punto Q(${x}, ${y}), ¿qué coordenadas obtienes?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${rx}, ${ry})`, [
            `(${-rx}, ${-ry})`,
            `(${y}, ${x})`,
            `(${x}, ${y})`,
          ], ['(1, -2)', '(-3, 5)', '(2, 4)', '(-4, -1)']),
          correctAnswer: `(${rx}, ${ry})`,
          explanation: `Al reflejar respecto al eje Y cambia el signo de x: (${rx}, ${ry}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Reflexión en Eje Y',
        };
      }
      const vx = randChoice([-4, -3, 2, 5]);
      const vy = randChoice([-3, 2, 4, -2]);
      const askCoord = absV % 2 === 0 ? 'X' : 'Y';
      const ans = askCoord === 'X' ? x + vx : y + vy;
      return {
        id: qId,
        prompt: `Si el punto A(${x}, ${y}) se traslada según el vector v⃗ = (${vx}, ${vy}), ¿cuál es el valor de la coordenada ${askCoord} del punto trasladado A'?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(ans),
        explanation: `A' = (${x + vx}, ${y + vy}), así que su coordenada ${askCoord} es ${ans}.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Traslaciones',
      };
    } else if (level === 'medio') {
      const sub = absV % 3;
      if (sub === 0) {
        const rot = randChoice([90, 270] as const);
        const rx = rot === 90 ? -y : y;
        const ry = rot === 90 ? x : -x;
        return {
          id: qId,
          prompt: `Al punto P(${x}, ${y}) se le aplica una ROTACIÓN de ${rot}° en sentido antihorario alrededor del origen (0, 0). ¿Cuál es el punto P' resultante?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${rx}, ${ry})`, [
            `(${-rx}, ${-ry})`,
            `(${y}, ${x})`,
            `(${x}, ${-y})`,
          ], ['(1, 2)', '(-2, 3)', '(3, -1)', '(-1, -4)']),
          correctAnswer: `(${rx}, ${ry})`,
          explanation: rot === 90
            ? `Rotación 90° antihoraria: (x, y) → (-y, x) = (${rx}, ${ry}).`
            : `Rotación 270° antihoraria: (x, y) → (y, -x) = (${rx}, ${ry}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Rotación 90° y 270° Antihoraria',
        };
      }
      if (sub === 1) {
        const rx = -x;
        const ry = -y;
        const askSingle = absV % 2 === 0;
        const which = absV % 4 === 0 ? 'X\'' : 'Y\'';
        return {
          id: qId,
          prompt: askSingle
            ? `Si rotas el punto K(${x}, ${y}) exactamente 180° alrededor del origen (0, 0), ¿cuál es el valor de su coordenada ${which}?`
            : `¿En qué punto se transforma K(${x}, ${y}) tras aplicar una rotación de 180° centrada en el origen?`,
          visualType: 'none',
          questionType: askSingle ? 'numeric' : 'multiple_choice',
          ...(askSingle ? {} : {
            options: uniqueMcOptions(`(${rx}, ${ry})`, [
              `(${-y}, ${x})`,
              `(${x}, ${-y})`,
              `(${-x}, ${y})`,
            ], ['(1, 2)', '(-2, 3)', '(3, -1)', '(-1, -4)']),
          }),
          correctAnswer: askSingle ? String(which === 'X\'' ? rx : ry) : `(${rx}, ${ry})`,
          explanation: `Una rotación de 180° transforma (x, y) → (-x, -y) = (${rx}, ${ry}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Rotación de 180°',
        };
      }
      const rotC = randChoice([90, 270] as const);
      const rx = rotC === 90 ? y : -y;
      const ry = rotC === 90 ? -x : x;
      return {
        id: qId,
        prompt: `Al punto M(${x}, ${y}) se le aplica una rotación de ${rotC}° en sentido HORARIO (como el reloj) en torno al origen. ¿Qué coordenada resulta?`,
        visualType: 'none',
        questionType: 'multiple_choice',
        options: uniqueMcOptions(`(${rx}, ${ry})`, [
          `(${-rx}, ${-ry})`,
          `(${-x}, ${-y})`,
          `(${x}, ${-y})`,
        ], ['(1, 2)', '(-2, 3)', '(3, -1)', '(-1, -4)']),
        correctAnswer: `(${rx}, ${ry})`,
        explanation: rotC === 90 ? `90° horario: (x, y) → (y, -x) = (${rx}, ${ry}).` : `270° horario (= 90° antihorario): (-y, x) = (${rx}, ${ry}).`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 2: Rotación Horaria',
      };
    } else {
      const sub = absV % 3;
      if (sub === 0) {
        const rawVx = randChoice([-3, -2, 3, 4]);
        const vy = randChoice([-4, 2, 3, -2]);
        const vx = x + rawVx === 0 && y + vy === 0 ? rawVx + 1 : rawVx;
        const tx = x + vx;
        const ty = y + vy;
        return {
          id: qId,
          prompt: `Un punto A(${x}, ${y}) se traslada según el vector v⃗ = (${vx}, ${vy}) y luego el resultado se refleja respecto al origen (0, 0). ¿Qué coordenada resulta?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${-tx}, ${-ty})`, [
            `(${tx}, ${ty})`,
            `(${tx}, ${-ty})`,
            `(${-tx}, ${ty})`,
          ], ['(1, 2)', '(-2, 3)', '(3, -1)', '(-1, -4)']),
          correctAnswer: `(${-tx}, ${-ty})`,
          explanation: `Traslación: (${tx}, ${ty}). Luego reflexión en origen (-x, -y): (${-tx}, ${-ty}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Vectores y Simetría Central',
        };
      } else if (sub === 1) {
        const k = randInt(-3, 3);
        const rx = -x + 2 * k;
        return {
          id: qId,
          prompt: `El punto B(${x}, ${y}) se refleja respecto a la recta vertical x = ${k}. ¿Cuál es la coordenada X' del punto imagen resultante?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(rx),
          explanation: `Distancia al eje x = ${k} se mantiene al otro lado: 2(${k}) − (${x}) = ${rx}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Reflexión en Recta Vertical',
        };
      } else {
        // Rotate 90 CCW around (0,0) then translate by (vx, vy)
        const vx = randChoice([-3, -2, 2, 4]);
        const vy = randChoice([-2, 3, -4, 1]);
        const fx = -y + vx;
        const fy = x + vy;
        return {
          id: qId,
          prompt: `Al punto C(${x}, ${y}) se le aplica una rotación de 90° antihoraria respecto al origen y luego una traslación con vector (${vx}, ${vy}). ¿Cuál es el punto final?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${fx}, ${fy})`, [
            `(${y + vx}, ${-x + vy})`,
            `(${-x + vx}, ${-y + vy})`,
            `(${fx}, ${-fy})`,
          ], ['(1, 2)', '(-2, 3)', '(3, -1)', '(-1, -4)']),
          correctAnswer: `(${fx}, ${fy})`,
          explanation: `1° Rotación 90° antihoraria: (${-y}, ${x}). 2° + (${vx}, ${vy}) = (${fx}, ${fy}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Rotación + Traslación',
        };
      }
    }
  },

  '8_basico::OA 14': (level, oa, qId, v) => {
    const absV = Math.abs(v);
    if (level === 'facil') {
      const sub = absV % 3;
      const u1 = randChoice([-5, -3, -2, 2, 3, 4, 6]);
      const v1 = randChoice([-4, -2, 1, 3, 5]);
      const u2 = randChoice([-4, -1, 1, 3, 5]);
      const v2 = randChoice([-5, -3, 2, 4]);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Si compones dos traslaciones sucesivas con vectores u⃗ = (${u1}, ${v1}) y w⃗ = (${u2}, ${v2}), ¿cuál es el vector equivalente único?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${u1 + u2}, ${v1 + v2})`, [
            `(${u1 - u2}, ${v1 - v2})`,
            `(${u1 * u2}, ${v1 * v2})`,
            `(${v1 + v2}, ${u1 + u2})`,
          ], ['(1, 2)', '(-2, 3)', '(3, -1)', '(-1, -4)']),
          correctAnswer: `(${u1 + u2}, ${v1 + v2})`,
          explanation: `Suma de vectores: (${u1 + u2}, ${v1 + v2}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Composición de Traslaciones',
        };
      }
      if (sub === 1) {
        const askX = absV % 2 === 0;
        const net = askX ? u1 + u2 : v1 + v2;
        return {
          id: qId,
          prompt: `Un punto se traslada primero con u⃗ = (${u1}, ${v1}) y después con w⃗ = (${u2}, ${v2}). ¿Cuánto vale la componente ${askX ? 'horizontal (X)' : 'vertical (Y)'} del vector total?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(net),
          explanation: `Componente ${askX ? 'X' : 'Y'} total = ${askX ? `${u1} + (${u2})` : `${v1} + (${v2})`} = ${net}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 1: Componente Neta de Traslación',
        };
      }
      const rot1 = randChoice([90, 180]);
      const rot2 = randChoice([90, 180]);
      const totRot = (rot1 + rot2) % 360;
      return {
        id: qId,
        prompt: `Si aplicas dos rotaciones sucesivas centradas en el origen en sentido antihorario: primero ${rot1}° y luego ${rot2}°, ¿a qué única rotación antihoraria equivale?`,
        visualType: 'none',
        questionType: 'numeric',
        correctAnswer: String(totRot === 0 ? 360 : totRot),
        explanation: `${rot1}° + ${rot2}° = ${totRot === 0 ? 360 : totRot}°.`,
        oaCode: oa.code,
        difficulty: level,
        categoryLabel: 'Nivel 1: Composición de Rotaciones',
      };
    } else if (level === 'medio') {
      const x = randInt(1, 9);
      const y = randInt(1, 9);
      const sub = absV % 3;
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Si a un punto P(${x}, ${y}) se le aplica primero una reflexión respecto al eje X y luego una reflexión respecto al eje Y, ¿a qué transformación única equivale?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions('A una rotación de 180° respecto al origen (queda (-x, -y))', [
            'A no mover el punto en absoluto (identidad)',
            'A una traslación de vector (2, 2)',
            'A una rotación de 90° en sentido horario',
          ]),
          correctAnswer: 'A una rotación de 180° respecto al origen (queda (-x, -y))',
          explanation: `Reflejar en X e Y da (-${x}, -${y}), equivalente a rotar 180°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Composición de Reflexiones',
        };
      } else if (sub === 1) {
        const sides = randChoice([5, 6, 7, 8, 9, 10, 12]);
        return {
          id: qId,
          prompt: `¿Cuántos ejes de simetría tiene un polígono regular de ${sides} lados?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(sides),
          explanation: `Todo polígono regular de n lados posee exactamente ${sides} ejes de simetría.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Simetría en Polígonos Regulares',
        };
      } else {
        const ang1 = randInt(30, 150);
        const ang2 = 360 - ang1;
        return {
          id: qId,
          prompt: `Para devolver una figura a su posición inicial después de rotarla ${ang1}° en sentido antihorario, ¿de cuántos grados es la rotación antihoraria adicional necesaria?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(ang2),
          explanation: `360° − ${ang1}° = ${ang2}°.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 2: Rotación Inversa',
        };
      }
    } else {
      const sub = absV % 3;
      const x = randChoice([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
      const y = randChoice([-5, -3, -2, 2, 3, 4, 5]);
      if (sub === 0) {
        return {
          id: qId,
          prompt: `Al punto A(${x}, ${y}) se le aplica primero una rotación de 90° antihoraria respecto al origen, y luego una reflexión respecto al eje X. ¿Cuál es la coordenada final A''?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${-y}, ${-x})`, [
            `(${-y}, ${x})`,
            `(${y}, ${x})`,
            `(${-x}, ${-y})`,
          ], ['(1, 2)', '(-2, 3)', '(3, -1)', '(-1, -4)']),
          correctAnswer: `(${-y}, ${-x})`,
          explanation: `1° Rotación 90° antihoraria: (${-y}, ${x}). 2° Reflexión en eje X: (${-y}, ${-x}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Composición Rotación + Reflexión',
        };
      } else if (sub === 1) {
        // Reflect over Y -> (-x, y), then translate by (vx, vy)
        const vx = randChoice([-3, -2, 2, 3, 4]);
        const vy = randChoice([-3, -1, 2, 4]);
        const fx = -x + vx;
        const fy = y + vy;
        return {
          id: qId,
          prompt: `Al punto B(${x}, ${y}) se le aplica una reflexión respecto al eje Y y luego una traslación con vector v⃗ = (${vx}, ${vy}). ¿Cuál es el punto resultante?`,
          visualType: 'none',
          questionType: 'multiple_choice',
          options: uniqueMcOptions(`(${fx}, ${fy})`, [
            `(${x + vx}, ${-y + vy})`,
            `(${-x - vx}, ${y - vy})`,
            `(${fx}, ${-fy})`,
          ], ['(1, 2)', '(-2, 3)', '(3, -1)', '(-1, -4)']),
          correctAnswer: `(${fx}, ${fy})`,
          explanation: `1° Reflexión en Y: (${-x}, ${y}). 2° + (${vx}, ${vy}) = (${fx}, ${fy}).`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Composición Reflexión + Traslación',
        };
      } else {
        // Ask single numeric coordinate after 270 deg CCW (y, -x) then reflect Y (-y, -x)
        return {
          id: qId,
          prompt: `El punto D(${x}, ${y}) se rota 270° en sentido antihorario alrededor del origen y luego se refleja respecto al eje Y. ¿Cuál es el valor de la coordenada X'' final?`,
          visualType: 'none',
          questionType: 'numeric',
          correctAnswer: String(-y),
          explanation: `1° Rotación 270° antihoraria: (${y}, ${-x}). 2° Reflexión en Y cambia signo de X: (${-y}, ${-x}) → X'' = ${-y}.`,
          oaCode: oa.code,
          difficulty: level,
          categoryLabel: 'Nivel 3: Composición Avanzada',
        };
      }
    }
  },
};

export function generateSpecializedGeometryQuestion(
  level: 'facil' | 'medio' | 'dificil',
  grade: GradeLevel,
  oa: LearningObjective,
  qId: string,
  variant: number
): Question | null {
  const fn = GENERATORS[makeKey(grade, oa.code)];
  return fn ? fn(level, oa, qId, variant) : null;
}
