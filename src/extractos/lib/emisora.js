// Emisora que difunde los extractos y aviso al cliente. Única fuente: la usan
// el cotizador, la confirmación, la API de órdenes y los correos.
//
// Radio La Frontera 1110 AM no está transmitiendo; los extractos se emiten por
// Radio Araucana 95.9 FM. El texto NO dice que el robo haya sacado la AM del
// aire: son dos hechos separados, igual que en el comunicado oficial.
//
// Si cambia el texto que acepta el cliente, actualizar también AVISO_VERSION:
// queda guardada en cada orden junto con la fecha de aceptación.

export const EMISORA = "Radio Araucana 95.9 FM";
export const EMISORA_ANTERIOR = "Radio La Frontera 1110 AM";
export const COMUNICADO_PATH = "/comunicado-radio-la-frontera";
export const COMUNICADO_URL = `https://radioaraucana.cl${COMUNICADO_PATH}`;
export const AVISO_VERSION = "2026-12-25";

export const AVISO_TITULO = `Tu extracto se difunde por ${EMISORA}`;

export const AVISO_SITUACION =
  `${EMISORA_ANTERIOR} no está transmitiendo y no tiene fecha definida de regreso. ` +
  "En diciembre de 2026 constatamos un robo y graves daños en su planta transmisora.";

export const AVISO_DIFUSION =
  `Todos los extractos que se contratan aquí se emiten por ${EMISORA}, que pertenece a la misma empresa. ` +
  "El certificado de difusión indicará esa emisora.";

export const AVISO_COBERTURA =
  "La zona de servicio de una radio FM es distinta de la de una AM. Antes de pagar, revisa que " +
  `${EMISORA} sirva para tu trámite y para la comuna que corresponde. Si tienes dudas, escríbenos y lo vemos contigo.`;

export const ACEPTACION_TEXTO =
  `Entiendo y acepto que mi extracto se difundirá por ${EMISORA} y no por ${EMISORA_ANTERIOR}, ` +
  "y revisé que esa emisora sirve para mi trámite.";
