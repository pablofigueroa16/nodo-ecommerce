export function formatearPrecio(precio) {
  const decimales = Number.isInteger(precio) ? 0 : 2;
  return "$\u00a0" + precio.toLocaleString("es-AR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}
