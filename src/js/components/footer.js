import { paginas, categorias } from "../data/paginas.js";
import { rutaDesdeRaiz, rutaDePagina } from "../utils/rutas.js";

// Footer maquetado con clases de Tailwind (grid, flex, colores de Nodo).
// Se inyecta con JS en todas las páginas, igual que el navbar.

const CLASE_TITULO = "mt-0 mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-texto";
const CLASE_LINK = "text-texto-suave no-underline transition-colors hover:text-acento";

function crearLista(lista) {
  return lista
    .map((pagina) => `<li><a class="${CLASE_LINK}" href="${rutaDesdeRaiz(pagina.ruta)}">${pagina.titulo}</a></li>`)
    .join("");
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

export function renderFooter(contenedor) {
  const cuenta = paginas.filter((pagina) => pagina.tipo === "cuenta" || pagina.tipo === "carrito");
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
          ${crearLista(cuenta)}
        </ul>
      </div>

      ${crearNewsletter()}
    </div>

    <div class="mx-auto flex max-w-[1024px] flex-col gap-2 border-t border-borde pt-5 text-[13px] sm:flex-row sm:justify-between">
      <p class="m-0">Nodo &copy; ${anio} · Todos los derechos reservados</p>
      <p class="m-0">
        <a class="${CLASE_LINK}" href="https://github.com/pablofigueroa16/nodo-ecommerce" target="_blank" rel="noopener">Código en GitHub</a>
      </p>
    </div>
  `;

  activarNewsletter(contenedor);
}
