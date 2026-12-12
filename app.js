// ===== Reloj de la barra superior =====
const timeEl = document.getElementById("clock-time");
const dateEl = document.getElementById("clock-date");

const timeFormat = new Intl.DateTimeFormat("es-PE", { hour: "numeric", minute: "2-digit", hour12: true });
const dateFormat = new Intl.DateTimeFormat("es-PE", { weekday: "short", day: "numeric", month: "short" });

function updateClock() {
  const now = new Date();
  timeEl.textContent = timeFormat.format(now);
  dateEl.textContent = dateFormat.format(now);
}

updateClock();
setInterval(updateClock, 15000); // se actualiza cada 15 segundos

// ===== Apps (Etapa 2 las convertirá en ventanas) =====
// Por ahora solo comprobamos que cada botón sabe qué app representa.
// Abre la consola del navegador (F12) y haz clic en el dock para verlo.
document.querySelectorAll("[data-open]").forEach((button) => {
  button.addEventListener("click", () => {
    console.log("App pedida:", button.dataset.open);
  });
});
