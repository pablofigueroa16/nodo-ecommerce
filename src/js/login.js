import { iniciarSesion } from "./utils/sesion.js";
import { verificarCredenciales } from "./utils/usuarios.js";
import { reglas, activarValidaciones, mostrarError } from "./utils/validaciones.js";
import { rutaDePagina, existePagina } from "./utils/rutas.js";
import { verPendiente } from "./utils/carrito.js";

const formulario = document.querySelector(".caja-form form");
const parametros = new URLSearchParams(window.location.search);

const volver = existePagina(parametros.get("volver")) ? parametros.get("volver") : "home";

const emailRegistrado = sessionStorage.getItem("nodo-email-registrado");
if (emailRegistrado) {
  sessionStorage.removeItem("nodo-email-registrado");
  mostrarNota("¡Listo, ya creaste tu cuenta! Ingresá tu contraseña para entrar.");
  formulario.email.value = emailRegistrado;
  formulario.password.focus();
}

function mostrarNota(texto) {
  const nota = document.createElement("p");
  nota.className = "mb-5 rounded-[10px] border border-acento/20 bg-acento-suave px-4 py-3 text-sm leading-snug text-texto";
  nota.setAttribute("role", "status");
  nota.textContent = texto;
  formulario.before(nota);
}

if (sessionStorage.getItem("nodo-sesion-cerrada")) {
  sessionStorage.removeItem("nodo-sesion-cerrada");
  mostrarNota("Cerraste sesión. Podés volver a ingresar cuando quieras o seguir recorriendo la tienda.");
}

const pendiente = verPendiente();
if (pendiente) {
  mostrarNota(`Iniciá sesión para agregar ${pendiente.producto.nombre} al carrito. Apenas entres, lo sumamos.`);
}

if (volver !== "home") {
  document.querySelector(".pie-form a").href = rutaDePagina("registro", { volver });
}

const validarTodo = activarValidaciones(formulario, {
  email: reglas.email,
  password: (valor) => (valor ? "" : "Ingresá tu contraseña.")
});

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  if (!validarTodo()) {
    return;
  }

  const email = formulario.email.value.trim().toLowerCase();
  const resultado = await verificarCredenciales(email, formulario.password.value);

  if (!resultado.ok && resultado.motivo === "email") {
    mostrarError(formulario.email, "No hay ninguna cuenta con este email. Registrate primero.");
    formulario.email.focus();
    return;
  }

  if (!resultado.ok) {
    mostrarError(formulario.password, "La contraseña no es correcta.");
    formulario.password.select();
    return;
  }

  const { nombre, apellido } = resultado.usuario;
  iniciarSesion({ nombre, apellido, email });

  window.location.href = rutaDePagina(volver);
});
