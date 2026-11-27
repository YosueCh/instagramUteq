# UTEQGram (PWA)

PWA tipo Instagram. Evaluación 2 – Aplicaciones Web Progresivas (UTEQ, IDGS15).

- **Pantallas:** Home/Feed (`/`), Ayuda (`/help/`), Resumen SSR (`/api/resumen`), Offline (`/offline.html`)
- **Vistas cliente/servidor:** tarjetas renderizadas en el navegador (`feed.js`); HTML renderizado en servidor (`api/resumen.js`, Vercel Function)
- **Datos:** remotos (Supabase REST), locales (IndexedDB + Cache Storage), offline (cola `sync-posts` + Background Sync)

## Ejecutar
```
npm install
npm start        # http://localhost:8080
```
## Desplegar
```
npx vercel --prod
```
Repositorio: https://github.com/YosueCh/instagramUteq  ·  URL publicada: https://instagram-ten-pearl.vercel.app  ·  Documento: `docs/Evaluacion2_Despliegue_UTEQGram.docx`
