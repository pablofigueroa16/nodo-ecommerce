// Configuración de Astro.
// - build.format "file": cada página se genera como un .html (pages/login.html),
//   igual que antes, así las rutas relativas del JS siguen funcionando.
// - base: el sitio se publica en GitHub Pages dentro de /nodo-ecommerce/.
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://pablofigueroa16.github.io",
  base: "/nodo-ecommerce",
  build: {
    format: "file"
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
