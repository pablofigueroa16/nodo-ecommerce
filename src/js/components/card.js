import { rutaDesdeRaiz, rutaDePagina, paginaActual } from "../utils/rutas.js";
import { PAGOS, ENVIO_GRATIS_DESDE } from "../utils/calculos.js";
import { haySesion } from "../utils/sesion.js";
import { formatearPrecio } from "../utils/formato.js";
import { agregarAlCarrito, guardarPendiente, CANTIDAD_MINIMA, CANTIDAD_MAXIMA } from "../utils/carrito.js";
import { mostrarAviso } from "./aviso.js";

// Mensaje después de agregar: cuántas unidades, o que se llegó al máximo.
export function avisarAgregado(producto, cantidad, enCarrito) {
  const unidades = cantidad === 1 ? "1 unidad" : `${cantidad} unidades`;

  if (enCarrito === CANTIDAD_MAXIMA) {
    mostrarAviso(`${producto.nombre}: tenés el máximo de ${CANTIDAD_MAXIMA} unidades en el carrito`);
  } else {
    mostrarAviso(`Agregaste ${unidades} de ${producto.nombre} al carrito`);
  }
}

// nivelTitulo: en una categoría las cards van debajo del h1, así que su título
// es h2; en el home van debajo del h2 de cada sección, así que es h3.
// Valor de cada cuota, con centavos (igual que en el carrito).
function redondearCuota(precio, cuotas) {
  return Math.round((precio / cuotas) * 100) / 100;
}

export function crearCard(producto, { nivelTitulo = 3 } = {}) {
  const card = document.createElement("article");
  card.className = "producto";

  card.innerHTML = `
    <div class="producto-foto">
      <img src="${rutaDesdeRaiz(producto.imagen)}" alt="${producto.alt}" loading="lazy" width="400" height="300">
    </div>
    <div class="producto-cuerpo">
      <p class="producto-specs">${producto.specs}</p>
      <h${nivelTitulo} class="producto-nombre">${producto.nombre}</h${nivelTitulo}>
      <p class="producto-desc">${producto.descripcion}</p>
      <div class="producto-pie">
        <div class="producto-precios">
          <span class="precio">${formatearPrecio(producto.precio)}</span>
          <p class="producto-cuotas">${PAGOS.cuotas3.cuotas} cuotas sin interés de ${formatearPrecio(redondearCuota(producto.precio, PAGOS.cuotas3.cuotas))}</p>
          ${producto.precio >= ENVIO_GRATIS_DESDE ? '<p class="chip chip-exito">Envío gratis</p>' : ""}
        </div>
        <div class="producto-compra">
          <div class="contador">
            <button class="contador-btn" type="button" data-accion="restar" aria-label="Restar uno">−</button>
            <span class="contador-valor" aria-live="polite">${CANTIDAD_MINIMA}</span>
            <button class="contador-btn" type="button" data-accion="sumar" aria-label="Sumar uno">+</button>
          </div>
          <button class="btn-agregar" type="button">Agregar al carrito</button>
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
    // Solo un usuario logueado puede agregar al carrito. Si no hay sesión,
    // se guarda lo que eligió y se lo lleva al login; al volver se agrega solo.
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

  actualizarContador();
  return card;
}
