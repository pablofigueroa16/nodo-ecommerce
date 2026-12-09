import { paginas } from "../data/paginas.js";

// Con <base> (página 404) las rutas ya salen desde la raíz del sitio.
const conBase = document.querySelector("base") !== null;
const raiz = !conBase && window.location.pathname.includes("/pages/") ? "../" : "./";

export function rutaDesdeRaiz(ruta) {
  return raiz + ruta;
}

export function existePagina(id) {
  return paginas.some((pagina) => pagina.id === id);
}

// Devuelve la ruta de una página por su id. Los parámetros opcionales se
// agregan a la URL, por ejemplo { volver: "carrito" } → "?volver=carrito".
export function rutaDePagina(id, parametros = {}) {
  const pagina = paginas.find((pagina) => pagina.id === id);
  const consulta = new URLSearchParams(parametros).toString();
  return rutaDesdeRaiz(pagina.ruta) + (consulta ? "?" + consulta : "");
}

export function esPaginaActual(ruta) {
  const actual = window.location.pathname;
  if (ruta === "index.html" && actual.endsWith("/")) {
    return true;
  }
  return actual.endsWith("/" + ruta);
}

// Id de la página en la que está el usuario (por ejemplo "audio"), para
// volver a ella después del login. Si no se reconoce, se vuelve al home.
export function paginaActual() {
  const pagina = paginas.find((pagina) => esPaginaActual(pagina.ruta));
  return pagina ? pagina.id : "home";
}
