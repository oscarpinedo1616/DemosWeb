# OBRA — Catálogo de webs premium

Un catálogo para vender plantillas web, con 6 demos completas en un estilo de web premiada.

```
showcase/
├── index.html, hub.css, hub.js   ← EL CATÁLOGO (tu web de venta)
├── img/                          ← capturas de cada demo para el catálogo
├── shared/
│   ├── core.js / core.css        ← motor común: scroll suave, cursor, animaciones
│   └── badge.js                  ← barra flotante "← Catálogo · Quiero esta web"
└── demos/
    ├── bruma/    Restaurante            (WebGL, menú en directo, selector de ambiente)
    ├── altura/   Inmobiliaria           (filtros animados, calculadora de hipoteca)
    ├── pulso/    Gimnasio               (aforo en directo, horario con reservas)
    ├── serena/   Clínica estética / spa (diagnóstico interactivo, carrusel arrastrable)
    ├── nocta/    Moda / tienda online   (carrito funcional, cambio de color)
    └── marea/    Hotel boutique         (transición WebGL, buscador, puesta de sol)
```

## Cómo verlo
Ábrelo con un servidor local (no con doble clic):
- **VS Code** → extensión *Live Server* → clic derecho en `index.html` → *Open with Live Server*
- o, con Python: `py -m http.server 8000` y abre http://localhost:8000

## Lo primero que debes cambiar
1. **Tu email y WhatsApp** → `hub.js`, al principio (`CONTACT`).
2. **El nombre "OBRA"** → busca "OBRA" en `index.html` (logo, título y pie) y `brand: "OBRA"` en `hub.js`.
3. **Precios** → en `hub.js` (`DEMOS`, campo `price`), en los planes de `index.html`
   y en cada demo (`data-price` de la línea de `badge.js`).

## Cómo añadir una demo nueva
1. Copia una carpeta de `demos/` y renómbrala.
2. Cambia textos, fotos (`img/`) y colores (variables `:root` de su `style.css`).
3. Añádela al array `DEMOS` de `hub.js` y pon una captura en `img/<id>.jpg` (alta, ~1000 px de ancho).

## Atributos de animación (shared/core.js)
`data-reveal="chars|words|fade|img|scrub"`, `data-parallax="0.15"`, `data-count="120"`,
`data-marquee`, `data-stagger`, `data-cursor="Texto"`, clase `magnetic`.

## Publicar
Sube la carpeta completa a Netlify (arrastrar y soltar), Vercel o cualquier hosting.

Fotos: Unsplash (licencia libre de uso comercial). Librerías: GSAP 3.12, Lenis 1.1, Three.js r160 (CDN).
