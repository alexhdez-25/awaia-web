# AWAIA LLC — Sitio web

Sitio de una página en **HTML + CSS + JavaScript**, sin dependencias. Se adapta a móvil, tableta y ordenador.

## Verlo en tu ordenador
Con Node.js 18 o superior: `node server.js` y abre http://localhost:3000
(o, con Python: `cd public && python -m http.server 3000`).

## Estructura
```
public/            ← lo que se publica
  index.html       todo el texto del sitio
  css/styles.css   estilos (colores en :root, al inicio)
  js/main.js       menú móvil, animaciones y formulario
  assets/           logo original, vídeo de presentación, portada e iconos
.github/workflows/pages.yml   publicación automática en GitHub Pages
server.js          servidor local (solo para probar)
```

## Editar textos
Abre `public/index.html` (en GitHub: el lápiz ✏️), cambia el texto y pulsa **Commit changes**.
Si cambias el CSS o el JS, sube el número `?v=1` en `index.html` para que los navegadores carguen la versión nueva.

## Publicar en GitHub Pages
1. Crea un repositorio **público** y sube el contenido de esta carpeta (deben quedar `public/` y `.github/` en la raíz).
2. *Settings → Pages → Source:* **GitHub Actions**.
3. *Actions*: espera a que “Publicar sitio en GitHub Pages” termine en verde.
4. Dominio propio: *Settings → Pages → Custom domain* → `awaiallc.com`, y en el DNS del dominio:
   - 4 registros **A** `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - **CNAME** `www` → `TU-USUARIO.github.io`
   - No toques los registros **MX**/**TXT** del correo.
5. Marca **Enforce HTTPS** cuando GitHub lo permita.

## Formulario
GitHub Pages no tiene servidor: el formulario abre el correo del visitante con el mensaje ya escrito, dirigido a info@awaiallc.com.
