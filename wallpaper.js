// ===== Etapa 8: fondos degradados =====
// Este archivo va DESPUÉS de projects.js (usa la función svgIcon).

// Para agregar un fondo, copia una línea. Conviene que sean oscuros, para que el texto se siga leyendo bien.
const FONDOS = [
  { nombre: "Medianoche", css: "" }, // el fondo original
  { nombre: "Aurora", css: "linear-gradient(135deg, #0b1220 0%, #0f2a2a 55%, #0a0a0b 100%)" },
  { nombre: "Océano", css: "linear-gradient(160deg, #050816 0%, #0b2a4a 60%, #0a0a0b 100%)" },
  { nombre: "Violeta", css: "linear-gradient(145deg, #0d0818 0%, #251046 55%, #0a0a0b 100%)" },
  { nombre: "Atardecer", css: "linear-gradient(150deg, #150a0a 0%, #3a1420 55%, #0a0a0b 100%)" },
  { nombre: "Bosque", css: "linear-gradient(150deg, #06100c 0%, #0d2a1d 55%, #0a0a0b 100%)" },
];

const CLAVE_FONDO = "keoos-fondo";

// El navegador puede bloquear localStorage (modo privado, por ejemplo): por eso va dentro de try/catch
function leerFondoGuardado() {
  try {
    const guardado = Number(localStorage.getItem(CLAVE_FONDO));
    return Number.isInteger(guardado) && guardado >= 0 && guardado < FONDOS.length ? guardado : 0;
  } catch {
    return 0;
  }
}

function guardarFondo(index) {
  try {
    localStorage.setItem(CLAVE_FONDO, String(index));
  } catch {
    /* si no se puede guardar, el fondo igual funciona en esta visita */
  }
}

function aplicarFondo(index) {
  const css = FONDOS[index].css;
  if (css) document.body.style.setProperty("--wallpaper", css);
  else document.body.style.removeProperty("--wallpaper");
}

// ----- Botón en la barra superior (junto a la hora) -----
const wallpaperButton = el("button", "topbar__btn");
wallpaperButton.type = "button";
wallpaperButton.setAttribute("aria-label", "Cambiar fondo de pantalla");
wallpaperButton.setAttribute("aria-haspopup", "true");
wallpaperButton.setAttribute("aria-expanded", "false");
wallpaperButton.append(
  svgIcon([
    "M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2H18a3 3 0 0 0 3-3c0-4.4-4-8-9-8z",
    "M7.5 11.5h.01", "M10 7.5h.01", "M15 7.5h.01", // puntitos de pintura
  ])
);

// ----- Panel con los fondos -----
const panel = el("div", "wallpaper-panel");
panel.hidden = true;
panel.append(el("p", "wallpaper-panel__title", "Fondo de pantalla"));
const swatches = el("div", "swatches");

let actual = leerFondoGuardado();

function marcarSeleccion() {
  swatches.querySelectorAll(".swatch").forEach((swatch, i) => {
    swatch.setAttribute("aria-pressed", String(i === actual));
  });
}

FONDOS.forEach((fondo, index) => {
  const swatch = el("button", "swatch");
  swatch.type = "button";
  const preview = el("span", "swatch__preview");
  preview.style.background = fondo.css || "var(--bg)";
  swatch.append(preview, el("span", "swatch__name", fondo.nombre));

  swatch.addEventListener("click", () => {
    actual = index;
    aplicarFondo(index);
    guardarFondo(index);
    marcarSeleccion();
  });
  swatches.append(swatch);
});
panel.append(swatches);

function setPanel(open) {
  panel.hidden = !open;
  wallpaperButton.setAttribute("aria-expanded", String(open));
}

wallpaperButton.addEventListener("click", () => setPanel(panel.hidden));

// Clic fuera del panel: se cierra
document.addEventListener("pointerdown", (event) => {
  if (!panel.hidden && !event.target.closest(".wallpaper-panel, .topbar__btn")) setPanel(false);
});

// Esc cierra el panel. Va en fase de captura para que no cierre además la ventana activa.
document.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.stopPropagation();
      setPanel(false);
      wallpaperButton.focus();
    }
  },
  true
);

// ----- Arranque: pone el botón, el panel y el fondo guardado -----
document.querySelector(".topbar__clock").prepend(wallpaperButton);
document.body.append(panel);
aplicarFondo(actual);
marcarSeleccion();
