# Calculadora de cotizaciones — Chatbots con IA

Calculadora web para generar cotizaciones de implementación de chatbots con IA. Las reglas de negocio (precios, IVA, descuentos, mantenimiento) viven en `CLAUDE.md` y se reflejan en `pricing.js`.

## Stack

HTML + CSS + JavaScript vanilla. Sin build, sin dependencias en `node_modules`. Tipografía cargada por CDN (Google Fonts: Instrument Serif, Inter Tight, JetBrains Mono).

## Estructura

```
calculadora/
├── CLAUDE.md      Reglas de negocio (fuente de verdad)
├── index.html     Marca y estructura
├── styles.css     Sistema de diseño + impresión
├── pricing.js     Constantes y función calcularCotizacion()
├── app.js         Render reactivo + microinteracciones
└── README.md
```

## Correr en local

Abrir `index.html` directamente en el navegador funciona. Si tu navegador bloquea algo por usar `file://`, sirve la carpeta con cualquier servidor estático:

```powershell
# Con Python
python -m http.server 8080
# Con Node (si tienes npx)
npx serve .
```

Luego visita `http://localhost:8080`.

## Imprimir / Guardar PDF

Botón **Imprimir / Guardar PDF** en la cotización. Dispara `window.print()`. La hoja de estilos tiene un bloque `@media print` que oculta el formulario, el ticker y los controles, y deja solo la cotización lista para A4.

## Desplegar a GitHub Pages

1. Crea un repositorio en GitHub (público).
2. Desde esta carpeta:
   ```powershell
   git init
   git add .
   git commit -m "init: calculadora de cotizaciones"
   git branch -M main
   git remote add origin https://github.com/<tu-usuario>/<tu-repo>.git
   git push -u origin main
   ```
3. En GitHub: **Settings → Pages → Build and deployment**.
4. Source: `Deploy from a branch`, Branch: `main`, Folder: `/ (root)`. Guardar.
5. La URL pública queda en `https://<tu-usuario>.github.io/<tu-repo>/` (puede tardar 1–2 minutos en publicarse).

No requiere Actions ni configuración adicional al ser un sitio estático.

## Actualizar precios o extras

1. Edita las constantes al inicio de `pricing.js` (tabla `PRECIOS_BASE`, lista `EXTRAS`, `IVA`, `DESCUENTO_EXTRAS`, etc.).
2. Refleja el cambio en `CLAUDE.md` para mantener la fuente de verdad alineada.
3. Recarga `index.html` — no hay paso de build.
