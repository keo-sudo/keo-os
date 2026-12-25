# KeoOS

Portafolio de **Renzo Zavala Trejo**, con forma de sistema operativo: ventanas que se mueven, terminal, fondos de pantalla y un asistente con IA.

**[Ver el portafolio](https://keo-os.vercel.app/)**

HTML, CSS y JavaScript sin librerías. El asistente es una función de Vercel que usa Gemini.

## Qué hace

- **Fichas de proyectos:** problema, qué hice, reto y resultados. Cada una tiene su enlace, por ejemplo `/#proyecto/shadowaudit`.
- **Asistente con IA:** responde sobre mi trabajo y compara mi perfil con una vacante, incluido lo que falta.
- **Cifras en vivo:** lee los datos actuales de [¿Quién le vende al Estado?](https://github.com/keo-sudo/quien-le-vende-al-estado).
- **Recorrido guiado:** el personaje enseña la página paso a paso: Trabajos, CV, Contacto y cómo cerrar las ventanas.
- **Terminal:** escribe `help` para ver los comandos.

## Cómo está organizado

| Archivo | Qué contiene |
|---|---|
| `datos.js` | Todos los textos: perfil, habilidades y proyectos |
| `api/chat.js` | Servidor del asistente |
| `asistente.js` | El personaje de la esquina, su chat y las respuestas de respaldo |
| `recorrido.js` | Recorrido guiado |
| `windows.js` | Sistema de ventanas y direcciones |
| `projects.js`, `apps.js`, `cv.js`, `terminal.js`, `wallpaper.js` | Cada aplicación |
| `mejoras.css` | Distribución del inicio, listas, ventanas y versión de celular |
| `vercel.json` | Cabeceras de seguridad |

## Seguridad del asistente

- La clave de Gemini vive en la variable `GEMINI_API_KEY` de Vercel y nunca llega al navegador.
- Solo acepta peticiones de la propia página, con límite de mensajes por visitante y de tamaño.
- Solo puede usar los datos de `datos.js`. La respuesta se muestra como texto, nunca como HTML.
- No guarda ni registra las preguntas.
- Si la IA no responde, contesta con respuestas guardadas y lo avisa.
