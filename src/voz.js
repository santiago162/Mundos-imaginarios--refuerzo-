// voz.js: convierte el verso en audio con Cloudflare Workers AI (Deepgram Aura-2)

async function generarVoz(verso) {
  // paso 1: leer la configuración del archivo .env
  const { VOZ_API_KEY, VOZ_URL, VOZ_NOMBRE } = process.env;
  if (!VOZ_API_KEY || !VOZ_URL || !VOZ_NOMBRE) {
    throw new Error('Faltan variables en el .env: VOZ_API_KEY, VOZ_URL o VOZ_NOMBRE.');
  }

  // paso 2: enviar el verso al servicio de voz
  const respuesta = await fetch(VOZ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${VOZ_API_KEY}`,
    },
    body: JSON.stringify({
      text: verso,
      speaker: VOZ_NOMBRE,
      encoding: 'linear16',
      container: 'wav',
    }),
    signal: AbortSignal.timeout(60000),
  });

  // paso 3: revisar si el servicio respondió con error
  if (!respuesta.ok) {
    const error = new Error('El servicio de voz respondió con un error.');
    error.estado = respuesta.status;
    error.espera = respuesta.headers.get('retry-after');
    throw error;
  }

  // paso 4: obtener los bytes (directos o en base64 dentro de un JSON)
  const tipo = respuesta.headers.get('content-type') || '';
  let bytes;
  if (tipo.includes('application/json')) {
    const datos = await respuesta.json();
    const base64 = datos.result ? datos.result.audio : datos.audio;
    if (!base64) {
      throw new Error('La respuesta del servicio de voz no trae audio.');
    }
    bytes = Buffer.from(base64, 'base64');
  } else {
    bytes = Buffer.from(await respuesta.arrayBuffer());
  }

  // paso 5: comprobar que sea un WAV de verdad
  if (bytes.length === 0 || bytes.toString('ascii', 0, 4) !== 'RIFF') {
    throw new Error('Lo que devolvió el servicio de voz no es un audio WAV válido.');
  }

  return bytes;
}

module.exports = { generarVoz };
