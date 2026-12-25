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
