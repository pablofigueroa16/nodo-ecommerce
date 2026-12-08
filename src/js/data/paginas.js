// tipo: "inicio", "categoria", "carrito", "cuenta" o "legal".
// El navbar muestra el inicio y las categorías (la consigna del IEFI pide el
// link a Home); el footer, las categorías y las páginas de cuenta.
export const paginas = [
  { id: "home", titulo: "Inicio", ruta: "index.html", tipo: "inicio" },
  { id: "notebooks", titulo: "Notebooks", ruta: "pages/notebooks.html", tipo: "categoria" },
  { id: "perifericos", titulo: "Periféricos", ruta: "pages/perifericos.html", tipo: "categoria" },
  { id: "audio", titulo: "Audio", ruta: "pages/audio.html", tipo: "categoria" },
  { id: "componentes", titulo: "Componentes", ruta: "pages/componentes.html", tipo: "categoria" },
  { id: "redes", titulo: "Redes", ruta: "pages/redes.html", tipo: "categoria" },
  { id: "carrito", titulo: "Carrito", ruta: "pages/carrito.html", tipo: "carrito" },
  { id: "login", titulo: "Iniciar sesión", ruta: "pages/login.html", tipo: "cuenta" },
  { id: "registro", titulo: "Crear cuenta", ruta: "pages/registro.html", tipo: "cuenta" },
  { id: "legales", titulo: "Legales", ruta: "pages/legales.html", tipo: "legal" }
];

export const categorias = paginas.filter((pagina) => pagina.tipo === "categoria");

export const paginasDelNavbar = paginas.filter(
  (pagina) => pagina.tipo === "inicio" || pagina.tipo === "categoria"
);
