// verso.js: pide al modelo de lenguaje un verso sobre el mundo
const LIMITE_CARACTERES = 200;

async function escribirVerso(mundo) {
  // paso 1: leer la configuración del archivo .env
  const { TEXTO_API_KEY, TEXTO_URL, TEXTO_MODELO, VERSO_IDIOMA } = process.env;
  if (!TEXTO_API_KEY || !TEXTO_URL || !TEXTO_MODELO || !VERSO_IDIOMA) {
    throw new Error('Faltan variables en el .env: TEXTO_API_KEY, TEXTO_URL, TEXTO_MODELO o VERSO_IDIOMA.');
  }

  // paso 2: instrucciones para el modelo
  const mensajeSistema = `Eres un poeta que escribe para las pantallas de carga de un videojuego.
Recibirás un JSON con una situación, un mundo imaginario y 3 sentimientos.
Responde con un solo verso literario de 2 a 4 líneas, escrito en ${VERSO_IDIOMA}.
Reglas:
- Es poesía: no expliques nada ni cuentes un cuento.
- Máximo 180 caracteres en total, contando espacios y saltos de línea.
- Evoca la situación y el mundo con imágenes y metáforas.
- Expresa los 3 sentimientos sugiriéndolos con imágenes, sin enumerarlos.
- No uses título, markdown, comillas, corchetes, emojis ni notas.
- Responde únicamente con el verso.`;

  // paso 3: enviar la petición
  const respuesta = await fetch(TEXTO_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TEXTO_API_KEY}`,
    },
    body: JSON.stringify({
      model: TEXTO_MODELO,
      messages: [
        { role: 'system', content: mensajeSistema },
        { role: 'user', content: JSON.stringify(mundo) },
      ],
    }),
    signal: AbortSignal.timeout(30000),
  });

  // paso 4: revisar si el servicio respondió con error
  if (!respuesta.ok) {
    const error = new Error('El servicio de texto respondió con un error.');
    error.estado = respuesta.status;
    error.espera = respuesta.headers.get('retry-after');
    throw error;
  }

  // paso 5: sacar el texto de la respuesta y validar que no esté vacío
  const datos = await respuesta.json();
  if (!datos.choices || datos.choices.length === 0 || !datos.choices[0].message.content) {
    throw new Error('El modelo de texto devolvió una respuesta vacía.');
  }
  let verso = datos.choices[0].message.content.trim();
  if (verso === '') {
    throw new Error('El modelo de texto devolvió una respuesta vacía.');
  }

  // paso 6: recortar si supera el límite del taller
  if (verso.length > LIMITE_CARACTERES) {
    const corte = verso.lastIndexOf('\n', LIMITE_CARACTERES);
    verso = corte > 0 ? verso.slice(0, corte) : verso.slice(0, LIMITE_CARACTERES);
    console.log(`Aviso: el verso superaba los ${LIMITE_CARACTERES} caracteres y fue recortado.`);
  }

  return verso;
}

module.exports = { escribirVerso };
