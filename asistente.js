// ===== Asistente: vive en la esquina, fuera de la barra. Sigue el cursor con la mirada y abre el chat =====
// Pregunta a /api/chat (Gemini). Si la IA no responde, contesta con los textos de datos.js.

const VACANTE = "Comparar con mi vacante"; // este botón no envía: espera que pegues el texto
const INICIALES = ["Busco a alguien para mi equipo", "Solo estoy mirando", VACANTE];
const PENSANDO = ["Déjame ver...", "Buena pregunta...", "Dame un segundo...", "A ver..."];
const SIN_MOVIMIENTO = window.matchMedia("(prefers-reduced-motion: reduce)");
const MAX_MENSAJE = 4000;
const conversacion = []; // { rol, texto }. Vive solo mientras la página está abierta.

// ----- Respuestas de respaldo, sin internet ni IA -----
function respuestaLocal(pregunta) {
  const q = pregunta.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const tiene = (...palabras) => palabras.some((p) => q.includes(p));
  const buscar = (id) => PROYECTOS.find((p) => p.id === id);
  const deProyecto = (p) => ({ texto: `${p.nombre}: ${p.corto} ${p.reto}`, acciones: [`proyecto:${p.id}`] });

  if (pregunta.length > 350 || tiene("vacante", "requisitos", "puesto")) {
    return {
      texto: `Ahora no puedo comparar la vacante, porque eso lo hace la IA y no está respondiendo. Puedes enviársela a Renzo: ${PERFIL.correo}.`,
      acciones: ["contacto", "sobre-mi"],
    };
  }
  if (tiene("agente", "telegram", "bot", "estado", "compras", "publicas")) return deProyecto(buscar("quien-le-vende-al-estado"));
  if (tiene("shadow", "seguridad", "ciber")) return deProyecto(buscar("shadowaudit"));
  if (tiene("pokemon", "tienda", "carta")) return deProyecto(buscar("pokemon-tcg-store"));
  if (tiene("keoos", "portafolio")) return deProyecto(buscar("keoos"));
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
    return { texto: `${PERFIL.estudios}.`, acciones: ["sobre-mi"] };
  }
  if (tiene("completo", "mejor", "proyecto")) return deProyecto(PROYECTOS[0]);
  if (tiene("contrat", "por que", "quien", "renzo", "equipo")) {
    return {
      texto:
        "Vale la pena mirarlo: termina lo que empieza y se puede comprobar. Sus proyectos están publicados, con el código a la vista. " +
        "ShadowAudit, por ejemplo, tiene más de 460 pruebas automáticas. Aún estudia, pero ya trabaja con ese cuidado.",
      acciones: ["proyecto:shadowaudit", "contacto"],
    };
  }
  if (tiene("hola", "mirando", "buenas")) {
    return { texto: "¡Bienvenido! Empieza por este, es el más completo.", acciones: ["proyecto:quien-le-vende-al-estado"] };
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

let enviarMensaje = null; // la llena el chat al crearse

function preguntarSobre(project) {
  abrirAsistente();
  enviarMensaje(`Cuéntame sobre ${project.nombre}: qué resolvió Renzo y cómo.`);
}

function crearChat(alPensar) {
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

  // Escribe palabra por palabra, como alguien que contesta
  async function escribir(parrafo, texto) {
    if (SIN_MOVIMIENTO.matches) return void (parrafo.textContent = texto);
    log.setAttribute("aria-busy", "true");
    parrafo.textContent = "";
    for (const palabra of texto.split(/(?<=\s)/)) {
      parrafo.textContent += palabra;
      log.scrollTop = log.scrollHeight;
      await new Promise((sigue) => setTimeout(sigue, /[.!?]\s*$/.test(palabra) ? 70 : 16));
    }
    log.removeAttribute("aria-busy");
  }

  function mostrarSugerencias(textos) {
    chips.replaceChildren(
      ...textos.map((texto) =>
        boton(texto, "chat__chip", () => {
          if (texto !== VACANTE) return enviar(texto);
          input.placeholder = "Pega aquí la vacante completa";
          input.focus();
        })
      )
    );
    chips.hidden = !textos.length;
    log.append(chips); // van al final de la conversación y se desplazan con ella
  }

  async function enviar(texto) {
    if (ocupado || !texto) return;
    ocupado = true;
    alPensar(true);
    send.disabled = true;
    chips.hidden = true;
    burbuja("usuario", texto);
    conversacion.push({ rol: "usuario", texto });
    const espera = burbuja("asistente", PENSANDO[Math.floor(Math.random() * PENSANDO.length)]);
    espera.classList.add("is-wait");

    const respuesta = await consultarAsistente(conversacion);

    espera.remove();
    alPensar(false);
    const node = burbuja("asistente", "");
    await escribir(node.firstChild, respuesta.texto);
    if (respuesta.respaldo) node.append(el("p", "chat__tag", "Respuesta guardada: la IA no está disponible ahora."));
    const botones = (respuesta.acciones || []).map(botonAccion).filter(Boolean);
    if (botones.length) {
      const row = el("div", "chat__actions");
      row.append(...botones);
      node.append(row);
    }
    if (respuesta.aviso) conversacion.pop(); // no se respondió: la pregunta no cuenta
    else conversacion.push({ rol: "asistente", texto: respuesta.texto });

    mostrarSugerencias(respuesta.sugerencias || []);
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

  burbuja("asistente", "¡Hola! Conozco bien el trabajo de Renzo. ¿Buscas a alguien para tu equipo o solo estás mirando?");
  mostrarSugerencias(INICIALES);
  view.append(
    log,
    form,
    el("p", "chat__legal", "Puede equivocarse. Tus mensajes van a Google Gemini.")
  );
  return view;
}

// ----- El personaje -----
function crearCara() {
  const cara = el("span", "cara");
  cara.setAttribute("aria-hidden", "true");
  const ojos = el("span", "cara__ojos");
  ojos.append(el("i"), el("i"));
  cara.append(ojos);
  return cara;
}

const asistente = el("aside", "asistente");
asistente.setAttribute("aria-label", "Asistente con IA");

const abridor = boton("", "asistente__abrir", () => abrirAsistente());
abridor.setAttribute("aria-label", "Abrir el asistente con IA");
abridor.append(crearCara());

const saludo = boton("Pregúntame por Renzo", "asistente__saludo", () => abrirAsistente());
saludo.hidden = true;

const chatPanel = el("section", "asistente__panel");
chatPanel.hidden = true;
chatPanel.setAttribute("role", "dialog");
chatPanel.setAttribute("aria-label", "Asistente con IA");
const chatHead = el("header", "asistente__cabecera");
const chatCerrar = boton("", "asistente__cerrar", () => (isMobile() ? volverInicio() : cerrarAsistente()));
chatCerrar.setAttribute("aria-label", "Cerrar el asistente");
chatCerrar.append(svgIcon(["M6 6l12 12M18 6 6 18"]));
chatHead.append(crearCara(), el("h2", "", "Asistente"), chatCerrar);
chatPanel.append(chatHead, crearChat((pensando) => asistente.classList.toggle("is-thinking", pensando)));

asistente.append(saludo, abridor, chatPanel);
document.body.append(asistente);

function abrirAsistente() {
  chatPanel.hidden = false;
  saludo.hidden = true;
  asistente.classList.add("is-open");
  guardarRuta("asistente");
  if (!isMobile()) document.getElementById("chat-mensaje").focus(); // en celular taparía todo con el teclado
}

function cerrarAsistente() {
  if (chatPanel.hidden) return;
  chatPanel.hidden = true;
  asistente.classList.remove("is-open");
  if (location.hash === "#asistente" && !isMobile()) guardarRuta("");
  if (!isMobile()) abridor.focus();
}

// Esc cierra primero el chat, si estás en él
chatPanel.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  event.stopPropagation();
  chatCerrar.click();
});

// La mirada sigue el cursor (o el último toque)
const caras = asistente.querySelectorAll(".cara");
let miradaPendiente = false;
document.addEventListener("pointermove", (event) => {
  if (miradaPendiente) return;
  miradaPendiente = true;
  requestAnimationFrame(() => {
    miradaPendiente = false;
    caras.forEach((cara) => {
      const caja = cara.getBoundingClientRect();
      if (!caja.width) return;
      const dx = event.clientX - (caja.left + caja.width / 2);
      const dy = event.clientY - (caja.top + caja.height / 2);
      const largo = Math.hypot(dx, dy) || 1;
      const fuerza = Math.min(1, largo / 160);
      cara.style.setProperty("--mx", ((dx / largo) * fuerza).toFixed(2));
      cara.style.setProperty("--my", ((dy / largo) * fuerza).toFixed(2));
    });
  });
});

// Saluda una sola vez por visita, sin insistir
function saludar() {
  try {
    if (sessionStorage.getItem("keoos-saludo")) return;
    sessionStorage.setItem("keoos-saludo", "1");
  } catch {
    /* modo privado: saluda igual */
  }
  if (!chatPanel.hidden || openWindows.size) return;
  saludo.hidden = false;
  setTimeout(() => (saludo.hidden = true), 7000);
}

// ----- Arranque: este archivo carga cuando ya existen las demás apps (menos la terminal) -----
document.addEventListener("DOMContentLoaded", () => {
  if (location.hash) abrirRuta();
  actualizarCifras(PROYECTOS[0]);
  setTimeout(despertarServidores, 1200);
  setTimeout(saludar, 2500);
});
