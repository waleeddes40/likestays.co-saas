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
  } catch (e) {}
}

// ---------- ٹیلیگرام ----------
async function tg(env, method, payload) {
  return fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
}

function pad(n) { return String(n).padStart(2, "0"); }
function ymd(d) { return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; }

function periodFor(billingDay, today = new Date()) {
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const start = new Date(end);
  start.setUTCMonth(start.getUTCMonth() - 1);
  return { start: ymd(start), end: ymd(end) };
}

async function buildReport(env, h, start, end) {
  const { results } = await env.DB.prepare(
    `SELECT type, COUNT(*) AS c FROM leads
     WHERE host_id = ? AND day > ? AND day <= ? GROUP BY type`
  ).bind(h.id, start, end).all();

  const counts = {};
  for (const r of results) counts[r.type] = r.c;

  const billable = (counts.whatsapp || 0) + (counts.phone || 0) + (counts.email || 0);
  const amount = (h.monthly_fee || 0) + billable * (h.price_per_lead || 0);

  const known = ["view", "whatsapp", "phone", "email", "location", "card"];
  const extra = Object.keys(counts).filter(k => !known.includes(k));

  let text = `${h.name}\n`;
  text += `🔗 https://${h.subdomain}.likestays.co\n`;
  text += `📱 واٹس ایپ: ${h.whatsapp || "-"}\n`;
  text += `📞 فون: ${h.phone || "-"}\n`;
  text += `✉️ ای میل: ${h.email || "-"}\n`;
  text += `مدت: ${start} سے ${end}\n\n`;
  text += `ویو ${counts.view || 0} | کارڈ ${counts.card || 0} | لوکیشن ${counts.location || 0}\n`;
  text += `واٹس ایپ ${counts.whatsapp || 0} | فون ${counts.phone || 0} | ای میل ${counts.email || 0}\n`;
  for (const k of extra) text += `${k} ${counts[k]}\n`;
  text += `\nقابل بل لیڈز: ${billable}\n`;
  text += `ماہانہ فیس: ${h.monthly_fee || 0} | فی لیڈ: ${h.price_per_lead || 0}\n`;
  text += `رقم: ${amount} روپے\n`;
  text += `حالت: ${h.is_active ? "🟢 آن" : "🔴 آف"}`;
  return { text, billable, amount };
}

function buttons(h) {
  return {
    inline_keyboard: [
      [
        { text: "✅ ادا ہو گیا", callback_data: `paid:${h.id}` },
        h.is_active
          ? { text: "🔴 آف", callback_data: `off:${h.id}` }
          : { text: "🟢 آن", callback_data: `on:${h.id}` },
      ],
      [{ text: "🗑 ڈیلیٹ", callback_data: `askdel:${h.id}` }],
    ],
  };
}

async function sendReport(env, h) {
  const { start, end } = periodFor(h.billing_day);
  const rep = await buildReport(env, h, start, end);
  await tg(env, "sendMessage", {
    chat_id: env.TG_CHAT,
    text: rep.text,
    reply_markup: buttons(h),
    disable_web_page_preview: true,
  });
}

async function dailyCron(env) {
  const today = new Date();
  const dom = today.getUTCDate();
  const lastDay = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0)).getUTCDate();
  const { results } = await env.DB.prepare("SELECT * FROM hosts").all();
  for (const h of results) {
    const bd = Math.min(h.billing_day || 1, lastDay);
    if (bd === dom) await sendReport(env, h);
  }
}

async function handleTelegram(env, update) {
  const cb = update.callback_query;
  if (!cb) return;
  if (String(cb.message.chat.id) !== String(env.TG_CHAT)) return;

  const [action, idStr] = cb.data.split(":");
  const id = Number(idStr);
  const h = await env.DB.prepare("SELECT * FROM hosts WHERE id = ?").bind(id).first();
  if (!h) return;

  if (action === "askdel") {
    await tg(env, "answerCallbackQuery", { callback_query_id: cb.id });
    await tg(env, "editMessageText", {
      chat_id: cb.message.chat.id,
      message_id: cb.message.message_id,
      text: `⚠️ کیا واقعی "${h.name}" کو ڈیلیٹ کریں؟\nسارا ڈیٹا مٹ جائے گا۔`,
      reply_markup: { inline_keyboard: [[
        { text: "ہاں، ڈیلیٹ", callback_data: `del:${h.id}` },
        { text: "نہیں", callback_data: `cancel:${h.id}` },
      ]] },
    });
    return;
  }
  if (action === "del") {
    await env.DB.prepare("DELETE FROM leads WHERE host_id = ?").bind(id).run();
    await env.DB.prepare("DELETE FROM host_links WHERE host_id = ?").bind(id).run();
    await env.DB.prepare("DELETE FROM properties WHERE host_id = ?").bind(id).run();
    await env.DB.prepare("DELETE FROM payments WHERE host_id = ?").bind(id).run();
    await env.DB.prepare("DELETE FROM hosts WHERE id = ?").bind(id).run();
    await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: "ڈیلیٹ ہو گیا" });
    await tg(env, "editMessageText", {
      chat_id: cb.message.chat.id,
      message_id: cb.message.message_id,
      text: `🗑 "${h.name}" ڈیلیٹ ہو گیا۔`,
    });
    return;
  }
  if (action === "cancel") {
    await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: "منسوخ" });
    const { start, end } = periodFor(h.billing_day);
    const rep = await buildReport(env, h, start, end);
    await tg(env, "editMessageText", {
      chat_id: cb.message.chat.id,
      message_id: cb.message.message_id,
      text: rep.text,
      reply_markup: buttons(h),
      disable_web_page_preview: true,
    });
    return;
  }

  let note = "";
  if (action === "off") {
    await env.DB.prepare("UPDATE hosts SET is_active = 0 WHERE id = ?").bind(id).run();
    h.is_active = 0; note = "پراپرٹی آف کر دی";
  } else if (action === "on") {
    await env.DB.prepare("UPDATE hosts SET is_active = 1 WHERE id = ?").bind(id).run();
    h.is_active = 1; note = "پراپرٹی آن کر دی";
  } else if (action === "paid") {
    const { start, end } = periodFor(h.billing_day);
    const rep = await buildReport(env, h, start, end);
    await env.DB.prepare(
      "INSERT INTO payments (host_id, period_start, period_end, leads, amount) VALUES (?, ?, ?, ?, ?)"
    ).bind(id, start, end, rep.billable, rep.amount).run();
    await env.DB.prepare("UPDATE hosts SET last_paid_at = CURRENT_TIMESTAMP WHERE id = ?").bind(id).run();
    note = "ادائیگی درج ہو گئی";
  }

  await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: note });
  const { start, end } = periodFor(h.billing_day);
  const rep = await buildReport(env, h, start, end);
  await tg(env, "editMessageText", {
    chat_id: cb.message.chat.id,
    message_id: cb.message.message_id,
    text: rep.text + (action === "paid" ? "\n\n✅ ادا ہو چکا" : ""),
    reply_markup: buttons(h),
    disable_web_page_preview: true,
  });
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(dailyCron(env));
  },

  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const host = url.hostname;

      if (url.pathname === `/tg-hook/${env.TG_SECRET}` && request.method === "POST") {
        await handleTelegram(env, await request.json());
        return new Response("ok");
      }

      if (url.pathname === `/tg-setup/${env.TG_SECRET}`) {
        const r = await tg(env, "setWebhook", {
          url: `https://likestays.co/tg-hook/${env.TG_SECRET}`,
        });
        return new Response("setWebhook: " + (await r.text()));
      }

      if (url.pathname === `/tg-report/${env.TG_SECRET}`) {
        const h = await env.DB.prepare("SELECT * FROM hosts WHERE subdomain = ?")
          .bind(url.searchParams.get("h") || "ahmed").first();
        if (!h) return new Response("host not found", { status: 404 });
        await sendReport(env, h);
        return new Response("sent");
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
