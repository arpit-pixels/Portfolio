// Counts visitors. No cookies, no IP kept. Only /hit comes here (_routes.json), every other file is served as before.
const BOT = /bot|crawl|spider|preview|headless|lighthouse|facebookexternalhit|slurp|curl|python|wget|embedly|monitor/i;
const clean = (v, n) => String(v ?? "").toLowerCase().replace(/[^\w./-]/g, "").slice(0, n);
export default {
  async fetch(req, env, ctx) {
    if (new URL(req.url).pathname !== "/hit") return env.ASSETS.fetch(req);
    const done = new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    const ua = req.headers.get("User-Agent") ?? "";
    if (req.method !== "POST" || !env.DB || !ua || BOT.test(ua)) return done;
    let b; try { const t = await req.text(); if (t.length > 400) return done; b = JSON.parse(t); } catch { return done; }
    const page = clean(b.p, 60); if (!/^\/(work\/[\w-]+)?$/.test(page)) return done;
    ctx.waitUntil(save(env.DB, page, clean(b.s, 60) || "direct", req, ua).catch((e) => console.log("hit", e.message)));
    return done;
  },
};
async function save(db, page, source, req, ua) {
  const now = new Date(), day = now.toISOString().slice(0, 10);
  // a new secret every day, yesterday's is thrown away: nobody can follow a person from one day to the next
  let row = await db.prepare("SELECT s FROM salt WHERE day = ?").bind(day).first();
  if (!row) {
    await db.batch([db.prepare("DELETE FROM salt WHERE day < ?").bind(day), db.prepare("INSERT OR IGNORE INTO salt VALUES (?, ?)").bind(day, crypto.randomUUID())]);
    row = await db.prepare("SELECT s FROM salt WHERE day = ?").bind(day).first();
  }
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(row.s + (req.headers.get("CF-Connecting-IP") ?? "") + ua));
  const who = [...new Uint8Array(h)].slice(0, 8).map((x) => x.toString(16).padStart(2, "0")).join("");
  await db.prepare("INSERT INTO visits VALUES (?, ?, ?, ?, ?, ?, ?)").bind(day, now.getUTCHours(), page, source, req.cf?.country ?? "", /mobi|android|iphone/i.test(ua) ? "phone" : "computer", who).run();
}
