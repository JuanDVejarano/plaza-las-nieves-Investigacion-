# Plaza de Mercado Las Nieves · Mapa de hallazgos + recorrido 360°

Proyecto en **React + Vite**. Los rostros de las personas están difuminados en todas las fotos y panorámicas.

## Usarlo

```bash
npm install      # solo la primera vez
npm run dev      # abre http://localhost:5173
npm run build    # genera la carpeta dist/ lista para publicar
npm run preview  # prueba la versión de dist/
```

## Páginas (rutas)
- `#/` — plano con 20 hallazgos, filtros por eje y tipo, panel con fotos y análisis.
- `#/recorrido` — recorrido 360° (4 videos). Enlace directo a un punto:
  `#/recorrido?v=v3&t=40&yaw=36&pitch=-16`.

## Estructura
```
src/
  data.js                  ← TODO el contenido: textos, puntos, fotos, recorrido
  plano.js                 ← forma del plano (aproximada)
  util.js                  ← colores de ejes, tipos, ayudas
  components/
    Mapa.jsx               ← página principal (plano + panel + tarjetas)
    PanelPunto.jsx         ← detalle de un hallazgo
    Pin.jsx                ← marcador del plano
    PlanoBase.jsx          ← dibujo SVG del plano
    Recorrido.jsx          ← visor 360 (Pannellum)
    MiniMapa.jsx           ← minimapa del recorrido
public/
  photos/                  ← doc-* = fotos del Registro; el resto, capturas del video 360
  recorrido/v1..v4/        ← panorámicas 360 (nombre = segundo del video)
```

Para ubicar un punto nuevo: abre `http://localhost:5173/?edit`, haz clic en el plano y pega `x, y` en `data.js`.

## Publicar gratis
- **Netlify**: `npm run build` y arrastra la carpeta `dist/` a https://app.netlify.com/drop
- **GitHub Pages**: sube el proyecto a un repositorio y publica `dist/` (rutas relativas ya configuradas).

## Privacidad
Los rostros se detectaron automáticamente (modelo YuNet de OpenCV) y se difuminaron; en las
panorámicas también se difumina la parte de abajo, donde aparece quien sostiene la cámara.
La detección automática puede fallar: revisen las imágenes antes de publicar.
