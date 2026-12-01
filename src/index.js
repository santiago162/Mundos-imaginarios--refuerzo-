// index.js: orquesta los pasos 1 a 3
const fs = require('fs');
const path = require('path');
const { crearMundo, guardarMundo, leerMundo } = require('./mundo');
const { escribirVerso } = require('./verso');
const { generarVoz } = require('./voz');

const RAIZ = path.join(__dirname, '..');
const EJEMPLO = 'npm start -- "Una tormenta amenaza la ciudad flotante" "Aerópolis, islas sobre las nubes" nostalgia miedo esperanza';

// Traduce un error técnico a un mensaje claro (nunca muestra las claves)
function explicarError(error) {
  const estado = error.estado;
  if (estado === 401 || estado === 403) return 'La API key no es válida o no tiene permisos. Revisa tu archivo .env.';
  if (estado === 402 || estado === 429) {
    const espera = error.espera ? ` Reintenta en ${error.espera} segundos.` : '';
    return `Superaste el límite gratuito. Espera un momento antes de intentar de nuevo.${espera}`;
  }
  if (estado === 404 || estado === 410) return 'El modelo o la URL no existen. Revisa tu configuración.';
  if (estado === 400) return 'El servicio rechazó la petición. Revisa el modelo, la voz o que el verso no supere los 200 caracteres.';
  if (estado) return `El servicio falló (estado ${estado}). Intenta más tarde.`;
  if (error.name === 'TimeoutError') return 'El servicio tardó demasiado en responder.';
  if (error.name === 'TypeError') return 'No se pudo conectar. Revisa tu internet, la URL o la clave en el .env.';
  if (error.name === 'SyntaxError') return 'Se recibió un JSON dañado. Revisa la URL o borra el archivo en data/.';
  return error.message;
}

async function main() {
  // paso 0: cargar el .env si existe
  const rutaEnv = path.join(RAIZ, '.env');
  if (fs.existsSync(rutaEnv)) {
    process.loadEnvFile(rutaEnv);
  }

  // paso 1: validar los argumentos y guardar el mundo
  let nuevoMundo;
  try {
    nuevoMundo = crearMundo(process.argv.slice(2));
  } catch (error) {
    console.error(`Error: ${error.message}`);
    console.error(`Ejemplo de uso:\n${EJEMPLO}`);
    process.exitCode = 1;
    return;
  }

  try {
    const rutaJson = guardarMundo(nuevoMundo);
    console.log(`Paso 1: mundo guardado en data/mundo_${nuevoMundo.id}.json`);

    // se consulta lo guardado, no el objeto que está en memoria
    const mundo = leerMundo(rutaJson);

    // paso 2: pedir el verso solo si todavía no existe
    const carpetaVersos = path.join(RAIZ, 'versos');
    const rutaVerso = path.join(carpetaVersos, `mundo_${mundo.id}.txt`);
    if (fs.existsSync(rutaVerso)) {
      console.log('Paso 2: el verso ya existía, no se llamó al modelo de texto.');
    } else {
      const nuevoVerso = await escribirVerso(mundo);
      fs.mkdirSync(carpetaVersos, { recursive: true });
      fs.writeFileSync(rutaVerso, nuevoVerso, 'utf-8');
      console.log(`Paso 2: verso guardado en versos/mundo_${mundo.id}.txt`);
    }

    // paso 3: generar el audio solo si todavía no existe
    const carpetaAudios = path.join(RAIZ, 'audios');
    const rutaAudio = path.join(carpetaAudios, `mundo_${mundo.id}.wav`);
    if (fs.existsSync(rutaAudio)) {
      console.log('Paso 3: el audio ya existía, no se llamó al modelo de voz.');
    } else {
      // el verso se lee desde el .txt guardado
      const verso = fs.readFileSync(rutaVerso, 'utf-8');
      const bytes = await generarVoz(verso);
      fs.mkdirSync(carpetaAudios, { recursive: true });
      fs.writeFileSync(rutaAudio, bytes); // sin 'utf-8': son bytes
      console.log(`Paso 3: audio guardado en audios/mundo_${mundo.id}.wav`);
    }

    console.log('Listo. Escucha la carpeta audios/');
  } catch (error) {
    console.error(`Error: ${explicarError(error)}`);
    process.exitCode = 1;
  }
}

main();
