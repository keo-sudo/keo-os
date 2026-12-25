// ===== Todo el contenido del portafolio vive aquí =====
// Cambias un texto en este archivo y se actualiza en la página, en la terminal y en el asistente con IA.

const PERFIL = {
  nombre: "Renzo Zavala Trejo",
  rol: "Desarrollo de software, datos e inteligencia artificial",
  estudios: "Computación e Informática en Cibertec, 5.º ciclo en curso",
  busco: "Busco prácticas o trabajo en desarrollo de software, datos o inteligencia artificial.",
  presentacion: [
    "Estudio Computación e Informática en Cibertec y aprendo construyendo: cuando un tema me interesa, lo convierto en un proyecto que funciona y lo publico.",
    "Pruebo lo que hago, pienso en la seguridad desde el diseño y explico el resultado para que lo entienda cualquiera.",
  ],
  correo: "renzo.zavala50@gmail.com",
  telefono: "+51 923 292 947",   // cómo se ve en pantalla
  whatsapp: "51923292947",       // para el enlace: código de país + número, sin + ni espacios
  github: "https://github.com/keo-sudo",
  linkedin: "https://www.linkedin.com/in/renzo-zavala-dev/",
  foto: "img/logo.png",
};

// "Lo que hago": cada área apunta al proyecto que la demuestra (por su id)
const HABILIDADES = [
  {
    area: "Aplicaciones web",
    prueba: "Una tienda completa: catálogo, cuentas, carrito y pedidos, desde la base de datos hasta la pantalla.",
    herramientas: "React, JavaScript, HTML, CSS, ASP.NET Core",
    proyecto: "pokemon-tcg-store",
  },
  {
    area: "APIs y seguridad",
    prueba: "Una API con más de 460 pruebas automáticas, doble factor y sesiones que se pueden cerrar al instante.",
    herramientas: "C#, .NET, PostgreSQL, SQL Server, Docker, GitHub Actions",
    proyecto: "shadowaudit",
  },
  {
    area: "Análisis de datos",
    prueba: "Más de 120,000 adjudicaciones del Estado peruano, limpias, probadas y listas para consultar.",
    herramientas: "Python, SQL, PostgreSQL, dbt",
    proyecto: "quien-le-vende-al-estado",
  },
  {
    area: "Inteligencia artificial",
    prueba: "Un asistente que convierte preguntas en consultas y enseña de dónde sacó cada cifra.",
    herramientas: "Gemini, Isolation Forest, validación de SQL",
    proyecto: "quien-le-vende-al-estado",
  },
];

// Para agregar un proyecto, copia un bloque y cambia sus datos. Lo vacío ("" o []) no se muestra.
const PROYECTOS = [
  {
    id: "quien-le-vende-al-estado",
    nombre: "¿Quién le vende al Estado?",
    corto: "Muestra quién gana las compras públicas del Perú (S/ 143,934 millones) y responde preguntas con IA.",
    problema:
      "Las compras del Estado son públicas, pero se publican en archivos enormes que casi nadie puede leer.",
    hice:
      "Un proceso que descarga y ordena los datos, un puntaje de riesgo con reglas y machine learning, un tablero web " +
      "y un asistente que responde en español y muestra la consulta que usó.",
    reto:
      "Los datos repetían compras: una obra aparecía tres veces, con S/ 205 millones en lugar de S/ 68 millones. " +
      "Escribí una regla que detecta esos casos y retiró unas 4,200 adjudicaciones repetidas.",
    hallazgo: "Las obras son el 12% de las compras y el 53% del dinero.",
    cifras: [
      ["120,242", "adjudicaciones"],
      ["59,096", "proveedores"],
      ["18 de 18", "aciertos del asistente en su evaluación"],
    ],
    monto: "S/ 143,934 millones", // la página lo actualiza sola con el archivo de "enVivo"
    enVivo: "https://keo-sudo.github.io/quien-le-vende-al-estado/datos/resumen.json",
    tecnologias: ["Python", "PostgreSQL", "dbt", "Machine learning", "DuckDB", "Gemini", "Docker", "GitHub Actions"],
    demo: "https://keo-sudo.github.io/quien-le-vende-al-estado/",
    enlaces: [
      { texto: "Bot de Telegram", url: "https://t.me/compras_publicas_peru_bot" },
      { texto: "Código del análisis", url: "https://github.com/keo-sudo/quien-le-vende-al-estado" },
      { texto: "Código del asistente", url: "https://github.com/keo-sudo/agente-compras-publicas" },
      { texto: "Presentación", url: "docs/quien-le-vende-al-estado.pdf" },
    ],
    aviso: "Las alertas del tablero son señales para revisar, no acusaciones.",
    color: "#60a5fa",
    imagen: "img/quien-le-vende.png",
    captura: "img/captura-estado.webp",
    despertar: "https://agente-compras-publicas.onrender.com/salud",
  },
  {
    id: "shadowaudit",
    nombre: "ShadowAudit",
    corto: "Revisa qué tan expuesto estás en internet y te dice qué arreglar primero, sin tecnicismos.",
    problema:
      "Casi nadie sabe si su contraseña ya se filtró, si su WiFi está mal protegido o si un correo es una estafa.",
    hice:
      "Una API y una página con ocho revisiones: contraseña, correo, usuario, foto, WiFi, cámaras, IP y enlaces. " +
      "Funciona sin crear cuenta y explica cada resultado en palabras simples.",
    reto:
      "Revisar datos delicados sin quedarme con ellos. De una contraseña solo sale un fragmento de 5 caracteres de su huella, " +
      "y lo que escribes no se guarda.",
    hallazgo: "Ocho revisiones de seguridad que cualquiera puede entender.",
    cifras: [
      ["+460", "pruebas automáticas"],
      ["~550", "sitios en la búsqueda de usuario"],
      ["2FA", "con códigos de recuperación"],
    ],
    tecnologias: [".NET 10", "ASP.NET Core", "PostgreSQL", "Docker", "xUnit", "GitHub Actions"],
    demo: "https://shadowaudit.onrender.com/",
    enlaces: [{ texto: "Código en GitHub", url: "https://github.com/keo-sudo/ShadowAudit.API" }],
    aviso: "La primera carga puede tardar un poco mientras el servidor despierta.",
    color: "#38bdf8",
    imagen: "img/shadowaudit.png",
    captura: "img/captura-shadowaudit.webp",
    logo: true, // la imagen se ajusta dentro del ícono sin recortarse
    despertar: "https://shadowaudit.onrender.com/",
  },
  {
    id: "pokemon-tcg-store",
    nombre: "Pokémon TCG Store",
    corto: "Tienda completa de cartas: catálogo con filtros, cuentas, carrito y pedidos.",
    problema:
      "Una tienda no termina en el catálogo: necesita cuentas, carrito, pedidos y una base de datos que los sostenga.",
    hice:
      "El catálogo con filtros y buscador en React, la API en ASP.NET Core y los datos en PostgreSQL. " +
      "Incluye registro, inicio de sesión, carrito, historial de pedidos y la página Mi cuenta.",
    reto:
      "Ponerla en línea de verdad: la página en Vercel, la API con Docker en Render y la base de datos en Neon, " +
      "tres servicios distintos que trabajan juntos.",
    hallazgo: "De la base de datos al pedido, hecha de principio a fin.",
    cifras: [
      ["102", "cartas del Base Set"],
      ["5", "tablas en la base de datos"],
      ["3", "servicios conectados en línea"],
    ],
    tecnologias: ["React", "Vite", "Tailwind CSS", "ASP.NET Core", "PostgreSQL", "Docker", "JWT"],
    demo: "https://pokemontcg-store.vercel.app/",
    enlaces: [
      { texto: "Código de la página", url: "https://github.com/keo-sudo/PokemonTCGStore-Frontend" },
      { texto: "Código de la API", url: "https://github.com/keo-sudo/PokemonTCGStore-API" },
    ],
    aviso: "El catálogo puede tardar un poco la primera vez, mientras el servidor despierta.",
    color: "#fbbf24",
    imagen: "img/pokemon-tcg-store.jpg",
    captura: "img/captura-pokemon.webp",
    despertar: "https://pokemontcgstore-api.onrender.com/",
  },
];

// El servidor del asistente (api/chat.js) lee este mismo archivo
if (typeof module !== "undefined") module.exports = { PERFIL, HABILIDADES, PROYECTOS };
