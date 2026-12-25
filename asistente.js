// ===== App "Asistente": chat con IA sobre mi trabajo =====
// Pregunta a /api/chat (Gemini). Si la IA no responde, contesta con los textos de datos.js.

const SUGERENCIAS = [
  { texto: "¿Por qué contratarlo?" },
  { texto: "¿Cuál es su proyecto más completo?" },
  { texto: "¿Qué sabe de datos e IA?" },
  { texto: "Comparar con mi vacante", vacante: true },
];
const MAX_MENSAJE = 4000;
const conversacion = []; // { rol, texto }. Vive solo mientras la página está abierta.

// ----- Respuestas de respaldo, sin internet ni IA -----
function respuestaLocal(pregunta) {
  const q = pregunta.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const tiene = (...palabras) => palabras.some((p) => q.includes(p));
  const deProyecto = (p) => ({ texto: `${p.nombre}: ${p.corto} ${p.reto}`, acciones: [`proyecto:${p.id}`] });

  if (pregunta.length > 350 || tiene("vacante", "requisitos", "puesto")) {
    return {
      texto: `Ahora no puedo comparar la vacante, porque eso lo hace la IA y no está respondiendo. Puedes enviársela a Renzo: ${PERFIL.correo}.`,
      acciones: ["contacto", "sobre-mi"],
    };
  }
  if (tiene("estado", "compras", "publicas")) return deProyecto(PROYECTOS[0]);
  if (tiene("shadow", "seguridad", "ciber")) return deProyecto(PROYECTOS[1]);
  if (tiene("pokemon", "tienda", "carta")) return deProyecto(PROYECTOS[2]);
  if (tiene("contact", "correo", "telefono", "whatsapp", "linkedin", "hablar")) {
    return { texto: `Puedes escribirle a ${PERFIL.correo} o por WhatsApp al ${PERFIL.telefono}.`, acciones: ["contacto"] };
  }
  if (tiene("dato", "python", "sql", " ia", "inteligencia", "machine")) {
    return { texto: `${HABILIDADES[2].prueba} ${HABILIDADES[3].prueba}`, acciones: [`proyecto:${PROYECTOS[0].id}`] };
  }
  if (tiene("web", "react", "javascript", "api", "net", "c#", "docker", "sabe", "tecnolog", "herramient")) {
    return { texto: HABILIDADES.map((h) => `${h.area}: ${h.herramientas}.`).join("\n"), acciones: ["sobre-mi"] };
  }
  if (tiene("estudi", "cibertec", "carrera", "formacion")) {
    return { texto: `Estudia ${PERFIL.estudios}.`, acciones: ["sobre-mi"] };
  }
  if (tiene("completo", "mejor", "proyecto")) return deProyecto(PROYECTOS[0]);
  if (tiene("contrat", "por que", "quien", "renzo")) {
    return {
      texto:
        "Porque su trabajo se puede comprobar: tiene tres proyectos publicados, con el código a la vista, que cubren web, " +
        "seguridad, datos e inteligencia artificial. ShadowAudit tiene más de 460 pruebas automáticas, y el asistente de " +
        "compras públicas acertó 18 de 18 preguntas en su evaluación.",
      acciones: [`proyecto:${PROYECTOS[0].id}`, `proyecto:${PROYECTOS[1].id}`],
    };
  }
  return {
    texto: "Ahora la IA no está respondiendo y no tengo una respuesta guardada para eso. Puedes preguntarle directamente a Renzo.",
    acciones: ["contacto"],
  };
}

// La usan esta app y el comando "ask" de la terminal
async function consultarAsistente(mensajes) {
  const pregunta = mensajes[mensajes.length - 1].texto;
  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensajes: mensajes.slice(-8) }),
      signal: AbortSignal.timeout(28000),
    });
    const datos = await r.json();
    if (r.ok) return datos;
    if (r.status === 429 || r.status === 400) return { texto: datos.error, acciones: ["contacto"], aviso: true };
  } catch {
    /* sin conexión o sin servidor: sigue la respuesta guardada */
  }
  return { ...respuestaLocal(pregunta), respaldo: true };
}

// ----- Botones que el asistente puede ofrecer -----
function botonAccion(accion) {
  if (accion.startsWith("proyecto:")) {
    const project = PROYECTOS.find((p) => p.id === accion.slice(9));
    return project && boton(`Ver ${project.nombre}`, "chat__action", () => abrirFicha(project.id));
  }
  if (!["sobre-mi", "contacto", "cv"].includes(accion)) return null;
  const textos = { "sobre-mi": "Ver Sobre mí", contacto: "Contactar a Renzo", cv: "Ver CV" };
  return boton(textos[accion], "chat__action", () => openApp(accion));
}

let enviarMensaje = null; // la llena la ventana al crearse

function preguntarSobre(project) {
  openApp("asistente");
  enviarMensaje(`Cuéntame sobre ${project.nombre}: qué resolvió Renzo y cómo.`);
}

APP_VIEWS["asistente"] = () => {
  const view = el("div", "chat");
  const log = el("div", "chat__log");
  log.setAttribute("role", "log");
  log.setAttribute("aria-label", "Conversación");

  const chips = el("div", "chat__chips");
  const form = el("form", "chat__form");
  const input = el("textarea", "chat__input");
  input.id = "chat-mensaje";
  input.rows = 1;
  input.maxLength = MAX_MENSAJE;
  input.placeholder = "Escribe tu pregunta";
  input.setAttribute("aria-label", "Tu pregunta o vacante");
  const send = el("button", "btn btn--primary chat__send", "Enviar");
  send.type = "submit";
  form.append(input, send);

  let ocupado = false;

  function ajustar() {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight + 2, 150)}px`;
  }

  function burbuja(rol, texto) {
    const node = el("div", `chat__msg chat__msg--${rol}`);
    node.append(el("p", "", texto));
    log.append(node);
    log.scrollTop = log.scrollHeight;
    return node;
  }

  async function enviar(texto) {
    if (ocupado || !texto) return;
    ocupado = true;
    send.disabled = true;
    chips.hidden = true;
    burbuja("usuario", texto);
    conversacion.push({ rol: "usuario", texto });
    const espera = burbuja("asistente", "Pensando...");
    espera.classList.add("is-wait");

    const respuesta = await consultarAsistente(conversacion);

    espera.remove();
    const node = burbuja("asistente", respuesta.texto);
    if (respuesta.respaldo) node.append(el("p", "chat__tag", "Respuesta guardada: la IA no está disponible ahora."));
    const botones = (respuesta.acciones || []).map(botonAccion).filter(Boolean);
    if (botones.length) {
      const row = el("div", "chat__actions");
      row.append(...botones);
      node.append(row);
    }
    if (respuesta.aviso) conversacion.pop(); // no se respondió: la pregunta no cuenta
    else conversacion.push({ rol: "asistente", texto: respuesta.texto });

    // Respuesta larga: se lee desde su inicio
    log.scrollTop = Math.min(log.scrollHeight, node.offsetTop - 12);
    ocupado = false;
    send.disabled = false;
  }
  enviarMensaje = enviar;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (ocupado) return;
    const texto = input.value.trim();
    input.value = "";
    ajustar();
    enviar(texto);
  });
  input.addEventListener("input", ajustar);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  SUGERENCIAS.forEach((s) => {
    chips.append(
      boton(s.texto, "chat__chip", () => {
        if (!s.vacante) return enviar(s.texto);
        input.placeholder = "Pega aquí la vacante completa";
        input.focus();
      })
    );
  });

  burbuja("asistente", "Hola. Soy el asistente con IA de Renzo. Pregúntame por sus proyectos o pega una vacante y te digo qué encaja y qué falta.");
  conversacion.forEach((m) => burbuja(m.rol, m.texto)); // si cerraste la ventana, la charla sigue ahí
  chips.hidden = conversacion.length > 0;
  view.append(
    log,
    chips,
    form,
    el("p", "chat__legal", "Es una IA y puede equivocarse. Tus mensajes se envían a Google Gemini: no pegues datos privados.")
  );
  return view;
};

// ----- Arranque: este archivo carga cuando ya existen las demás apps (menos la terminal) -----
document.addEventListener("DOMContentLoaded", () => {
  if (location.hash) abrirRuta();
  actualizarCifras(PROYECTOS[0]);
  setTimeout(despertarServidores, 1200);
});
