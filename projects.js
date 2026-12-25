// ===== App "Trabajos", detalle de cada proyecto y proyectos del escritorio =====
// Los textos de los proyectos están en datos.js.

function svgIcon(paths) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  paths.forEach((d) => {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    svg.append(path);
  });
  return svg;
}

function projectIcon(project) {
  const img = el("img");
  img.src = project.imagen;
  img.alt = "";
  if (project.logo) img.className = "is-logo";
  return img;
}

const textoCifras = (project) => project.cifras.map(([valor, detalle]) => `${valor} ${detalle}`).join(", ");

function mosaico(project) {
  const tile = el("span", "desk-icon__tile");
  tile.append(projectIcon(project));
  return tile;
}

// ----- App "Trabajos": lista con la descripción de cada proyecto -----
function filaProyecto(project) {
  const row = boton("", "row", () => abrirFicha(project.id));
  const text = el("span", "row__text");
  text.append(el("strong", "row__name", project.nombre), el("span", "row__type", project.corto));
  row.append(mosaico(project), text, el("span", "row__side", project.tipo), svgIcon(["m9 6 6 6-6 6"]));
  const item = el("li");
  item.append(row);
  return item;
}

APP_VIEWS["trabajos"] = () => {
  const list = el("ul", "rows");
  list.append(...PROYECTOS.map(filaProyecto));
  return list;
};

// ----- Detalle de un proyecto -----
let fichaActual = null; // null: la ventana muestra la lista

function vistaFicha(p) {
  const view = el("div", "about");
  const actions = el("div", "link-row");
  actions.append(link(p.demo, p.demoTexto || "Abrir proyecto", "btn btn--primary"));
  p.enlaces.forEach((item) => actions.append(link(item.url, item.texto, "btn btn--ghost")));

  view.append(el("h3", "about__name", p.nombre), el("p", "about__bio", p.corto), actions);
  if (p.captura) {
    const shot = el("img", "ficha__shot");
    shot.src = p.captura;
    shot.alt = `Pantalla de ${p.nombre}`;
    view.append(shot);
  }

  const cifras = textoCifras(p) && `${textoCifras(p)}.${p.fechaDatos ? ` Datos al ${p.fechaDatos}.` : ""}`;
  [
    ["Problema", p.problema],
    ["Qué hice", p.hice],
    ["Reto", p.reto],
    ["Resultado", [p.hallazgo, cifras].filter(Boolean).join(" ")],
    ["Tecnologías", p.tecnologias.join(", ")],
  ].forEach(([title, text]) => {
    if (!text) return;
    const bloque = section(title, el("p", "", text));
    bloque.dataset.bloque = title; // el recorrido lo usa para señalar el reto
    view.append(bloque);
  });

  view.append(boton("Pregúntale al asistente sobre este proyecto", "text-btn", () => preguntarSobre(p)));
  if (p.aviso) view.append(el("p", "about__note", p.aviso));
  return view;
}

// El detalle se abre en la misma ventana de Trabajos, con un botón para volver a la lista
const botonVolver = boton("Trabajos", "window__back", () => {
  abrirTrabajos();
});
botonVolver.prepend(svgIcon(["m15 6-6 6 6 6"]));
botonVolver.setAttribute("aria-label", "Volver a la lista de trabajos");

let posicionLista = 0; // al volver, la lista queda donde estaba

function pintarTrabajos() {
  const win = openWindows.get("trabajos");
  if (!win) return;
  const body = win.querySelector(".window__body");
  if (!win.classList.contains("en-ficha")) posicionLista = body.scrollTop;
  win.classList.toggle("en-ficha", Boolean(fichaActual));
  const titulo = fichaActual ? fichaActual.nombre : APPS["trabajos"].title;
  win.setAttribute("aria-label", titulo);
  win.querySelector(".window__title").textContent = titulo;
  if (fichaActual) win.querySelector(".window__controls").after(botonVolver);
  else if (win.contains(botonVolver)) botonVolver.remove();
  body.replaceChildren(fichaActual ? vistaFicha(fichaActual) : APP_VIEWS["trabajos"]());
  body.scrollTop = fichaActual ? 0 : posicionLista;
}

function abrirTrabajos() {
  fichaActual = null;
  openApp("trabajos");
  pintarTrabajos();
}

function abrirFicha(id) {
  const project = PROYECTOS.find((p) => p.id === id);
  if (!project) return;
  openApp("trabajos", { ruta: `proyecto/${id}` });
  fichaActual = project;
  pintarTrabajos();
}

// ----- Íconos de proyectos a la derecha del escritorio: un clic abre la aplicación -----
const deskIcons = el("nav", "desk-icons");
deskIcons.setAttribute("aria-label", "Proyectos");

function openProject(project) {
  // Con un doble clic llegan dos clics seguidos: solo se abre una pestaña
  const now = Date.now();
  if (now - (project.ultimaApertura || 0) < 700) return;
  project.ultimaApertura = now;
  window.open(project.demo, "_blank", "noopener,noreferrer");
}

PROYECTOS.filter((p) => !p.soloEnTrabajos).forEach((project) => {
  const button = boton("", "desk-icon", () => openProject(project));
  button.append(mosaico(project), el("span", "desk-icon__label", project.nombre));
  deskIcons.append(button);
});
document.body.append(deskIcons);

// ----- Cifras en vivo: si el tablero actualizó sus datos, la ficha también -----
async function actualizarCifras(project) {
  try {
    const r = await fetch(project.enVivo, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return;
    const { fecha, periodos } = await r.json();
    const t = periodos.todos;
    if (!(t.n > 0 && t.prov > 0 && t.monto > 0)) return;
    const miles = (n) => Math.round(n).toLocaleString("en-US");
    const monto = `S/ ${miles(t.monto / 1e6)} millones`;
    project.cifras[0][0] = miles(t.n);
    project.cifras[1][0] = miles(t.prov);
    project.corto = project.corto.replace(project.monto, monto);
    project.monto = monto;
    project.fechaDatos = String(fecha);

    // Vuelve a pintar lo que ya está a la vista
    pintarTrabajos();
    document.dispatchEvent(new Event("proyectos:actualizados"));
  } catch {
    /* sin conexión: se quedan las cifras de datos.js */
  }
}

// ----- Despierta los servidores gratuitos mientras la persona lee la portada -----
function despertarServidores() {
  PROYECTOS.filter((p) => p.despertar).forEach((p) => {
    fetch(p.despertar, { mode: "no-cors", credentials: "omit", cache: "no-store" }).catch(() => {});
  });
}
