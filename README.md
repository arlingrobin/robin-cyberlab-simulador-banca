# ROBIN CYBERLAB — Simulador educativo de banca

Sitio estático de concientización sobre **phishing** para la **Cooperativa San Martín de Porres**.
Reproduce de forma controlada la experiencia de un acceso bancario para enseñar a reconocer la
suplantación de páginas, verificar dominios y proteger credenciales.

> **ENTORNO DE SIMULACIÓN – NO ES EL PORTAL TRANSACCIONAL OFICIAL**
>
> Esta maqueta no forma parte del portal oficial, no autentica personas y no captura, envía ni
> almacena datos. Los campos de usuario y contraseña son elementos visuales bloqueados.

---

## 1. Objetivo

El objetivo es que cada funcionario o asociado viva la experiencia de una página falsa en un
entorno seguro y, al finalizar, comprenda:

- qué es el phishing y cómo se manipula a la víctima;
- cómo se puede suplantar visualmente una página institucional;
- cómo identificar dominios sospechosos;
- por qué nunca se comparten credenciales;
- cómo reportar un intento real al área de Seguridad de la Información.

Flujo principal: **portada del simulador → botón “Ingresar (demostración)” → guía educativa**.
La guía incluye una autoevaluación de dominios que se ejecuta únicamente en memoria.

---

## 2. Garantías de seguridad y privacidad

El proyecto se construyó con una restricción explícita: **no debe ser posible capturar datos
reales**. Estas son las medidas implementadas:

| Riesgo | Medida aplicada |
| --- | --- |
| Captura de credenciales | Los campos son `<div role="textbox" aria-disabled="true">`, no `<input>`. No reciben texto ni abren el teclado del dispositivo. |
| Envío de formularios | No existe ningún elemento `<form>`, ni atributos `action`, ni botones de envío. |
| Almacenamiento | No se usa `localStorage`, `sessionStorage`, `indexedDB` ni cookies. El resultado del ejercicio vive solo en memoria. |
| Seguimiento | No hay analítica, píxeles, cookies de terceros ni registros de actividad. |
| Comunicación externa | CSP con `connect-src 'none'` y `form-action 'none'`; no se usa `fetch`, XHR, WebSocket ni `sendBeacon`. |
| Captura de teclado | No se registran eventos `keydown`, `keypress` ni `keyup`. El teclado virtual es decorativo y sus teclas son `<span>` sin eventos. |
| Fuga por referrer | Meta `referrer` con valor `no-referrer`. |
| Indexación accidental | Meta `robots` con `noindex, nofollow`. |
| Dependencias externas | Sin fuentes, scripts, imágenes ni CDN externos. Todo es local. |

> La CSP bloquea scripts y estilos en línea. Si editas el proyecto, **no agregues** manejadores
> `onclick`, bloques `<style>` ni `<script>` embebidos: no se ejecutarán.

### Auditoría rápida

Ejecuta estas búsquedas desde la raíz del proyecto (PowerShell):

```powershell
# Solo deben aparecer los comentarios de cabecera de js/simulation.js (líneas 6 y 7),
# que documentan justamente la ausencia de estos mecanismos.
Select-String -Path index.html, css\styles.css, js\simulation.js -Pattern `
  'localStorage|sessionStorage|document\.cookie|indexedDB|fetch\(|XMLHttpRequest|WebSocket|sendBeacon|keydown|keypress|keyup|<form|action='

# Debe devolver vacío: recursos cargados desde dominios externos.
Select-String -Path index.html, css\styles.css, js\simulation.js -Pattern `
  '(src|href)="https?://'

# Debe devolver vacío: formularios y campos de entrada reales.
Select-String -Path index.html -Pattern '<input|<form|<textarea'
```

Los dominios que aparecen como texto en la guía y en la autoevaluación son ejemplos educativos.
Los terminados en `.example` están reservados por la IANA y no son sitios reales.

---

## 3. Estructura del proyecto

```text
robin-cyberlab-simulador-banca/
├─ index.html                  # Estructura de las dos vistas, diálogos y sprite de iconos
├─ css/
│  └─ styles.css               # Tokens, componentes, responsive, movimiento reducido e impresión
├─ js/
│  └─ simulation.js            # Navegación por hash, teclado visual, diálogos y autoevaluación
├─ assets/
│  └─ images/
│     ├─ robin-shield.svg      # Emblema de la marca
│     ├─ favicon.svg           # Icono de pestaña
│     └─ phishing-hook.svg     # Ilustración de la pantalla educativa
├─ robots.txt                  # Política de no indexación para el entorno educativo
├─ .nojekyll                   # Evita el procesamiento de Jekyll en GitHub Pages
└─ README.md
```

No hay dependencias, gestor de paquetes, compilación ni servidor de aplicaciones.

---

## 4. Ejecución local

El sitio funciona abriendo `index.html`, pero se recomienda servirlo por HTTP para probar la CSP,
la navegación y la impresión en condiciones reales.

### Opción A — Python (incluido en la mayoría de sistemas)

```powershell
cd robin-cyberlab-simulador-banca
python -m http.server 8080
```

Abre <http://localhost:8080>.

### Opción B — Node.js

```powershell
npx serve .
```

### Opción C — Extensión de VS Code

Usa **Live Server** sobre `index.html`.

> Evita abrir el archivo con `file://` si quieres comprobar el comportamiento exacto de la CSP.

---

## 5. Cómo probar

Checklist manual sugerido antes de publicar:

1. **Vista inicial:** se muestra el simulador; la guía está oculta.
2. **Aviso permanente:** “ENTORNO DE SIMULACIÓN – NO ES EL PORTAL TRANSACCIONAL OFICIAL” es visible en todo momento.
3. **Campos bloqueados:** usuario y contraseña no reciben foco de escritura ni texto; el teclado del dispositivo no aparece al pulsarlos.
4. **Teclado virtual:** el botón muestra/oculta la ilustración y actualiza `aria-expanded`.
5. **Demostración:** “Ingresar (demostración)” lleva a `#capacitacion` y muestra el mensaje exacto **“¡HAS PARTICIPADO EN UNA SIMULACIÓN DE PHISHING!”**.
6. **Navegación:** los enlaces internos, el botón Atrás/Adelante y las recargas profundas (`#reporte`, `#dominios`, etc.) mantienen la vista correcta.
7. **Diálogos:** Ayuda, Registro, Contáctenos y Aviso de seguridad abren y cierran con el botón, `Escape` y clic en el fondo.
8. **Autoevaluación:** respuestas correctas `1 = sospechoso`, `2 = seguro`, `3 = sospechoso`; el resultado se actualiza y “Reiniciar ejercicio” limpia todo.
9. **Impresión:** “Imprimir o guardar en PDF” genera la guía sin cabecera, menús ni botones.
10. **Responsive:** prueba a 1180 px, 1080 px, 900 px, 720 px, 520 px, 390 px y 320 px de ancho; no debe haber desplazamiento horizontal.
11. **Accesibilidad:** recorre todo con `Tab`, verifica foco visible, textos alternativos y orden de lectura.
12. **Red y almacenamiento:** en DevTools → Network no deben aparecer solicitudes externas; en Application no debe haber cookies ni almacenamiento local.

### Resultado de auditoría de referencia

En Chromium (Lighthouse) las dos vistas obtienen:

| Categoría | Simulador (`#inicio`) | Guía (`#capacitacion`) |
| --- | --- | --- |
| Accesibilidad | 100 | 100 |
| Buenas prácticas | 100 | 100 |
| SEO | 83 | 83 |

El valor de SEO es intencional: el sitio declara `noindex, nofollow`, publica un `robots.txt`
con `Disallow: /` y usa una CSP con `connect-src 'none'`. Lighthouse intenta descargar
`robots.txt` desde el contexto de la página y su propia comprobación queda bloqueada por la CSP;
el archivo sí existe y es válido para los rastreadores. Durante esa auditoría pueden aparecer
mensajes de CSP sobre `robots.txt`: provienen de Lighthouse, no del sitio. Una carga normal de la
página no genera errores en consola ni solicitudes externas.

### Comprobación automática de contenido

```powershell
Select-String -Path index.html -Pattern '¡HAS PARTICIPADO EN UNA SIMULACIÓN DE PHISHING!'
Select-String -Path index.html -Pattern 'ENTORNO DE SIMULACIÓN'
```

---

## 6. Publicación en GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo, `robin-cyberlab-simulador-banca`).
2. Inicializa git y sube el contenido desde la raíz del proyecto:

   ```powershell
   git init
   git add .
   git commit -m "Simulador educativo de phishing - Robin CyberLab"
   git branch -M main
   git remote add origin https://github.com/<usuario>/<repositorio>.git
   git push -u origin main
   ```

3. En GitHub ve a **Settings → Pages**.
4. En **Build and deployment**, elige **Deploy from a branch**.
5. Selecciona la rama **main** y la carpeta **/ (root)**. Guarda.
6. Espera la publicación y abre `https://<usuario>.github.io/<repositorio>/`.

Notas importantes:

- El archivo `.nojekyll` ya está incluido. Evita que GitHub procese el sitio con Jekyll y
  conserva rutas con guiones bajos o carpetas que Jekyll ignoraría.
- Todas las rutas son relativas (`css/styles.css`, `assets/images/...`), por lo que funcionan
  igual en la raíz de un dominio o en una subcarpeta de proyecto.
- No se necesita `base href`, variables de entorno ni paso de compilación.
- GitHub Pages publica el sitio de forma pública aunque el repositorio sea privado (según el plan).
  Antes de publicar, confirma que la institución autoriza su difusión y que no se incluyen datos
  internos. La meta `noindex` reduce la indexación, pero no impide el acceso directo por URL.
- Si usas un dominio propio, agrega un archivo `CNAME` con el dominio y configura el DNS según la
  documentación de GitHub.

---

## 7. Personalización

- **Colores y tipografía:** variables CSS en `:root` dentro de `css/styles.css`.
- **Textos e institucionalidad:** encabezado, pie y guía en `index.html`.
- **Canales de reporte:** los diálogos describen el canal oficial de forma genérica. Si la
  Cooperativa autoriza publicar correos o teléfonos internos, agrégalos solo en el diálogo de
  contacto y en la sección de reporte.
- **Nuevas preguntas del ejercicio:** cada `.quiz-item` usa `data-correct="safe|suspicious"` y
  contiene dos botones con `data-choice`. La lógica es genérica y no requiere cambios en JS.
- **Imágenes:** reemplaza los SVG manteniendo los nombres o actualiza las referencias en `index.html`.

---

## 8. Accesibilidad y compatibilidad

- HTML semántico con landmarks, enlace “Saltar al contenido” y encabezados jerárquicos.
- Foco visible de alto contraste y foco gestionado al cambiar de vista o de sección.
- Diálogos nativos `<dialog>` con cierre por `Escape` y trampa de foco del navegador.
- Mensajes de estado con `aria-live` para la autoevaluación.
- Respeto por `prefers-reduced-motion`.
- Hoja de impresión dedicada para guardar la guía en PDF.
- Compatible con navegadores modernos (Chrome, Edge, Firefox y Safari actuales). Requiere
  soporte de `<dialog>`, `clamp()`, grid y variables CSS; en navegadores muy antiguos los
  diálogos se abren con el atributo `open` como respaldo visual.

---

## 9. Tecnologías

- HTML5
- CSS3 (Grid, Flexbox, variables, media queries, impresión)
- JavaScript Vanilla (ES5/ES6 básico, sin frameworks)
- SVG original para identidad e ilustración

---

## 10. Créditos y uso

Proyecto de **Robin CyberLab — Laboratorio de Seguridad de la Información y Ciberseguridad**,
elaborado para la **Cooperativa San Martín de Porres**.

Diseño inspirado en la composición visual general de portales bancarios institucionales. No
utiliza código, recursos, marcas registradas ni mecanismos de autenticación del portal original.

Uso educativo interno. No debe emplearse para recolectar datos, suplantar servicios reales ni
actividades distintas a la concientización autorizada.
