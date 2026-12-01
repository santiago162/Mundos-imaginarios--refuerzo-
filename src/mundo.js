// mundo.js: valida los argumentos, crea el objeto del mundo y lo guarda o lee (JSON)
const fs = require('fs');
const path = require('path');
const hash = require('object-hash');

// Ruta de data/ calculada desde la ubicación de este archivo
const CARPETA_DATA = path.join(__dirname, '..', 'data');

function crearMundo(args) {
  // paso 1: deben llegar exactamente 5 argumentos
  if (args.length !== 5) {
    throw new Error(`Se esperaban 5 argumentos y llegaron ${args.length}.`);
  }

  // paso 2: quitar espacios sobrantes y rechazar los argumentos vacíos
  const limpios = [];
  for (const argumento of args) {
    const texto = argumento.trim();
    if (texto === '') {
      throw new Error('Ningún argumento puede estar vacío ni tener solo espacios.');
    }
    limpios.push(texto);
  }

  const situacion = limpios[0];
  const mundo = limpios[1];
  const sentimientos = limpios.slice(2);

  // paso 3: los sentimientos deben ser distintos (sin importar mayúsculas)
  for (let i = 0; i < sentimientos.length; i++) {
    for (let j = i + 1; j < sentimientos.length; j++) {
      if (sentimientos[i].toLowerCase() === sentimientos[j].toLowerCase()) {
        throw new Error('Los 3 sentimientos deben ser distintos.');
      }
    }
  }

  // paso 4: el id sale solo de los datos (sin la fecha), así siempre es el mismo
  const id = hash({ situacion, mundo, sentimientos }).slice(0, 8);

  // paso 5: armar el objeto final
  return { id, situacion, mundo, sentimientos, creadoEn: new Date().toISOString() };
}

function guardarMundo(datosMundo) {
  // paso 1: crear la carpeta si no existe
  fs.mkdirSync(CARPETA_DATA, { recursive: true });

  // paso 2: escribir el objeto como JSON y devolver la ruta
  const ruta = path.join(CARPETA_DATA, `mundo_${datosMundo.id}.json`);
  fs.writeFileSync(ruta, JSON.stringify(datosMundo, null, 2), 'utf-8');
  return ruta;
}

function leerMundo(ruta) {
  // paso 1: leer el archivo y convertir el texto en objeto
  return JSON.parse(fs.readFileSync(ruta, 'utf-8'));
}

module.exports = { crearMundo, guardarMundo, leerMundo };
