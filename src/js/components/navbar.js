import { paginasDelNavbar } from "../data/paginas.js";
import { rutaDesdeRaiz, rutaDePagina, esPaginaActual } from "../utils/rutas.js";
import { obtenerUsuario, cerrarSesion } from "../utils/sesion.js";
import { contarUnidades, vaciarCarrito } from "../utils/carrito.js";
import { obtenerTemaActual, alternarTema } from "../utils/preferencias.js";

const ICONO_CARRITO = `
  <svg class="icono" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.76L20.5 8H6.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="9.5" cy="19.5" r="1.4" fill="currentColor"/>
    <circle cx="17" cy="19.5" r="1.4" fill="currentColor"/>
  </svg>
`;

const ICONOS_TEMA = `
  <svg class="icono icono-luna" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
  </svg>
  <svg class="icono icono-sol" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/>
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
  </svg>
`;

function crearBotonTema() {
  return `<button class="btn-tema" type="button">${ICONOS_TEMA}</button>`;
}

// El texto del botón dice a qué tema se pasa; aria-pressed indica si el oscuro está activo.
function actualizarBotonTema(boton) {
  const oscuro = obtenerTemaActual() === "oscuro";
  const texto = oscuro ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
  boton.setAttribute("aria-pressed", String(oscuro));
  boton.setAttribute("aria-label", texto);
  boton.title = texto;
}

function activarBotonTema(contenedor) {
  const boton = contenedor.querySelector(".btn-tema");
  actualizarBotonTema(boton);
  boton.addEventListener("click", alternarTema);
  document.addEventListener("tema:cambio", () => actualizarBotonTema(boton));
}

function crearMarca() {
  return `
    <a class="marca" href="${rutaDePagina("home")}" aria-label="Nodo, ir al inicio">
      <img class="logo" src="${rutaDesdeRaiz("img/logo.svg")}" alt="" width="28" height="28">
      Nodo
    </a>
  `;
}

function crearLinks() {
  return paginasDelNavbar
    .map((pagina) => {
      const actual = esPaginaActual(pagina.ruta) ? ' class="activo" aria-current="page"' : "";
      return `<li><a${actual} href="${rutaDesdeRaiz(pagina.ruta)}">${pagina.titulo}</a></li>`;
    })
    .join("");
}

function crearLinkCarrito() {
  const actual = esPaginaActual("pages/carrito.html") ? " activo" : "";
  return `
    <a class="btn-carrito${actual}" href="${rutaDePagina("carrito")}">
      ${ICONO_CARRITO}
      Carrito
      <span class="carrito-cantidad" hidden></span>
    </a>
  `;
}

// En celular el menú queda cerrado: este acceso al carrito, con su contador,
// se ve siempre al lado de la hamburguesa (en computadora se oculta).
function crearCarritoMovil() {
  return `
    <a class="carrito-movil" href="${rutaDePagina("carrito")}">
      ${ICONO_CARRITO}
      <span class="carrito-cantidad" hidden></span>
    </a>
  `;
}

function crearAccionesDeCuenta(usuario) {
  if (usuario) {
    return `
      <span class="saludo">Hola, <strong></strong></span>
      <button class="btn-logout" type="button">Cerrar sesión</button>
    `;
  }

  return `
    <a class="link-cuenta" href="${rutaDePagina("login")}">Ingresar</a>
    <a class="btn-cuenta" href="${rutaDePagina("registro")}">Crear cuenta</a>
  `;
}

function crearNavbarCompleto(usuario) {
  return `
    ${crearMarca()}

    ${crearCarritoMovil()}

    <input class="menu-toggle" type="checkbox" id="menu-toggle" aria-label="Abrir menú de navegación">
    <label class="menu-boton" for="menu-toggle" aria-label="Abrir menú">
      <span></span>
      <span></span>
      <span></span>
    </label>

    <nav aria-label="Navegación principal">
      <ul>
        ${crearLinks()}
      </ul>
    </nav>

    <div class="acciones">
      ${crearLinkCarrito()}
      ${crearAccionesDeCuenta(usuario)}
    </div>

    ${crearBotonTema()}
  `;
}

function actualizarContadorCarrito(contenedor) {
  const unidades = contarUnidades();
  contenedor.querySelectorAll(".carrito-cantidad").forEach((contador) => {
    contador.textContent = unidades;
    contador.hidden = unidades === 0;
  });
  contenedor.querySelectorAll(".btn-carrito, .carrito-movil").forEach((link) => {
    link.setAttribute("aria-label", unidades === 0 ? "Carrito vacío" : `Carrito: ${unidades} productos`);
  });
}

// Cierra la sesión. Se usa en el navbar y en el footer.
export function salir() {
  // El carrito dura lo que la sesión: al salir, se vacía.
  vaciarCarrito();
  cerrarSesion();
  // Al salir se va al login (lo pide la consigna), con un aviso de que se cerró la sesión.
  sessionStorage.setItem("nodo-sesion-cerrada", "1");
  window.location.href = rutaDePagina("login");
}

export function renderNavbar(contenedor) {
  if (contenedor.dataset.variante === "simple") {
    contenedor.innerHTML = crearMarca() + crearBotonTema();
    activarBotonTema(contenedor);
    return;
  }

  const usuario = obtenerUsuario();
  contenedor.innerHTML = crearNavbarCompleto(usuario);
  activarBotonTema(contenedor);

  if (usuario) {
    // El nombre lo escribió el usuario: se inserta como texto, no como HTML.
    contenedor.querySelector(".saludo strong").textContent = usuario.nombre;
    contenedor.querySelector(".btn-logout").addEventListener("click", salir);
  }

  actualizarContadorCarrito(contenedor);
  document.addEventListener("carrito:cambio", () => actualizarContadorCarrito(contenedor));
}
