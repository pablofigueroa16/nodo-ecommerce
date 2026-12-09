import { obtenerProductos } from "./services/productos.js";
import { crearCard } from "./components/card.js";
import { crearEstado } from "./components/estado.js";

const grilla = document.querySelector(".grilla[data-categoria]");
const categoria = grilla.dataset.categoria;
const barraOrden = document.querySelector(".barra-orden");
const selectOrden = document.querySelector("#orden");

// Formas de ordenar. "destacados" respeta el orden del JSON.
const ORDENES = {
  destacados: () => 0,
  menor: (a, b) => a.precio - b.precio,
  mayor: (a, b) => b.precio - a.precio,
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es")
};

let productosDeLaCategoria = [];

function dibujarCards() {
  const comparar = ORDENES[selectOrden.value] ?? ORDENES.destacados;
  // Se ordena una copia, así "Destacados" siempre vuelve al orden original.
  const ordenados = [...productosDeLaCategoria].sort(comparar);
  grilla.replaceChildren(...ordenados.map((producto) => crearCard(producto, { nivelTitulo: 2 })));
}

async function mostrarProductos() {
  grilla.replaceChildren(crearEstado("Cargando productos…"));

  try {
    const productos = await obtenerProductos();
    productosDeLaCategoria = productos.filter((producto) => producto.categoria === categoria);

    if (productosDeLaCategoria.length === 0) {
      grilla.replaceChildren(crearEstado("Todavía no hay productos en esta categoría."));
      return;
    }

    const cantidad = productosDeLaCategoria.length;
    barraOrden.querySelector(".barra-orden-cantidad").textContent =
      cantidad === 1 ? "1 producto" : `${cantidad} productos`;
    barraOrden.hidden = false;
    dibujarCards();
  } catch (error) {
    console.error(error);
    grilla.replaceChildren(
      crearEstado("No pudimos cargar los productos. Probá recargar la página en unos minutos.", true)
    );
  }
}

selectOrden.addEventListener("change", dibujarCards);

mostrarProductos();
