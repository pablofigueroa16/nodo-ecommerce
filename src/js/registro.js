import { registrarUsuario, existeUsuario, buscarPorDni } from "./utils/usuarios.js";
import { reglas, activarValidaciones, mostrarError, limpiarDni } from "./utils/validaciones.js";
import { rutaDePagina, existePagina } from "./utils/rutas.js";

const formulario = document.querySelector(".caja-form form");
const volver = new URLSearchParams(window.location.search).get("volver");

// Regla de cada campo del formulario (por su atributo name).
const validarTodo = activarValidaciones(formulario, {
  nombre: reglas.nombre,
  apellido: reglas.nombre,
  dni: reglas.dni,
  nacimiento: reglas.nacimiento,
  telefono: reglas.telefono,
  email: reglas.email,
  direccion: reglas.direccion,
  localidad: reglas.nombre,
  codigoPostal: reglas.codigoPostal,
  password: reglas.password,
  repetirPassword: reglas.repetirPassword
});

// Si cambia la contraseña, se revisa de nuevo que coincida con la repetida.
formulario.password.addEventListener("input", () => {
  if (formulario.repetirPassword.value) {
    mostrarError(formulario.repetirPassword, reglas.repetirPassword(formulario.repetirPassword.value, formulario));
  }
});

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  if (!validarTodo()) {
    return;
  }

  const email = formulario.email.value.trim().toLowerCase();
  const dni = limpiarDni(formulario.dni.value.trim());

  // Validaciones contra los usuarios ya registrados.
  if (existeUsuario(email)) {
    mostrarError(formulario.email, "Ya hay una cuenta con este email. Iniciá sesión.");
    formulario.email.focus();
    return;
  }

  if (buscarPorDni(dni)) {
    mostrarError(formulario.dni, "Ya hay una cuenta con este DNI.");
    formulario.dni.focus();
    return;
  }

  await registrarUsuario({
    nombre: formulario.nombre.value.trim(),
    apellido: formulario.apellido.value.trim(),
    dni,
    nacimiento: formulario.nacimiento.value,
    telefono: formulario.telefono.value.trim(),
    email,
    direccion: formulario.direccion.value.trim(),
    localidad: formulario.localidad.value.trim(),
    codigoPostal: formulario.codigoPostal.value.trim().toUpperCase(),
    password: formulario.password.value
  });

  // El login completa el email solo. Se pasa por sessionStorage y no por la
  // URL para que el dato personal no quede en el historial del navegador.
  sessionStorage.setItem("nodo-email-registrado", email);

  const parametros = existePagina(volver) ? { volver } : {};
  window.location.href = rutaDePagina("login", parametros);
});
