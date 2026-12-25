// ===== Recorrido de un minuto: el personaje muestra lo mejor, paso a paso =====
// Se arma solo con datos.js: toma los primeros proyectos con ícono y usa su frase "recorrido" (o "corto", si no tiene).

const MAX_PROYECTOS_RECORRIDO = 4; // más que esto ya no es "un minuto"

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
const tourSaltar = boton("Saltar", "tour__saltar", () => terminarRecorrido());
const tourAtras = boton("Atrás", "btn btn--ghost", () => irAlPaso(pasoActual - 1));
const tourSeguir = boton("Siguiente", "btn btn--primary", () => PASOS[pasoActual].alSeguir());

const tourCabeza = el("header", "tour__cabeza");
tourCabeza.append(tourCara, tourTitulo, tourSaltar);
const tourPie = el("footer", "tour__pie");
tourPie.append(tourPuntos, tourAtras, tourSeguir);
tarjeta.append(tourCabeza, tourTexto, tourPie);
recorrido.append(foco, tarjeta);
document.body.append(recorrido);

const avanzar = () => irAlPaso(pasoActual + 1);

const PASOS = [
  {
    titulo: "Hola",
    texto: "Te muestro lo mejor de Renzo en un minuto. Puedes saltarlo cuando quieras.",
    seguir: "Vamos",
    preparar: () => cerrarTodo(),
    objetivo: () => null,
    alSeguir: avanzar,
  },
  ...PROYECTOS.filter((p) => !p.soloEnTrabajos)
    .slice(0, MAX_PROYECTOS_RECORRIDO)
    .map((p) => ({
      titulo: p.nombre,
      texto: p.recorrido || p.corto,
      seguir: "Siguiente",
      preparar: () => {
        if (openWindows.has("contacto")) closeWindow("contacto");
        abrirFicha(p.id);
      },
      objetivo: () => document.querySelector('[data-app="trabajos"] [data-bloque="Reto"]') || openWindows.get("trabajos"),
      alSeguir: avanzar,
    })),
  {
    titulo: "Y eso es todo",
    texto: PERFIL.cierre,
    seguir: "Listo",
    preparar: () => {
      cerrarTodo();
      cascade = 0;
      openApp("contacto");
    },
    objetivo: () => document.querySelector('[data-app="contacto"] .contact-list'),
    alSeguir: () => terminarRecorrido({ dejarContacto: true }),
  },
];

let pasoActual = -1;
const enRecorrido = () => pasoActual >= 0;

function iniciarRecorrido() {
  cerrarAsistente();
  saludo.hidden = true;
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
  tourTitulo.textContent = paso.titulo;
  tourTexto.textContent = paso.texto;
  tourSeguir.textContent = paso.seguir;
  tourAtras.hidden = numero === 0;
  tourSaltar.hidden = numero === PASOS.length - 1;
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
    const cuerpo = objetivo.closest(".window__body");
    if (cuerpo) {
      // Deja el objetivo a la vista dentro de su ventana
      const arriba = objetivo.getBoundingClientRect().top - cuerpo.getBoundingClientRect().top + cuerpo.scrollTop;
      cuerpo.scrollTop = arriba - (isMobile() ? 24 : (cuerpo.clientHeight - objetivo.offsetHeight) / 2);
    }
    const caja = objetivo.getBoundingClientRect();
    const marco = objetivo.closest(".window").getBoundingClientRect();
    const margen = 12;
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

function terminarRecorrido({ dejarContacto = false } = {}) {
  if (!enRecorrido()) return;
  pasoActual = -1;
  recorrido.hidden = true;
  document.body.classList.remove("en-recorrido");
  [...document.body.children].forEach((nodo) => (nodo.inert = false));
  if (dejarContacto) return openApp("contacto");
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
