/**
 * LFU — Least Frequently Used
 *
 * Reemplaza la página con menor frecuencia de acceso acumulada.
 * En caso de empate, se usa el criterio de desempate LRU, la página
 * que lleva más tiempo sin usarse (LRU) entre las empatadas. Esto evita
 * que LFU "se quede pegado" con una página vieja que tuvo mucho uso al
 * principio pero ya no se usa (problema clásico de LFU puro).
 *
 * Cada paso del historial captura una "foto" completa del estado de los
 * marcos para que la UI pueda animar la transición.
 */
export function runLFU(referenceString, frameCount) {
  const frames = new Array(frameCount).fill(null);
  // frequency[page] = veces que se ha accedido a esa página desde que entró
  const frequency = new Map();
  // lastUsed[page] = índice del paso en que se usó por última vez (para desempate)
  const lastUsed = new Map();

  const history = [];

  referenceString.forEach((page, step) => {
    const frameIndexOfPage = frames.indexOf(page);
    const isHit = frameIndexOfPage !== -1;
    let victimIndex = -1;
    let victimPage = null;
    let targetIndex = frameIndexOfPage;

    if (isHit) {
      frequency.set(page, (frequency.get(page) || 0) + 1);
      lastUsed.set(page, step);
    } else {
      const emptyIndex = frames.indexOf(null);
      if (emptyIndex !== -1) {
        targetIndex = emptyIndex;
      } else {
        // Buscar la(s) página(s) con menor frecuencia; desempatar por LRU
        let minFreq = Infinity;
        frames.forEach((p) => {
          const f = frequency.get(p) ?? 0;
          if (f < minFreq) minFreq = f;
        });
        const candidates = frames
          .map((p, idx) => ({ p, idx }))
          .filter(({ p }) => (frequency.get(p) ?? 0) === minFreq);

        candidates.sort(
          (a, b) => (lastUsed.get(a.p) ?? -1) - (lastUsed.get(b.p) ?? -1),
        );
        victimIndex = candidates[0].idx;
        victimPage = frames[victimIndex];
        targetIndex = victimIndex;

        frequency.delete(victimPage);
        lastUsed.delete(victimPage);
      }

      frames[targetIndex] = page;
      frequency.set(page, 1);
      lastUsed.set(page, step);
    }

    history.push({
      step,
      page,
      isHit,
      targetIndex,
      victimIndex: isHit ? -1 : victimIndex,
      victimPage: isHit ? null : victimPage,
      frames: [...frames],
      // metadata específica de LFU para mostrar contadores en la UI
      meta: {
        frequency: Object.fromEntries(frequency),
        frameFrequencies: frames.map((p) =>
          p === null ? null : (frequency.get(p) ?? 0),
        ),
      },
    });
  });

  const faults = history.filter((h) => !h.isHit).length;
  const hits = history.length - faults;

  return {
    algorithm: "lfu",
    history,
    stats: { faults, hits, faultRate: faults / history.length },
  };
}
