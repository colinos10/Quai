// Relais optionnel (Cloudflare Workers, gratuit) — seulement si le navigateur
// bloque les appels directs à PRIM (erreur réseau / CORS).
// Dans Quai > Réglages > Adresse de l'API, mets : https://<ton-worker>.workers.dev
const UPSTREAM = 'https://prim.iledefrance-mobilites.fr/marketplace/v2/navitia';

export default {
  async fetch(req) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'apikey, Accept',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'GET') return new Response('GET only', { status: 405, headers: cors });
    const u = new URL(req.url);
    const r = await fetch(UPSTREAM + u.pathname + u.search, {
      headers: { apikey: req.headers.get('apikey') || '', Accept: 'application/json' },
    });
    const h = new Headers(r.headers);
    for (const [k, v] of Object.entries(cors)) h.set(k, v);
    return new Response(r.body, { status: r.status, headers: h });
  },
};
