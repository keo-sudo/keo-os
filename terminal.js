// ===== Etapa 6: app "Terminal" =====
// Este archivo va DESPUÉS de apps.js, windows.js y projects.js (usa sus datos y funciones).

const PROMPT = "keo@portafolio:~$";

const muted = (text) => el("span", "term__muted", text);

// Quita tildes, mayúsculas y símbolos para comparar nombres: "Pokémon TCG Store" -> "pokemontcgstore"
const normalizar = (text) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");

// Cada comando es un bloque: "info" aparece en help y "run" es lo que hace.
// Para agregar un comando nuevo, copia uno de estos bloques.
const COMMANDS = {
  help: {
    info: "muestra esta lista de comandos",
    run: (args, t) => {
      Object.entries(COMMANDS).forEach(([name, command]) => t.print(`${name.padEnd(10)} ${command.info}`));
    },
  },
  about: {
    info: "quién soy",
    run: (args, t) => {
      t.print(PERFIL.nombre);
      t.print(BIO);
      t.print(muted(`Formación: ${PERFIL.carrera}`));
    },
  },
  projects: {
    info: "lista mis proyectos y abre la app Trabajos",
    run: (args, t) => {
      PROYECTOS.forEach((p, i) => t.print(`${i + 1}. ${p.nombre}: ${p.resumen}`));
      t.print(muted("Abriendo la app Trabajos..."));
      openApp("trabajos");
    },
  },
  open: {
    info: "abre un proyecto en vivo. Ejemplo: open shadowaudit",
    run: (args, t) => {
      const query = normalizar(args.join(""));
      if (!query) return t.print("Uso: open <proyecto>. Ejemplo: open shadowaudit");

      const project = PROYECTOS.find((p) => normalizar(p.nombre).includes(query));
      if (!project) {
        return t.print(`No encontré "${args.join(" ")}". Prueba con: ${PROYECTOS.map((p) => p.nombre).join(", ")}`);
      }
      t.print(muted(`Abriendo ${project.nombre}...`));
      window.open(project.demo, "_blank", "noopener,noreferrer");
    },
  },
  contact: {
    info: "cómo contactarme",
    run: (args, t) => {
      t.print("Correo:    ", link(`mailto:${PERFIL.correo}`, PERFIL.correo));
      t.print("WhatsApp:  ", link(`https://wa.me/${PERFIL.whatsapp}`, PERFIL.telefono));
      t.print("LinkedIn:  ", link(PERFIL.linkedin, "perfil profesional"));
      t.print("GitHub:    ", link(PERFIL.github, "keo-sudo"));
    },
  },
  cv: {
    info: "abre mi CV",
    run: (args, t) => {
      t.print(muted("Abriendo el CV..."));
      openApp("cv");
    },
  },
  clear: {
    info: "limpia la pantalla",
    run: (args, t) => t.clear(),
  },
};

function runCommand(text, t) {
  const [name, ...args] = text.split(/\s+/);
  const key = name.toLowerCase();

  // Object.hasOwn evita que escribir "constructor" o "toString" active algo que no es un comando
  if (!Object.hasOwn(COMMANDS, key)) {
    t.print(`Comando no encontrado: ${name}. Escribe help para ver la lista.`);
    return;
  }
  COMMANDS[key].run(args, t);
}

APP_VIEWS["terminal"] = () => {
  const screen = el("div", "term");
  const output = el("div", "term__output");
  output.setAttribute("aria-live", "polite");

  const line = el("div", "term__line");
  const input = el("input", "term__input");
  input.type = "text";
  input.spellcheck = false;
  input.autocomplete = "off";
  input.autocapitalize = "off";
  input.setAttribute("aria-label", "Escribe un comando");
  line.append(el("span", "term__prompt", PROMPT), input);
  screen.append(output, line);

  // Lo que los comandos usan para escribir en pantalla. Solo texto y enlaces: nunca HTML.
  const t = {
    print(...parts) {
      const row = el("div", "term__row");
      parts.forEach((part) => row.append(part instanceof Node ? part : document.createTextNode(part)));
      output.append(row);
    },
    clear() {
      output.replaceChildren();
    },
  };

  t.print(muted("KeoOS terminal. Escribe help para ver los comandos."));

  const pastCommands = [];
  let position = 0; // por dónde vas en el historial al usar las flechas

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      const text = input.value.trim();
      input.value = "";
      t.print(el("span", "term__prompt", PROMPT), ` ${text}`);
      if (text) {
        pastCommands.push(text);
        runCommand(text, t);
      }
      position = pastCommands.length;
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (position > 0) input.value = pastCommands[--position];
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      position = Math.min(position + 1, pastCommands.length);
      input.value = pastCommands[position] ?? "";
    } else if (event.key === "Tab") {
      event.preventDefault();
      const typed = input.value.trim().toLowerCase();
      const matches = Object.keys(COMMANDS).filter((name) => name.startsWith(typed));
      if (typed && !typed.includes(" ") && matches.length === 1) input.value = `${matches[0]} `;
    }
    screen.scrollTop = screen.scrollHeight; // mantiene lo último a la vista
  });

  // Clic en cualquier parte de la terminal: el cursor vuelve a la línea de comandos
  screen.addEventListener("click", () => {
    if (!window.getSelection().toString()) input.focus();
  });

  // setTimeout 0 espera a que la ventana ya esté en pantalla para poder enfocar la línea
  setTimeout(() => input.focus(), 0);
  return screen;
};
