import { paginas, categorias } from "../data/paginas.js";
import { rutaDesdeRaiz, rutaDePagina } from "../utils/rutas.js";
import { mostrarAviso } from "./aviso.js";
import { salir } from "./navbar.js";
import { obtenerUsuario } from "../utils/sesion.js";

// Footer maquetado con clases de Tailwind (grid, flex, colores de Nodo).
// Se inyecta con JS en todas las páginas, igual que el navbar.

const CLASE_TITULO = "mt-0 mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-texto";
const CLASE_LINK = "text-texto-suave no-underline transition-colors hover:text-acento-texto";

function crearLista(lista) {
  return lista
    .map((pagina) => `<li><a class="${CLASE_LINK}" href="${rutaDesdeRaiz(pagina.ruta)}">${pagina.titulo}</a></li>`)
    .join("");
}

// Datos de contacto de la tienda. Son de ejemplo: Nodo es una tienda ficticia
// (el dominio .example está reservado y no pertenece a nadie).
const CONTACTO = {
  email: "hola@nodo.example",
  horario: "Lunes a viernes de 9 a 18 h",
  envios: "Envíos a todo el país"
};

// Redes de ejemplo: no hay cuentas reales, así que al tocarlas se avisa.
const REDES = [
  {
    nombre: "Instagram",
    icono: '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor"/>'
  },
  {
    nombre: "Facebook",
    icono: '<path d="M14 8.5h2.5V5H14a4 4 0 0 0-4 4v2H8v3.5h2V21h3.5v-6.5H16l.5-3.5h-3V9.5a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'
  },
  {
    nombre: "YouTube",
    icono: '<rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 9.5v5l4.5-2.5Z" fill="currentColor"/>'
  }
];

function crearContacto() {
  return `
    <ul class="mt-5 mb-0 flex list-none flex-col gap-1.5 p-0">
      <li><a class="${CLASE_LINK}" href="mailto:${CONTACTO.email}">${CONTACTO.email}</a></li>
      <li>${CONTACTO.horario}</li>
      <li>${CONTACTO.envios}</li>
    </ul>
    <ul class="mt-4 mb-0 flex list-none gap-2 p-0" aria-label="Redes sociales">
      ${REDES.map((red) => `
        <li>
          <a class="footer-red flex size-9 items-center justify-center rounded-full border border-borde text-texto-suave transition-colors hover:border-acento hover:text-acento-texto"
             href="#" data-red="${red.nombre}" aria-label="${red.nombre} de Nodo">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">${red.icono}</svg>
          </a>
        </li>`).join("")}
    </ul>
  `;
}

function activarRedes(contenedor) {
  contenedor.querySelectorAll(".footer-red").forEach((link) => {
    link.addEventListener("click", (evento) => {
      evento.preventDefault();
      mostrarAviso(`${link.dataset.red} de Nodo: es una tienda de práctica, todavía no tiene redes.`);
    });
  });
}

function crearNewsletter() {
  return `
    <form class="footer-newsletter flex flex-col gap-3" novalidate>
      <label class="${CLASE_TITULO} mb-0 block" for="newsletter-email">Newsletter</label>
      <p class="m-0 leading-relaxed">Enterate primero de las ofertas y los productos nuevos.</p>
      <div class="flex gap-2">
        <input
          class="min-w-0 flex-1 rounded-[10px] border border-borde bg-fondo px-3 py-2 font-texto text-sm text-texto focus:border-acento focus:outline-none focus:ring-3 focus:ring-acento/20"
          type="email" id="newsletter-email" name="email" placeholder="tu@email.com" autocomplete="email">
        <button
          class="cursor-pointer rounded-[10px] border-0 bg-acento px-4 py-2 font-texto text-sm font-semibold text-white transition-colors hover:bg-acento-oscuro"
          type="submit">Suscribirme</button>
      </div>
      <p class="footer-newsletter-mensaje m-0 min-h-5 text-[13px]" role="status"></p>
    </form>
  `;
}

// Validación simple del email del newsletter, con el mensaje debajo del campo.
function activarNewsletter(contenedor) {
  const formulario = contenedor.querySelector(".footer-newsletter");
  const mensaje = formulario.querySelector(".footer-newsletter-mensaje");
  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const email = formulario.email.value.trim();

    mensaje.classList.remove("text-red-600", "dark:text-red-400", "text-green-700", "dark:text-green-400");

    if (!emailValido.test(email)) {
      mensaje.textContent = "Ingresá un email válido, por ejemplo nombre@mail.com.";
      mensaje.classList.add("text-red-600", "dark:text-red-400");
      formulario.email.focus();
      return;
    }

    mensaje.textContent = "¡Listo! Te vamos a escribir con las novedades.";
    mensaje.classList.add("text-green-700", "dark:text-green-400");
    formulario.reset();
  });
}

// Con sesión iniciada no tiene sentido ofrecer "Iniciar sesión" y "Crear cuenta":
// se muestra el carrito y el botón para salir, igual que en el navbar.
function crearCuenta(usuario) {
  if (usuario) {
    return `
      ${crearLista(paginas.filter((pagina) => pagina.tipo === "carrito"))}
      <li><button class="${CLASE_LINK} cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-sm" type="button" data-salir>Cerrar sesión</button></li>
    `;
  }
  return crearLista(paginas.filter((pagina) => pagina.tipo === "cuenta" || pagina.tipo === "carrito"));
}

export function renderFooter(contenedor) {
  const usuario = obtenerUsuario();
  const anio = new Date().getFullYear();

  contenedor.className = "border-t border-borde bg-superficie px-7 pt-12 pb-6 text-sm text-texto-suave";

  contenedor.innerHTML = `
    <div class="mx-auto mb-9 grid max-w-[1024px] gap-8 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.8fr]">
      <div class="sm:col-span-2 lg:col-span-1">
        <a class="marca" href="${rutaDePagina("home")}">
          <img class="logo" src="${rutaDesdeRaiz("img/logo.svg")}" alt="" width="28" height="28">
          Nodo
        </a>
        <p class="mt-3.5 mb-0 max-w-[36ch] leading-relaxed">
          Tu tienda de tecnología. Notebooks, periféricos, audio, componentes y redes para armar tu setup.
        </p>
        ${crearContacto()}
      </div>

      <nav aria-label="Categorías del pie de página">
        <p class="${CLASE_TITULO}">Categorías</p>
        <ul class="m-0 flex list-none flex-col gap-2 p-0">
          ${crearLista(categorias)}
        </ul>
      </nav>

      <div>
        <p class="${CLASE_TITULO}">Cuenta</p>
        <ul class="m-0 flex list-none flex-col gap-2 p-0">
          ${crearCuenta(usuario)}
        </ul>
      </div>

      ${crearNewsletter()}
    </div>

    <div class="mx-auto flex max-w-[1024px] flex-col gap-3 border-t border-borde pt-5 text-[13px] md:flex-row md:items-center md:justify-between">
      <p class="m-0 flex flex-wrap gap-x-3 gap-y-1">
        <span>Nodo &copy; ${anio}</span>
        <a class="${CLASE_LINK}" href="${rutaDePagina("legales")}#terminos">Términos y condiciones</a>
        <a class="${CLASE_LINK}" href="${rutaDePagina("legales")}#privacidad">Privacidad</a>
        <a class="${CLASE_LINK}" href="${rutaDePagina("legales")}#consumidor">Defensa del consumidor</a>
      </p>
      <p class="m-0">
        Hecho por
        <a class="${CLASE_LINK} font-medium" href="https://github.com/pablofigueroa16" target="_blank" rel="noopener">Pablo Figueroa</a>
      </p>
    </div>
  `;

  activarNewsletter(contenedor);
  activarRedes(contenedor);
  contenedor.querySelector("[data-salir]")?.addEventListener("click", salir);
}
