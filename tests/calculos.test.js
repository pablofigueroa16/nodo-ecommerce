// Pruebas de los cálculos del carrito: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularItem, calcularResumen } from "../src/js/utils/calculos.js";

// 3 mouses de $ 48.000 (con 10 % off) + 1 teclado de $ 92.000
const carrito = [
  { precio: 48000, cantidad: 3 },
  { precio: 92000, cantidad: 1 }
];

test("descuento por cantidad: 10 % desde 3 unidades", () => {
  assert.deepEqual(calcularItem({ precio: 48000, cantidad: 3 }), { bruto: 144000, descuento: 14400, neto: 129600 });
  assert.equal(calcularItem({ precio: 48000, cantidad: 2 }).descuento, 0);
});

test("envío estándar con costo y cuánto falta para el envío gratis", () => {
  const r = calcularResumen(carrito, "estandar", "credito");
  assert.equal(r.productos, 221600);
  assert.equal(r.envio, 8500);
  assert.equal(r.faltaParaEnvioGratis, 78400);
  assert.equal(r.total, 230100);
});

test("envío estándar gratis desde $ 300.000; el express se cobra igual", () => {
  const grande = [{ precio: 300000, cantidad: 1 }];
  assert.equal(calcularResumen(grande, "estandar").envio, 0);
  assert.equal(calcularResumen(grande, "express").envio, 15000);
});

test("transferencia: 5 % de descuento sobre productos + envío", () => {
  const r = calcularResumen(carrito, "retiro", "transferencia");
  assert.equal(r.envio, 0);
  assert.equal(r.ajustePago, -11080);
  assert.equal(r.total, 210520);
});

test("6 cuotas: 10 % de recargo y valor de cada cuota", () => {
  const r = calcularResumen(carrito, "express", "cuotas6");
  assert.equal(r.ajustePago, 23660);
  assert.equal(r.total, 260260);
  assert.equal(r.valorCuota, 43376.67);
});

test("IVA incluido (21 %)", () => {
  assert.equal(calcularResumen([{ precio: 300000, cantidad: 1 }], "estandar", "cuotas3").ivaIncluido, 52066);
});
