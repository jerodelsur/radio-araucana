// Grupos de difusión y franja horaria.
//
// Cada extracto se difunde UNA sola vez, los días 1 o 15 (o hábil siguiente),
// entre las 8:00 y las 20:00 (ley N° 21.770 y resolución DGA exenta N° 3.183
// de 2026). La hora la decide la radio según su programación: no se le promete
// al cliente y se anota la real al marcar el extracto como difundido.
//
// A y B son solo grupos internos para repartir los extractos del día (24 cada
// uno, asignados por la base de datos). No implican una hora.

export const BROADCAST_FROM = "08:00";
export const BROADCAST_TO = "20:00";
export const BROADCAST_WINDOW = "entre las 8:00 y las 20:00";

export const TIME_BLOCKS = Object.freeze({
  A: Object.freeze({ id: "A", capacity: 24 }),
  B: Object.freeze({ id: "B", capacity: 24 }),
});

export const BLOCK_CAPACITY = 24;
export const DAILY_CAPACITY = 48;

/** ¿"HH:MM" dentro de la franja permitida? */
export function isValidBroadcastTime(time) {
  return /^\d{2}:\d{2}$/.test(time || "") && time >= BROADCAST_FROM && time <= BROADCAST_TO;
}

/**
 * Texto del grupo para el panel. Ej: "Grupo A"
 * @param {"A"|"B"|null|undefined} blockId
 */
export function blockLabel(blockId) {
  return blockId ? `Grupo ${blockId}` : "Sin asignar";
}
