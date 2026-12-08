import { iniciarSesion } from "./utils/sesion.js";
import { verificarCredenciales } from "./utils/usuarios.js";
import { reglas, activarValidaciones, mostrarError } from "./utils/validaciones.js";
import { rutaDePagina, existePagina } from "./utils/rutas.js";

const formulario = document.querySelector(".caja-form form");
const parametros = new URLSearchParams(window.location.search);

// Página a la que se vuelve después de ingresar (por ejemplo, el carrito).
const volver = existePagina(parametros.get("volver")) ? parametros.get("volver") : "home";

// Si viene del registro, el email ya queda completo.
const emailRegistrado = sessionStorage.getItem("nodo-email-registrado");
if (emailRegistrado) {
  sessionStorage.removeItem("nodo-email-registrado");
  formulario.email.value = emailRegistrado;
  formulario.password.focus();
}

// El link a "Registrate" conserva la página de destino.
if (volver !== "home") {
  document.querySelector(".pie-form a").href = rutaDePagina("registro", { volver });
}

const validarTodo = activarValidaciones(formulario, {
  email: reglas.email,
  password: reglas.requerido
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
