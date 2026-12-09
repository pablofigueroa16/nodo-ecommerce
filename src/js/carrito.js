import {
  obtenerCarrito,
  cambiarCantidad,
  quitarDelCarrito,
  vaciarCarrito,
  CANTIDAD_MINIMA,
  CANTIDAD_MAXIMA
} from "./utils/carrito.js";
import { obtenerUsuario } from "./utils/sesion.js";
import { rutaDesdeRaiz, rutaDePagina } from "./utils/rutas.js";
import { formatearPrecio } from "./utils/formato.js";
import { mostrarAviso } from "./components/aviso.js";
import {
  calcularItem,
  calcularResumen,
  ENVIOS,
  PAGOS,
  ENVIO_GRATIS_DESDE,
  DESCUENTO_POR_CANTIDAD
} from "./utils/calculos.js";

// Envío y medio de pago elegidos: se guardan en sessionStorage, como el carrito.
const CLAVE_ELECCION = "nodo-checkout";

function obtenerEleccion() {
  try {
    const guardada = JSON.parse(sessionStorage.getItem(CLAVE_ELECCION)) ?? {};
    return {
      envio: ENVIOS[guardada.envio] ? guardada.envio : "estandar",
      pago: PAGOS[guardada.pago] ? guardada.pago : "credito"
    };
  } catch {
    return { envio: "estandar", pago: "credito" };
  }
}

function guardarEleccion(eleccion) {
  sessionStorage.setItem(CLAVE_ELECCION, JSON.stringify(eleccion));
}

const contenedor = document.querySelector("#carrito");

function crearItem(item) {
  return `
    <li class="item-carrito" data-id="${item.id}">
      <img class="item-foto" src="${rutaDesdeRaiz(item.imagen)}" alt="${item.alt}" width="96" height="72">
      <div class="item-info">
        <h2 class="item-nombre">${item.nombre}</h2>
        <p class="item-precio">${formatearPrecio(item.precio)} c/u</p>
      </div>
      <div class="contador item-contador">
        <button class="contador-btn" type="button" data-accion="restar" aria-label="Restar uno de ${item.nombre}"${item.cantidad === CANTIDAD_MINIMA ? " disabled" : ""}>−</button>
        <span class="contador-valor">${item.cantidad}</span>
        <button class="contador-btn" type="button" data-accion="sumar" aria-label="Sumar uno de ${item.nombre}"${item.cantidad === CANTIDAD_MAXIMA ? " disabled" : ""}>+</button>
      </div>
      ${crearSubtotal(item)}
      <button class="btn-eliminar" type="button" data-accion="eliminar" aria-label="Eliminar ${item.nombre} del carrito">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </li>
  `;
}

// Subtotal del producto. Con 3 o más unidades muestra el precio sin descuento tachado.
function crearSubtotal(item) {
  const { bruto, descuento, neto } = calcularItem(item);

  if (descuento === 0) {
    const faltan = DESCUENTO_POR_CANTIDAD.minimo - item.cantidad;
    return `
      <div class="item-subtotal">
        <p class="m-0">${formatearPrecio(neto)}</p>
        <p class="item-promo">Llevando ${faltan} más: ${DESCUENTO_POR_CANTIDAD.porcentaje} % off</p>
      </div>
    `;
  }

  return `
    <div class="item-subtotal">
      <p class="m-0"><s class="item-tachado">${formatearPrecio(bruto)}</s> ${formatearPrecio(neto)}</p>
      <p class="item-promo item-promo-activa">${DESCUENTO_POR_CANTIDAD.porcentaje} % off por llevar ${DESCUENTO_POR_CANTIDAD.minimo} o más</p>
    </div>
  `;
}

// Envío y medio de pago como tarjetas elegibles: cada una es un <label> con
// un radio adentro, así se puede usar con mouse, con teclado (flechas) y con
// lector de pantalla igual que un radio común.
function crearOpciones(grupo, lista, elegida, describir) {
  return Object.entries(lista)
    .map(([id, opcion]) => {
      const { detalle, valor, claseValor = "" } = describir(opcion, id);
      return `
        <label class="opcion">
          <input type="radio" name="${grupo}" value="${id}" data-eleccion="${grupo}"${id === elegida ? " checked" : ""}>
          <span class="opcion-texto">
            <span class="opcion-nombre">${opcion.nombre}</span>
            ${detalle ? `<span class="opcion-detalle">${detalle}</span>` : ""}
          </span>
          <span class="opcion-valor ${claseValor}">${valor}</span>
        </label>
      `;
    })
    .join("");
}

function describirEnvio(envio, id) {
  if (envio.costo === 0) {
    return { detalle: "Lo retirás cuando esté listo", valor: "Gratis", claseValor: "opcion-valor-exito" };
  }
  const extra = id === "estandar" ? ` · gratis desde ${formatearPrecio(ENVIO_GRATIS_DESDE)}` : "";
  return { detalle: `${envio.detalle}${extra}`, valor: formatearPrecio(envio.costo) };
}

function describirPago(pago) {
  const detalle = pago.cuotas > 1 ? `${pago.cuotas} pagos con crédito` : "";
  if (pago.ajuste < 0) return { detalle: detalle || "Descuento sobre el total", valor: `−${-pago.ajuste} %`, claseValor: "opcion-valor-exito" };
  if (pago.ajuste > 0) return { detalle, valor: `+${pago.ajuste} %` };
  return { detalle, valor: "Sin recargo" };
}

function crearEleccion() {
  const eleccion = obtenerEleccion();
  return `
    <fieldset class="eleccion">
      <legend>Envío</legend>
      ${crearOpciones("envio", ENVIOS, eleccion.envio, describirEnvio)}
    </fieldset>
    <fieldset class="eleccion eleccion-pago">
      <legend>Medio de pago</legend>
      ${crearOpciones("pago", PAGOS, eleccion.pago, describirPago)}
    </fieldset>
  `;
}

function crearResumen() {
  return `
    <aside class="carrito-resumen" aria-labelledby="titulo-resumen">
      <h2 id="titulo-resumen">Resumen</h2>

      <!-- Los números se calculan con utils/calculos.js y se actualizan al cambiar algo -->
      <div class="resumen-cifras" aria-live="polite"></div>

      <button class="btn-enviar" type="button" data-accion="comprar">Finalizar compra</button>
      <p class="resumen-nota"></p>
      <div class="resumen-acciones">
        <a href="${rutaDePagina("home")}">Seguir comprando</a>
        <button class="btn-texto" type="button" data-accion="vaciar">Vaciar carrito</button>
      </div>
    </aside>
  `;
}

function mostrarMensaje(titulo, texto) {
  contenedor.innerHTML = `
    <div class="carrito-vacio">
      <h2></h2>
      <p></p>
      <a class="btn-accion" href="${rutaDePagina("home")}">Ver productos</a>
    </div>
  `;
  contenedor.querySelector("h2").textContent = titulo;
  contenedor.querySelector("p").textContent = texto;
}

function mostrarCarrito() {
  const carrito = obtenerCarrito();

  if (carrito.length === 0) {
    mostrarMensaje("Tu carrito está vacío", "Recorré las categorías y sumá lo que necesites para tu setup.");
    return;
  }

  contenedor.innerHTML = `
    <div class="carrito-principal">
      <ul class="carrito-lista" aria-label="Productos en el carrito">
        ${carrito.map(crearItem).join("")}
      </ul>
      ${crearEleccion()}
    </div>
    ${crearResumen()}
    <div class="barra-total">
      <p><span>Total</span> <strong class="barra-total-monto"></strong></p>
      <button class="btn-enviar" type="button" data-accion="comprar">Finalizar compra</button>
    </div>
  `;

  actualizarCifras();

  const usuario = obtenerUsuario();
  contenedor.querySelector(".resumen-nota").textContent = usuario
    ? `Comprás como ${usuario.email}`
    : "Para finalizar la compra vas a tener que iniciar sesión.";
}

function fila(texto, monto, clase = "") {
  return `<p class="resumen-fila ${clase}"><span>${texto}</span><span>${monto}</span></p>`;
}

// Recalcula y dibuja solo las cifras del resumen. Se llama al cambiar el envío
// o el medio de pago, sin redibujar las opciones (así no se pierde el foco).
function actualizarCifras() {
  const eleccion = obtenerEleccion();
  const r = calcularResumen(obtenerCarrito(), eleccion.envio, eleccion.pago);
  const pago = PAGOS[eleccion.pago];

  let html = fila(`Productos (${r.unidades})`, formatearPrecio(r.bruto));

  if (r.descuentoCantidad > 0) {
    html += fila("Descuento por cantidad", `− ${formatearPrecio(r.descuentoCantidad)}`, "resumen-descuento");
  }

  html += fila("Envío", r.envio === 0 ? "Gratis" : formatearPrecio(r.envio));

  if (r.ajustePago < 0) {
    html += fila(`Descuento ${pago.nombre.toLowerCase()}`, `− ${formatearPrecio(-r.ajustePago)}`, "resumen-descuento");
  } else if (r.ajustePago > 0) {
    html += fila(`Recargo ${pago.nombre}`, formatearPrecio(r.ajustePago));
  }

  html += fila("Total", `<span class="precio">${formatearPrecio(r.total)}</span>`, "resumen-total");

  if (r.cuotas > 1) {
    html += `<p class="resumen-cuotas">${r.cuotas} cuotas de <strong>${formatearPrecio(r.valorCuota)}</strong></p>`;
  }

  html += `<p class="resumen-iva">IVA incluido (21 %): ${formatearPrecio(r.ivaIncluido)}</p>`;

  // Barra de progreso hacia el envío gratis (solo tiene sentido con envío estándar).
  if (eleccion.envio === "estandar") {
    const avance = Math.min(100, Math.round(((ENVIO_GRATIS_DESDE - r.faltaParaEnvioGratis) / ENVIO_GRATIS_DESDE) * 100));
    const texto = r.faltaParaEnvioGratis > 0
      ? `Te faltan <strong>${formatearPrecio(r.faltaParaEnvioGratis)}</strong> para el envío gratis`
      : "¡Tenés envío gratis!";
    html += `
      <div class="envio-gratis">
        <p class="m-0">${texto}</p>
        <div class="envio-gratis-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${avance}" aria-label="Avance hacia el envío gratis">
          <span style="width: ${avance}%"></span>
        </div>
      </div>
    `;
  }

  contenedor.querySelector(".resumen-cifras").innerHTML = html;
  contenedor.querySelector(".barra-total-monto").textContent = formatearPrecio(r.total);

  // Si el carrito ya llega al envío gratis, la tarjeta del estándar lo muestra.
  const valorEstandar = contenedor.querySelector('input[value="estandar"]').closest(".opcion").querySelector(".opcion-valor");
  const estandarGratis = r.faltaParaEnvioGratis === 0;
  valorEstandar.textContent = estandarGratis ? "Gratis" : formatearPrecio(ENVIOS.estandar.costo);
  valorEstandar.classList.toggle("opcion-valor-exito", estandarGratis);
}

// Cambiar el envío o el medio de pago recalcula al instante.
contenedor.addEventListener("change", (evento) => {
  const opcion = evento.target.closest("[data-eleccion]");
  if (!opcion) {
    return;
  }
  guardarEleccion({ ...obtenerEleccion(), [opcion.dataset.eleccion]: opcion.value });
  actualizarCifras();
});

function finalizarCompra() {
  const usuario = obtenerUsuario();

  if (!usuario) {
    window.location.href = rutaDePagina("login", { volver: "carrito" });
    return;
  }

  const eleccion = obtenerEleccion();
  const r = calcularResumen(obtenerCarrito(), eleccion.envio, eleccion.pago);
  const formaDePago = r.cuotas > 1
    ? `en ${r.cuotas} cuotas de ${formatearPrecio(r.valorCuota)}`
    : `con ${PAGOS[eleccion.pago].nombre.toLowerCase()}`;

  vaciarCarrito();
  sessionStorage.removeItem(CLAVE_ELECCION);
  mostrarMensaje(
    `¡Gracias por tu compra, ${usuario.nombre}!`,
    `Pagaste ${formatearPrecio(r.total)} ${formaDePago}. Te enviamos el detalle del pedido a ${usuario.email}.`
  );

  // El botón estaba abajo: se sube hasta el mensaje y se le pasa el foco
  // para que también lo lea un lector de pantalla.
  const titulo = contenedor.querySelector("h2");
  titulo.tabIndex = -1;
  titulo.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Un solo listener para todos los botones del carrito (delegación de eventos).
contenedor.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-accion]");
  if (!boton) {
    return;
  }

  const accion = boton.dataset.accion;

  if (accion === "comprar") {
    finalizarCompra();
    return;
  }

  if (accion === "vaciar") {
    vaciarCarrito();
    mostrarAviso("Vaciaste el carrito");
    mostrarCarrito();
    return;
  }

  const id = Number(boton.closest(".item-carrito").dataset.id);
  const item = obtenerCarrito().find((item) => item.id === id);

  if (accion === "sumar") {
    cambiarCantidad(id, item.cantidad + 1);
  } else if (accion === "restar") {
    cambiarCantidad(id, item.cantidad - 1);
  } else if (accion === "eliminar") {
    quitarDelCarrito(id);
    mostrarAviso(`Quitaste ${item.nombre} del carrito`);
  }

  mostrarCarrito();
  enfocarDespuesDeCambio(id, accion);
});

// Al redibujar se pierde el foco: lo devolvemos al mismo botón (o al título
// si el producto se eliminó) para que se pueda seguir usando con teclado.
function enfocarDespuesDeCambio(id, accion) {
  const boton = contenedor.querySelector(`[data-id="${id}"] [data-accion="${accion}"]`);
  if (boton && !boton.disabled) {
    boton.focus();
  } else {
    document.querySelector("main h1").focus();
  }
}

mostrarCarrito();
