// ===== Etapa 4: proyectos, app "Trabajos" e íconos del escritorio =====
// Este archivo va DESPUÉS de apps.js y windows.js en index.html.

// Tus proyectos viven aquí. Para agregar uno, copia un bloque y cambia sus datos.
// Los campos vacíos ("" o []) simplemente no se muestran.
const PROYECTOS = [
  {
    nombre: "¿Quién le vende al Estado?",
    resumen:
      "Análisis de las compras públicas del Perú: quién gana, cuánto recibe y qué conviene revisar. " +
      "Incluye un asistente con IA que responde preguntas en español y muestra la consulta que usó.",
    tecnologias: ["Python", "PostgreSQL", "dbt", "Machine learning", "DuckDB", "Gemini", "Docker", "GitHub Actions"],
    datos: ["más de 120,000 adjudicaciones", "S/ 143,934 millones analizados", "asistente también en Telegram"],
    demo: "https://keo-sudo.github.io/quien-le-vende-al-estado/",
    enlaces: [
      { texto: "Bot de Telegram", url: "https://t.me/compras_publicas_peru_bot" },
      { texto: "Código del análisis", url: "https://github.com/keo-sudo/quien-le-vende-al-estado" },
      { texto: "Código del asistente", url: "https://github.com/keo-sudo/agente-compras-publicas" },
    ],
    presentacion: "docs/quien-le-vende-al-estado.pdf",
    aviso: "La página abre al instante. La primera respuesta del asistente puede tardar un minuto.",
    color: "#60a5fa",
    imagen: "img/quien-le-vende.png",
    icono: ["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z", "m16 16 5 5"], // ícono por defecto: lupa
  },
  {
    nombre: "ShadowAudit",
    resumen:
      "Auditoría de exposición digital en palabras simples: revisa contraseña, correo, usuario, " +
      "foto, WiFi, cámaras, IP y enlaces, y explica qué arreglar primero.",
    tecnologias: [".NET 10", "ASP.NET Core", "PostgreSQL", "Docker", "GitHub Actions"],
    datos: ["14 controladores de API", "más de 460 pruebas automáticas", "10 migraciones de base de datos"],
    demo: "https://shadowaudit.onrender.com/",
    enlaces: [{ texto: "Código en GitHub", url: "https://github.com/keo-sudo/ShadowAudit.API" }],
    presentacion: "", // cuando tengas el PDF en la carpeta docs, por ejemplo: "docs/shadowaudit.pdf"
    aviso: "La primera carga puede tardar un poco mientras el servidor despierta.",
    color: "#38bdf8",
    imagen: "img/shadowaudit.png", // su logo (la imagen se ajusta dentro del ícono sin recortarse)
    logo: true,
    icono: ["M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6z", "m9 12 2 2 4-4"], // ícono por defecto: escudo
  },
  {
    nombre: "Pokémon TCG Store",
    resumen:
      "Tienda en línea de cartas del Base Set, de la base de datos al navegador: registro e inicio de " +
      "sesión, catálogo con filtros, carrito, pedidos y una página Mi cuenta.",
    tecnologias: ["ASP.NET Core", "React", "Vite", "Tailwind CSS", "PostgreSQL", "Docker", "JWT"],
    datos: ["102 cartas del Base Set", "5 tablas en la base de datos", "publicada en Vercel, Render y Neon"],
    demo: "https://pokemontcg-store.vercel.app/",
    enlaces: [
      { texto: "API (Swagger)", url: "https://pokemontcgstore-api.onrender.com/swagger" },
      { texto: "Backend en GitHub", url: "https://github.com/keo-sudo/PokemonTCGStore-API" },
      { texto: "Frontend en GitHub", url: "https://github.com/keo-sudo/PokemonTCGStore-Frontend" },
    ],
    presentacion: "",
    aviso: "La primera carga puede tardar un poco mientras el servidor despierta.",
    color: "#fbbf24",
    imagen: "img/pokemon-tcg-store.jpg",
    icono: ["M5 8h14l-1 12H6z", "M9 8V6a3 3 0 0 1 6 0v2"], // ícono por defecto: bolsa de tienda
  },
];

// ----- Utilidades -----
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
  if (project.imagen) {
    const img = el("img");
    img.src = project.imagen;
    img.alt = "";
    if (project.logo) img.className = "is-logo";
    return img;
  }
  return svgIcon(project.icono);
}

// ----- Tarjeta de resumen de un proyecto (dentro de la app Trabajos) -----
function projectCard(project) {
  const card = el("article", "project");
  card.style.setProperty("--c", project.color);
  card.append(el("h3", "project__name", project.nombre), el("p", "project__text", project.resumen));

  if (project.tecnologias.length) card.append(chips(project.tecnologias));
  if (project.datos.length) card.append(el("p", "project__facts", project.datos.join(", ")));

  const buttons = el("div", "link-row");
  if (project.demo) buttons.append(link(project.demo, "Abrir proyecto", "btn btn--primary"));
  project.enlaces.forEach((item) => buttons.append(link(item.url, item.texto, "btn btn--ghost")));
  if (project.presentacion) buttons.append(link(project.presentacion, "Presentación", "btn btn--ghost"));
  card.append(buttons);

  if (project.aviso) card.append(el("p", "project__note", project.aviso));
  return card;
}

// ----- App "Trabajos": una tarjeta de resumen por proyecto -----
APP_VIEWS["trabajos"] = () => {
  const view = el("div", "works");
  PROYECTOS.forEach((p) => view.append(projectCard(p)));
  return view;
};

// ----- Íconos de proyectos a la derecha del escritorio -----
const deskIcons = el("nav", "desk-icons");
deskIcons.setAttribute("aria-label", "Proyectos");

function openProject(project) {
  // Con un doble clic llegan dos clics seguidos: solo se abre una pestaña
  const now = Date.now();
  if (now - (project.ultimaApertura || 0) < 700) return;
  project.ultimaApertura = now;
  window.open(project.demo, "_blank", "noopener,noreferrer");
}

PROYECTOS.forEach((project) => {
  const button = el("button", "desk-icon");
  button.type = "button";
  button.style.setProperty("--c", project.color);

  const tile = el("span", "desk-icon__tile");
  tile.append(projectIcon(project));
  button.append(tile, el("span", "desk-icon__label", project.nombre));

  // Un clic o dos abren el proyecto, como un acceso directo del escritorio
  button.addEventListener("click", () => openProject(project));

  deskIcons.append(button);
});

document.body.append(deskIcons);
