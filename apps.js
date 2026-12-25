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

function contactCard(label, value, href, extra) {
  const card = el("div", "contact-card");
  const main = link(href, "", "contact-card__main");
  main.append(el("span", "contact-card__label", label));
  if (value) main.append(el("span", "contact-card__value", value));
  card.append(main);
  if (extra) card.append(extra);
  return card;
}

// ----- Sobre mí -----
APP_VIEWS["sobre-mi"] = () => {
  const view = el("div", "about");

  const areas = el("dl", "about__areas");
  HABILIDADES.forEach((h) => {
    const row = el("div");
    row.append(el("dt", "", h.area), el("dd", "", h.herramientas));
    areas.append(row);
  });

  const links = el("div", "link-row");
  links.append(
    boton("Contactarme", "btn btn--primary", () => openApp("contacto")),
    link(PERFIL.github, "GitHub", "btn btn--ghost"),
    link(PERFIL.linkedin, "LinkedIn", "btn btn--ghost")
  );

  view.append(el("h3", "about__name", PERFIL.nombre));
  PERFIL.presentacion.forEach((parrafo) => view.append(el("p", "about__bio", parrafo)));
  view.append(el("p", "about__bio", PERFIL.busco), links, areas);
  return view;
};

// ----- Contacto -----
APP_VIEWS["contacto"] = () => {
  const view = el("div", "contact");
  const list = el("div", "contact-list");
  list.append(
    contactCard("WhatsApp", PERFIL.telefono, enlaceWhatsapp()),
    contactCard("Correo", PERFIL.correo, `mailto:${PERFIL.correo}`, copyButton(PERFIL.correo)),
    contactCard("LinkedIn", "", PERFIL.linkedin),
    contactCard("GitHub", "", PERFIL.github)
  );
  view.append(el("p", "contact__intro", `${PERFIL.busco} Escríbeme por donde prefieras.`), list);
  return view;
};
