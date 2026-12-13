// ===== Etapa 3: contenido de "Sobre mí" y "Contacto" =====

// Tus datos viven aquí, en un solo lugar: si algo cambia, lo cambias una vez.
const PERFIL = {
  nombre: "Renzo Zavala",
  carrera: "Computación e Informática",
  correo: "renzo.zavala50@gmail.com",
  telefono: "+51 923 292 947",   // cómo se ve en pantalla
  whatsapp: "51923292947",       // para el enlace: código de país + número, sin + ni espacios
  github: "https://github.com/keo-sudo",
  linkedin: "https://www.linkedin.com/in/renzo-zavala-bb721b24a/",
  foto: "img/logo.png",          // tu foto de perfil (carpeta img)
};

// Mismas palabras de tu texto de portada, solo con las tildes corregidas
const BIO =
  "Me enfoco en el desarrollo de software y las tecnologías de la información, " +
  "con conocimientos en C#, Python, JavaScript y SQL. Tengo experiencia práctica desarrollando " +
  "aplicaciones web, soluciones Full Stack y APIs REST, trabajando con tecnologías como ASP.NET Core, " +
  "React y PostgreSQL.";


const HERRAMIENTAS = [
  "C# y .NET", "PostgreSQL", "SQL Server", "Docker",
  "Python", "JavaScript", "Git y GitHub",
];

const MENSAJE_WHATSAPP = "Hola Renzo, vi tu portafolio y me gustaría conversar.";

// ----- Piezas reutilizables (usan la función el() de windows.js) -----
function link(href, text, className) {
  const a = el("a", className, text);
  a.href = href;
  if (href.startsWith("http") || href.endsWith(".pdf")) {
    a.target = "_blank";
    a.rel = "noopener noreferrer"; // seguridad al abrir pestañas nuevas
  }
  return a;
}

function section(title, ...content) {
  const wrap = el("section", "app-section");
  wrap.append(el("h3", "app-section__title", title), ...content);
  return wrap;
}

function chips(items) {
  const list = el("div", "chips");
  items.forEach((item) => list.append(el("span", "chip", item)));
  return list;
}

function avatar() {
  if (PERFIL.foto) {
    const img = el("img", "avatar");
    img.src = PERFIL.foto;
    img.alt = `Foto de ${PERFIL.nombre}`;
    return img;
  }
  const initials = PERFIL.nombre.split(" ").map((word) => word[0]).join("");
  return el("div", "avatar", initials); // mientras no haya foto: tus iniciales
}

function copyButton(text) {
  const button = el("button", "copy-btn", "Copiar");
  button.type = "button";
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copiado";
    } catch {
      button.textContent = "No se pudo";
    }
    setTimeout(() => (button.textContent = "Copiar"), 1800);
  });
  return button;
}

function contactCard(label, value, href, color, extra) {
  const card = el("div", "contact-card");
  card.style.setProperty("--c", color);
  const main = link(href, "", "contact-card__main");
  main.append(el("span", "contact-card__label", label));
  if (value) main.append(el("span", "contact-card__value", value));
  card.append(main);
  if (extra) card.append(extra);
  return card;
}

// ----- Contenido de cada app. windows.js lo busca aquí por su id -----
const APP_VIEWS = {
  "sobre-mi": () => {
    const view = el("div", "profile");

    const head = el("div", "profile__head");
    const info = el("div");
    info.append(
      el("h3", "profile__name", PERFIL.nombre),
      el("p", "profile__role", "Software, datos e inteligencia artificial")
    );
    head.append(avatar(), info);

    const links = el("div", "link-row");
    links.append(
      link(PERFIL.github, "GitHub", "btn btn--ghost"),
      link(PERFIL.linkedin, "LinkedIn", "btn btn--ghost")
    );

    view.append(
      head,
      el("p", "profile__bio", BIO),
      section("Formación", el("p", "", PERFIL.carrera)),
      section("Herramientas", chips(HERRAMIENTAS)),
      section("Enlaces", links)
    );
    return view;
  },

  "contacto": () => {
    const view = el("div", "contact");
    view.append(el("p", "contact__intro", "¿Quieres hablar conmigo? Elige la forma que prefieras."));

    const whatsappUrl = `https://wa.me/${PERFIL.whatsapp}?text=${encodeURIComponent(MENSAJE_WHATSAPP)}`;
    const list = el("div", "contact-list");
    list.append(
      contactCard("WhatsApp", PERFIL.telefono, whatsappUrl, "#4ade80"),
      contactCard("Correo", PERFIL.correo, `mailto:${PERFIL.correo}`, "#60a5fa", copyButton(PERFIL.correo)),
      contactCard("LinkedIn", "", PERFIL.linkedin, "#38bdf8"),
      contactCard("GitHub", "", PERFIL.github, "#a1a1aa")
    );

    view.append(list);
    return view;
  },
};
