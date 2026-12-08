import { renderNavbar } from "./components/navbar.js";
import { renderFooter } from "./components/footer.js";
import { avisarAgregado } from "./components/card.js";
import { haySesion } from "./utils/sesion.js";
import { agregarAlCarrito, tomarPendiente } from "./utils/carrito.js";

const navbar = document.querySelector(".navbar");
const footer = document.querySelector("footer");

if (navbar) {
  renderNavbar(navbar);
}

if (footer) {
  renderFooter(footer);
}

// Si el usuario tocó "Agregar" sin sesión y ya inició sesión, se agrega ahora.
if (haySesion()) {
  const pendiente = tomarPendiente();
  if (pendiente) {
    const { producto, cantidad } = pendiente;
    avisarAgregado(producto, cantidad, agregarAlCarrito(producto, cantidad));
  }
}
