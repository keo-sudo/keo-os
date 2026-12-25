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

// ----- Tarjeta de resumen de un proyecto (dentro de la app Trabajos) -----
function projectCard(project) {
  const card = el("article", "project");
  card.style.setProperty("--c", project.color);
  const buttons = el("div", "link-row");
  buttons.append(
    link(project.demo, "Abrir proyecto", "btn btn--primary"),
    boton("Ver detalles", "btn btn--ghost", () => abrirFicha(project.id))
  );
  card.append(
    el("h3", "project__name", project.nombre),
    el("p", "project__text", project.corto),
    chips(project.tecnologias),
    el("p", "project__facts", textoCifras(project)),
    buttons
  );
  return card;
}

APP_VIEWS["trabajos"] = () => {
  const view = el("div", "works");
  PROYECTOS.forEach((p) => view.append(projectCard(p)));
  return view;
};

// ----- Detalle de un proyecto: problema, solución, reto y enlaces -----
let fichaActual = PROYECTOS[0];

APP_VIEWS["ficha"] = () => {
  const p = fichaActual;
  const view = el("div", "profile");
  const actions = el("div", "link-row");
  actions.append(
    link(p.demo, "Abrir proyecto", "btn btn--primary"),
    boton("Preguntar a la IA", "btn btn--ghost", () => preguntarSobre(p))
  );
  const more = el("div", "link-row");
  p.enlaces.forEach((item) => more.append(link(item.url, item.texto, "btn btn--ghost")));

  const shot = el("img", "ficha__shot");
  shot.src = p.captura;
  shot.alt = `Pantalla de ${p.nombre}`;

  view.append(
    shot,
    el("h3", "profile__name", p.nombre),
    el("p", "profile__bio", p.hallazgo),
    actions,
    section("El problema", el("p", "", p.problema)),
    section("Qué hice", el("p", "", p.hice)),
    section("El reto", el("p", "", p.reto)),
    section("En números", el("p", "", `${textoCifras(p)}.${p.fechaDatos ? ` Datos al ${p.fechaDatos}.` : ""}`)),
    section("Tecnologías", chips(p.tecnologias)),
    section("Enlaces", more)
  );
  if (p.aviso) view.append(el("p", "project__note", p.aviso));
  return view;
};

function abrirFicha(id) {
  const project = PROYECTOS.find((p) => p.id === id);
  if (!project) return;
  fichaActual = project;
  pintarFicha();
  openApp("ficha", { ruta: `proyecto/${id}` });
  pintarFicha(); // si la ventana es nueva, le pone su título
}

function pintarFicha() {
  const win = openWindows.get("ficha");
  if (!win || win.dataset.proyecto === fichaActual.id) return;
  win.dataset.proyecto = fichaActual.id;
  win.setAttribute("aria-label", fichaActual.nombre);
  win.querySelector(".window__title").textContent = fichaActual.nombre;
  const body = win.querySelector(".window__body");
  body.replaceChildren(APP_VIEWS["ficha"]());
  body.scrollTop = 0;
}

// ----- Proyectos en el escritorio: a la derecha en computadora, debajo de la presentación en celular -----
const deskProjects = el("section", "desk-projects");
deskProjects.setAttribute("aria-label", "Proyectos");
document.querySelector(".desktop").append(deskProjects);

function deskProject(project) {
  const card = el("article", "desk-project");
  card.style.setProperty("--c", project.color);

  // La captura también abre el detalle
  const shot = boton("", "desk-project__shot", () => abrirFicha(project.id));
  shot.setAttribute("aria-label", `Ver detalles de ${project.nombre}`);
  const img = el("img");
  img.src = project.captura;
  img.alt = "";
  shot.append(img);

  const head = el("header", "desk-project__head");
  const tile = el("span", "desk-icon__tile");
  tile.append(projectIcon(project));
  head.append(tile, el("h2", "", project.nombre));

  const buttons = el("div", "link-row");
  buttons.append(
    link(project.demo, "Abrir proyecto", "btn btn--primary"),
    boton("Ver detalles", "btn btn--ghost", () => abrirFicha(project.id))
  );

  const info = el("div", "desk-project__info");
  info.append(head, el("p", "desk-project__text", project.corto), buttons);
  card.append(shot, info);
  return card;
}

const pintarEscritorio = () => deskProjects.replaceChildren(...PROYECTOS.map(deskProject));
pintarEscritorio();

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
    pintarEscritorio();
    const abierta = openWindows.get("trabajos");
    if (abierta) abierta.querySelector(".window__body").replaceChildren(APP_VIEWS["trabajos"]());
    const ficha = openWindows.get("ficha");
    if (ficha && fichaActual === project) {
      ficha.dataset.proyecto = "";
      pintarFicha();
    }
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
