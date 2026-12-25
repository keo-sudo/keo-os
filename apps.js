// ===== Apps "Sobre mí" y "Contacto" =====
// Los textos están en datos.js. Aquí solo se arma cómo se muestran.

const MENSAJE_WHATSAPP = "Hola Renzo, vi tu portafolio y me gustaría conversar.";
const enlaceWhatsapp = () => `https://wa.me/${PERFIL.whatsapp}?text=${encodeURIComponent(MENSAJE_WHATSAPP)}`;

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

function boton(text, className, action) {
  const button = el("button", className, text);
  button.type = "button";
  button.addEventListener("click", action);
  return button;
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

// ----- Sobre mí -----
APP_VIEWS["sobre-mi"] = () => {
  const view = el("div", "profile");

  const head = el("div", "profile__head");
  const logo = el("img", "avatar");
  logo.src = PERFIL.foto;
  logo.alt = "";
  const info = el("div");
  info.append(el("h3", "profile__name", PERFIL.nombre), el("p", "profile__role", PERFIL.rol));
  head.append(logo, info);

  // Cada habilidad abre el proyecto que la demuestra
  const skills = HABILIDADES.map((h) => {
    const card = el("div", "skill");
    const project = PROYECTOS.find((p) => p.id === h.proyecto);
    card.append(
      el("h4", "skill__area", h.area),
      el("p", "skill__proof", h.prueba),
      el("p", "skill__tools", h.herramientas),
      boton(`Ver ${project.nombre}`, "copy-btn skill__btn", () => abrirFicha(h.proyecto))
    );
    return card;
  });

  const links = el("div", "link-row");
  links.append(
    boton("Contactarme", "btn btn--primary", () => openApp("contacto")),
    link(PERFIL.github, "GitHub", "btn btn--ghost"),
    link(PERFIL.linkedin, "LinkedIn", "btn btn--ghost")
  );

  view.append(
    head,
    ...PERFIL.presentacion.map((parrafo) => el("p", "profile__bio", parrafo)),
    section("Qué busco", el("p", "", PERFIL.busco)),
    links,
    section("Lo que hago y dónde verlo", ...skills),
    section("Formación", el("p", "", PERFIL.estudios))
  );
  return view;
};

// ----- Contacto -----
APP_VIEWS["contacto"] = () => {
  const view = el("div", "contact");
  const list = el("div", "contact-list");
  list.append(
    contactCard("WhatsApp", PERFIL.telefono, enlaceWhatsapp(), "#4ade80"),
    contactCard("Correo", PERFIL.correo, `mailto:${PERFIL.correo}`, "#60a5fa", copyButton(PERFIL.correo)),
    contactCard("LinkedIn", "", PERFIL.linkedin, "#38bdf8"),
    contactCard("GitHub", "", PERFIL.github, "#a1a1aa")
  );
  view.append(el("p", "contact__intro", `${PERFIL.busco} Escríbeme por donde prefieras.`), list);
  return view;
};
