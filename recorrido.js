// ===== Recorrido por la página: el personaje enseña dónde está cada cosa =====
// Para cambiar lo que dice o el orden, edita la lista PASOS.

const recorrido = el("div", "tour");
recorrido.hidden = true;
const foco = el("div", "tour__foco");
const tarjeta = el("section", "tour__tarjeta");
tarjeta.setAttribute("role", "dialog");
tarjeta.setAttribute("aria-modal", "true");
tarjeta.setAttribute("aria-labelledby", "tour-titulo");
tarjeta.setAttribute("aria-describedby", "tour-texto");

const tourCara = crearCara();
const tourTitulo = el("h2");
tourTitulo.id = "tour-titulo";
const tourTexto = el("p", "tour__texto");
tourTexto.id = "tour-texto";
const tourPuntos = el("span", "tour__puntos");
const tourCerrar = boton("", "asistente__cerrar", () => terminarRecorrido());
tourCerrar.setAttribute("aria-label", "Cerrar el recorrido");
tourCerrar.append(svgIcon(["M6 6l12 12M18 6 6 18"]));
const tourAtras = boton("Atrás", "btn btn--ghost", () => irAlPaso(pasoActual - 1));
const tourSeguir = boton("Siguiente", "btn btn--primary", () => (PASOS[pasoActual].alSeguir || avanzar)());

const tourCabeza = el("header", "tour__cabeza");
tourCabeza.append(tourCara, tourTitulo, tourCerrar);
const tourPie = el("footer", "tour__pie");
tourPie.append(tourPuntos, tourAtras, tourSeguir);
tarjeta.append(tourCabeza, tourTexto, tourPie);
recorrido.append(foco, tarjeta);
document.body.append(recorrido);

const avanzar = () => irAlPaso(pasoActual + 1);

// Deja abiertas solo las ventanas de este paso y de los anteriores, para que sirva también al ir hacia atrás
function dejarAbiertas(...ids) {
  [...openWindows.keys()].filter((id) => !ids.includes(id)).forEach(closeWindow);
  ids.filter((id) => !openWindows.has(id)).forEach((id) => (id === "trabajos" ? abrirTrabajos() : openApp(id)));
  if (ids.length) openApp(ids[ids.length - 1]); // la del paso actual queda al frente
}

const PASOS = [
  {
    titulo: "Hola",
    texto: "Te enseño la página en un minuto. Puedes cerrar esto cuando quieras.",
    seguir: "Vamos",
    preparar: () => dejarAbiertas(),
    objetivo: () => null,
  },
  {
    titulo: "Trabajos",
    texto: "Aquí están los proyectos de Renzo. Haz clic en uno y verás qué problema resuelve, qué hizo y qué fue lo difícil.",
    preparar: () => dejarAbiertas("trabajos"),
    objetivo: () => openWindows.get("trabajos"),
  },
  {
    titulo: "CV",
    texto: "Su CV completo. Lo puedes leer aquí mismo o descargarlo.",
    preparar: () => dejarAbiertas("trabajos", "cv"),
    objetivo: () => openWindows.get("cv"),
  },
  {
    titulo: "Contacto",
    texto: "Busca prácticas o trabajo. Escríbele por WhatsApp, correo o LinkedIn, por donde te quede más fácil.",
    preparar: () => dejarAbiertas("trabajos", "cv", "contacto"),
    objetivo: () => openWindows.get("contacto"),
  },
  {
    titulo: () => (isMobile() ? "Para volver" : "Y para ordenar"),
    // En celular no existe ese botón: ahí cada ventana se cierra con "Inicio"
    texto: () =>
      isMobile()
        ? "Con este botón vuelves al inicio desde cualquier ventana."
        : "¿Se te llenó de ventanas? Con este botón las cierras todas de una vez. Pruébalo.",
    seguir: () => (isMobile() ? "Volver al inicio" : "Cerrar ventanas"),
    preparar: () => dejarAbiertas("trabajos", "cv", "contacto"),
    objetivo: () => (isMobile() ? document.querySelector('[data-app="contacto"] .window__btn--min') : cerrarTodoBtn),
    alSeguir: () => terminarRecorrido(),
  },
];

const leer = (valor) => (typeof valor === "function" ? valor() : valor);

let pasoActual = -1;
const enRecorrido = () => pasoActual >= 0;

function iniciarRecorrido() {
  cerrarAsistente();
  cerrarTodo();
  cascade = 0;
  document.body.classList.add("en-recorrido");
  recorrido.hidden = false;
  // Mientras dura, el resto de la página no recibe clics ni teclado
  [...document.body.children].forEach((nodo) => nodo !== recorrido && (nodo.inert = true));
  irAlPaso(0);
}

function irAlPaso(numero) {
  if (numero < 0 || numero >= PASOS.length) return;
  pasoActual = numero;
  const paso = PASOS[numero];
  paso.preparar();
  tourTitulo.textContent = leer(paso.titulo);
  tourTexto.textContent = leer(paso.texto);
  tourSeguir.textContent = leer(paso.seguir) || "Siguiente";
  tourAtras.hidden = numero === 0;
  tourPuntos.textContent = `${numero + 1} de ${PASOS.length}`;
  colocarPaso();
  tourSeguir.focus({ preventScroll: true });
}

// Ilumina el objetivo y pone la tarjeta al lado, sin taparlo
function colocarPaso() {
  if (!enRecorrido()) return;
  const objetivo = PASOS[pasoActual].objetivo();
  const ancho = window.innerWidth;
  const alto = window.innerHeight;
  const w = tarjeta.offsetWidth;
  const h = tarjeta.offsetHeight;
  recorrido.classList.toggle("sin-foco", !objetivo);

  let x = (ancho - w) / 2;
  let y = isMobile() ? alto - h - 16 : (alto - h) / 2;

  if (objetivo) {
    const caja = objetivo.getBoundingClientRect();
    const marco = (objetivo.closest(".window") || objetivo).getBoundingClientRect();
    const margen = objetivo.classList.contains("window") ? 0 : 7;
    foco.style.left = `${caja.left - margen}px`;
    foco.style.top = `${caja.top - margen}px`;
    foco.style.width = `${caja.width + margen * 2}px`;
    foco.style.height = `${caja.height + margen * 2}px`;

    if (!isMobile()) {
      const aLaDerecha = marco.right + 16;
      if (aLaDerecha + w + 12 <= ancho) {
        x = aLaDerecha;
        y = caja.top + caja.height / 2 - h / 2;
      } else {
        x = caja.right - w;
        y = caja.bottom + 28;
        if (y + h + 16 > alto) y = caja.top - h - 28;
        if (y < TOPBAR + 12) {
          // No entra ni abajo ni arriba: a la esquina, que es donde menos tapa
          x = ancho - w - 16;
          y = alto - h - 16;
        }
      }
      x = clamp(x, 16, ancho - w - 16);
      y = clamp(y, TOPBAR + 12, alto - h - 16);
    }

    // El personaje mira lo que está señalando
    const dx = caja.left + caja.width / 2 - (x + 40);
    const dy = caja.top + caja.height / 2 - (y + 40);
    const largo = Math.hypot(dx, dy) || 1;
    tourCara.style.setProperty("--mx", (dx / largo).toFixed(2));
    tourCara.style.setProperty("--my", (dy / largo).toFixed(2));
  } else {
    tourCara.style.setProperty("--mx", 0);
    tourCara.style.setProperty("--my", 0);
  }
  tarjeta.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

function terminarRecorrido() {
  if (!enRecorrido()) return;
  pasoActual = -1;
  recorrido.hidden = true;
  document.body.classList.remove("en-recorrido");
  [...document.body.children].forEach((nodo) => (nodo.inert = false));
  cerrarTodo();
  abridor.focus();
}

window.addEventListener("resize", colocarPaso);
window.addEventListener("popstate", () => terminarRecorrido());
document.addEventListener("proyectos:actualizados", colocarPaso);

// Teclado: flechas para moverse, Esc para salir. En captura, para que Esc no cierre además una ventana
document.addEventListener(
  "keydown",
  (event) => {
    if (!enRecorrido()) return;
    if (event.key === "Escape") terminarRecorrido();
    else if (event.key === "ArrowRight" && pasoActual < PASOS.length - 1) avanzar();
    else if (event.key === "ArrowLeft") irAlPaso(pasoActual - 1);
    else return;
    event.preventDefault();
    event.stopPropagation();
  },
  true
);
