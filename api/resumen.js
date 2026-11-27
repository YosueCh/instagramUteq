// Vista generada del lado del servidor (Vercel Serverless Function).
// Consulta Supabase y devuelve HTML ya renderizado.
const SUPABASE_URL = "https://xscpourbjwprvvtrlqog.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzY3BvdXJiandwcnZ2dHJscW9nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3MDcyMzIsImV4cCI6MjEwODI4MzIzMn0.6hh5Nom86yg7ytf7iYeygiZjA0xlCHUTIUP9OfVuHKo";

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

module.exports = async (req, res) => {
  let posts = [];
  let error = "";
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/posts?select=*&order=id.desc&limit=10`, {
      headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY },
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    posts = await r.json();
  } catch (e) {
    error = e.message;
  }
  const items = posts
    .map((p) => `<li><b>${esc(p.title)}</b> &mdash; ${esc(p.location)}</li>`)
    .join("");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate");
  res.status(200).send(`<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Resumen | UTEQGram</title>
<style>body{font-family:Roboto,Arial,sans-serif;max-width:700px;margin:0 auto;padding:16px}
header{background:#3f51b5;color:#fff;padding:12px 16px;margin:-16px -16px 16px}a{color:#3f51b5}</style></head>
<body><header><b>UTEQGram</b> &middot; Resumen generado en el servidor</header>
<p>Generado: ${new Date().toISOString()} &middot; Publicaciones mostradas: ${posts.length}</p>
${error ? `<p>No se pudo consultar la base de datos (${esc(error)}).</p>` : `<ul>${items}</ul>`}
<p><a href="/">Volver al Feed</a></p></body></html>`);
};
