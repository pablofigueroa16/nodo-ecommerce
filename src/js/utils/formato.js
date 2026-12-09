export function formatearPrecio(precio) {
  // Los enteros van sin decimales; las cuotas con centavos, con dos.
  const decimales = Number.isInteger(precio) ? 0 : 2;
  return "$ " + precio.toLocaleString("es-AR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}
