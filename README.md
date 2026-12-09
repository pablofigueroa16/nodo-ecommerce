# Nodo — Ecommerce

**Alumno:** Pablo Ezequiel Figueroa

**Materia:** Aplicaciones Web I — Examen final (IEFI)

- **Sitio publicado:** https://pablofigueroa16.github.io/nodo-ecommerce/
- **Repositorio:** https://github.com/pablofigueroa16/nodo-ecommerce

## Descripción

Nodo es una tienda online de tecnología, 100 % operativa en el navegador. Vende
notebooks, periféricos, audio, componentes y redes: 5 categorías con 4
productos cada una, cargados con `fetch` desde un archivo JSON.

Se puede recorrer sin cuenta. Para agregar productos al carrito hay que
registrarse e iniciar sesión. El carrito calcula descuentos, envío, recargos
por cuotas e IVA, y el sitio recuerda el tema claro u oscuro elegido.

No hay servidor ni base de datos: la sesión, el carrito, los usuarios y las
preferencias se simulan con el almacenamiento del navegador (Web Storage).

## Tecnologías utilizadas

| Tecnología | Uso en el proyecto |
|---|---|
| HTML5 semántico | `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `fieldset` |
| CSS3 propio | Variables, **Flexbox** y **Grid** para la maquetación, responsive, tema oscuro (`src/styles/estilos.css`) |
| **Tailwind CSS 4** | Framework CSS: footer, newsletter, avisos del login y la variante `dark:` |
| JavaScript (ES Modules) | Manipulación del DOM, componentes, validaciones, cálculos, sesión y carrito |
| JSON + `fetch` | Catálogo de productos (`public/data/productos.json`), con estados de carga y error |
| `sessionStorage` | Usuario logueado y carrito (duran lo que la sesión) |
| `localStorage` | Usuarios registrados (contraseña como hash SHA-256) y tema elegido |
| Astro | Arma las páginas `.html` a partir de un layout común (solo la estructura fija) |
| pnpm | Gestor de paquetes |
| Node.js (`node:test`) | Pruebas de los cálculos del carrito (`pnpm test`) |
| Git y GitHub | Control de versiones, con commits por cada mejora |
| GitHub Actions + GitHub Pages | Compila y publica el sitio con cada push a `main` |
| Google Fonts | Inter y Space Grotesk |

## Consigna del IEFI: dónde está cada punto

| Consigna | Cómo se resolvió |
|---|---|
| Repositorio, README y deploy | Este README, commits progresivos y deploy automático en GitHub Pages |
| Nombre de la tienda en cada pestaña | `<title>` "Nodo" o "Nodo \| Página" en todas las páginas |
| Navbar reutilizable inyectado con JS | `src/js/components/navbar.js`: Inicio, 5 categorías, logo, carrito con contador, login o logout |
| Home con categorías en Grid/Flexbox + framework | Grilla de 5 categorías (CSS Grid) y productos destacados |
| 5 categorías con mínimo 4 cards | `pages/notebooks`, `perifericos`, `audio`, `componentes` y `redes`, con imagen, descripción, precio, + / − y "Agregar al carrito" |
| Productos con `fetch`, sin hardcodear | `src/js/services/productos.js`, con mensaje de carga y de error |
| Login y registro | Validación simulada con Web Storage; el login vuelve al home o a la página previa |
| Logout redirige al login | Botón "Cerrar sesión" del navbar |
| Carrito solo para usuarios logueados | Sin sesión avisa y lleva al login; al volver se agrega lo elegido |
| Eliminar productos, carrito en `sessionStorage`, badge | Página del carrito y contador del navbar |
| Preferencia en `localStorage` | Tema claro u oscuro (botón del navbar) |
| Framework CSS + Flexbox y Grid propios | Tailwind CSS 4 y `estilos.css` |
| Footer reutilizable inyectado con JS | `src/js/components/footer.js`: contacto, redes, legales y newsletter |
| Validaciones personalizadas | `src/js/utils/validaciones.js` (ver más abajo) |
| Cálculos dinámicos | `src/js/utils/calculos.js` (ver más abajo) |
| Accesibilidad | `alt` en las imágenes, `label` en los campos, contraste AA en los dos temas y uso con teclado. Revisado con axe-core: 0 errores |

## Cómo verlo

El sitio está publicado con GitHub Pages en
https://pablofigueroa16.github.io/nodo-ecommerce/ y se actualiza con cada push
a `main`.

**Para probar una compra:** entrá a "Crear cuenta", completá el registro con
datos válidos (mayor de 18 años, contraseña de 8 caracteres o más con letras y
números), iniciá sesión y agregá productos desde cualquier categoría.

Para correrlo en tu computadora hace falta [Node.js](https://nodejs.org) y
[pnpm](https://pnpm.io):

```bash
git clone https://github.com/pablofigueroa16/nodo-ecommerce.git
cd nodo-ecommerce
pnpm install
pnpm dev
```

Después abrí http://localhost:4321/nodo-ecommerce/ en el navegador. Para
generar la versión final: `pnpm build` (queda en `dist/`) y `pnpm preview` para
verla.

## Estructura del proyecto

```
nodo-ecommerce/
├── astro.config.mjs        Configuración de Astro (salida .html, base de GitHub Pages)
├── package.json            Dependencias (pnpm): astro, tailwindcss
├── public/                 Archivos que se copian tal cual al sitio
│   ├── data/
│   │   └── productos.json  Catálogo de productos (fuente de datos del fetch)
│   └── img/                Logo (SVG) y fotos de productos (WebP, Unsplash)
├── src/
│   ├── components/         Piezas fijas de Astro: Icono, Migas (migas de pan) y PanelMarca
│   ├── layouts/
│   │   └── Base.astro      <head>, navbar, main y footer comunes a todas las páginas
│   ├── pages/
│   │   ├── index.astro     Página de inicio (home)        → index.html
│   │   ├── 404.astro       Página para direcciones que no existen → 404.html
│   │   └── pages/
│   │       ├── login.astro       Inicio de sesión          → pages/login.html
│   │       ├── registro.astro    Registro de usuario       → pages/registro.html
│   │       ├── notebooks.astro   Categoría: Notebooks
│   │       ├── perifericos.astro Categoría: Periféricos
│   │       ├── audio.astro       Categoría: Audio
│   │       ├── componentes.astro Categoría: Componentes
│   │       ├── redes.astro       Categoría: Redes
│   │       ├── legales.astro     Términos, privacidad y defensa del consumidor
│   │       └── carrito.astro     Carrito de compras
│   ├── styles/
│   │   ├── global.css      Tailwind + colores de Nodo como clases de Tailwind
│   │   └── estilos.css     Estilos propios (variables, Flexbox, Grid, responsive)
│   └── js/
│       ├── main.js         Navbar y footer de todas las páginas
│       ├── home.js         Productos de cada categoría en el home
│       ├── categoria.js    Cards de la página de cada categoría
│       ├── carrito.js      Página del carrito
│       ├── login.js        Inicio de sesión
│       ├── registro.js     Registro de usuario
│       ├── data/paginas.js         Array de páginas (títulos, rutas y tipo)
│       ├── services/productos.js   fetch del catálogo JSON
│       ├── components/     navbar, footer, card, aviso y estado
│       └── utils/          rutas, sesión, usuarios, carrito, cálculos,
│                           preferencias, validaciones y formato de precios
├── tests/
│   └── calculos.test.js    Pruebas de los cálculos del carrito (pnpm test)
├── .github/workflows/
│   └── deploy.yml          Compila y publica en GitHub Pages con cada push a main
├── ENTREGA.md              Documento de la entrega final de la cursada
└── README.md
```

## Examen final (IEFI): detalle de cada cambio

- **Tailwind CSS 4** como framework de estilos, instalado con pnpm. Los colores
  de Nodo están cargados en el tema de Tailwind (`bg-acento`,
  `text-texto-suave`, `border-borde`…), así el framework y los estilos propios
  usan la misma paleta. El footer está maquetado con clases de Tailwind.
- **Estilos propios:** `estilos.css` sigue teniendo el Flexbox, el Grid y el
  responsive del sitio. Tailwind se carga sin su reset para no pisarlos.
- **Astro** arma las páginas a partir de un layout común y genera HTML estático
  (`index.html` y `pages/*.html`). No usa componentes de Astro para el
  contenido dinámico: el navbar, el footer y las cards los inyecta el
  JavaScript en el navegador, igual que antes.
- **Deploy:** un workflow de GitHub Actions compila el sitio y lo publica en
  GitHub Pages con cada push a `main`.

### Cinco categorías

La consigna pide al menos 5 categorías con 4 productos cada una. Se sumó
**Redes** (routers, switch y router de viaje) y un cuarto producto en cada
categoría: notebook ultradelgada, webcam, auriculares in-ear y procesador. El
catálogo de `data/productos.json` quedó con 20 productos. Como el navbar, el
footer y el home se arman desde el array de `src/js/data/paginas.js`, alcanzó
con agregar la página ahí: los links aparecen solos. Con un link más, el menú
hamburguesa pasó a aparecer desde 1080 px (después 1120 px con el botón de
tema y 1180 px con el link a Inicio) para que el navbar no se parta en dos filas.

Con 4 productos por categoría, la grilla pasó a 4 columnas en escritorio
(`minmax(220px, 1fr)`), el home muestra 4 productos de cada categoría y las 5
tarjetas de categoría van en una fila (`.grilla-categorias`). En celular todo
pasa a una columna.

### Agregar al carrito pide sesión

En la etapa 4 el carrito se armaba sin cuenta. La consigna del IEFI pide lo
contrario: solo un usuario logueado puede agregar productos. Ahora:

1. Sin sesión, "Agregar al carrito" muestra un aviso y lleva al login
   (`?volver=` con la página en la que estaba).
2. Lo que eligió (producto y cantidad) queda guardado en `sessionStorage`
   (clave `nodo-agregar-pendiente`) y el login avisa qué se va a sumar.
3. Al iniciar sesión vuelve a la misma página y el producto se agrega solo.

El sitio se sigue pudiendo recorrer completo sin cuenta.

### Carrito en sessionStorage

La consigna pide que el carrito dure solo mientras la sesión está activa, así
que pasó de `localStorage` a `sessionStorage` (clave `nodo-carrito`):

- se borra al cerrar la pestaña, igual que la sesión;
- "Cerrar sesión" vacía el carrito;
- cada pestaña tiene su propio carrito, por eso ya no se escucha el evento
  `storage` (solo lo dispara `localStorage` entre pestañas);
- si quedó un carrito viejo en `localStorage`, se borra al cargar.

`localStorage` queda para lo que tiene que durar entre sesiones: los usuarios
registrados y, más adelante, las preferencias.

### Preferencia: tema claro u oscuro (localStorage)

El botón con el sol o la luna del navbar cambia el tema y lo guarda en
`localStorage` (clave `nodo-tema`), así se mantiene aunque se cierre el
navegador. Si el usuario nunca eligió, se usa el tema de su sistema
(`prefers-color-scheme`).

- El tema se aplica con el atributo `data-tema` en `<html>`, y en
  `estilos.css` el bloque `:root[data-tema="oscuro"]` cambia los valores de
  las variables de color. Como todo el sitio usa esas variables, no hubo que
  tocar cada componente.
- Las clases de Tailwind también siguen el tema: los colores de Nodo leen las
  mismas variables, y la variante `dark:` se configuró para responder a
  `data-tema` (`@custom-variant` en `global.css`).
- Un script chico en el `<head>` (`Base.astro`) aplica el tema antes de que
  se dibuje la página, para que no se vea un parpadeo del tema claro.
- El botón tiene `aria-label` y `aria-pressed` para los lectores de pantalla.
- Con el botón nuevo, el menú hamburguesa aparece desde 1120 px para abajo.

### Link a Inicio en el navbar

En la etapa 3 se sacó "Home" del navbar por una corrección (se volvía con el
logo). La consigna del IEFI lo pide de nuevo, así que el navbar muestra
**Inicio** y las 5 categorías (`paginasDelNavbar` en `paginas.js`), con la
página actual resaltada. El logo sigue llevando al inicio.

Para que todo entre en una fila, el navbar pasó a 1140 px de ancho máximo, con
un poco menos de separación, y un nombre muy largo en el saludo se corta con
"…". El menú hamburguesa aparece desde 1180 px para abajo.

### Cerrar sesión lleva al login

Como pide la consigna, "Cerrar sesión" borra el usuario de `sessionStorage`,
vacía el carrito y redirige al login, que muestra el aviso "Cerraste sesión".
El aviso aparece una sola vez (si se recarga la página, ya no está).

### Footer con información complementaria

El footer (inyectado con JS y maquetado con Tailwind) suma:

- **Contacto:** email, horario y envíos. Son datos de ejemplo de una tienda
  ficticia; el email usa el dominio `.example`, que está reservado y no es de
  nadie.
- **Redes:** Instagram, Facebook y YouTube. Como no hay cuentas reales, al
  tocarlas aparece un aviso en lugar de llevar a una página que no existe.
- **Legales:** links a `pages/legales.html`, que explica que es una tienda de
  práctica, qué datos se guardan en el navegador y dónde reclamar (Defensa de
  las y los Consumidores, obligatorio para tiendas online en Argentina).
- **Newsletter** con validación del email.
- **Autor:** "Hecho por Pablo Figueroa", con link a mi perfil de GitHub.

### Cálculos dinámicos en el carrito

Los cálculos están en `src/js/utils/calculos.js`, como funciones puras (no
tocan el DOM ni el storage), y se recalculan al instante cuando cambia una
cantidad, el envío o el medio de pago:

| Cálculo | Regla |
|---|---|
| Subtotal por producto | precio × cantidad |
| Descuento por cantidad | 10 % en un producto si se llevan 3 o más unidades (se muestra el precio anterior tachado) |
| Envío | Retiro gratis, estándar $ 8.500 o express $ 15.000 |
| Envío gratis | El estándar es gratis desde $ 300.000 en productos, con una barra que muestra cuánto falta |
| Medio de pago | Transferencia −5 %, crédito en 1 pago o 3 cuotas sin interés, 6 cuotas +10 %, 12 cuotas +25 % (sobre productos + envío) |
| Cuotas | total ÷ cantidad de cuotas, con centavos para que la suma dé exacto el total |
| IVA incluido | total − total ÷ 1,21 |

El envío y el medio de pago se eligen con tarjetas (cada una es un `label`
con un radio adentro, así funcionan con mouse, con las flechas del teclado y
con lector de pantalla). La elección se guarda en `sessionStorage`
(`nodo-checkout`). Al cambiarla se redibujan solo las cifras, así el foco no
se pierde. En celular, el total y "Finalizar compra" quedan fijos abajo. Al finalizar la compra, el mensaje muestra el total y la forma de
pago.

Las reglas tienen pruebas automáticas en `tests/calculos.test.js`:

```bash
pnpm test
```

### Validaciones personalizadas

Los formularios usan `novalidate` y se validan con JavaScript propio
(`src/js/utils/validaciones.js`). Cada campo tiene su regla y el mensaje de
error aparece debajo, en rojo, con `aria-invalid` y `aria-describedby` para
los lectores de pantalla. Se valida al salir del campo, el mensaje se borra
apenas se corrige y, al enviar, el foco va al primer campo con error.

| Campo | Regla |
|---|---|
| Nombre, apellido, localidad | Obligatorio, al menos 2 letras, sin números |
| DNI | 7 u 8 números (acepta puntos y los quita al guardar); no puede empezar con 0 |
| Fecha de nacimiento | No puede ser futura y hay que ser mayor de 18 años |
| Teléfono | Entre 8 y 13 números (acepta espacios y guiones) |
| Email | Formato `nombre@dominio.ext` |
| Dirección | Tiene que incluir calle y número |
| Código postal | 4 números o CPA (ej. X5000ABC) |
| Contraseña | Mínimo 8 caracteres, con una letra y un número |
| Repetir contraseña | Tiene que coincidir con la contraseña |

Además se valida contra los usuarios guardados: el registro no deja repetir
email ni DNI, y el login avisa si el email no tiene cuenta o si la contraseña
no es correcta.

### Login simulado con Web Storage

Los usuarios registrados se guardan en `localStorage` (clave `nodo-usuarios`).
La contraseña no se guarda en texto: se guarda su hash SHA-256
(`crypto.subtle`) y el login compara el hash de lo que se escribe. Al ingresar,
el usuario logueado pasa a `sessionStorage` (clave `nodo-usuario`).

### Rediseño final

Con los requisitos completos, se diseñó una versión mejorada en Figma (design
system y pantallas de escritorio y celular) y se llevó al sitio:

- **Barra de promociones** arriba de todo, con los valores que salen de
  `calculos.js` (si cambia una regla del carrito, cambia el texto).
- **Home:** producto destacado en el hero, barra de beneficios (envío gratis,
  cuotas, 10 % off llevando 3, 5 % off por transferencia) y banner del
  descuento por cantidad.
- **Cards:** valor de las 3 cuotas sin interés y chip de "Envío gratis" en los
  productos que llegan solos al mínimo.
  La descripción se muestra recortada y el botón "Ver más" / "Ver menos" la
  abre o la cierra (con `aria-expanded`). El botón aparece solo si el texto no
  entra completo.
- **Categorías:** migas de pan, cantidad de productos y orden por precio o
  nombre (se ordena una copia, así "Destacados" vuelve al orden original).
- **Carrito:** envío y pago como tarjetas elegibles en lugar de desplegables, y
  total fijo abajo en celular.
- **Login y registro:** panel azul con los beneficios al lado del formulario
  (en celular se oculta).
- **Footer oscuro** en los dos temas: redefine las variables de color dentro
  del footer y las clases de Tailwind lo siguen solas.

Revisado de nuevo con axe-core en las 10 páginas y los dos temas: 0 errores.

## Historial de entregas

Así se armó el proyecto, etapa por etapa, tal como se entregó cada una. Algunas
decisiones cambiaron en el IEFI (por ejemplo, el carrito pasó a
`sessionStorage` y ahora pide sesión); lo vigente está en las secciones de
arriba.

### Etapa 1: estructura general

El objetivo de esta etapa fue armar la estructura de la aplicación con HTML:
la página de inicio, una página por categoría y los formularios de login y
registro. El profesor confirmó que todas las consignas quedaron completas.

#### Páginas

| Página | Archivo | `<title>` | Título del body |
|---|---|---|---|
| Home | `index.html` | Nodo | Bienvenido a Nodo |
| Notebooks | `pages/notebooks.html` | Nodo \| Notebooks | Notebooks |
| Periféricos | `pages/perifericos.html` | Nodo \| Periféricos | Periféricos |
| Audio | `pages/audio.html` | Nodo \| Audio | Audio |
| Componentes | `pages/componentes.html` | Nodo \| Componentes | Componentes |
| Login | `pages/login.html` | Nodo \| Iniciar sesión | Iniciar sesión |
| Registro | `pages/registro.html` | Nodo \| Crear cuenta | Crear cuenta |

#### Consignas cumplidas

- **Repositorio:** público en GitHub, con este README que incluye nombre,
  apellido y descripción del proyecto.
- **Home:** `index.html` con el nombre de la tienda en el `<title>` y un título
  en el body.
- **Navbar:** presente en todas las páginas, con el ícono de la tienda, enlace a
  Home, las cuatro categorías y un botón de cerrar sesión.
- **Categorías:** cuatro páginas (Notebooks, Periféricos, Audio y Componentes),
  cada una con `<title>` "Nodo | Nombre de la categoría" y el nombre de la
  categoría como título del body. Se accede a todas desde el navbar.
- **Login:** formulario con los campos email y contraseña y botón de submit.
- **Registro:** formulario con los campos nombre, apellido, email, contraseña y
  fecha de nacimiento, y botón de submit.

#### Decisiones de estructura

- **Inputs con el tipo adecuado:** `email`, `password` y `date` según el dato,
  cada uno con su `<label>` y marcado como `required`.
- **HTML semántico:** `header`, `nav`, `main`, `section`, `article` y `footer`
  para ordenar el contenido de cada página.

### Etapa 2: estilos e identidad

Los estilos están hechos con **CSS puro**, sin frameworks, en una sola hoja
(`css/estilos.css`) organizada por secciones: variables, base, navbar, hero,
grilla, tarjetas, formularios, pie de página y responsive.

#### Paleta de colores

Todos los colores están definidos como variables en `:root`, así se pueden
cambiar desde un único lugar.

| Rol | Variable | Color |
|---|---|---|
| Principal (azul eléctrico) | `--acento` | `#1f4bff` |
| Principal oscuro (hover) | `--acento-oscuro` | `#1535cc` |
| Principal profundo (degradados) | `--acento-profundo` | `#0b1a66` |
| Secundario (ofertas) | `--secundario` | `#ff6b1a` |
| Secundario oscuro (precios) | `--secundario-oscuro` | `#d9480f` |
| Fondo | `--fondo` | `#f5f7fb` |
| Superficie (tarjetas, formularios) | `--superficie` | `#ffffff` |
| Texto | `--texto` | `#0f1424` |
| Texto secundario | `--texto-suave` | `#5a6378` |

El azul eléctrico es el color de la marca: logo, botones, links y página activa.
El naranja es su complementario y se reserva para precios y ofertas, para que
resalten en las tarjetas de producto.

#### Tipografía

Se usan dos fuentes de [Google Fonts](https://fonts.google.com):

- **Space Grotesk** para títulos, la marca y los precios.
- **Inter** para el texto general, los formularios y la navegación.

#### Logo

El logo es propio y está hecho en SVG (`img/logo.svg`): un nodo central
conectado a cuatro nodos, en referencia al nombre de la tienda. Se usa en el
navbar, en el pie de página y como favicon.

#### Consignas cumplidas

- **Identidad y paleta:** paleta propia azul eléctrico + naranja, tipografía y
  logo.
- **Navbar:** barra flotante con fondo translúcido, página activa resaltada y
  botones de sesión. En pantallas chicas se convierte en un menú hamburguesa
  hecho solo con CSS.
- **Login y registro:** formularios centrados en una tarjeta, con estados de
  foco en los campos, sobre un fondo con degradados y grilla.
- **Card de producto:** foto, especificaciones, nombre, descripción, precio y
  botón "Agregar", con efecto al pasar el mouse.
- **Layout general:** grilla adaptable (`auto-fill`) que se usa en el home para
  las categorías y en cada categoría para los productos.
- **Opcional, logo propio:** `img/logo.svg`.
- **Opcional, fondos con degradados:** hero del home y fondo de login y
  registro.

#### Decisiones de diseño

- **CSS puro:** alcanza para todo lo que pide la etapa y las variables de CSS
  cumplen el rol que tendrían las de SASS.
- **Sin JavaScript:** el menú hamburguesa usa un checkbox oculto y el selector
  `:checked`. JavaScript queda para las próximas etapas.
- **Imágenes en WebP:** las fotos pasaron de JPG a WebP y el peso total bajó de
  572 KB a 288 KB. El logo está en SVG.
- **Responsive:** el menú hamburguesa aparece desde 960 px para abajo y desde
  600 px se ajustan márgenes, títulos, hero, formularios y footer.

### Etapa 3: JavaScript y componentes

El objetivo de esta etapa fue empezar a usar JavaScript para redireccionar al
usuario, crear componentes reutilizables y ordenar el proyecto pensando en su
mantenimiento. El código usa **módulos de JavaScript** (`import` / `export`) y
está separado en datos, componentes y utilidades.

#### Estructuras de datos

- **`js/data/paginas.js`:** array de objetos con el `id`, el `titulo` y la
  `ruta` de cada página, más `enNavbar` para indicar cuáles aparecen en el
  navbar.
- **`js/data/productos.js`:** array con los 12 productos de la tienda (3 por
  categoría), cada uno con categoría, nombre, especificaciones, descripción,
  precio, imagen y texto alternativo.

Las rutas se guardan desde la raíz del proyecto y `js/utils/rutas.js` les
agrega `./` o `../` según la carpeta de la página que las usa.

#### Componentes

- **Navbar:** se arma recorriendo el array de páginas y marca sola la página
  activa. En las páginas para usuarios logueados muestra los links y el botón
  "Cerrar sesión"; en login y registro muestra solo el logo.
- **Footer:** se arma con el mismo array: las categorías en una columna y las
  páginas de cuenta en otra.
- **Card de producto:** recibe un producto y devuelve la tarjeta con imagen,
  título, descripción, precio y un contador para elegir la cantidad (de 1 a
  10). Cada página de categoría filtra los productos por su categoría y dibuja
  una card por cada uno.

#### Consignas cumplidas

- **Login:** al enviar el formulario se guarda la sesión y se redirige al home.
- **Logout:** el botón "Cerrar sesión" borra la sesión y redirige al login.
- **Estructura de datos de páginas:** array de objetos con direcciones y
  títulos en `js/data/paginas.js`.
- **Componente navbar:** generado a partir de ese array y usado en todas las
  páginas para usuarios logueados.
- **Componente card:** con imagen, título, descripción, precio y botones para
  aumentar o disminuir la cantidad.
- **Opcional, datos para probar la card:** `js/data/productos.js`.

#### Decisiones

- **Módulos de JavaScript:** cada archivo exporta solo lo que usan los demás,
  sin variables globales compartidas.
- **Sesión simulada:** como todavía no hay servidor, la sesión se guarda en
  `sessionStorage`. El home y las categorías mandan al login si no hay sesión,
  y el registro lleva al login al completarse.
- **HTML más liviano:** el navbar, el footer y los productos ya no se repiten
  en cada página; se generan desde los componentes y los datos.

#### Correcciones del profesor (aplicadas en la etapa 4)

- **Scripts al final del `<body>`:** si un script falla, el HTML ya se dibujó
  igual.
- **Navegar sin estar logueado:** el sitio ya no manda al login al entrar.
  Cualquiera puede recorrer las categorías y armar el carrito; el login se pide
  recién al finalizar la compra.
- **Sin "Home" en el navbar:** al inicio se vuelve con el logo.

### Etapa 4: datos, sesión y carrito

El objetivo de esta etapa fue traer los productos desde una fuente de datos y
completar el circuito de compra: elegir productos, guardarlos en el carrito y
verlos en la página del carrito.

#### Fuente de datos

Los productos están en **`data/productos.json`**, un array de objetos con
`id`, `categoria`, `nombre`, `specs`, `descripcion`, `precio`, `imagen` y
`alt`. `js/services/productos.js` los trae con `fetch` y cada página filtra lo
que necesita:

- **Home:** una sección por categoría con 3 productos y un link a la
  categoría completa.
- **Categorías:** todos los productos de esa categoría.

Mientras carga se muestra "Cargando productos…" y, si el `fetch` falla, un
mensaje de error en lugar de una página vacía.

#### Sesión (`sessionStorage`)

Al iniciar sesión se guarda el usuario logueado en la clave `nodo-usuario`:

```json
{ "nombre": "Ana", "apellido": "Pérez", "email": "ana@mail.com" }
```

Si el email se registró antes, el nombre sale del registro (guardado en
`localStorage`, clave `nodo-usuarios`, **sin la contraseña**); si no, sale de
la parte del email antes de la @. Con sesión, el navbar saluda al usuario y
muestra "Cerrar sesión"; sin sesión muestra "Ingresar" y "Crear cuenta".

#### Carrito (`localStorage`)

Cada producto que se agrega se guarda en la clave `nodo-carrito`:

```json
[
  { "id": 1, "nombre": "Notebook 14\" i5", "precio": 780000,
    "imagen": "img/notebook-14.webp", "alt": "…", "cantidad": 2 }
]
```

- **Card:** el contador elige de 1 a 10 unidades y "Agregar al carrito" las
  suma. Si el producto ya estaba, se acumula la cantidad (máximo 10).
- **Navbar:** el link al carrito muestra cuántas unidades hay, y se actualiza
  al agregar productos, incluso desde otra pestaña.
- **Página del carrito:** lista cada producto con foto, precio unitario,
  cantidad editable, subtotal y botón para eliminarlo. El resumen muestra el
  total, "Finalizar compra" y "Vaciar carrito".
- **Finalizar compra:** sin sesión lleva al login y, al ingresar, vuelve al
  carrito. Con sesión vacía el carrito y muestra un mensaje de gracias.

#### Consignas cumplidas

- **Estructura JSON:** `data/productos.json`.
- **fetch:** `js/services/productos.js`.
- **Cards por categoría:** se completan con los datos del JSON.
- **Home con productos:** 3 productos por cada una de las 4 categorías.
- **Usuario en `sessionStorage`:** nombre, apellido y email.
- **Carrito en `localStorage`:** un array con cada producto y su cantidad.
- **Página del carrito:** muestra los productos guardados.
- **Opcional, eliminar productos:** botón por producto y "Vaciar carrito".

#### Decisiones

- **El carrito no pide sesión:** como en cualquier tienda, se arma sin
  loguearse y el login se pide al pagar.
- **El carrito guarda una copia de los datos:** nombre, precio e imagen quedan
  en `localStorage`, así la página del carrito no depende del `fetch`.
- **Sin contraseñas guardadas:** sin servidor no hay forma segura de
  guardarlas, así que el login sigue siendo simulado.
- **El email del registro no pasa por la URL:** el login lo recibe por
  `sessionStorage` para que no quede en el historial.

## Créditos

Las fotos de productos provienen de [Unsplash](https://unsplash.com) y se usan
bajo la [Unsplash License](https://unsplash.com/license), que permite su uso
gratuito, incluso comercial, sin requerir atribución. Están descargadas en
`img/` para que el sitio funcione sin depender de servicios externos.

Las fuentes Inter y Space Grotesk se usan bajo la
[SIL Open Font License](https://openfontlicense.org).
