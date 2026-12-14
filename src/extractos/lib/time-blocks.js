// Horarios de difusión (Bertha, 2026-05-15).
//
// Cada día de difusión (1 o 15 del mes) tiene 2 bloques horarios. Cada
// extracto se difunde UNA sola vez, en la hora de su bloque: desde la ley
// N° 21.770 y la resolución DGA (exenta) N° 3.183 de 2026 el art. 131 del
// Código de Aguas pide un mensaje radial (antes eran tres), los días 1 o 15,
// entre las 8:00 y las 20:00.
// Internamente, dentro de la hora hay 24 slots de 2:30 min — el cliente solo
// necesita saber "A o B"; la hora exacta va en el certificado.

export const TIME_BLOCKS = Object.freeze({
  A: Object.freeze({ id: "A", hours: ["08:00"], capacity: 24 }),
  B: Object.freeze({ id: "B", hours: ["09:00"], capacity: 24 }),
});

export const BLOCK_CAPACITY = 24;
export const DAILY_CAPACITY = 48;

/**
 * Devuelve un texto humano para mostrar al cliente / poner en el certificado.
 * Ej: "Horario A — 08:00"
 * @param {"A"|"B"|null|undefined} blockId
 */
export function blockLabel(blockId) {
  if (!blockId) return "Sin asignar";
  const b = TIME_BLOCKS[blockId];
  if (!b) return blockId;
  return `Horario ${b.id} — ${b.hours.join(", ")}`;
}

/**
 * Texto corto para tablas/badges.
 * @param {"A"|"B"|null|undefined} blockId
 */
export function blockShort(blockId) {
  if (!blockId) return "—";
  const b = TIME_BLOCKS[blockId];
  if (!b) return blockId;
  return `${b.id} (${b.hours.map((h) => h.slice(0, 2)).join("/")})`;
}
