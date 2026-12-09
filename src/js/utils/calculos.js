// Cálculos del carrito. Son funciones puras: reciben los datos y devuelven
// los números, sin tocar el DOM ni el storage. Así se pueden probar solas.
// Todos los importes son en pesos y se redondean a pesos enteros.

// Descuento por cantidad: llevando 3 o más unidades del mismo producto,
// ese producto tiene un 10 % de descuento.
export const DESCUENTO_POR_CANTIDAD = { minimo: 3, porcentaje: 10 };

export const ENVIOS = {
  retiro: { nombre: "Retiro en el local", detalle: "", costo: 0 },
  estandar: { nombre: "Estándar", detalle: "3 a 5 días", costo: 8500 },
  express: { nombre: "Express", detalle: "24 h", costo: 15000 }
};

// El envío estándar es gratis desde este monto (en productos, con descuentos).
export const ENVIO_GRATIS_DESDE = 300000;

// ajuste: porcentaje que se suma (recargo) o se resta (descuento) al total.
export const PAGOS = {
  transferencia: { nombre: "Transferencia o débito", cuotas: 1, ajuste: -5 },
  credito: { nombre: "Tarjeta de crédito en 1 pago", cuotas: 1, ajuste: 0 },
  cuotas3: { nombre: "3 cuotas sin interés", cuotas: 3, ajuste: 0 },
  cuotas6: { nombre: "6 cuotas", cuotas: 6, ajuste: 10 },
  cuotas12: { nombre: "12 cuotas", cuotas: 12, ajuste: 25 }
};

export const IVA = 21;

function porcentaje(monto, valor) {
  return Math.round((monto * valor) / 100);
}

// Subtotal de un producto del carrito, con el descuento por cantidad si aplica.
export function calcularItem(item) {
  const bruto = item.precio * item.cantidad;
  const conDescuento = item.cantidad >= DESCUENTO_POR_CANTIDAD.minimo;
  const descuento = conDescuento ? porcentaje(bruto, DESCUENTO_POR_CANTIDAD.porcentaje) : 0;
  return { bruto, descuento, neto: bruto - descuento };
}

// Costo del envío elegido. El estándar es gratis si se llega al mínimo.
export function calcularEnvio(envioId, productos) {
  const envio = ENVIOS[envioId] ?? ENVIOS.estandar;
  if (envioId === "estandar" && productos >= ENVIO_GRATIS_DESDE) {
    return 0;
  }
  return envio.costo;
}

// Resumen completo del carrito según el envío y el medio de pago elegidos.
export function calcularResumen(carrito, envioId = "estandar", pagoId = "credito") {
  const pago = PAGOS[pagoId] ?? PAGOS.credito;
  const items = carrito.map(calcularItem);

  const unidades = carrito.reduce((total, item) => total + item.cantidad, 0);
  const bruto = items.reduce((total, item) => total + item.bruto, 0);
  const descuentoCantidad = items.reduce((total, item) => total + item.descuento, 0);
  const productos = bruto - descuentoCantidad;

  const envio = calcularEnvio(envioId, productos);
  const faltaParaEnvioGratis = Math.max(ENVIO_GRATIS_DESDE - productos, 0);

  // El recargo o descuento del medio de pago se calcula sobre productos + envío.
  const ajustePago = porcentaje(productos + envio, pago.ajuste);
  const total = productos + envio + ajustePago;

  return {
    unidades,
    bruto,
    descuentoCantidad,
    productos,
    envio,
    faltaParaEnvioGratis,
    ajustePago,
    total,
    cuotas: pago.cuotas,
    // Se redondea a centavos para que cuotas × valor dé exactamente el total.
    valorCuota: Math.round((total / pago.cuotas) * 100) / 100,
    // Los precios ya incluyen IVA: esta es la parte del total que corresponde al impuesto.
    ivaIncluido: Math.round(total - total / (1 + IVA / 100))
  };
}
