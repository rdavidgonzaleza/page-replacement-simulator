/**
 * Aging
 *
 * Variante de LRU que aproxima "recencia de uso" con un registro de N
 * bits por marco (aquí usamos 8 bits, como en el caso clásico de los
 * libros de texto). En cada "tick" del reloj del sistema:
 *
 *   1. Se desplaza el registro de cada marco un bit a la derecha
 *      (shift >> 1).
 *   2. Si la página fue referenciada en este tick, se inserta un 1
 *      en el bit MÁS significativo del registro.
 *
 * La víctima es el marco cuyo registro interpretado como número entero
 * sin signo es el menor (es decir, el que tiene 1s más "viejos" o
 * ningún 1 reciente). Esto hace que páginas no usadas recientemente
 * "envejezcan" hacia cero con el tiempo, de ahí el nombre.
 */
const REGISTER_BITS = 8;
const MSB_MASK = 1 << (REGISTER_BITS - 1); // 0b10000000

export function runAging(referenceString, frameCount) {
  const frames = new Array(frameCount).fill(null);
  const registers = new Array(frameCount).fill(0);

  const history = [];

  referenceString.forEach((page, step) => {
    const frameIndexOfPage = frames.indexOf(page);
    const isHit = frameIndexOfPage !== -1;
    let targetIndex = frameIndexOfPage;
    let victimIndex = -1;
    let victimPage = null;

    // Snapshot de registros ANTES del shift, para poder animar el
    // desplazamiento bit a bit en la UI.
    const registersBeforeShift = [...registers];

    // 1. Shift a la derecha en todos los marcos ocupados
    for (let i = 0; i < frameCount; i++) {
      if (frames[i] !== null) {
        registers[i] = registers[i] >> 1;
      }
    }

    if (isHit) {
      registers[frameIndexOfPage] |= MSB_MASK;
    } else {
      const emptyIndex = frames.indexOf(null);
      if (emptyIndex !== -1) {
        targetIndex = emptyIndex;
        frames[targetIndex] = page;
        registers[targetIndex] = MSB_MASK;
      } else {
        // Elegir como víctima el registro de menor valor entero.
        // En empate, se elige el de menor índice (determinismo).
        let minVal = Infinity;
        frames.forEach((_, idx) => {
          if (registers[idx] < minVal) minVal = registers[idx];
        });
        victimIndex = registers.findIndex((v) => v === minVal);
        victimPage = frames[victimIndex];

        targetIndex = victimIndex;
        frames[targetIndex] = page;
        registers[targetIndex] = MSB_MASK;
      }
    }

    history.push({
      step,
      page,
      isHit,
      targetIndex,
      victimIndex: isHit ? -1 : victimIndex,
      victimPage: isHit ? null : victimPage,
      frames: [...frames],
      meta: {
        registersBeforeShift,
        registersAfter: [...registers],
        registerBits: REGISTER_BITS,
      },
    });
  });

  const faults = history.filter((h) => !h.isHit).length;
  const hits = history.length - faults;

  return {
    algorithm: 'aging',
    history,
    stats: { faults, hits, faultRate: faults / history.length },
  };
}
