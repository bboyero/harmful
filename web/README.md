# HARMFUL — el juego (port JavaScript)

Esta carpeta es el juego completo: port 1:1 a JavaScript/Canvas del HARMFUL
(DOS, 1997 — C + DJGPP), sin dependencias ni build. Es lo que GitHub Pages
publica en https://bboyero.github.io/harmful/.

La documentación completa (controles, menús, sonido, desviaciones conocidas
respecto al original, Android/PWA y estructura del repo) está en el
[README.md de la raíz del repo](../README.md). Aquí solo lo específico de
esta carpeta:

## Ejecutar en local

Los `fetch` y los ES modules no funcionan con `file://`. Servir con:

```bash
python -m http.server 8000 --directory web
```

y abrir `http://localhost:8000/` (Chrome o Firefox).

## Parámetros de URL

| Parámetro | Efecto |
|---|---|
| `?mapa=N` | Empezar en el nivel N (por defecto 1) |
| `?touch=1` | Forzar controles táctiles en PC |
| `?grabar=1` | Grabar la salida de audio en un WAV de depuración (`__grabarFin()` en consola lo devuelve en base64) |

## ⚠️ Service worker — subir la versión SIEMPRE

`sw.js` usa caché versionada cache-first (`CACHE = 'harmful-vNN'`). Cada vez
que cambie **cualquier archivo de `web/`** hay que subir ese número y añadir
los archivos nuevos a `CORE`. Si no, los jugadores con la app instalada
seguirán viendo la versión anterior (o una mezcla rota: un `main.js` nuevo con
un `entrada-tactil.js` viejo falla con «does not provide an export named…»).
