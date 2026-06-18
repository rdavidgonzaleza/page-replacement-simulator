import { runLFU } from './lfu.js';
import { runClock } from './clock.js';
import { runAging } from './aging.js';

export const ALGORITHMS = {
  lfu: {
    id: 'lfu',
    name: 'LFU',
    fullName: 'Least Frequently Used',
    shortDesc: 'Expulsa la página con menor frecuencia de uso acumulada.',
    run: runLFU,
    color: 'var(--signal-active)',
  },
  clock: {
    id: 'clock',
    name: 'Clock',
    fullName: 'Second Chance (Reloj)',
    shortDesc: 'Recorre los marcos en círculo dando una segunda oportunidad a páginas usadas.',
    run: runClock,
    color: 'var(--signal-fault)',
  },
  aging: {
    id: 'aging',
    name: 'Aging',
    fullName: 'Envejecimiento por registro de bits',
    shortDesc: 'Aproxima LRU desplazando un registro de bits de uso en cada acceso.',
    run: runAging,
    color: 'var(--signal-hit)',
  },
};

export function runSimulation(algorithmId, referenceString, frameCount) {
  const algo = ALGORITHMS[algorithmId];
  if (!algo) throw new Error(`Algoritmo desconocido: ${algorithmId}`);
  return algo.run(referenceString, frameCount);
}

/** Genera una cadena de referencia aleatoria de páginas en [0, maxPage]. */
export function generateRandomReferenceString(length = 16, maxPage = 5) {
  return Array.from({ length }, () => Math.floor(Math.random() * (maxPage + 1)));
}

/** Parsea texto tipo "1,2,3,4,1,2" o "1 2 3 4" a un array de enteros. */
export function parseReferenceString(text) {
  return text
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
    .map((t) => parseInt(t, 10))
    .filter((n) => !Number.isNaN(n) && n >= 0);
}
