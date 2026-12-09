// Validaciones personalizadas de los formularios.
// Cada regla recibe el valor del campo (y el formulario, si necesita mirar
// otro campo) y devuelve el mensaje de error, o "" si el dato es válido.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SOLO_LETRAS = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$/;
const EDAD_MINIMA = 18;

export const reglas = {
  requerido: (valor) => (valor ? "" : "Este campo es obligatorio."),

  nombre: (valor) => {
    if (!valor) return "Este campo es obligatorio.";
    if (valor.length < 2) return "Tiene que tener al menos 2 letras.";
    if (!SOLO_LETRAS.test(valor)) return "Usá solo letras, sin números ni símbolos.";
    return "";
  },

  email: (valor) => {
    if (!valor) return "Ingresá tu email.";
    if (!EMAIL.test(valor)) return "El email no es válido. Ejemplo: nombre@mail.com";
    return "";
  },

  // Al menos 8 caracteres, con una letra y un número.
  password: (valor) => {
    if (!valor) return "Ingresá una contraseña.";
    if (valor.length < 8) return "Tiene que tener al menos 8 caracteres.";
    if (!/[A-Za-z]/.test(valor) || !/\d/.test(valor)) return "Tiene que tener al menos una letra y un número.";
    return "";
  },

  repetirPassword: (valor, formulario) => {
    if (!valor) return "Repetí la contraseña.";
    if (valor !== formulario.password.value) return "Las contraseñas no coinciden.";
    return "";
  },

  // Acepta el DNI con o sin puntos (30.123.456 o 30123456). No puede empezar con 0.
  dni: (valor) => {
    if (!valor) return "Ingresá tu DNI.";
    if (!/^[1-9]\d{6,7}$/.test(limpiarDni(valor))) return "El DNI tiene que tener 7 u 8 números (ej. 30123456).";
    return "";
  },

  telefono: (valor) => {
    if (!valor) return "Ingresá un teléfono.";
    const digitos = valor.replace(/[\s()+-]/g, "");
    if (!/^\d+$/.test(digitos)) return "Usá solo números, espacios o guiones.";
    if (digitos.length < 8 || digitos.length > 13) return "Ingresá el código de área y el número (8 a 13 números).";
    return "";
  },

  direccion: (valor) => {
    if (!valor) return "Ingresá tu dirección.";
    if (!/\d/.test(valor) || !/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(valor)) return "Incluí la calle y el número.";
    return "";
  },

  codigoPostal: (valor) => {
    if (!valor) return "Ingresá el código postal.";
    // Formato viejo (4 números) o CPA (letra, 4 números y 3 letras).
    if (!/^(\d{4}|[A-Za-z]\d{4}[A-Za-z]{3})$/.test(valor)) return "Usá 4 números (ej. 5000) o el CPA (ej. X5000ABC).";
    return "";
  },

  // Fecha de nacimiento: no puede ser futura y la persona tiene que ser mayor de edad.
  nacimiento: (valor) => {
    if (!valor) return "Ingresá tu fecha de nacimiento.";
    const nacimiento = new Date(valor + "T00:00:00");
    const hoy = new Date();
    if (nacimiento > hoy) return "La fecha no puede ser futura.";
    if (calcularEdad(nacimiento, hoy) < EDAD_MINIMA) return `Tenés que ser mayor de ${EDAD_MINIMA} años para crear una cuenta.`;
    if (nacimiento.getFullYear() < 1900) return "Revisá el año de nacimiento.";
    return "";
  }
};

// Saca los puntos y espacios que la gente suele escribir en el DNI.
export function limpiarDni(valor) {
  return valor.replace(/[.\s]/g, "");
}

export function calcularEdad(nacimiento, hoy = new Date()) {
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const yaCumplio =
    hoy.getMonth() > nacimiento.getMonth() ||
    (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() >= nacimiento.getDate());
  return yaCumplio ? edad : edad - 1;
}

// ===== Mensajes en pantalla =====

function mensajeDe(campo) {
  const id = `${campo.id}-error`;
  let mensaje = document.getElementById(id);

  if (!mensaje) {
    mensaje = document.createElement("p");
    mensaje.id = id;
    mensaje.className = "campo-error";
    campo.after(mensaje);
  }

  return mensaje;
}

export function mostrarError(campo, texto) {
  const mensaje = mensajeDe(campo);
  mensaje.textContent = texto;

  // aria-describedby puede tener otros ids (por ejemplo, un texto de ayuda):
  // solo se agrega o se quita el del mensaje de error.
  const descripciones = (campo.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .filter((id) => id && id !== mensaje.id);

  if (texto) {
    campo.setAttribute("aria-invalid", "true");
    descripciones.push(mensaje.id);
  } else {
    campo.removeAttribute("aria-invalid");
  }

  if (descripciones.length > 0) {
    campo.setAttribute("aria-describedby", descripciones.join(" "));
  } else {
    campo.removeAttribute("aria-describedby");
  }
}

// Valida un campo con su regla y muestra u oculta el mensaje.
function validarCampo(formulario, nombre, regla) {
  const campo = formulario.elements[nombre];
  // Las contraseñas se validan tal cual: un espacio también es un carácter.
  const valor = campo.type === "password" ? campo.value : campo.value.trim();
  const error = regla(valor, formulario);
  mostrarError(campo, error);
  return error === "";
}

// Conecta las reglas con el formulario:
// - al salir de un campo (blur) se valida ese campo;
// - si ya tenía error, se revalida mientras se escribe, para que el mensaje
//   desaparezca apenas se corrige;
// - al enviar se validan todos y el foco va al primer campo con error.
// Devuelve una función que valida todo y dice si el formulario está bien.
export function activarValidaciones(formulario, reglasPorCampo) {
  formulario.noValidate = true;

  Object.entries(reglasPorCampo).forEach(([nombre, regla]) => {
    const campo = formulario.elements[nombre];

    campo.addEventListener("blur", () => {
      if (campo.value !== "") validarCampo(formulario, nombre, regla);
    });

    campo.addEventListener("input", () => {
      if (campo.getAttribute("aria-invalid") === "true") validarCampo(formulario, nombre, regla);
    });
  });

  return function validarTodo() {
    const resultados = Object.entries(reglasPorCampo).map(([nombre, regla]) => ({
      nombre,
      valido: validarCampo(formulario, nombre, regla)
    }));

    const primero = resultados.find((resultado) => !resultado.valido);
    if (primero) formulario.elements[primero.nombre].focus();

    return !primero;
  };
}
