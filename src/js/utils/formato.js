export function formatearPrecio(precio) {
  // Los enteros van sin decimales; las cuotas con centavos, con dos.
  const decimales = Number.isInteger(precio) ? 0 : 2;
  // Espacio que no se corta: el "$" nunca queda solo al final de una línea.
  return "$\u00a0" + precio.toLocaleString("es-AR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}
