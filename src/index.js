const PAGE_CSS = `body{font-family:sans-serif;max-width:480px;margin:30px auto;padding:0 16px}
a.btn{display:block;padding:12px;margin:8px 0;background:#0a7;color:#fff;text-decoration:none;border-radius:8px;text-align:center}`;

function html(body, status = 200) {
  return new Response(
    `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Likestays</title><style>${PAGE_CSS}</style></head><body>${body}</body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8" } }
  );
}

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

async function recordClick(env, request, hostId, type, propertyId = null) {
  try {
    const ip = request.headers.get("cf-connecting-ip") || "0";
    const ua = request.headers.get("user-agent") || "";
    const day = new Date().toISOString().slice(0, 10);
    const visitor = await sha256(`${ip}|${ua}|${day}|${hostId}`);
    await env.DB.prepare(
      "INSERT OR IGNORE INTO leads (host_id, property_id, type, visitor_hash, day) VALUES (?, ?, ?, ?, ?)"
    ).bind(hostId, propertyId, type, visitor, day).run();
  } catch (e) {
    // گنتی میں خرابی ہو تو بھی صفحہ چلتا رہے
  }
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const host = url.hostname;

      if (url.pathname === "/tg-test") {
        const r = await fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/sendMessage`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ chat_id: env.TG_CHAT, text: "Test OK" }),
        });
        return new Response("Telegram status: " + r.status);
      }

      if (host === "likestays.co" || host === "www.likestays.co") {
        return html("<h2>Likestays - Main Site</h2>");
      }

      const subdomain = host.replace(".likestays.co", "");
      const h = await env.DB.prepare(
        "SELECT id, name, phone, whatsapp, email, is_active FROM hosts WHERE subdomain = ?"
      ).bind(subdomain).first();

      if (!h) return html("<h2>Host not found</h2>", 404);
      if (h.is_active === 0) return html("<h2>عارضی طور پر دستیاب نہیں</h2>", 503);

      const m = url.pathname.match(/^\/go\/([a-z0-9_-]+)$/);
      if (m) {
        const type = m[1];
        let target = null;

        if (type === "whatsapp" && h.whatsapp) target = `https://wa.me/${h.whatsapp}`;
        else if (type === "phone" && h.phone) target = `tel:${h.phone}`;
        else if (type === "email" && h.email) target = `mailto:${h.email}`;
        else if (type === "location") {
          const pid = url.searchParams.get("p");
          const p = pid ? await env.DB.prepare(
            "SELECT city FROM properties WHERE id = ? AND host_id = ?"
          ).bind(pid, h.id).first() : null;
          target = `https://www.google.com/maps/search/${encodeURIComponent(p ? p.city : h.name)}`;
        } else {
          const l = await env.DB.prepare(
            "SELECT url FROM host_links WHERE host_id = ? AND label = ?"
          ).bind(h.id, type).first();
          if (l) target = l.url;
        }

        if (!target) return html("<h2>Link not found</h2>", 404);
        await recordClick(env, request, h.id, type, url.searchParams.get("p"));
        return new Response(null, { status: 302, headers: { location: target } });
      }

      await recordClick(env, request, h.id, "view");
      return html(`<h2>${h.name}</h2>
<a class="btn" href="/go/whatsapp">WhatsApp</a>
<a class="btn" href="/go/phone">Call</a>
<a class="btn" href="/go/email">Email</a>
<a class="btn" href="/go/location">Location</a>`);
    } catch (e) {
      return new Response("Error: " + e.message, { status: 500 });
    }
  },
};
