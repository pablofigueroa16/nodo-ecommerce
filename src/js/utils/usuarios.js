// Usuarios registrados, guardados en localStorage. Es un login simulado:
// sin servidor, el "alta" y la verificación pasan en el navegador.
// La contraseña nunca se guarda tal cual: se guarda su hash SHA-256, y al
// ingresar se compara el hash de lo que escribe el usuario.
const CLAVE_USUARIOS = "nodo-usuarios";

function obtenerUsuarios() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_USUARIOS)) ?? [];
  } catch {
    return [];
  }
}

function guardarUsuarios(usuarios) {
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(usuarios));
}

// Convierte la contraseña en un hash SHA-256 (texto hexadecimal).
export async function hashearPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function buscarUsuario(email) {
  return obtenerUsuarios().find((usuario) => usuario.email === email) ?? null;
}

export function existeUsuario(email) {
  return buscarUsuario(email) !== null;
}

export function buscarPorDni(dni) {
  return obtenerUsuarios().find((usuario) => usuario.dni === dni) ?? null;
}

// Guarda el usuario nuevo con el hash de su contraseña.
export async function registrarUsuario({ password, ...datos }) {
  const usuarios = obtenerUsuarios();
  usuarios.push({ ...datos, passwordHash: await hashearPassword(password) });
  guardarUsuarios(usuarios);
}

// Devuelve el usuario si el email y la contraseña coinciden, o un motivo de error.
export async function verificarCredenciales(email, password) {
  const usuario = buscarUsuario(email);

  if (!usuario) {
    return { ok: false, motivo: "email" };
  }

  if (usuario.passwordHash !== (await hashearPassword(password))) {
    return { ok: false, motivo: "password" };
  }

  return { ok: true, usuario };
}
