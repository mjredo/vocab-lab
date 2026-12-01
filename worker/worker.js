// Vocab Lab — progress sync (Cloudflare Worker + KV). Same pattern as avi-math-sync.
// Bind a KV namespace to this Worker with the variable name VOCAB.
// GET /c/progress            -> [{id, data}]   one doc per student+unit, e.g. "Avi_u7"
// GET /c/units               -> [{id, data}]   one doc per unit, id "u8", data {unit, name, words:[...]}
// PUT /d/<col>/<id>          body = JSON doc  (from the site's origin, or with header X-Admin-Key = env.ADMIN_KEY)
//                            progress docs carry updatedAt; stale writes get 409
// DELETE /d/<col>/<id>
const ORIGINS = ["https://mjredo.github.io"];
const COLS = new Set(["progress", "units"]);
const MAX = 400_000;

function cors(origin) {
  const ok = ORIGINS.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : ORIGINS[0],
    "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Admin-Key",
    "Vary": "Origin",
  };
}
const json = (body, status, h) =>
  new Response(JSON.stringify(body), { status, headers: { ...h, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const okId = id => /^[\w.-]{1,80}$/.test(id);

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const h = cors(origin);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    const parts = new URL(req.url).pathname.split("/").filter(Boolean);
    const admin = !!env.ADMIN_KEY && req.headers.get("X-Admin-Key") === env.ADMIN_KEY;
    const fromSite = ORIGINS.includes(origin) || admin;

    if (parts[0] === "c" && req.method === "GET" && COLS.has(parts[1])) {
      const out = [];
      let cursor;
      do {
        const page = await env.VOCAB.list({ prefix: parts[1] + "/", cursor });
        for (const k of page.keys) {
          const v = await env.VOCAB.get(k.name, "json");
          if (v) out.push({ id: k.name.slice(parts[1].length + 1), data: v });
        }
        cursor = page.list_complete ? null : page.cursor;
      } while (cursor);
      return json(out, 200, h);
    }
    if (parts[0] === "d" && COLS.has(parts[1]) && parts[2]) {
      const id = decodeURIComponent(parts[2]);
      if (!okId(id)) return json({ error: "id" }, 400, h);
      if (!fromSite) return json({ error: "origin" }, 403, h);
      const key = parts[1] + "/" + id;
      if (req.method === "DELETE") { if (parts[1] === "units" && !admin) return json({ error: "admin key required" }, 403, h); await env.VOCAB.delete(key); return json({ ok: true }, 200, h); }
      if (req.method === "PUT") {
        const text = await req.text();
        if (text.length > MAX) return json({ error: "too large" }, 413, h);
        let doc;
        try { doc = JSON.parse(text); } catch { return json({ error: "json" }, 400, h); }
        if (parts[1] === "units") {
          if (!admin) return json({ error: "admin key required" }, 403, h);
          if (!Array.isArray(doc.words) || !doc.words.length) return json({ error: "words" }, 400, h);
        } else {
          const old = await env.VOCAB.get(key, "json");
          if (old && (old.updatedAt || 0) > (doc.updatedAt || 0)) return json({ ok: false, stale: true, current: old }, 409, h);
        }
        await env.VOCAB.put(key, JSON.stringify(doc));
        return json({ ok: true }, 200, h);
      }
    }
    if (req.method === "GET" && parts.length === 0) return json({ ok: true, service: "vocab sync", v: 2 }, 200, h);
    return json({ error: "not found" }, 404, h);
  },
};
