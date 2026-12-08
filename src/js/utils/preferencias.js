// Preferencias del usuario guardadas en localStorage: duran entre sesiones,
// aunque se cierre el navegador.
//
// Tema claro u oscuro. El tema se aplica con el atributo data-tema en <html>
// y el CSS cambia los valores de las variables de color según ese atributo.
// La primera vez lo aplica un script chico en el <head> (Base.astro), antes de
// que se dibuje la página, para que no se vea un parpadeo del tema claro.
const CLAVE_TEMA = "nodo-tema";

// Tema que se está mostrando ahora.
export function obtenerTemaActual() {
  return document.documentElement.dataset.tema === "oscuro" ? "oscuro" : "claro";
}

export function guardarTema(tema) {
  localStorage.setItem(CLAVE_TEMA, tema);
  document.documentElement.dataset.tema = tema;
  document.dispatchEvent(new CustomEvent("tema:cambio", { detail: tema }));
}

export function alternarTema() {
  guardarTema(obtenerTemaActual() === "oscuro" ? "claro" : "oscuro");
}
