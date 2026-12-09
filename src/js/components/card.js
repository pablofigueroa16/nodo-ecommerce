import { rutaDesdeRaiz, rutaDePagina, paginaActual } from "../utils/rutas.js";
import { PAGOS, ENVIO_GRATIS_DESDE } from "../utils/calculos.js";
import { haySesion } from "../utils/sesion.js";
import { formatearPrecio } from "../utils/formato.js";
import { agregarAlCarrito, guardarPendiente, CANTIDAD_MINIMA, CANTIDAD_MAXIMA } from "../utils/carrito.js";
import { mostrarAviso } from "./aviso.js";

export function avisarAgregado(producto, cantidad, enCarrito) {
  const unidades = cantidad === 1 ? "1 unidad" : `${cantidad} unidades`;

  if (enCarrito === CANTIDAD_MAXIMA) {
    mostrarAviso(`${producto.nombre}: tenés el máximo de ${CANTIDAD_MAXIMA} unidades en el carrito`);
  } else {
    mostrarAviso(`Agregaste ${unidades} de ${producto.nombre} al carrito`);
  }
}

function redondearCuota(precio, cuotas) {
  return Math.round((precio / cuotas) * 100) / 100;
}

// ===== Ver más / ver menos de la descripción =====
function activarVerMas(card) {
  const descripcion = card.querySelector(".producto-desc");
  const boton = card.querySelector(".btn-ver-mas");

  boton.addEventListener("click", () => {
    const abierta = descripcion.classList.toggle("producto-desc-abierta");
    boton.setAttribute("aria-expanded", String(abierta));
    boton.textContent = abierta ? "Ver menos" : "Ver más";
  });

  new ResizeObserver(() => {
    if (!descripcion.classList.contains("producto-desc-abierta")) {
      boton.hidden = descripcion.scrollHeight <= descripcion.clientHeight + 1;
    }
  }).observe(descripcion);
}

export function crearCard(producto, { nivelTitulo = 3 } = {}) {
  const card = document.createElement("article");
  card.className = "producto";

  card.innerHTML = `
    <div class="producto-foto">
      <img src="${rutaDesdeRaiz(producto.imagen)}" alt="${producto.alt}" loading="lazy" width="600" height="400">
    </div>
    <div class="producto-cuerpo">
      <p class="producto-specs">${producto.specs}</p>
      <h${nivelTitulo} class="producto-nombre">${producto.nombre}</h${nivelTitulo}>
      <p class="producto-desc" id="desc-producto-${producto.id}">${producto.descripcion}</p>
      <button class="btn-ver-mas" type="button" aria-expanded="false" aria-controls="desc-producto-${producto.id}" hidden>Ver más</button>
      <div class="producto-pie">
        <div class="producto-precios">
          <span class="precio">${formatearPrecio(producto.precio)}</span>
          <p class="producto-cuotas">${PAGOS.cuotas3.cuotas} x ${formatearPrecio(redondearCuota(producto.precio, PAGOS.cuotas3.cuotas))} sin interés</p>
          ${producto.precio >= ENVIO_GRATIS_DESDE ? '<p class="chip chip-exito">Envío gratis</p>' : ""}
        </div>
        <div class="producto-compra">
          <div class="contador">
            <button class="contador-btn" type="button" data-accion="restar" aria-label="Restar uno">−</button>
            <span class="contador-valor" aria-live="polite">${CANTIDAD_MINIMA}</span>
            <button class="contador-btn" type="button" data-accion="sumar" aria-label="Sumar uno">+</button>
          </div>
          <button class="btn-agregar" type="button" aria-label="Agregar ${producto.nombre} al carrito">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.76L20.5 8H6.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="19.5" r="1.4" fill="currentColor"/><circle cx="17" cy="19.5" r="1.4" fill="currentColor"/></svg>
            Agregar
          </button>
        </div>
      </div>
    </div>
  `;

  let cantidad = CANTIDAD_MINIMA;
  const valor = card.querySelector(".contador-valor");
  const botonRestar = card.querySelector('[data-accion="restar"]');
  const botonSumar = card.querySelector('[data-accion="sumar"]');
  const botonAgregar = card.querySelector(".btn-agregar");

  function actualizarContador() {
    valor.textContent = cantidad;
    botonRestar.disabled = cantidad === CANTIDAD_MINIMA;
    botonSumar.disabled = cantidad === CANTIDAD_MAXIMA;
  }

  botonRestar.addEventListener("click", () => {
    cantidad--;
    actualizarContador();
  });

  botonSumar.addEventListener("click", () => {
    cantidad++;
    actualizarContador();
  });

  botonAgregar.addEventListener("click", () => {
    if (!haySesion()) {
      guardarPendiente(producto, cantidad);
      botonAgregar.disabled = true;
      mostrarAviso("Para agregar productos al carrito tenés que iniciar sesión. Te llevamos al login…");
      setTimeout(() => {
        window.location.href = rutaDePagina("login", { volver: paginaActual() });
      }, 1800);
      return;
    }

    avisarAgregado(producto, cantidad, agregarAlCarrito(producto, cantidad));

    cantidad = CANTIDAD_MINIMA;
    actualizarContador();
  });

  activarVerMas(card);
  actualizarContador();
  return card;
}
