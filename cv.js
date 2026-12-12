// ===== Etapa 5: app "CV" =====
// Este archivo va DESPUÉS de apps.js en index.html.

const CV = {
  archivo: "docs/cv.pdf",           // cuando actualices tu CV, reemplaza ese archivo conservando el nombre
  descarga: "CV-Renzo-Zavala.pdf",  // nombre con el que se guarda al descargarlo
};

APP_VIEWS["cv"] = () => {
  const view = el("div", "cv");

  const actions = el("div", "link-row");
  const download = link(CV.archivo, "Descargar CV", "btn btn--primary");
  download.download = CV.descarga;

  const openTab = link(CV.archivo, "Abrir en pestaña nueva", "btn btn--ghost");
  openTab.target = "_blank";
  openTab.rel = "noopener noreferrer";
  actions.append(download, openTab);

  view.append(actions);

  if (isMobile()) {
    // Los visores de PDF dentro de una página casi nunca funcionan bien en celular
    view.append(el("p", "cv__note", "En el celular el CV se lee mejor en su propia pestaña. Usa los botones de arriba."));
    return view;
  }

  // Visor del propio navegador: ajusta el ancho de la página y oculta el panel lateral
  const frame = el("iframe", "cv__frame");
  frame.src = `${CV.archivo}#view=FitH&navpanes=0`;
  frame.title = "Vista del CV de Renzo Zavala";

  view.append(
    frame,
    el("p", "cv__note", "Si el CV no se ve aquí, usa los botones de arriba.")
  );
  return view;
};
