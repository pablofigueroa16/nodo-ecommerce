import { rutaDesdeRaiz } from "../utils/rutas.js";

export async function obtenerProductos() {
  const respuesta = await fetch(rutaDesdeRaiz("data/productos.json"));

  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar el catálogo (error ${respuesta.status}).`);
  }

  return respuesta.json();
}
