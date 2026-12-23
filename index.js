// =====================================================
//  index.js — راؤٹر، ایڈمن، سیٹ اپ، ٹیلیگرام
//  یوزر والی سائیڈ public.js میں ہے
// =====================================================
import { esc, num, slugify, go, pk, lines, ymd, MAIN, shell, THEMES, propSlug, recordClick, reportPage, homePage, propPage } from "./public.js";
import { admin } from "./admin.js";

// ---------- سیٹ اپ (ایک بار کھولیں، بار بار بھی محفوظ) ----------
const HOSTC = ["is_active INTEGER DEFAULT 1", "billing_day INTEGER DEFAULT 1", "monthly_fee INTEGER DEFAULT 0", "price_per_lead INTEGER DEFAULT 0", "last_paid_at TEXT", "report_token TEXT", "city TEXT", "about TEXT", "seo_title TEXT", "seo_description TEXT", "theme TEXT DEFAULT 'rihaesh'", "default_currency TEXT DEFAULT 'PKR'", "default_lang TEXT DEFAULT 'en'", "seo_keywords TEXT", "og_image TEXT", "logo_url TEXT", "hero_image TEXT", "hero_title TEXT", "brand_color TEXT", "faq TEXT", "footer_text TEXT", "google_verify TEXT", "noindex INTEGER DEFAULT 0"];
const PROPC = ["bedrooms INTEGER", "amenities TEXT", "location_url TEXT", "seo_title TEXT", "seo_description TEXT", "is_active INTEGER DEFAULT 1", "category TEXT", "bathrooms INTEGER", "max_guests INTEGER", "hourly_enabled INTEGER DEFAULT 0", "price_hourly INTEGER", "deal_percent INTEGER", "deal_ends_at TEXT", "weekly_discount INTEGER", "monthly_discount INTEGER", "checkin_time TEXT", "self_checkin INTEGER DEFAULT 0", "video_url TEXT", "slug TEXT", "seo_keywords TEXT", "focus_keyword TEXT", "short_description TEXT", "address TEXT", "og_image TEXT", "faq TEXT", "nearby TEXT", "house_rules TEXT", "checkout_time TEXT", "cancellation TEXT", "h1 TEXT", "noindex INTEGER DEFAULT 0", "profile_pic TEXT", "cover_photo TEXT", "country TEXT", "lat REAL", "lng REAL", "place_name TEXT", "kitchens INTEGER", "lounges INTEGER", "sofa_beds INTEGER", "min_hours INTEGER", "self_checkin_type TEXT", "self_checkin_note TEXT", "extra_services TEXT", "rule_smoking INTEGER DEFAULT 0", "rule_pets INTEGER DEFAULT 0", "rule_parties INTEGER DEFAULT 0", "rule_shoots INTEGER DEFAULT 0", "nearby_keywords TEXT", "cx_offer_hours INTEGER", "cx_offer_refund INTEGER", "cx_hourly_hours INTEGER", "cx_hourly_refund INTEGER", "cx_daily_hours INTEGER", "cx_daily_refund INTEGER", "contact_name TEXT", "contact_email TEXT", "contact_phone TEXT", "contact_whatsapp TEXT", "extra_link TEXT", "secondary_keywords TEXT", "lsi_keywords TEXT", "search_intent TEXT", "intent_note TEXT", "sections TEXT", "related_ids TEXT", "internal_links TEXT", "external_links TEXT", "schema_type TEXT", "custom_schema TEXT", "rating_value REAL", "rating_count INTEGER", "canonical_url TEXT", "nofollow INTEGER DEFAULT 0", "og_title TEXT", "og_description TEXT", "video_thumb TEXT", "video_title TEXT", "video_description TEXT"];
async function setup(env) {
  const sql = [
    "CREATE TABLE IF NOT EXISTS host_links (id INTEGER PRIMARY KEY AUTOINCREMENT, host_id INTEGER NOT NULL, label TEXT NOT NULL, url TEXT NOT NULL)",
    "ALTER TABLE leads ADD COLUMN day TEXT",
    ...HOSTC.map(c => "ALTER TABLE hosts ADD COLUMN " + c),
    ...PROPC.map(c => "ALTER TABLE properties ADD COLUMN " + c),
    "DROP INDEX IF EXISTS uniq_click",
    "CREATE UNIQUE INDEX IF NOT EXISTS uniq_click ON leads(host_id, type, visitor_hash, day, IFNULL(property_id, 0))",
    "UPDATE hosts SET report_token = lower(hex(randomblob(16))) WHERE report_token IS NULL OR report_token = ''",
  ];
  const out = [];
  for (const q of sql) {
    try { await env.DB.prepare(q).run(); out.push("OK    " + q.slice(0, 70)); }
    catch (e) { out.push("SKIP  " + q.slice(0, 70) + "  (" + String(e.message).slice(0, 50) + ")"); }
  }
  return new Response(out.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}

// ---------- ٹیلیگرام ----------
async function tg(env, method, payload) {
  return fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
}
function periodFor() {
  const t = new Date(), end = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate())), st = new Date(end);
  st.setUTCMonth(st.getUTCMonth() - 1);
  return { start: ymd(st), end: ymd(end) };
}
async function buildReport(env, h, start, end) {
  const { results } = await env.DB.prepare("SELECT type, COUNT(*) AS c FROM leads WHERE host_id = ? AND day > ? AND day <= ? GROUP BY type").bind(h.id, start, end).all();
  const c = {}; for (const r of results) c[r.type] = r.c;
  const billable = (c.whatsapp || 0) + (c.phone || 0) + (c.email || 0);
  const amount = (h.monthly_fee || 0) + billable * (h.price_per_lead || 0);
  const extra = Object.keys(c).filter(k => !["view", "whatsapp", "phone", "email", "location", "card"].includes(k));
  let t = `${h.name}\n🔗 https://${h.subdomain}.${MAIN}\n`;
  if (h.report_token) t += `📊 https://${h.subdomain}.${MAIN}/r/${h.report_token}\n`;
  t += `📱 واٹس ایپ: ${h.whatsapp || "-"}\n📞 فون: ${h.phone || "-"}\n✉️ ای میل: ${h.email || "-"}\nمدت: ${start} سے ${end}\n\n`;
  t += `ویو ${c.view || 0} | کارڈ ${c.card || 0} | لوکیشن ${c.location || 0}\nواٹس ایپ ${c.whatsapp || 0} | فون ${c.phone || 0} | ای میل ${c.email || 0}\n`;
  for (const k of extra) t += `${k} ${c[k]}\n`;
  t += `\nقابل بل لیڈز: ${billable}\nماہانہ فیس: ${h.monthly_fee || 0} | فی لیڈ: ${h.price_per_lead || 0}\nرقم: ${amount} روپے\nحالت: ${h.is_active === 0 ? "🔴 آف" : "🟢 آن"}`;
  return { text: t, billable, amount };
}
const buttons = h => ({ inline_keyboard: [[{ text: "✅ ادا ہو گیا", callback_data: `paid:${h.id}` }, h.is_active === 0 ? { text: "🟢 آن", callback_data: `on:${h.id}` } : { text: "🔴 آف", callback_data: `off:${h.id}` }], [{ text: "🗑 ڈیلیٹ", callback_data: `askdel:${h.id}` }]] });
async function sendReport(env, h) {
  const { start, end } = periodFor();
  const r = await buildReport(env, h, start, end);
  await tg(env, "sendMessage", { chat_id: env.TG_CHAT, text: r.text, reply_markup: buttons(h), disable_web_page_preview: true });
}
async function dailyCron(env) {
  const t = new Date(), dom = t.getUTCDate(), last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  const { results } = await env.DB.prepare("SELECT * FROM hosts").all();
  for (const h of results) if (Math.min(h.billing_day || 1, last) === dom) await sendReport(env, h);
}
async function handleTelegram(env, u) {
  const cb = u.callback_query;
  if (!cb || String(cb.message.chat.id) !== String(env.TG_CHAT)) return;
  const [action, idStr] = cb.data.split(":"), id = Number(idStr);
  const h = await env.DB.prepare("SELECT * FROM hosts WHERE id = ?").bind(id).first();
  if (!h) return;
  const edit = (text, markup) => tg(env, "editMessageText", { chat_id: cb.message.chat.id, message_id: cb.message.message_id, text, reply_markup: markup, disable_web_page_preview: true });
  const ans = text => tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text });
  if (action === "askdel") { await ans(""); return edit(`⚠️ کیا واقعی "${h.name}" کو ڈیلیٹ کریں؟\nسارا ڈیٹا مٹ جائے گا۔`, { inline_keyboard: [[{ text: "ہاں، ڈیلیٹ", callback_data: `del:${id}` }, { text: "نہیں", callback_data: `cancel:${id}` }]] }); }
  if (action === "del") {
    for (const t of ["leads", "host_links", "properties", "payments"]) await env.DB.prepare(`DELETE FROM ${t} WHERE host_id = ?`).bind(id).run();
    await env.DB.prepare("DELETE FROM hosts WHERE id = ?").bind(id).run();
    await ans("ڈیلیٹ ہو گیا"); return edit(`🗑 "${h.name}" ڈیلیٹ ہو گیا۔`);
  }
  let note = "منسوخ";
  if (action === "off") { await env.DB.prepare("UPDATE hosts SET is_active = 0 WHERE id = ?").bind(id).run(); h.is_active = 0; note = "آف کر دی"; }
  if (action === "on") { await env.DB.prepare("UPDATE hosts SET is_active = 1 WHERE id = ?").bind(id).run(); h.is_active = 1; note = "آن کر دی"; }
  const { start, end } = periodFor(), r = await buildReport(env, h, start, end);
  if (action === "paid") {
    await env.DB.prepare("INSERT INTO payments (host_id, period_start, period_end, leads, amount) VALUES (?, ?, ?, ?, ?)").bind(id, start, end, r.billable, r.amount).run();
    await env.DB.prepare("UPDATE hosts SET last_paid_at = CURRENT_TIMESTAMP WHERE id = ?").bind(id).run();
    note = "ادائیگی درج ہو گئی";
  }
  await ans(note);
  await edit(r.text + (action === "paid" ? "\n\n✅ ادا ہو چکا" : ""), buttons(h));
}

// ---------- مین ----------
export default {
  async scheduled(event, env, ctx) { ctx.waitUntil(dailyCron(env)); },

  async fetch(request, env) {
    try {
      const url = new URL(request.url), host = url.hostname, path = url.pathname, today = ymd(new Date());
      const K = env.TG_SECRET;

      if (K && path === `/tg-hook/${K}` && request.method === "POST") { await handleTelegram(env, await request.json()); return new Response("ok"); }
      if (K && path === `/tg-setup/${K}`) { const r = await tg(env, "setWebhook", { url: `https://${MAIN}/tg-hook/${K}` }); return new Response("setWebhook: " + await r.text()); }
      if (K && path === `/tg-report/${K}`) {
        const h = await env.DB.prepare("SELECT * FROM hosts WHERE subdomain = ?").bind(url.searchParams.get("h") || "ahmed").first();
        if (!h) return new Response("host not found", { status: 404 });
        await sendReport(env, h); return new Response("sent");
      }
      if (env.ADMIN_KEY && path === `/setup/${env.ADMIN_KEY}`) return setup(env);
      if (path.startsWith("/r/")) return reportPage(env, path.slice(3));

      const isMain = host === MAIN || host === "www." + MAIN || !host.endsWith("." + MAIN);
      if (isMain) {
        if (path.startsWith("/admin")) return admin(request, env, url);
        if (path === "/robots.txt") return new Response("User-agent: *\nDisallow: /admin\n");
        return shell("Likestays", `<div class="hero"><h1>Likestays</h1></div>`, THEMES.rihaesh);
      }

      const sub = host.slice(0, -(MAIN.length + 1));
      const h = await env.DB.prepare("SELECT * FROM hosts WHERE subdomain = ?").bind(sub).first();
      if (!h) return shell("Host not found", `<div class="hero"><h1>Host not found</h1></div>`, THEMES.rihaesh, "", 404);
      if (h.is_active === 0) return shell("Unavailable", `<div class="hero"><h1>عارضی طور پر دستیاب نہیں</h1></div>`, THEMES.rihaesh, "", 503);

      if (path === "/robots.txt") return new Response(h.noindex ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\nSitemap: https://${host}/sitemap.xml\n`);
      if (path === "/sitemap.xml") {
        const ps = (await env.DB.prepare("SELECT id, title, slug FROM properties WHERE host_id=? AND COALESCE(is_active,1)=1 AND COALESCE(noindex,0)=0").bind(h.id).all()).results;
        const u = [`https://${host}/`, ...ps.map(x => `https://${host}/p/${propSlug(x)}`)];
        return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u.map(x => `<url><loc>${esc(x)}</loc></url>`).join("")}</urlset>`, { headers: { "content-type": "application/xml" } });
      }
      const mp = path.match(/^\/p\/(\d+)(?:-.*)?$/);
      if (mp) return propPage(env, request, h, Number(mp[1]), today, path);

      const m = path.match(/^\/go\/([a-z0-9_-]+)$/);
      if (m) {
        const type = m[1], pid = num(url.searchParams.get("p"));
        const prop = pid ? await env.DB.prepare("SELECT title, city, location_url, lat, lng, contact_phone, contact_email, contact_whatsapp, extra_link FROM properties WHERE id=? AND host_id=?").bind(pid, h.id).first() : null;
        const wa = String((prop && prop.contact_whatsapp) || h.whatsapp || "").replace(/\D/g, ""), ph = (prop && prop.contact_phone) || h.phone, em = (prop && prop.contact_email) || h.email;
        let target = null;
        if (type === "whatsapp" && wa) target = `https://wa.me/${wa}${prop ? "?text=" + encodeURIComponent("Hi, I am interested in: " + prop.title) : ""}`;
        else if (type === "phone" && ph) target = `tel:${String(ph).replace(/[^\d+]/g, "")}`;
        else if (type === "email" && em) target = `mailto:${em}`;
        else if (type === "link" && prop && prop.extra_link) target = /^https?:\/\//i.test(prop.extra_link) ? prop.extra_link : "https://" + prop.extra_link;
        else if (type === "location") target = (prop && prop.location_url) || (prop && prop.lat != null && prop.lng != null ? `https://www.google.com/maps?q=${prop.lat},${prop.lng}` : `https://www.google.com/maps/search/${encodeURIComponent((prop && (prop.city || prop.title)) || h.city || h.name)}`);
        else { const l = await env.DB.prepare("SELECT url FROM host_links WHERE host_id = ? AND label = ?").bind(h.id, type).first(); if (l) target = l.url; }
        if (!target) return shell("Not found", `<div class="hero"><h1>Link not found</h1></div>`, THEMES.rihaesh, "", 404);
        await recordClick(env, request, h.id, type, pid);
        return go(target);
      }
      return homePage(env, request, h, today);
    } catch (e) {
      return new Response("Error: " + e.message, { status: 500 });
    }
  },
};
