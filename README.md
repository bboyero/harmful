# HARMFUL

Port 1:1 a JavaScript/navegador del juego **HARMFUL** (DOS, 1997 — C + DJGPP).
Sin dependencias ni build: `web/` es el juego completo, servido tal cual.

El código original y las herramientas de la época viven en un repositorio
**privado**. Este repo contiene solo el port, publicado en
**https://bboyero.github.io/harmful/**.

## Jugar

En línea: https://bboyero.github.io/harmful/ (se despliega solo desde la rama
`juego` con la carpeta `web/`).

En local (los `fetch` y los ES modules no funcionan con `file://`):

```bash
python -m http.server 8000 --directory web
```

y abrir `http://localhost:8000/` (Chrome o Firefox).

## Controles

### Menús

| Tecla | Acción |
|---|---|
| ↑ / ↓ | Cambiar de opción |
| Enter | Elegir |
| ESC | Salir |
| Cualquier tecla | Acelerar el texto de la intro (ABC) |

En táctil se elige la opción tocando su fila directamente (el tap equivale a
Enter). El menú usa solo el arte original: sin etiquetas superpuestas.

### En partida

| Tecla | Acción |
|---|---|
| ← → ↑ ↓ | Moverse (8 direcciones, estilo Jet Set Willy) |
| Espacio | Disparar |
| 0 (numérico) | Lanzar poción |
| F1 | Alternar el marcador (HUD) |
| ESC | Salir de la partida |

En pantallas táctiles aparecen la cruceta a la izquierda y los botones
DISPARO (●) y POCIÓN (P) a la derecha (o con `?touch=1` en PC).

### Parámetros de URL

| Parámetro | Efecto |
|---|---|
| `?mapa=N` | Empezar en el nivel N (por defecto 1) |
| `?touch=1` | Forzar controles táctiles en PC |
| `?grabar=1` | Grabadora de depuración: captura la salida de audio en un WAV; `__grabarFin()` en consola devuelve el resultado en base64 (se usa con Chrome headless desde `tools/cdp-audio.mjs`) |

## Menús y pantallas

Como en `main()` del C: créditos (OVERFLOW → HARMFUL → BICHO) → suena el
`trampa` → menú principal (`MENU1.DAC` con cursor animado):

- **NUEVA PARTIDA** — intro (arte propio + el texto ABC del original letra a
  letra) y al nivel 1.
- **MODO DE JUEGO** — la opción «2 JUGADORES» del original era un case muerto
  en el C; aquí abre la pantalla de modo: **NORMAL** (niveles 1–15 en orden) o
  **ALEATORIO** (los 15 barajados, cada uno una vez). Se guarda en
  `localStorage` y persiste entre sesiones (también en la app Android).
- **AYUDA** — pantalla de ayuda del original.
- **SALIR** — pantalla de copyright propia (en el C terminaba el programa).

Al acabar la partida: **GAME OVER** (ahogamiento) o **FIN** (al salir con ESC),
ambos con arte propio, fundido a gris y la risa del original. Se vuelve al
menú con Enter o tap.

## Sonido

Los 17 samples de `SONIDO.DAT` (PCM 8-bit sin signo a 8 kHz) se reproducen con
WebAudio y la misma semántica que el Sound Blaster original: monofónico, un
sonido nuevo corta al anterior. Los navegadores bloquean el audio hasta el
primer gesto del usuario: pulsa cualquier tecla o haz clic para desbloquearlo.

Música de fondo en los menús (`assets/musica.mp3`, añadida en el port; el
original solo tocaba el sample `trampa` al volver al menú). Se para al entrar
en partida.

## Android y PWA

- **PWA instalable**: con el juego servido, Chrome/Edge en Android ofrecen
  «Añadir a pantalla de inicio» — se instala a pantalla completa en apaisado y
  funciona sin conexión (service worker con caché versionada: **subir la
  versión en `web/sw.js` siempre que cambie cualquier archivo de `web/`**).
- **Vibración nativa** en los golpes y en los menús.
- **APK/AAB para Play Store**: proyecto Capacitor en `../android-cap/` (appId
  `com.boyero.harmful`, `webDir: ../web`), fuera de este repo. Compilar con
  Android Studio: Build → Generate Signed Bundle/APK.

## Estructura

- `web/` — el juego: `index.html`, `js/` (main, menu, juego, enemigos,
  sonido, entrada, entrada-tactil, render, paleta…), `assets/` (mapas,
  sprites, fuentes, DACs de menú, SONIDO.DAT, música), `sw.js` y el manifest.
- `tools/` — herramientas de captura:
  - `cdp-audio.mjs` — Chrome headless que graba el audio del port
    (`?grabar=1`) sin altavoces.
  - `capturar-dosbox.ps1` + `dosbox-run-capture.conf` — captura del original
    en DOSBox (pendiente: el foco de la ventana SDL).
- `capture/` — WAVs de las capturas (no se suben al repo).

## Desviaciones conocidas respecto al original

- El juego corre a paso fijo de 18,2065 Hz (como el PIT de DOS) y se renderiza
  a 60 fps.
- Los niveles se cargan en decimal (el original usaba `MAPA.%x` en hex, lo que
  hacía inalcanzables los niveles 10–15).
- RNG con `Math.random()` (el original no hacía `srand`).
- Flood-fill de puertas/trampas iterativo (mismo resultado, sin riesgo de
  stack overflow).
- Sin el desbordamiento benigno del slot de enemigo 299.
- La transición `black_hole` del menú (rotación de paleta) se eliminó: la
  transición es inmediata.
- Los flashes de poción/mina duran 20 ms vía `setTimeout` (en el C bloqueaban
  con `delay(20)`).
- El `trampa` del menú se toca a 8 kHz como el resto de samples; el original
  lo tocaba a **13000 Hz** (`sb_set_sample_rate(13000)` en `main()`).
- Arte propio en las pantallas de intro, modo, copyright, game over y fin (el
  original no tenía pantallas de game over/fin como tales).
