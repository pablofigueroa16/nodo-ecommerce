import { iniciarSesion } from "./utils/sesion.js";
import { verificarCredenciales } from "./utils/usuarios.js";
import { reglas, activarValidaciones, mostrarError } from "./utils/validaciones.js";
import { rutaDePagina, existePagina } from "./utils/rutas.js";
import { verPendiente } from "./utils/carrito.js";

const formulario = document.querySelector(".caja-form form");
const parametros = new URLSearchParams(window.location.search);

// Página a la que se vuelve después de ingresar (por ejemplo, el carrito).
const volver = existePagina(parametros.get("volver")) ? parametros.get("volver") : "home";

// Si viene del registro, se confirma que la cuenta se creó y el email ya queda completo.
const emailRegistrado = sessionStorage.getItem("nodo-email-registrado");
if (emailRegistrado) {
  sessionStorage.removeItem("nodo-email-registrado");
  mostrarNota("¡Listo, ya creaste tu cuenta! Ingresá tu contraseña para entrar.");
  formulario.email.value = emailRegistrado;
  formulario.password.focus();
}

// Recuadro con un mensaje arriba del formulario.
function mostrarNota(texto) {
  const nota = document.createElement("p");
  nota.className = "mb-5 rounded-[10px] border border-acento/20 bg-acento-suave px-4 py-3 text-sm leading-snug text-texto";
  nota.setAttribute("role", "status");
  nota.textContent = texto;
  formulario.before(nota);
}

// Si viene de "Cerrar sesión", se le confirma que salió.
if (sessionStorage.getItem("nodo-sesion-cerrada")) {
  sessionStorage.removeItem("nodo-sesion-cerrada");
  mostrarNota("Cerraste sesión. Podés volver a ingresar cuando quieras o seguir recorriendo la tienda.");
}

// Si llegó acá por tocar "Agregar al carrito" sin sesión, se le explica por qué.
const pendiente = verPendiente();
if (pendiente) {
  mostrarNota(`Iniciá sesión para agregar ${pendiente.producto.nombre} al carrito. Apenas entres, lo sumamos.`);
}

// El link a "Registrate" conserva la página de destino.
if (volver !== "home") {
  document.querySelector(".pie-form a").href = rutaDePagina("registro", { volver });
}

const validarTodo = activarValidaciones(formulario, {
  email: reglas.email,
  // En el login solo se pide que no esté vacía: el formato se controla al registrarse.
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
