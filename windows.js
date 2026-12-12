// ===== Etapa 2: sistema de ventanas =====
// Cada app del dock se abre en una ventana que se arrastra, minimiza, maximiza y cierra.

// Contenido provisional: en las próximas etapas lo reemplazamos app por app
const APPS = {
  "sobre-mi": { title: "Sobre mí", text: "Aquí irá mi presentación personal." },
  "trabajos": { title: "Trabajos", text: "Aquí irán ShadowAudit y Pokémon TCG Store." },
  "cv":       { title: "CV",       text: "Aquí podrás ver y descargar mi CV." },
  "contacto": { title: "Contacto", text: "Aquí estarán mi WhatsApp y mi correo." },
  "terminal": { title: "Terminal", text: "Aquí vivirá la terminal." },
};

const TOPBAR = 34;             // alto de la barra superior (igual que --topbar-h en el CSS)
const MIN_W = 320;             // tamaño mínimo al redimensionar una ventana
const MIN_H = 220;
const openWindows = new Map(); // id de la app -> su ventana
let topZ = 1;                  // contador: la ventana con el número más alto queda al frente
let cascade = 0;               // desplaza cada ventana nueva para que no queden apiladas

// Capa donde viven todas las ventanas
const layer = document.createElement("div");
layer.className = "windows";
document.body.append(layer);

const isMobile = () => window.matchMedia("(max-width: 640px)").matches;
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// Crea un elemento con clase y texto. Usamos textContent (no innerHTML): es más seguro.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function controlButton(kind, label, action) {
  const button = el("button", `window__btn window__btn--${kind}`);
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.addEventListener("click", action);
  return button;
}

// Enciende o apaga el puntito bajo el ícono del dock
function updateDockDot(id) {
  const item = document.querySelector(`.dock__item[data-open="${id}"]`);
  if (item) item.classList.toggle("is-open", openWindows.has(id));
}

function focusWindow(win) {
  topZ += 1;
  win.style.zIndex = topZ;
  layer.querySelectorAll(".window").forEach((w) => w.classList.toggle("is-active", w === win));
}

function minimizeWindow(win) {
  win.classList.add("is-min");
  win.classList.remove("is-active");
}

function closeWindow(id) {
  const win = openWindows.get(id);
  if (!win) return;
  win.remove();
  openWindows.delete(id);
  updateDockDot(id);
}

// Arrastrar: funciona con mouse y con dedo gracias a "pointer events"
function enableDrag(win, bar) {
  bar.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button") || isMobile() || win.classList.contains("is-max")) return;

    const rect = win.getBoundingClientRect();
    const offsetX = event.clientX - rect.left; // dónde agarraste la barra
    const offsetY = event.clientY - rect.top;
    bar.setPointerCapture(event.pointerId);

    const move = (e) => {
      const x = clamp(e.clientX - offsetX, 0, window.innerWidth - win.offsetWidth);
      const y = clamp(e.clientY - offsetY, TOPBAR, window.innerHeight - 100);
      win.style.setProperty("--x", `${x}px`);
      win.style.setProperty("--y", `${y}px`);
    };
    const stop = () => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", stop);
      bar.removeEventListener("pointercancel", stop);
    };

    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", stop);
    bar.addEventListener("pointercancel", stop);
  });
}

// Maximizar y restaurar. Al maximizar se guardan los tamaños que dejó el redimensionado y se devuelven al restaurar.
function toggleMax(win) {
  if (isMobile()) return;
  if (win.classList.toggle("is-max")) {
    win.dataset.prevSize = `${win.style.width}|${win.style.height}`;
    win.style.width = "";
    win.style.height = "";
  } else {
    const [width, height] = (win.dataset.prevSize || "|").split("|");
    win.style.width = width;
    win.style.height = height;
  }
}

// Redimensionar: ocho zonas invisibles (4 bordes y 4 esquinas) alrededor de la ventana
const RESIZE_ZONES = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

function enableResize(win) {
  RESIZE_ZONES.forEach((dir) => {
    const handle = el("div", `window__resize window__resize--${dir}`);
    handle.addEventListener("pointerdown", (event) => startResize(event, win, dir, handle));
    win.append(handle);
  });
}

function startResize(event, win, dir, handle) {
  if (isMobile() || win.classList.contains("is-max")) return;
  event.preventDefault();
  event.stopPropagation(); // que no se confunda con arrastrar la ventana
  focusWindow(win);

  const start = win.getBoundingClientRect();
  handle.setPointerCapture(event.pointerId);

  const move = (e) => {
    const dx = e.clientX - event.clientX;
    const dy = e.clientY - event.clientY;
    let left = start.left;
    let top = start.top;
    let width = start.width;
    let height = start.height;

    // La letra de la zona dice qué lados se mueven: e = derecha, w = izquierda, s = abajo, n = arriba
    if (dir.includes("e")) width = start.width + dx;
    if (dir.includes("s")) height = start.height + dy;
    if (dir.includes("w")) { width = start.width - dx; left = start.left + dx; }
    if (dir.includes("n")) { height = start.height - dy; top = start.top + dy; }

    // Tamaño mínimo: si se achica desde la izquierda o arriba, el lado contrario se queda quieto
    if (width < MIN_W) { if (dir.includes("w")) left -= MIN_W - width; width = MIN_W; }
    if (height < MIN_H) { if (dir.includes("n")) top -= MIN_H - height; height = MIN_H; }

    // Sin salirse de la pantalla
    if (left < 0) { width += left; left = 0; }
    if (top < TOPBAR) { height -= TOPBAR - top; top = TOPBAR; }
    width = Math.max(MIN_W, Math.min(width, window.innerWidth - left));
    height = Math.max(MIN_H, Math.min(height, window.innerHeight - top));

    win.style.width = `${width}px`;
    win.style.height = `${height}px`;
    win.style.setProperty("--x", `${left}px`);
    win.style.setProperty("--y", `${top}px`);
  };

  const stop = () => {
    handle.removeEventListener("pointermove", move);
    handle.removeEventListener("pointerup", stop);
    handle.removeEventListener("pointercancel", stop);
  };

  handle.addEventListener("pointermove", move);
  handle.addEventListener("pointerup", stop);
  handle.addEventListener("pointercancel", stop);
}

function createWindow(id) {
  const app = APPS[id];
  const win = el("section", "window");
  win.dataset.app = id;
  win.tabIndex = -1;
  win.setAttribute("role", "dialog");
  win.setAttribute("aria-label", app.title);

  // Posición inicial en cascada
  const offset = cascade * 28;
  cascade = (cascade + 1) % 6;
  win.style.setProperty("--x", `${clamp(140 + offset, 0, Math.max(0, window.innerWidth - 660))}px`);
  win.style.setProperty("--y", `${70 + offset}px`);

  const bar = el("header", "window__bar");
  const controls = el("div", "window__controls");
  controls.append(
    controlButton("close", "Cerrar", () => closeWindow(id)),
    controlButton("min", "Minimizar", () => minimizeWindow(win)),
    controlButton("max", "Maximizar", () => toggleMax(win))
  );
  bar.append(controls, el("h2", "window__title", app.title));

  // Si apps.js define contenido real para esta app, se usa; si no, el texto provisional
  const body = el("div", "window__body");
  const view = typeof APP_VIEWS !== "undefined" && APP_VIEWS[id];
  body.append(view ? view() : el("p", "", app.text));

  win.append(bar, body);
  enableDrag(win, bar);
  enableResize(win);

  win.addEventListener("pointerdown", () => focusWindow(win)); // clic en cualquier parte: pasa al frente
  bar.addEventListener("dblclick", (e) => {                     // doble clic en la barra: maximiza
    if (!e.target.closest("button")) toggleMax(win);
  });
  return win;
}

function openApp(id, fromDock = false) {
  if (!APPS[id]) return;
  let win = openWindows.get(id);

  // Segundo clic en el dock sobre la ventana activa: la minimiza
  if (win && fromDock && win.classList.contains("is-active") && !win.classList.contains("is-min")) {
    minimizeWindow(win);
    return;
  }

  if (!win) {
    win = createWindow(id);
    openWindows.set(id, win);
    layer.append(win);
    updateDockDot(id);
  }
  win.classList.remove("is-min");
  focusWindow(win);
  win.focus({ preventScroll: true });
}

// Conecta todos los botones que tengan data-open (dock y botones de la portada)
document.querySelectorAll("[data-open]").forEach((button) => {
  button.addEventListener("click", () => openApp(button.dataset.open, Boolean(button.closest(".dock"))));
});

// Esc cierra la ventana activa
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const active = layer.querySelector(".window.is-active");
  if (active) closeWindow(active.dataset.app);
});
