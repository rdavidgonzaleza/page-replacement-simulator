/**
 * Clock (Second Chance)
 *
 * Los marcos se organizan en un buffer circular. Cada marco tiene un
 * "use bit". El puntero del reloj avanza buscando una víctima:
 *   - Si la página apuntada tiene use bit = 0 → se reemplaza ahí.
 *   - Si tiene use bit = 1 → se le da una "segunda oportunidad":
 *     se pone su bit en 0 y el puntero avanza a la siguiente posición.
 *
 * El historial registra, para cada paso, la posición del puntero ANTES
 * de empezar a buscar víctima, la secuencia de posiciones revisadas
 * durante la búsqueda (con su bit en ese momento), y el estado final.
 */
export function runClock(referenceString, frameCount) {
  const frames = new Array(frameCount).fill(null);
  const useBit = new Array(frameCount).fill(0);
  let pointer = 0;

  const history = [];

  referenceString.forEach((page, step) => {
    const frameIndexOfPage = frames.indexOf(page);
    const isHit = frameIndexOfPage !== -1;
    let targetIndex = frameIndexOfPage;
    let victimIndex = -1;
    let victimPage = null;
    const sweep = []; // posiciones visitadas durante la búsqueda de víctima
    const pointerStart = pointer;

    if (isHit) {
      useBit[frameIndexOfPage] = 1;
    } else {
      const emptyIndex = frames.indexOf(null);
      if (emptyIndex !== -1) {
        targetIndex = emptyIndex;
        frames[targetIndex] = page;
        useBit[targetIndex] = 1;
        // Cuando aún hay espacio libre, por convención el puntero
        // se posiciona justo después del marco recién ocupado.
        pointer = (targetIndex + 1) % frameCount;
      } else {
        // Avanzar el reloj dando segundas oportunidades hasta hallar bit=0
        while (true) {
          sweep.push({ index: pointer, bitBefore: useBit[pointer] });
          if (useBit[pointer] === 0) {
            victimIndex = pointer;
            victimPage = frames[pointer];
            break;
          } else {
            useBit[pointer] = 0; // segunda oportunidad
            pointer = (pointer + 1) % frameCount;
          }
        }

        targetIndex = victimIndex;
        frames[targetIndex] = page;
        useBit[targetIndex] = 1;
        pointer = (targetIndex + 1) % frameCount;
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
        useBit: [...useBit],
        pointerStart,
        pointerEnd: pointer,
        sweep, // para animar el "tic-tac" del reloj paso a paso
      },
    });
  });

  const faults = history.filter((h) => !h.isHit).length;
  const hits = history.length - faults;

  return {
    algorithm: 'clock',
    history,
    stats: { faults, hits, faultRate: faults / history.length },
  };
}
