# versos-ia

Programa de consola que recibe una situación, un mundo imaginario y 3 sentimientos, guarda esos datos en un JSON, pide un verso a un modelo de lenguaje y lo convierte en audio.

## Requisitos

- Node.js 20.12 o superior
- Clave gratuita de Groq (texto)
- Token y Account ID de Cloudflare (voz)

## Configuración

1. `npm install`
2. Copia `.env.example` como `.env`.
3. Pon tu clave de Groq en `TEXTO_API_KEY`, tu token en `VOZ_API_KEY` y reemplaza `TU_ACCOUNT_ID` en `VOZ_URL`.

## Uso

```bash
npm start -- "Una tormenta eléctrica amenaza la ciudad flotante" "Aerópolis, un archipiélago de islas que flotan sobre las nubes" nostalgia miedo esperanza
```

Las comillas son necesarias para que la situación y el mundo lleguen como un solo argumento cada uno.

## Estructura

```
versos-ia/
├── src/
│   ├── index.js   # orquesta los pasos y explica los errores
│   ├── mundo.js   # valida, crea, guarda y lee el mundo
│   ├── verso.js   # pide el verso al modelo de texto
│   └── voz.js     # pide el audio al modelo de voz
├── evidencias/
├── data/          # se crea al ejecutar
├── versos/        # se crea al ejecutar
└── audios/        # se crea al ejecutar
```

## Servicios

- Texto: Groq, modelo `openai/gpt-oss-20b` — https://console.groq.com/docs/models
- Voz: Cloudflare Workers AI, Deepgram Aura-2 en español — https://developers.cloudflare.com/workers-ai/models/aura-2-es/

## Experimento con `npm publish --dry-run`

Con `.gitignore`, la lista no incluye `.env`, `data/`, `versos/` ni `audios/`. Al renombrarlo a `.gitignore.off`, npm ya no sabe qué ignorar y el `.env` y los archivos generados aparecen en la lista. Es peligroso porque al publicar de verdad cualquiera podría descargar las claves API y gastar la cuota o usar la cuenta.

## Preguntas de reflexión

**1. ¿Por qué el id se calcula sin la fecha?**
Porque la fecha cambia en cada ejecución. Si entrara en el hash, los mismos datos darían un id distinto, no se encontrarían los archivos anteriores y se gastaría cuota otra vez.

**2. ¿Por qué el idioma del verso debe coincidir con el de la voz?**
Porque cada modelo de voz aprendió la pronunciación de un idioma. Si recibe otro, lee las palabras con reglas equivocadas y puede sonar con acento extraño o no entenderse.

**3. ¿Qué diferencia hay entre una respuesta JSON y una de audio? ¿Qué es base64?**
El JSON es texto con estructura y se lee con `respuesta.json()`. El audio son datos binarios y se lee con `respuesta.arrayBuffer()`. Base64 es una forma de escribir datos binarios usando solo caracteres de texto, para poder meterlos en un JSON.

**4. ¿Qué pasaría si guardas el audio con 'utf-8'?**
Si el dato es un Buffer, `writeFileSync` escribe los bytes tal cual. El daño ocurre si antes se convierten a texto UTF-8: los bytes que no son caracteres válidos se reemplazan y el audio queda corrupto. Por eso los bytes se guardan sin conversiones.

**5. ¿Qué pasos consumen cuota y cómo se evita repetirlos?**
Consumen cuota la petición de texto y la de voz. Antes de cada una se revisa con `fs.existsSync` si ya existe el `.txt` o el `.wav`.

**6. ¿Qué fue lo más difícil de pedirle a la IA y qué tuviste que corregir?**
_Pendiente: responder con mi experiencia._
