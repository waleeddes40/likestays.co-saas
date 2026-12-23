// =====================================================
//  admin.js — ایڈمن پینل (ہوسٹ، پراپرٹی، لنکس)
//  فارم پرانی my-listings.html کے مطابق: 51 کیٹگریز، 30 سہولیات، 15 ایکسٹرا سروسز،
//  میپ لنک سے لوکیشن، تصاویر کا مینیجر، قریبی جگہیں، کینسلیشن، ہاؤس رولز، SEO
// =====================================================
import { esc, num, slugify, go, pk, lines, shell, sha256, getCookie, THEMES, MAIN, propSlug } from "./public.js";

export const CATEGORIES = ["Hotel", "One Bed Apartment", "Two bed apartment", "Three Bed Apartment", "Star Light Apartment", "Studio apartment", "Villa", "Resort", "Guest House", "Hostel", "Motel", "Homestay", "Bed & Breakfast (B&B)", "Boutique Hotel", "Serviced Apartment", "Holiday Home", "Vacation Rental", "Cabin", "Cottage", "Chalet", "Farm Stay", "Camping", "Glamping", "Tent", "Tiny House", "Tree House", "Houseboat", "Boat Stay", "Yacht", "Beach House", "Lake House", "Mountain Lodge", "Eco Lodge", "Safari Lodge", "Ryokan (Japan)", "Riad (Morocco)", "Capsule Hotel", "Dormitory", "Loft", "Duplex", "Bungalow", "Mansion", "Palace Stay", "Castle", "Cave House", "Igloo", "Floating Villa", "Private Island", "Caravan / RV", "Shared Room", "Entire Home"];
export const AMENITIES = [["Free WiFi", "📶"], ["Air Conditioning", "❄️"], ["Heating", "🔥"], ["Kitchen", "🍳"], ["Cooking Gas", "💨"], ["Utensils", "🥘"], ["Plates & Bowls", "🍽️"], ["Glasses", "🥛"], ["Cutlery", "🍴"], ["Refrigerator", "🧊"], ["Microwave", "🎛️"], ["Kettle", "🫖"], ["Washing Machine", "🧺"], ["Smart TV", "🎬"], ["Parking", "🚗"], ["Swimming Pool", "🏊"], ["Gym", "🏋️"], ["Elevator", "🛗"], ["Balcony", "🌅"], ["Garden", "🏡"], ["Workspace", "💻"], ["Hot Water", "♨️"], ["Towels", "🧼"], ["Bed Linen", "🛏️"], ["Blankets", "🛌"], ["Toiletries", "🧴"], ["Iron", "👔"], ["Hair Dryer", "💈"], ["Security Cameras", "📹"], ["BBQ Grill", "🍖"]];
export const SERVICES = ["Daily Breakfast", "Lunch Service", "Dinner Service", "Airport VIP Pickup", "Airport Drop", "Private Car Rental", "Bike Rental", "Laundry Service", "In-Villa Spa Session", "Massage Therapy", "Private Chef", "Tour Guide", "Birthday Decoration", "Honeymoon Decoration", "Late Check-out"];
const SELF_TYPES = ["Smart Lock / Keypad PIN", "Key Lockbox", "Building Reception / Concierge", "Security Guard Desk", "Key Pickup Nearby"];
const RESERVED = ["whatsapp", "phone", "email", "location", "link"];

const HTXT = ["name", "city", "phone", "whatsapp", "email", "about", "seo_title", "seo_description", "seo_keywords", "og_image", "logo_url", "hero_image", "hero_title", "brand_color", "faq", "footer_text", "google_verify", "theme", "default_currency", "default_lang"];
const HNUM = ["monthly_fee", "price_per_lead", "billing_day"];
const HFLG = ["noindex"];
export const PTXT = ["title", "slug", "h1", "category", "city", "country", "address", "short_description", "description", "amenities", "nearby", "nearby_keywords", "house_rules", "checkin_time", "checkout_time", "location_url", "place_name", "deal_ends_at", "images", "video_url", "og_image", "profile_pic", "cover_photo", "focus_keyword", "seo_title", "seo_description", "seo_keywords", "faq", "self_checkin_type", "self_checkin_note", "extra_services", "contact_name", "contact_email", "contact_phone", "contact_whatsapp", "extra_link", "secondary_keywords", "lsi_keywords", "search_intent", "intent_note", "sections", "related_ids", "internal_links", "external_links", "schema_type", "custom_schema", "canonical_url", "og_title", "og_description", "video_thumb", "video_title", "video_description"];
export const PNUM = ["price", "bedrooms", "bathrooms", "max_guests", "kitchens", "lounges", "sofa_beds", "price_hourly", "min_hours", "deal_percent", "weekly_discount", "monthly_discount", "cx_offer_hours", "cx_offer_refund", "cx_hourly_hours", "cx_hourly_refund", "cx_daily_hours", "cx_daily_refund", "lat", "lng", "rating_value", "rating_count"];
export const PFLG = ["hourly_enabled", "self_checkin", "is_active", "noindex", "rule_smoking", "rule_pets", "rule_parties", "rule_shoots", "nofollow"];

// ---------- سٹائل ----------
const ACSS = `*{box-sizing:border-box}body{font-family:system-ui,sans-serif;margin:0;background:#f1f3f2;color:#111}nav{background:#0f3d33;padding:12px 16px;position:sticky;top:0;z-index:20}nav a{color:#fff;margin-right:16px;text-decoration:none;font-weight:700}
.w{max-width:820px;margin:0 auto;padding:14px 12px 90px}.c{background:#fff;border-radius:18px;padding:16px;margin:12px 0;box-shadow:0 1px 4px #0001}
.c>h3{margin:0 0 10px;font-size:15px;color:#0f3d33;text-transform:uppercase;letter-spacing:.04em;border-bottom:1px solid #eee;padding-bottom:8px}
label{display:block;margin:10px 0 3px;font-size:12px;color:#555;font-weight:700}input,select,textarea{width:100%;padding:11px;border:1px solid #d1d5db;border-radius:12px;font:inherit;box-sizing:border-box;background:#fafafa}
input[type=checkbox]{width:auto}label.ck{display:flex;gap:10px;align-items:center;font-size:14px;color:#111;font-weight:600;background:#f6f7f6;padding:10px;border-radius:12px;margin:6px 0}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
button,.b{display:inline-block;background:#F53B00;color:#fff;border:0;border-radius:10px;padding:10px 14px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer;margin:4px 4px 0 0}.b2{background:#374151}.b3{background:#b91c1c}.b4{background:#0f766e}
small{color:#6b7280;word-break:break-word;display:block;margin-top:3px;font-size:12px}.f{max-width:340px;margin:60px auto;background:#fff;padding:20px;border-radius:12px}
.ok{color:#15803d}.no{color:#b91c1c}.pv{border:1px solid #ddd;border-radius:10px;padding:10px;background:#fff;margin:8px 0}.pv .t{color:#1a0dab;font-size:18px}.pv .u{color:#006621;font-size:13px;word-break:break-all}.pv .d{color:#545454;font-size:13px}#seo div{margin:3px 0;font-size:14px}
.imrow{display:flex;gap:12px;align-items:center}.imrow img{width:84px;height:84px;object-fit:cover;border-radius:12px;background:#e5e7eb}.imrow img.round{border-radius:50%}.imrow img.wide{width:150px;height:84px}
.am{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}.am label.ck{margin:0;font-size:13px}
.sv{display:grid;grid-template-columns:1.4fr auto 90px;gap:8px;align-items:center;border-bottom:1px solid #f0f0f0;padding:8px 0}.sv span{font-size:14px;font-weight:600}.sv label.ck{margin:0;padding:6px 10px}
.pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin-top:10px}.pc{border:1px solid #e5e7eb;border-radius:12px;padding:6px;background:#fafafa}.pc img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px}.pc input{padding:6px;font-size:12px;margin-top:4px}.pc .bt{display:flex;gap:4px;margin-top:4px}.pc button{padding:4px 8px;margin:0;font-size:12px;flex:1}
.tag{position:absolute;background:#0f766e;color:#fff;border-radius:6px;font-size:10px;padding:2px 6px;margin:4px}.pc{position:relative}
.nb{display:grid;grid-template-columns:1.4fr 1fr auto;gap:6px;margin:6px 0}.row{display:flex;gap:8px}.row input{flex:1}.row button{margin:0}
.sub{display:none;background:#f9fafb;border-radius:12px;padding:10px;margin:6px 0}.sub.on{display:block}
.bar{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #ddd;padding:10px 12px;z-index:30;display:flex;gap:8px;justify-content:center}.bar button{flex:1;max-width:420px;margin:0;padding:14px;font-size:16px}
.chipk{display:inline-block;background:#eef2ff;border:1px solid #c7d2fe;border-radius:16px;padding:4px 10px;margin:3px;font-size:13px;cursor:pointer}
iframe.mp{width:100%;height:220px;border:0;border-radius:14px;margin-top:8px;display:none}h4{margin:18px 0 4px;color:#0f766e}
details.k{border:1px solid #e5e7eb;border-radius:14px;margin:8px 0;background:#fff}details.k summary{cursor:pointer;padding:12px;font-weight:700;display:flex;align-items:center;gap:10px;list-style:none}details.k summary::-webkit-details-marker{display:none}
details.k summary i{color:#fff;font-style:normal;border-radius:8px;min-width:28px;height:28px;display:grid;place-items:center;font-size:14px}.kb{padding:4px 14px 14px}
.gb{margin-left:auto;font-size:12px;background:#fee2e2;color:#b91c1c;border-radius:10px;padding:2px 8px}.gb.gok{background:#dcfce7;color:#15803d}.chk div{margin:3px 0;font-size:14px}
.score{display:flex;gap:14px;align-items:center;margin-bottom:8px}.circle{width:64px;height:64px;border-radius:50%;color:#fff;font-size:24px;font-weight:800;display:grid;place-items:center;background:#b91c1c}
.sr{border:1px solid #e5e7eb;border-radius:12px;padding:8px;margin:8px 0;background:#fafafa}#audit .no,#audit .ok{margin:3px 0;font-size:14px}
@media(max-width:520px){.g3{grid-template-columns:1fr 1fr}.sv{grid-template-columns:1fr 1fr}.sv span{grid-column:1/3}}`;

const fld = (n, l, v = "", t = "text", x = "", hint = "") => `<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${x}>${hint ? `<small>${hint}</small>` : ""}</label>`;
const area = (n, l, v = "", r = 4, x = "", hint = "") => `<label>${l}<textarea name="${n}" rows="${r}" ${x}>${esc(v)}</textarea>${hint ? `<small>${hint}</small>` : ""}</label>`;
const sel = (n, l, v, o) => `<label>${l}<select name="${n}">${o.map(x => `<option ${x === v ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
const chk = (n, l, v, x = "") => `<label class="ck"><input type="checkbox" name="${n}" value="1" ${v ? "checked" : ""} ${x}> ${l}</label>`;
const imgField = (n, l, v, cls = "", hint = "") => `<div><label>${l}</label><div class="imrow"><img id="pv_${n}" class="${cls}" src="${esc(v || "")}" alt="" ${v ? "" : 'style="visibility:hidden"'}><div><input type="file" accept="image/*" data-up="${n}"><small data-st>${hint}</small></div></div><input type="hidden" name="${n}" value="${esc(v || "")}"></div>`;
const post = (action, fields, label, cls = "", confirmMsg = "") => `<form method="post" action="${action}" style="display:inline" ${confirmMsg ? `onsubmit="return confirm('${confirmMsg}')"` : ""}>${Object.entries(fields).map(([k, v]) => `<input type="hidden" name="${k}" value="${esc(v)}">`).join("")}<button class="${cls}">${label}</button></form>`;
const adminPage = (body, extra = "") => shell("Admin", `<nav><a href="/admin">Dashboard</a><a href="/admin/host">+ Host</a></nav><div class="w">${body}</div>${extra}`, ACSS);
const adminOk = async (r, env) => !!env.ADMIN_KEY && getCookie(r, "adm") === await sha256("adm|" + env.ADMIN_KEY);

// ---------- گوگل میپ لنک → لوکیشن (سرور سائیڈ، چھوٹے لنک کھولنے کے لیے) ----------
function parseMap(s) {
  try { s = decodeURIComponent(s); } catch (e) {}
  const m = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || s.match(/[?&](?:q|ll|query|destination|center|daddr)=(-?\d+\.\d+)[,+ ](-?\d+\.\d+)/) || s.match(/center=(-?\d+\.\d+)(?:%2C|,)(-?\d+\.\d+)/);
  const n = s.match(/\/place\/([^/@?]+)/);
  return { lat: m ? parseFloat(m[1]) : null, lng: m ? parseFloat(m[2]) : null, name: n ? n[1].replace(/\+/g, " ") : "" };
}
async function resolveMap(u) {
  if (!/^https?:\/\/([a-z0-9-]+\.)*(google\.[a-z.]+|goo\.gl|g\.page|maps\.app\.goo\.gl|share\.google)\//i.test(u)) return { ok: false, msg: "یہ گوگل میپ کا لنک نہیں لگتا" };
  let r = parseMap(u);
  if (r.lat == null) {
    try {
      const res = await fetch(u, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36", "accept-language": "en" } });
      r = parseMap(res.url);
      if (r.lat == null) { const t = (await res.text()).slice(0, 500000); const r2 = parseMap(t); r = { lat: r2.lat, lng: r2.lng, name: r.name || r2.name }; }
    } catch (e) { return { ok: false, msg: "لنک کھل نہیں سکا" }; }
  }
  return r.lat != null ? { ok: true, lat: r.lat, lng: r.lng, name: r.name } : { ok: false, msg: "اس لنک سے لوکیشن نہیں ملی، لنک دوبارہ کاپی کریں" };
}

// ---------- SEO انجن: تصویر کے 12 نکات ----------
// خالص فنکشن (ٹیسٹ ہو سکتا ہے)؛ toString سے براؤزر میں بھی جاتا ہے
function seoChecks(d) {
  const C = [], add = (g, ok, t, w = 1) => C.push({ g, ok: !!ok, t, w });
  const fk = d.fk, low = s => String(s || "").toLowerCase(), has = (s, k) => !!k && low(s).indexOf(k) >= 0;
  const text = d.text || "", tw = text.trim() ? text.trim().split(/\s+/) : [], words = tw.length;
  const occ = fk ? low(text).split(fk).length - 1 : 0, dens = words && fk ? occ * fk.split(/\s+/).length / words * 100 : 0;
  const first = low(tw.slice(0, 100).join(" "));
  const sents = text.split(/[.!?۔\n]+/).map(s => s.trim()).filter(Boolean), avg = sents.length ? words / sents.length : 0;
  const paras = text.split(/\n+/).map(s => s.trim()).filter(Boolean), longPara = paras.some(p => p.split(/\s+/).length > 150);
  const slugW = d.slug.split("-").filter(Boolean), STOP = /^(the|a|an|and|in|of|for|to|with|at|on|is|or)$/;
  const h2 = d.secs.filter(s => s.l == "h2" && s.h), imgs = d.imgs, alts = imgs.filter(x => x.a);
  const POWER = /\d|best|luxury|premium|cozy|affordable|cheap|family|new|top|stunning|modern|furnished|beautiful|comfort/i, CTA = /book|call|whatsapp|contact|reserve|enjoy|stay|visit|check|enquire|inquire|message/i;
  // 1 Keyword research
  add(1, fk, "Focus keyword set", 3); add(1, d.secN >= 2, "2+ secondary keywords (" + d.secN + ")"); add(1, d.lsiN >= 3, "3+ related / LSI keywords (" + d.lsiN + ")");
  // 2 Search intent
  add(2, d.intent, "Search intent chosen"); add(2, d.intentNote.length >= 15, "Intent note written (what does the guest want?)");
  add(2, !/Transactional|Commercial/.test(d.intent) || (d.price > 0 && /book|call|whatsapp|price|rate|night|stay/i.test(d.metaDesc + " " + d.title)), "Commercial intent: price set and CTA in title/description");
  // 3 URL
  add(3, d.slug.length > 0 && d.slug.length <= 60, "URL length ≤ 60 (" + d.slug.length + ")"); add(3, fk && d.slug.indexOf(fk.replace(/[^a-z0-9]+/g, "-")) >= 0, "Keyword in URL", 2);
  add(3, slugW.length >= 2 && slugW.length <= 6, "2–6 words in URL (" + slugW.length + ")"); add(3, !slugW.some(w => STOP.test(w)), "No stop words (the, in, of…) in URL");
  // 4 SEO title
  add(4, d.title.length >= 30 && d.title.length <= 60, "Title length 30–60 (" + d.title.length + ")", 2); add(4, has(d.title, fk), "Keyword in title", 2);
  add(4, fk && low(d.title).indexOf(fk) >= 0 && low(d.title).indexOf(fk) <= d.title.length / 2, "Keyword near the beginning of title"); add(4, POWER.test(d.title), "Title has a number / power word (best, luxury, 2 bed…)");
  // 5 Meta description
  add(5, d.metaDesc.length >= 120 && d.metaDesc.length <= 160, "Description length 120–160 (" + d.metaDesc.length + ")", 2); add(5, has(d.metaDesc, fk), "Keyword in description", 2);
  add(5, CTA.test(d.metaDesc), "Call-to-action in description (book, call, WhatsApp…)"); add(5, d.metaDesc && low(d.metaDesc) != low(d.title), "Description different from title");
  // 6 Headings
  add(6, d.h1.length > 0 && has(d.h1, fk), "H1 present and contains keyword", 2); add(6, h2.length >= 2, "2+ H2 headings (" + h2.length + ")", 2); add(6, h2.some(s => has(s.h, fk)), "Keyword in at least one H2");
  let ok3 = true, seen2 = false; d.secs.forEach(s => { if (s.l == "h2") seen2 = true; if (s.l == "h3" && !seen2) ok3 = false; });
  add(6, ok3, "H3 only after an H2 (correct hierarchy)"); add(6, d.secs.every(s => s.h.length <= 70), "Headings ≤ 70 characters");
  // 7 Content
  add(7, words >= 300, "300+ words in content (" + words + ")", 3); add(7, fk && dens >= 0.5 && dens <= 2.5, "Keyword density 0.5–2.5% (" + dens.toFixed(1) + "%)", 2); add(7, fk && first.indexOf(fk) >= 0, "Keyword in first 100 words", 2);
  add(7, avg > 0 && avg <= 20, "Short sentences, avg ≤ 20 words (" + avg.toFixed(0) + ")"); add(7, !longPara, "No paragraph over 150 words"); add(7, d.faqN >= 2, "FAQ with 2+ questions (" + d.faqN + ")");
  add(7, d.secWords.some(k => has(text, k)), "A secondary keyword used in the text");
  // 8 Internal linking
  add(8, d.internal + d.related >= 2, "2+ internal links / related stays (" + (d.internal + d.related) + ")", 2); add(8, d.external >= 1, "1+ external authority link (maps, tourism site…)"); add(8, d.linkNoAnchor == 0, "Every link has anchor text");
  // 9 Image SEO
  add(9, imgs.length >= 3, "3+ photos (" + imgs.length + ")", 2); add(9, imgs.length > 0 && alts.length == imgs.length, "Every photo has alt text (" + alts.length + "/" + imgs.length + ")", 2);
  add(9, alts.some(x => has(x.a, fk)), "Keyword in at least one alt text"); add(9, alts.every(x => x.a.length <= 125), "Alt text ≤ 125 characters"); add(9, imgs.some(x => x.c), "Caption on at least one photo");
  add(9, d.cover, "Cover photo set"); add(9, d.ogImage || imgs.length, "Share image available (WhatsApp / Facebook)");
  // 10 Schema
  add(10, d.schemaJsonOk, "Custom schema JSON valid"); add(10, d.address && d.city, "Address + city (LocalBusiness schema)"); add(10, d.price > 0, "Price (Offer schema)"); add(10, d.lat, "Map coordinates (geo)");
  add(10, d.faqN >= 1, "FAQ (FAQPage rich result)"); add(10, !d.video || (d.vthumb && d.vtitle), "Video: thumbnail + title (VideoObject)"); add(10, !d.rating || (d.rating >= 1 && d.rating <= 5 && d.ratingN > 0), "Rating valid (only real reviews!)");
  // 11 Core Web Vitals
  add(11, imgs.length <= 15, "Photos ≤ 15 (fast loading) (" + imgs.length + ")"); add(11, true, "Images auto WebP/AVIF + resized (Cloudinary)", 0); add(11, true, "Lazy-loading + width/height (no layout shift)", 0);
  add(11, true, "Main photo prioritised (LCP) + fonts preloaded", 0); add(11, true, "Video loads only on play, no heavy JS", 0);
  // 12 Rank-Math style final
  add(12, !d.noindex, "Page is indexable (noindex OFF)", 3); add(12, !d.canonical || /^https:\/\//.test(d.canonical), "Canonical URL valid"); add(12, d.cover && d.profile, "Profile picture + cover photo set");
  add(12, d.title && d.metaDesc && d.slug, "Title + description + URL all set", 2);
  return C;
}

// ---------- فارم کلائنٹ ----------
function formClient(cfg) {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], g = n => document.querySelector("[name=" + n + "]");
  const e = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const val = n => { const el = g(n); return el ? el.value.trim() : ""; };

  async function shrink(file, max) {
    if (!/^image\//.test(file.type) || /gif|svg/.test(file.type)) return file;
    try {
      const bm = await createImageBitmap(file), k = Math.min(1, max / Math.max(bm.width, bm.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(bm.width * k); cv.height = Math.round(bm.height * k);
      cv.getContext("2d").drawImage(bm, 0, 0, cv.width, cv.height);
      const b = await new Promise(r => cv.toBlob(r, "image/webp", 0.82));
      return b || file;
    } catch (x) { return file; }
  }
  async function up(file, kind, st) {
    if (!cfg.cl || !cfg.pr) { st.textContent = "CLOUDINARY secrets missing"; throw new Error("no cloudinary"); }
    if (kind === "video" && file.size > 60 * 1048576) { st.textContent = "ویڈیو 60 MB سے چھوٹی ہو"; throw new Error("big"); }
    const f = kind === "image" ? await shrink(file, 1800) : file, d = new FormData();
    d.append("file", f); d.append("upload_preset", cfg.pr);
    const r = await fetch("https://api.cloudinary.com/v1_1/" + cfg.cl + "/" + kind + "/upload", { method: "POST", body: d }), j = await r.json();
    if (!j.secure_url) { st.textContent = "Error: " + ((j.error && j.error.message) || "upload failed"); throw new Error("fail"); }
    return j.secure_url;
  }

  // ایک تصویر والے خانے (پروفائل، کور، تھمب نیل، شیئر...)
  $$("input[data-up]").forEach(inp => inp.onchange = async () => {
    const n = inp.dataset.up, st = inp.parentElement.querySelector("[data-st]"), f = inp.files[0]; if (!f) return;
    st.textContent = "Uploading..."; try { const u = await up(f, "image", st); g(n).value = u; const p = $("#pv_" + n); p.src = u; p.style.visibility = "visible"; st.textContent = "Done ✅"; g(n).dispatchEvent(new Event("input")); } catch (x) {}
    inp.value = "";
  });

  // تصاویر کا مینیجر (لنک | alt | caption)
  const ta = g("images"); let P = [];
  if (ta) {
    P = ta.value.split("\n").map(l => l.trim()).filter(Boolean).map(l => { const a = l.split("|").map(x => x.trim()); return { u: a[0], a: a[1] || "", c: a[2] || "" }; });
    const grid = $("#pgrid"), st = $("#pst");
    const sync = () => { ta.value = P.map(x => x.u + (x.a || x.c ? " | " + x.a : "") + (x.c ? " | " + x.c : "")).join("\n"); ta.dispatchEvent(new Event("input")); };
    const draw = () => {
      grid.innerHTML = P.map((x, i) => '<div class="pc">' + (i == 0 ? '<span class="tag">Cover</span>' : "") + '<img src="' + e(x.u.replace("/upload/", "/upload/w_300,q_auto,f_auto/")) + '"><input data-i="' + i + '" data-k="a" placeholder="alt text (SEO)" value="' + e(x.a) + '"><input data-i="' + i + '" data-k="c" placeholder="caption (optional)" value="' + e(x.c) + '"><div class="bt"><button type="button" data-m="' + i + '" data-d="-1">◀</button><button type="button" data-m="' + i + '" data-d="1">▶</button><button type="button" class="b3" data-x="' + i + '">✕</button></div></div>').join("");
      $("#pcount").textContent = P.length + " photos";
      grid.querySelectorAll("input").forEach(el => el.oninput = () => { P[+el.dataset.i][el.dataset.k] = el.value; sync(); });
      grid.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { const i = +b.dataset.m, j = i + +b.dataset.d; if (j < 0 || j >= P.length) return; [P[i], P[j]] = [P[j], P[i]]; sync(); draw(); });
      grid.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { P.splice(+b.dataset.x, 1); sync(); draw(); });
    };
    $("#pfile").onchange = async ev => {
      for (const f of ev.target.files) { st.textContent = "Uploading " + f.name + "..."; try { P.push({ u: await up(f, "image", st), a: "", c: "" }); sync(); draw(); } catch (x) { return; } }
      st.textContent = "Done ✅"; ev.target.value = "";
    };
    draw();
  }
  // ویڈیو
  const vf = $("#vfile"); if (vf) vf.onchange = async () => {
    const st = $("#vst"), f = vf.files[0]; if (!f) return; st.textContent = "Uploading video...";
    try { const u = await up(f, "video", st); g("video_url").value = u; $("#vprev").src = u; $("#vprev").style.display = "block"; st.textContent = "Done ✅"; g("video_url").dispatchEvent(new Event("input")); } catch (x) {}
  };

  // گوگل میپ لنک سے لوکیشن
  const mu = g("location_url");
  function showMap() { const la = g("lat").value, ln = g("lng").value, f = $("#mp"); if (la && ln) { f.src = "https://maps.google.com/maps?q=" + la + "," + ln + "&z=16&output=embed"; f.style.display = "block"; } }
  async function getMap() {
    const v = mu.value.trim(), st = $("#mst"); if (!/^https?:\/\//i.test(v)) return;
    st.textContent = "لنک پڑھ رہا ہوں…";
    try {
      const r = await (await fetch("/admin/resolve-map?url=" + encodeURIComponent(v))).json();
      if (!r.ok) { st.textContent = "❌ " + r.msg; return; }
      g("lat").value = r.lat.toFixed(6); g("lng").value = r.lng.toFixed(6); if (r.name) { g("place_name").value = r.name; if (!g("address").value) g("address").value = r.name; }
      st.textContent = "✅ لوکیشن مل گئی" + (r.name ? ": " + r.name : "") + " (" + r.lat.toFixed(4) + ", " + r.lng.toFixed(4) + ")"; showMap(); g("lat").dispatchEvent(new Event("input"));
    } catch (x) { st.textContent = "Network problem"; }
  }
  if (mu) { let t; mu.oninput = () => { clearTimeout(t); t = setTimeout(getMap, 900); }; $("#mg").onclick = getMap; showMap(); }

  // کیٹیگری سرچ
  const cf = $("#cf"), cs = $("#cat"); if (cf) {
    const all = [...cs.options].map(o => o.value);
    cf.oninput = () => { const v = cs.value, q = cf.value.toLowerCase(); cs.innerHTML = all.filter(x => x == v || x.toLowerCase().indexOf(q) >= 0).map(x => '<option' + (x == v ? " selected" : "") + ">" + e(x) + "</option>").join(""); };
  }
  // قریبی جگہیں
  const nb = $("#nbrows"); if (nb) {
    const add = (a, b) => { const d = document.createElement("div"); d.className = "nb"; d.innerHTML = '<input name="nb_n" placeholder="Place (e.g. Packages Mall)" value="' + e(a || "") + '"><input name="nb_d" placeholder="Distance (e.g. 2 km / 5 min)" value="' + e(b || "") + '"><button type="button" class="b3">✕</button>'; d.querySelector("button").onclick = () => d.remove(); nb.appendChild(d); };
    cfg.nb.forEach(r => add(r[0], r[1])); if (!cfg.nb.length) { add(); add(); } $("#nbadd").onclick = () => add();
  }
  // ہیڈنگ سیکشنز (H2 / H3 + متن)
  const sr = $("#secrows"), sh = g("sections");
  function secs() { return sr ? [...sr.querySelectorAll(".sr")].map(r => ({ l: r.querySelector("select").value, h: r.querySelector("input").value.trim(), b: r.querySelector("textarea").value.trim() })).filter(s => s.h || s.b) : []; }
  if (sr) {
    const addS = (l, h, b) => { const d = document.createElement("div"); d.className = "sr"; d.innerHTML = '<div class="row"><select style="max-width:80px"><option value="h2"' + (l == "h2" ? " selected" : "") + '>H2</option><option value="h3"' + (l == "h3" ? " selected" : "") + '>H3</option></select><input placeholder="Heading (e.g. Why stay at our Bahria Town apartment?)" value="' + e(h || "") + '"><button type="button" class="b3">✕</button></div><textarea rows="3" placeholder="Paragraph under this heading">' + e(b || "") + "</textarea>"; d.querySelector("button").onclick = () => { d.remove(); run(); }; d.querySelectorAll("select,input,textarea").forEach(x => x.addEventListener("input", run)); sr.appendChild(d); };
    cfg.secs.forEach(s => addS(s.l, s.h, s.b)); $("#secadd2").onclick = () => addS("h2"); $("#secadd3").onclick = () => addS("h3");
  }
  // دکھانے/چھپانے والے ٹوگل
  $$("[data-tg]").forEach(c => { const t = $("#" + c.dataset.tg), f = () => t.classList.toggle("on", c.checked); c.onchange = f; f(); });

  // ---------- لائیو SEO آڈٹ ----------
  const GN = ["", "Keyword Research", "Search Intent", "SEO Friendly URL", "SEO Title", "Meta Description", "Heading Structure", "Content Optimization", "Internal Linking", "Image SEO", "Schema", "Core Web Vitals", "Rank Math SEO"];
  const lc = n => val(n).split(/\n+/).map(x => x.trim()).filter(Boolean);
  function collect() {
    const S = secs(), long = val("description"), text = [long, ...S.map(s => s.h + ".\n" + s.b)].join("\n");
    const imgs = (ta ? ta.value : "").split("\n").map(l => l.trim()).filter(Boolean).map(l => { const a = l.split("|").map(x => x.trim()); return { a: a[1] || "", c: a[2] || "" }; });
    const il = lc("internal_links"), el = lc("external_links"), rel = $$("input[name=rel]:checked").length;
    let ok = true; const cs = val("custom_schema"); if (cs) { try { JSON.parse(cs); } catch (x) { ok = false; } }
    const slug = (val("slug") || val("title")).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return {
      fk: val("focus_keyword").toLowerCase(), secN: val("secondary_keywords").split(",").filter(x => x.trim()).length, secWords: val("secondary_keywords").toLowerCase().split(",").map(x => x.trim()).filter(Boolean),
      lsiN: val("lsi_keywords").split(",").filter(x => x.trim()).length, intent: val("search_intent"), intentNote: val("intent_note"), slug,
      title: val("seo_title") || val("title"), h1: val("h1") || val("title"), metaDesc: val("seo_description") || val("short_description") || long.replace(/\s+/g, " ").slice(0, 155),
      text, secs: S, faqN: lc("faq").length, internal: il.length, related: rel, external: el.length, linkNoAnchor: [...il, ...el].filter(l => !(l.split("|")[0] || "").trim()).length,
      imgs, cover: !!val("cover_photo"), profile: !!val("profile_pic"), ogImage: !!val("og_image"), schemaJsonOk: ok, address: val("address"), city: val("city"), price: +val("price") || 0, lat: val("lat"),
      video: val("video_url"), vthumb: val("video_thumb"), vtitle: val("video_title"), rating: +val("rating_value") || 0, ratingN: +val("rating_count") || 0, noindex: !!(g("noindex") && g("noindex").checked), canonical: val("canonical_url")
    };
  }
  let SCORE = 100;
  function run() {
    if (!$("#sc")) return;
    const d = collect(), C = seoChecks(d);
    for (let k = 1; k <= 12; k++) {
      const L = C.filter(x => x.g == k), okN = L.filter(x => x.ok).length;
      $("#c" + k).innerHTML = L.map(x => '<div class="' + (x.ok ? "ok" : "no") + '">' + (x.ok ? "✔ " : "✖ ") + e(x.t) + "</div>").join("");
      $("#g" + k).textContent = okN + "/" + L.length; $("#g" + k).className = okN == L.length ? "gb gok" : "gb";
    }
    const tw = C.reduce((a, x) => a + x.w, 0), ow = C.reduce((a, x) => a + (x.ok ? x.w : 0), 0); SCORE = Math.round(100 * ow / tw);
    const sc = $("#sc"); sc.textContent = SCORE; sc.style.background = SCORE >= 80 ? "#15803d" : SCORE >= 50 ? "#d97706" : "#b91c1c";
    $("#scl").textContent = SCORE >= 80 ? "بہترین — publish کے لیے تیار" : SCORE >= 50 ? "ٹھیک ہے، مگر نیچے کی سرخ چیزیں ٹھیک کریں" : "ابھی کمزور — سرخ چیزیں ٹھیک کریں";
    const bad = C.filter(x => !x.ok && x.w > 0);
    $("#audit").innerHTML = bad.length ? "<b>Fix before publishing (" + bad.length + "):</b>" + bad.map(x => '<div class="no">✖ [' + e(GN[x.g]) + "] " + e(x.t) + "</div>").join("") : '<div class="ok"><b>✔ All checks passed — complete SEO audit OK</b></div>';
    $("#pt").textContent = d.title.slice(0, 60); $("#pu").textContent = "https://" + cfg.sub + "." + cfg.main + "/p/" + cfg.id + "-" + d.slug; $("#pd").textContent = d.metaDesc.slice(0, 160);
    $("#tl").textContent = d.title.length + "/60"; $("#dl").textContent = d.metaDesc.length + "/160";
    const w = d.text.trim() ? d.text.trim().split(/\s+/).length : 0; $("#wc").textContent = w + " words · 300+ recommended";
    const gl = $("#gsug"); if (gl) { gl.href = "https://www.google.com/search?q=" + encodeURIComponent(d.fk || ""); $("#gtr").href = "https://trends.google.com/trends/explore?q=" + encodeURIComponent(d.fk || ""); }
  }
  $$("input,textarea,select").forEach(x => x.addEventListener("input", run)); run();
  const kb = $("#ksb"); if (kb) kb.onclick = async () => {
    const r = $("#ksr"), q = (g("focus_keyword").value || g("title").value || "").trim(); if (!q) { r.textContent = "پہلے Focus keyword لکھیں"; return; }
    r.textContent = "Google سے آئیڈیاز لا رہا ہوں…";
    try {
      const j = await (await fetch("/admin/suggest?q=" + encodeURIComponent(q) + "&city=" + encodeURIComponent(g("city") ? g("city").value : ""))).json();
      if (!j.ok || !j.list.length) { r.textContent = "کوئی آئیڈیا نہیں ملا"; return; }
      r.innerHTML = j.list.map(k => '<span class="chipk" data-k="' + e(k) + '">+ ' + e(k) + "</span>").join("");
      r.querySelectorAll(".chipk").forEach(c => c.onclick = () => { const f = g("secondary_keywords"), cur = f.value.split(",").map(x => x.trim()).filter(Boolean); if (cur.indexOf(c.dataset.k) < 0) cur.push(c.dataset.k); f.value = cur.join(", "); f.dispatchEvent(new Event("input")); c.style.opacity = ".4"; });
    } catch (x) { r.textContent = "Network problem"; }
  };
  const pb = $("#psb"); if (pb) pb.onclick = async () => {
    const r = $("#psr"); r.textContent = "ٹیسٹ چل رہا ہے (15-30 سیکنڈ)…";
    try {
      const j = await (await fetch("/admin/speed?url=" + encodeURIComponent(pb.dataset.url))).json();
      if (!j.ok) { r.textContent = "❌ " + j.msg; return; }
      r.innerHTML = "<b>Performance: " + j.score + "/100</b><br>LCP " + e(j.lcp) + " · CLS " + e(j.cls) + " · TBT " + e(j.tbt) + " · FCP " + e(j.fcp);
    } catch (x) { r.textContent = "Network problem"; }
  };
  const rb = $("#runaudit"); if (rb) rb.onclick = () => { run(); $("#audit").scrollIntoView({ behavior: "smooth", block: "center" }); };
  const pf = $("#pf"); if (pf) pf.addEventListener("submit", ev => {
    if (sh) sh.value = JSON.stringify(secs());
    if (!$("#sc")) return; run();
    if (SCORE < 80 && !confirm("SEO score " + SCORE + "/100 ہے۔ Publish سے پہلے آڈٹ مکمل نہیں۔ پھر بھی Save کریں؟")) ev.preventDefault();
  });
}

const clientScript = cfg => `<script>var __name=function(t){return t};${seoChecks.toString()};(${formClient.toString()})(${JSON.stringify(cfg).replace(/</g, "\\u003c")});</script>`;
const hostClient = env => clientScript({ cl: env.CLOUDINARY_CLOUD || "", pr: env.CLOUDINARY_PRESET || "", nb: [], secs: [], sub: "", id: "", main: MAIN });

// ---------- پراپرٹی فارم ----------
const SEO_COL = ["#2563eb", "#16a34a", "#7c3aed", "#f59e0b", "#ef4444", "#2563eb", "#16a34a", "#7c3aed", "#f59e0b", "#ef4444", "#2563eb", "#16a34a"];
const SEO_NAME = ["Keyword Research", "Search Intent", "SEO Friendly URL", "SEO Title", "Meta Description", "Heading Structure (H1, H2, H3)", "Content Optimization", "Internal Linking", "Image SEO", "Schema", "Core Web Vitals", "Rank Math SEO"];
const SCHEMA_TYPES = ["LodgingBusiness", "Hotel", "Resort", "Hostel", "Motel", "BedAndBreakfast", "Apartment", "House", "Campground"];
const INTENTS = ["Transactional (book / call now)", "Commercial investigation (compare stays)", "Informational (area / how-to)", "Navigational (find this property)"];
const seoBlock = (i, inner) => `<details class="k" ${i === 1 ? "open" : ""}><summary><i style="background:${SEO_COL[i - 1]}">${i}</i> ${SEO_NAME[i - 1]} <span class="gb" id="g${i}">0/0</span></summary><div class="kb">${inner}<div id="c${i}" class="chk"></div></div></details>`;

function propForm(x, hid, h, env, others = []) {
  const D = { checkin_time: "12:00", checkout_time: "11:00", country: "Pakistan", min_hours: 3, schema_type: "LodgingBusiness", search_intent: INTENTS[0], ...x };
  const have = new Set(String(x.amenities || "").split(/[,\n]/).map(s => s.trim()).filter(Boolean));
  const names = new Set(AMENITIES.map(a => a[0]));
  const custom = [...have].filter(a => !names.has(a)).join(", ");
  let svc = []; try { svc = JSON.parse(x.extra_services || "[]"); } catch (e) {}
  let secs = []; try { secs = JSON.parse(x.sections || "[]"); } catch (e) {}
  const relSet = new Set(String(x.related_ids || "").split(",").map(s => s.trim()).filter(Boolean));
  const sm = Object.fromEntries(svc.map(s => [s.name, s]));
  const nb = lines(x.nearby).map(l => { const i = l.indexOf("|"); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : [l, ""]; });
  const cx = (k, t, icon) => `<div class="c" style="box-shadow:none;border:1px solid #eee;margin:8px 0"><b>${icon} ${t}</b><div class="g2">${fld("cx_" + k + "_hours", "Free cancel deadline (hours before)", D["cx_" + k + "_hours"], "number", 'min="0"')}${fld("cx_" + k + "_refund", "Late cancel refund %", D["cx_" + k + "_refund"], "number", 'min="0" max="100"')}</div></div>`;
  const pageUrl = x.id ? `https://${h.subdomain}.${MAIN}/p/${propSlug(x)}` : "";

  const seo = [
    seoBlock(1, `${fld("focus_keyword", "Focus keyword *", D.focus_keyword, "text", "", "وہ لفظ جس پر گوگل میں آنا ہے، مثلاً: two bed apartment lahore")}${fld("secondary_keywords", "Secondary keywords", D.secondary_keywords, "text", "", "کوما سے الگ: 2 bed apartment bahria town, family apartment lahore")}${fld("lsi_keywords", "Related / LSI keywords", D.lsi_keywords, "text", "", "ملتے جلتے الفاظ: furnished, near mall, family friendly, wifi, short stay")}
<a class="b b2" id="gsug" target="_blank" href="#">Google suggestions</a><a class="b b2" id="gtr" target="_blank" href="#">Google Trends</a><button type="button" class="b4" id="ksb">💡 Get keyword ideas</button><div id="ksr"></div><small>ریسرچ: Google Autocomplete، "People also ask" اور Keyword Planner سے وہ جملے چنیں جو لوگ واقعی سرچ کرتے ہیں</small>`),
    seoBlock(2, `${sel("search_intent", "Search intent", D.search_intent, INTENTS)}${area("intent_note", "Intent note", D.intent_note, 2, "", "مہمان کیا چاہتا ہے؟ مثلاً: لاہور میں ایک رات کے لیے فرنشڈ فیملی اپارٹمنٹ بک کرنا")}<small>Transactional = بکنگ/کال، Commercial = موازنہ، Informational = علاقے کی معلومات، Navigational = آپ کا نام سرچ کرنا</small>`),
    seoBlock(3, `${fld("slug", "URL slug", D.slug, "text", "", "چھوٹے حروف، ڈیش سے الگ، 2–6 الفاظ، کی ورڈ شامل: two-bed-apartment-lahore (خالی = نام سے خود بنے گا)")}<div class="pv"><div class="u" id="pu"></div></div>`),
    seoBlock(4, `${fld("seo_title", "SEO title", D.seo_title, "text", "", '50–60 حروف، کی ورڈ شروع میں <b id="tl"></b>')}<div class="pv"><div class="t" id="pt"></div></div>`),
    seoBlock(5, `${area("seo_description", "Meta description", D.seo_description, 3, "", '120–160 حروف، کی ورڈ + Book/Call جیسا لفظ <b id="dl"></b>')}<div class="pv"><div class="d" id="pd"></div></div>`),
    seoBlock(6, `${fld("h1", "H1 — main heading", D.h1, "text", "", "صفحے پر صرف ایک H1۔ خالی = پراپرٹی کا نام۔ کی ورڈ شامل کریں")}<label>H2 / H3 sections</label><small>ہر سیکشن میں ہیڈنگ + پیراگراف۔ مثلاً H2: "Why stay at our Bahria Town apartment?"، H3 اس کے نیچے۔ صفحے پر خود بن جائیں گے اور "On this page" فہرست بھی۔</small><div id="secrows"></div><button type="button" class="b4" id="secadd2">+ H2</button><button type="button" class="b4" id="secadd3">+ H3</button><input type="hidden" name="sections" value="${esc(x.sections || "")}">`),
    seoBlock(7, `<small>لمبی تفصیل اوپر Section 1 میں اور ہیڈنگ سیکشنز اوپر 6 میں لکھیں۔ <span id="wc"></span></small><small>اصول: 300+ الفاظ، کی ورڈ شروع کے 100 الفاظ میں، کثافت 0.5–2.5%، چھوٹے جملے اور پیراگراف، FAQ شامل کریں۔</small>`),
    seoBlock(8, `<label>Related stays (same host)</label>${others.length ? others.map(o => `<label class="ck"><input type="checkbox" name="rel" value="${o.id}" ${relSet.has(String(o.id)) ? "checked" : ""}> ${esc(o.title)}</label>`).join("") : "<small>ابھی کوئی دوسری پراپرٹی نہیں</small>"}
${area("internal_links", "Internal links", D.internal_links, 3, "", "ہر لائن: anchor text | /p/other-page (یا پورا لنک) — مثلاً: Three bed apartment | /p/3-three-bed-apartment")}${area("external_links", "External links", D.external_links, 3, "", "ہر لائن: anchor | https://link | nofollow (آخری حصہ اختیاری) — مثلاً: Lahore tourism | https://example.com")}`),
    seoBlock(9, `<small>تصاویر، alt متن اور caption اوپر Section 3 (Photos) میں ہیں۔ یہاں صرف جانچ ہے۔ alt میں کی ورڈ قدرتی انداز میں لکھیں، مثلاً: "Two bed apartment living room in Bahria Town Lahore"۔ تصاویر خود WebP میں چھوٹی ہو کر اپلوڈ ہوتی ہیں۔</small>`),
    seoBlock(10, `${sel("schema_type", "Schema type", D.schema_type, SCHEMA_TYPES)}${area("faq", "FAQ (FAQPage schema)", D.faq, 5, "", "ہر لائن میں: سوال | جواب — گوگل میں رچ نتیجہ")}
<div class="g2">${fld("rating_value", "Rating (1–5) — صرف اصلی ریویوز", D.rating_value, "number", 'min="1" max="5" step="0.1"')}${fld("rating_count", "Number of reviews", D.rating_count, "number", 'min="0"')}</div>
${area("custom_schema", "Custom JSON-LD (advanced)", D.custom_schema, 4, 'spellcheck="false"', "اختیاری۔ صحیح JSON ہونا لازم")}<small>خود بخود بنتے ہیں: LodgingBusiness، BreadcrumbList، FAQPage، VideoObject، ImageObject، Offer، Address، Geo</small>
${pageUrl ? `<a class="b b2" target="_blank" href="https://search.google.com/test/rich-results?url=${encodeURIComponent(pageUrl)}">Rich Results Test</a>` : ""}`),
    seoBlock(11, `<small>خود ہو چکا: تصاویر WebP/AVIF اور سائز کے مطابق، lazy-loading، width/height (layout shift نہیں)، پہلی تصویر ترجیح (LCP)، فونٹ preload + swap، ویڈیو صرف play پر، کوئی بھاری JS نہیں۔</small>${pageUrl ? `<a class="b b2" target="_blank" href="https://pagespeed.web.dev/analysis?url=${encodeURIComponent(pageUrl)}">Test PageSpeed</a><button type="button" class="b4" id="psb" data-url="${esc(pageUrl)}">⚡ Run speed test here</button><div id="psr" class="pv"></div>` : "<small>Save کے بعد PageSpeed ٹیسٹ کا بٹن آئے گا</small>"}`),
    seoBlock(12, `${fld("canonical_url", "Canonical URL (advanced)", D.canonical_url, "text", "", "خالی = خود صحیح بنتا ہے۔ صرف تب لکھیں جب یہی مواد کسی اور لنک پر ہو")}${fld("og_title", "Social share title", D.og_title, "text", "", "خالی = SEO title")}${area("og_description", "Social share description", D.og_description, 2, "", "خالی = Meta description")}
${imgField("og_image", "Share image (WhatsApp / Facebook)", D.og_image, "", "خالی = پہلی تصویر")}${chk("noindex", "Hide from Google (noindex)", D.noindex)}${chk("nofollow", "Don't follow links on this page (nofollow)", D.nofollow)}
<button type="button" class="b4" id="runaudit">Run final SEO audit</button><div id="audit" class="pv"></div>`),
  ].join("");

  const body = `<form method="post" action="/admin/prop/save" id="pf"><input type="hidden" name="id" value="${x.id || ""}"><input type="hidden" name="host_id" value="${esc(hid)}">
<h2 style="margin:6px 4px;color:#0f3d33">${x.id ? "Edit" : "New"} Property — ${esc(h.name)}</h2>
<div class="c"><h3>Profile &amp; cover</h3><div class="g2">${imgField("profile_pic", "Profile picture", D.profile_pic, "round", "گول تصویر (لوگو / ہوسٹ)")}${imgField("cover_photo", "Cover photo", D.cover_photo, "wide", "پراپرٹی صفحے کا اوپر والا بینر")}</div></div>
<div class="c"><h3>1. Basic information</h3>${fld("title", "Property name *", D.title, "text", "required")}
<label>Category (51 types) *<input id="cf" placeholder="🔍 Search category..."><select name="category" id="cat">${CATEGORIES.map(c => `<option ${c === (D.category || "Villa") ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
${area("short_description", "Short description", D.short_description, 2, "", "1-2 جملے، کارڈ اور SEO کے لیے")}${area("description", "Detailed description *", D.description, 9, "", "ماحول، کمرے، نظارہ، سہولیات، علاقہ؛ 300+ الفاظ گوگل کے لیے بہتر")}
${area("nearby_keywords", "Nearby places &amp; popular searches (optional)", D.nearby_keywords, 3, "", "مثلاً: apartment near Jasmine Mall, studio apartment in Bahria Town Lahore — مہمان کو چھوٹے More بٹن میں، گوگل سارا پڑھتا ہے")}</div>
<div class="c"><h3>2. Location &amp; map</h3>${fld("address", "Full address * (ایک لائن)", D.address, "text", "required", "مثلاً: Sector C, Bahria Town, Lahore")}<div class="g2">${fld("city", "City", D.city)}${fld("country", "Country", D.country)}</div>
<label>Google Maps link<div class="row"><input name="location_url" value="${esc(D.location_url)}" placeholder="https://maps.app.goo.gl/..."><button type="button" id="mg">Get</button></div><small id="mst">لنک پیسٹ کریں، لوکیشن خود نکل آئے گی</small></label>
<div class="g3">${fld("lat", "Latitude", D.lat, "text")}${fld("lng", "Longitude", D.lng, "text")}${fld("place_name", "Place name", D.place_name)}</div><iframe class="mp" id="mp" loading="lazy"></iframe></div>
<div class="c"><h3>3. Photos &amp; video</h3><label>Add photos <span id="pcount" style="color:#0f766e"></span><input type="file" id="pfile" multiple accept="image/*"></label><small id="pst">خود بخود چھوٹی (WebP) ہو کر اپلوڈ ہوتی ہیں۔ پہلی تصویر = کور۔ ◀ ▶ سے ترتیب بدلیں، ہر تصویر کا alt متن اور caption لکھیں۔</small>
<div id="pgrid" class="pg"></div><textarea name="images" hidden>${esc(x.images)}</textarea>
<h4>Video (optional)</h4><input type="file" id="vfile" accept="video/*"><small id="vst">MP4/MOV، زیادہ سے زیادہ 60 MB</small><input type="hidden" name="video_url" value="${esc(D.video_url)}"><video id="vprev" controls muted playsinline style="width:100%;max-height:240px;border-radius:12px;margin-top:8px;display:${D.video_url ? "block" : "none"}" src="${esc(D.video_url)}"></video>
${imgField("video_thumb", "Video thumbnail", D.video_thumb, "wide", "ویڈیو سے پہلے دکھنے والی تصویر")}${fld("video_title", "Video title", D.video_title, "text", "", "SEO (VideoObject schema) کے لیے")}${area("video_description", "Video description", D.video_description, 2)}</div>
<div class="c"><h3>4. Capacity &amp; spaces</h3><div class="g3">${fld("max_guests", "👥 Max guests *", D.max_guests, "number", 'min="1" required')}${fld("bedrooms", "🛏️ Bedrooms *", D.bedrooms, "number", 'min="0" required')}${fld("bathrooms", "🚿 Bathrooms *", D.bathrooms, "number", 'min="0" required')}${fld("kitchens", "🍳 Kitchens", D.kitchens, "number", 'min="0"')}${fld("lounges", "🛋️ Living lounge", D.lounges, "number", 'min="0"')}${fld("sofa_beds", "🛌 Sofa beds", D.sofa_beds, "number", 'min="0"')}</div></div>
<div class="c"><h3>5. Pricing &amp; timings</h3>${fld("price", "Daily rate / night (PKR) *", D.price, "number", 'min="1" required', "ٹیکس، صفائی اور تمام سروسز سمیت آخری قیمت")}
<div class="g2">${fld("deal_percent", "⚡ Day deal % (blank = none)", D.deal_percent, "number", 'min="1" max="90"')}${fld("deal_ends_at", "Deal ends (YYYY-MM-DD)", D.deal_ends_at)}</div>
${chk("hourly_enabled", "⏱ Offer hourly booking?", D.hourly_enabled, 'data-tg="hrly"')}<div class="sub" id="hrly"><div class="g2">${fld("min_hours", "Min booking (hours)", D.min_hours, "number", 'min="1"')}${fld("price_hourly", "Price per hour (PKR)", D.price_hourly, "number")}</div></div>
<div class="g2">${fld("checkin_time", "Check-in time", D.checkin_time, "time")}${fld("checkout_time", "Check-out time", D.checkout_time, "time")}</div>
${chk("self_checkin", "🔑 Enable self check-in?", D.self_checkin, 'data-tg="selfc"')}<div class="sub" id="selfc">${sel("self_checkin_type", "Access method", D.self_checkin_type || SELF_TYPES[0], SELF_TYPES)}${area("self_checkin_note", "Instructions for guests", D.self_checkin_note, 2)}</div>
<div class="g2">${fld("weekly_discount", "Weekly discount % (7+ days)", D.weekly_discount, "number", 'min="0" max="90"')}${fld("monthly_discount", "Monthly discount % (30+ days)", D.monthly_discount, "number", 'min="0" max="90"')}</div></div>
<div class="c"><h3>6. Amenities (${AMENITIES.length})</h3><div class="am">${AMENITIES.map(a => `<label class="ck"><input type="checkbox" name="am" value="${esc(a[0])}" ${have.has(a[0]) ? "checked" : ""}> ${a[1]} ${esc(a[0])}</label>`).join("")}</div>${fld("am_custom", "Other amenities", custom, "text", "", "کوما سے الگ: Pool table, Prayer mat")}</div>
<div class="c"><h3>7. Extra services (${SERVICES.length})</h3><small>مہمان کو اضافی سروسز دکھانے کے لیے ٹک لگائیں۔ Free یا قیمت لکھیں</small>${SERVICES.map((n, i) => { const s = sm[n] || {}; return `<div class="sv"><span>${esc(n)}</span><label class="ck"><input type="checkbox" name="sv_on_${i}" value="1" ${sm[n] ? "checked" : ""}> Offer</label><div><label class="ck" style="margin:0 0 4px"><input type="checkbox" name="sv_free_${i}" value="1" ${s.free ? "checked" : ""}> Free</label><input name="sv_price_${i}" type="number" placeholder="PKR" value="${esc(s.price ?? "")}"></div></div>`; }).join("")}</div>
<div class="c"><h3>8. Nearby places &amp; distance</h3><small>قریبی مشہور جگہیں اور فاصلہ (جیسے: Packages Mall | 2 km)</small><div id="nbrows"></div><button type="button" id="nbadd" class="b4">+ Add place</button></div>
<div class="c"><h3>9. Cancellation &amp; refund (3 tiers)</h3>${cx("offer", "Special offer / promotion stays", "⚡")}${cx("hourly", "Hourly stays", "⏱️")}${cx("daily", "Daily stays", "📅")}</div>
<div class="c"><h3>10. House rules</h3>${chk("rule_smoking", "🚭 Smoking allowed indoors?", D.rule_smoking)}${chk("rule_pets", "🐾 Pets allowed?", D.rule_pets)}${chk("rule_parties", "🎉 Parties / events allowed?", D.rule_parties)}${chk("rule_shoots", "📸 Professional photo shoots allowed?", D.rule_shoots)}${area("house_rules", "Additional house rules", D.house_rules, 3, "", "مثلاً: رات 10 بجے کے بعد خاموشی")}</div>
<div class="c"><h3>11. Contact for this property</h3><small>خالی چھوڑیں تو ہوسٹ پروفائل کے نمبر استعمال ہوں گے (فون: ${esc(h.phone || "-")}، واٹس ایپ: ${esc(h.whatsapp || "-")}، ای میل: ${esc(h.email || "-")})</small>
<div class="g2">${fld("contact_name", "Host name", D.contact_name)}${fld("contact_email", "Email", D.contact_email, "email")}${fld("contact_phone", "Phone", D.contact_phone)}${fld("contact_whatsapp", "WhatsApp", D.contact_whatsapp, "text", "", "92300... بغیر +")}</div>${fld("extra_link", "Extra link (Telegram / Instagram / other)", D.extra_link)}</div>
<div class="c" id="seoc"><h3>12. Advanced SEO — 12-point checklist</h3>
<div class="score"><div id="sc" class="circle">0</div><div><b>SEO score (Rank Math style)</b><small id="scl"></small></div></div>${seo}</div>
<div class="c">${chk("is_active", "✅ Active (visible on site)", D.is_active !== 0)}</div>
<div class="bar"><button>💾 Save property</button></div></form>`;
  return adminPage(body, clientScript({ cl: env.CLOUDINARY_CLOUD || "", pr: env.CLOUDINARY_PRESET || "", nb, secs, sub: h.subdomain, id: x.id || "ID", main: MAIN }));
}

// ---------- مین ایڈمن ----------
const jsonRes = o => new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });

export async function admin(request, env, url) {
  const p = url.pathname, isPost = request.method === "POST";
  if (p === "/admin/login") {
    if (isPost) {
      const f = await request.formData();
      if (env.ADMIN_KEY && f.get("key") === env.ADMIN_KEY)
        return new Response(null, { status: 302, headers: { location: "/admin", "set-cookie": "adm=" + await sha256("adm|" + env.ADMIN_KEY) + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000" } });
    }
    return shell("Login", `<form method="post" class="f"><h3>Admin</h3><input type="password" name="key" placeholder="ADMIN_KEY"><button>Login</button></form>`, ACSS);
  }
  if (!(await adminOk(request, env))) return go("/admin/login");
  const q = url.searchParams, f = isPost ? await request.formData() : null;

  if (p === "/admin/suggest") {
    const base = String(q.get("q") || "").trim().slice(0, 80), city = String(q.get("city") || "").trim().slice(0, 40);
    if (!base) return jsonRes({ ok: false, list: [] });
    const vs = [base, base + " near me", base + " price", "best " + base, ...(city ? [base + " " + city] : [])];
    const rs = await Promise.allSettled(vs.map(v => fetch("https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=pk&q=" + encodeURIComponent(v), { signal: AbortSignal.timeout(6000) }).then(r => r.json())));
    const set = new Set(); rs.forEach(r => { if (r.status === "fulfilled" && Array.isArray(r.value[1])) r.value[1].forEach(k => set.add(String(k))); });
    set.delete(base);
    return jsonRes({ ok: true, list: [...set].slice(0, 24) });
  }
  if (p === "/admin/speed") {
    const u = String(q.get("url") || ""); let ok = false;
    try { const uu = new URL(u); ok = uu.protocol === "https:" && (uu.hostname === MAIN || uu.hostname.endsWith("." + MAIN)); } catch (e) {}
    if (!ok) return jsonRes({ ok: false, msg: "صرف اپنی سائٹ کا لنک" });
    try {
      const r = await fetch("https://www.googleapis.com/pagespeedonline/v5/runPagespeed?category=PERFORMANCE&strategy=mobile&url=" + encodeURIComponent(u), { signal: AbortSignal.timeout(40000) });
      const j = await r.json();
      if (!j.lighthouseResult) return jsonRes({ ok: false, msg: (j.error && j.error.message) || "ٹیسٹ نہیں ہو سکا، تھوڑی دیر بعد دوبارہ کوشش کریں" });
      const a = j.lighthouseResult.audits, c = j.lighthouseResult.categories.performance;
      return jsonRes({ ok: true, score: Math.round((c.score || 0) * 100), lcp: a["largest-contentful-paint"].displayValue, cls: a["cumulative-layout-shift"].displayValue, tbt: a["total-blocking-time"].displayValue, fcp: a["first-contentful-paint"].displayValue });
    } catch (e) { return jsonRes({ ok: false, msg: "ٹیسٹ وقت پر مکمل نہیں ہوا" }); }
  }
  if (p === "/admin/resolve-map") return new Response(JSON.stringify(await resolveMap(q.get("url") || "")), { headers: { "content-type": "application/json" } });

  if (p === "/admin/host/save" && isPost) {
    const sub = String(f.get("subdomain") || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
    const cols = ["subdomain", ...HTXT, ...HNUM, ...HFLG];
    const v = [sub, ...HTXT.map(k => { const s = String(f.get(k) || "").trim(); return k === "google_verify" ? s.replace(/[^A-Za-z0-9_-]/g, "") : s; }),
      ...HNUM.map(k => num(f.get(k)) ?? (k === "billing_day" ? 1 : 0)), ...HFLG.map(k => f.get(k) ? 1 : 0)];
    try {
      if (f.get("id")) await env.DB.prepare(`UPDATE hosts SET ${cols.map(c => c + "=?").join(",")} WHERE id=?`).bind(...v, f.get("id")).run();
      else await env.DB.prepare(`INSERT INTO hosts (${cols.join(",")},report_token) VALUES (${cols.map(() => "?").join(",")},?)`).bind(...v, crypto.randomUUID().replaceAll("-", "")).run();
    } catch (e) { return adminPage(`<div class="c">Error: ${esc(e.message)} (سب ڈومین شاید پہلے سے موجود ہے)</div>`); }
    return go("/admin");
  }
  if (p === "/admin/host/toggle" && isPost) {
    await env.DB.prepare("UPDATE hosts SET is_active = 1 - COALESCE(is_active,1) WHERE id=?").bind(f.get("id")).run();
    return go("/admin");
  }
  if (p === "/admin/link/save" && isPost) {
    const label = slugify(f.get("label")), hid = f.get("host_id");
    let u = String(f.get("url") || "").trim();
    if (u && !/^https?:\/\//i.test(u)) u = "https://" + u;
    if (label && u && !RESERVED.includes(label)) await env.DB.prepare("INSERT INTO host_links (host_id,label,url) VALUES (?,?,?)").bind(hid, label, u).run();
    return go("/admin/links?host=" + hid);
  }
  if (p === "/admin/link/del" && isPost) {
    await env.DB.prepare("DELETE FROM host_links WHERE id=? AND host_id=?").bind(f.get("id"), f.get("host_id")).run();
    return go("/admin/links?host=" + f.get("host_id"));
  }
  if (p === "/admin/prop/save" && isPost) {
    const am = [...f.getAll("am"), ...String(f.get("am_custom") || "").split(",").map(s => s.trim()).filter(Boolean)];
    const svc = SERVICES.map((n, i) => f.get("sv_on_" + i) ? { name: n, free: !!f.get("sv_free_" + i), price: num(f.get("sv_price_" + i)) } : null).filter(Boolean);
    const nbN = f.getAll("nb_n"), nbD = f.getAll("nb_d");
    const nb = nbN.map((n, i) => String(n).trim() ? `${String(n).trim()} | ${String(nbD[i] || "").trim()}` : "").filter(Boolean).join("\n");
    let secs = []; try { secs = JSON.parse(f.get("sections") || "[]"); } catch (e) {}
    secs = (Array.isArray(secs) ? secs : []).filter(z => z && (z.l === "h2" || z.l === "h3")).slice(0, 40).map(z => ({ l: z.l, h: String(z.h || "").slice(0, 120), b: String(z.b || "").slice(0, 4000) })).filter(z => z.h || z.b);
    let cs = String(f.get("custom_schema") || "").trim(); if (cs) { try { JSON.parse(cs); } catch (e) { cs = ""; } }
    const computed = { amenities: am.join(", "), extra_services: svc.length ? JSON.stringify(svc) : "", nearby: nb, sections: secs.length ? JSON.stringify(secs) : "", related_ids: f.getAll("rel").map(z => String(z).replace(/\D/g, "")).filter(Boolean).join(","), custom_schema: cs };
    const cols = [...PTXT, ...PNUM, ...PFLG];
    const v = [...PTXT.map(k => k in computed ? computed[k] : k === "images" ? lines(f.get(k)).join("\n") : k === "slug" ? slugify(f.get("slug") || f.get("title")) : String(f.get(k) || "").trim()),
      ...PNUM.map(k => num(f.get(k))), ...PFLG.map(k => f.get(k) ? 1 : 0)];
    const hid = f.get("host_id");
    if (f.get("id")) await env.DB.prepare(`UPDATE properties SET ${cols.map(c => c + "=?").join(",")} WHERE id=? AND host_id=?`).bind(...v, f.get("id"), hid).run();
    else await env.DB.prepare(`INSERT INTO properties (host_id,${cols.join(",")}) VALUES (?,${cols.map(() => "?").join(",")})`).bind(hid, ...v).run();
    return go("/admin/props?host=" + hid);
  }
  if (p === "/admin/prop/copy" && isPost) {
    const x = await env.DB.prepare("SELECT * FROM properties WHERE id=? AND host_id=?").bind(f.get("id"), f.get("host_id")).first();
    if (x) {
      const cols = [...PTXT, ...PNUM, ...PFLG];
      const v = cols.map(k => k === "title" ? x.title + " (copy)" : k === "slug" ? "" : x[k] ?? null);
      await env.DB.prepare(`INSERT INTO properties (host_id,${cols.join(",")}) VALUES (?,${cols.map(() => "?").join(",")})`).bind(x.host_id, ...v).run();
    }
    return go("/admin/props?host=" + f.get("host_id"));
  }
  if (p === "/admin/prop/toggle" && isPost) {
    await env.DB.prepare("UPDATE properties SET is_active = 1 - COALESCE(is_active,1) WHERE id=? AND host_id=?").bind(f.get("id"), f.get("host_id")).run();
    return go("/admin/props?host=" + f.get("host_id"));
  }
  if (p === "/admin/prop/del" && isPost) {
    await env.DB.prepare("DELETE FROM properties WHERE id=? AND host_id=?").bind(f.get("id"), f.get("host_id")).run();
    return go("/admin/props?host=" + f.get("host_id"));
  }

  if (p === "/admin/links") {
    const h = await env.DB.prepare("SELECT * FROM hosts WHERE id=?").bind(q.get("host")).first();
    if (!h) return go("/admin");
    const { results } = await env.DB.prepare("SELECT * FROM host_links WHERE host_id=?").bind(h.id).all();
    return adminPage(`<h3>${esc(h.name)} — Extra links</h3><p><small>Instagram, TikTok, Facebook وغیرہ۔ ہر لنک پر کلک گنا جائے گا اور رپورٹ میں آئے گا۔</small></p>
<form method="post" action="/admin/link/save" class="c"><input type="hidden" name="host_id" value="${h.id}">${fld("label", "Name (instagram, tiktok, facebook ...)", "")}${fld("url", "Full link", "", "text")}<button>Add link</button></form>` +
      results.map(l => `<div class="c"><b>${esc(l.label)}</b><small>${esc(l.url)}</small>${post("/admin/link/del", { id: l.id, host_id: h.id }, "Delete", "b3", "Delete?")}</div>`).join(""));
  }
  if (p === "/admin/host") {
    const h = q.get("id") ? await env.DB.prepare("SELECT * FROM hosts WHERE id=?").bind(q.get("id")).first() : {};
    return adminPage(`<form method="post" action="/admin/host/save"><input type="hidden" name="id" value="${h.id || ""}">
<div class="c"><h3>${h.id ? "Edit" : "New"} Host — Basic</h3>${fld("name", "Host / Company name", h.name, "text", "required")}${fld("subdomain", "Subdomain", h.subdomain, "text", "required", "ahmed ← ahmed.likestays.co (چھوٹے حروف اور نمبر)")}${fld("city", "City", h.city)}
<div class="g2">${fld("phone", "Phone", h.phone, "text", "", "0300...")}${fld("whatsapp", "WhatsApp", h.whatsapp, "text", "", "92300... (بغیر +)")}</div>${fld("email", "Email", h.email)}${area("about", "About (ہوم پیج پر)", h.about)}</div>
<div class="c"><h3>Look</h3>${sel("theme", "Theme", h.theme || "rihaesh", Object.keys(THEMES))}${fld("brand_color", "Main colour", h.brand_color, "text", "", "مثلاً #F53B00 (خالی = تھیم کا رنگ)")}
<div class="g2">${imgField("logo_url", "Logo / profile picture", h.logo_url, "round")}${imgField("hero_image", "Cover photo", h.hero_image, "wide")}</div>
${fld("hero_title", "Main heading (H1)", h.hero_title, "text", "", "خالی = ہوسٹ کا نام۔ مثلاً: Luxury Apartments in Lahore")}${area("footer_text", "Footer text", h.footer_text, 2)}</div>
<div class="c"><h3>SEO (Google)</h3>${fld("seo_title", "SEO title", h.seo_title, "text", "", "50–60 حروف")}${area("seo_description", "SEO description", h.seo_description, 3, "", "120–160 حروف")}${fld("seo_keywords", "Keywords", h.seo_keywords, "text", "", "کوما سے الگ")}
${imgField("og_image", "Share image (WhatsApp/Facebook)", h.og_image)}${area("faq", "FAQ", h.faq, 5, "", "ہر لائن میں: سوال | جواب")}${fld("google_verify", "Google Search Console code", h.google_verify, "text", "", "صرف کوڈ")}${chk("noindex", "Hide this site from Google (noindex)", h.noindex)}</div>
<div class="c"><h3>Billing &amp; defaults</h3><div class="g3">${fld("monthly_fee", "Monthly fee", h.monthly_fee ?? 0, "number")}${fld("price_per_lead", "Price per lead", h.price_per_lead ?? 0, "number")}${fld("billing_day", "Billing day (1-28)", h.billing_day ?? 1, "number")}</div>
<div class="g2">${sel("default_currency", "Default currency", h.default_currency || "PKR", ["PKR", "USD", "AED", "SAR", "GBP", "EUR"])}${sel("default_lang", "Default language", h.default_lang || "en", ["en", "ur"])}</div></div>
<div class="bar"><button>💾 Save host</button></div></form>`, hostClient(env));
  }
  if (p === "/admin/props") {
    const h = await env.DB.prepare("SELECT * FROM hosts WHERE id=?").bind(q.get("host")).first();
    if (!h) return go("/admin");
    const { results } = await env.DB.prepare("SELECT * FROM properties WHERE host_id=? ORDER BY id DESC").bind(h.id).all();
    return adminPage(`<h3>${esc(h.name)} — Properties</h3><a class="b" href="/admin/prop?host=${h.id}">+ New property</a>` + results.map(x => `<div class="c"><b>${esc(x.title)}</b> ${x.is_active === 0 ? "🔴" : "🟢"}<small>${esc(x.category || "")} · ${esc(x.city || "")} · ${pk(x.price)}${x.deal_percent ? " · Deal " + x.deal_percent + "%" : ""}</small>
<a class="b b2" href="/admin/prop?host=${h.id}&id=${x.id}">Edit</a><a class="b b2" target="_blank" href="https://${h.subdomain}.${MAIN}/p/${propSlug(x)}">View</a>${post("/admin/prop/copy", { id: x.id, host_id: h.id }, "Copy", "b4")}${post("/admin/prop/toggle", { id: x.id, host_id: h.id }, x.is_active === 0 ? "On" : "Off", "b2")}${post("/admin/prop/del", { id: x.id, host_id: h.id }, "Delete", "b3", "Delete?")}</div>`).join(""));
  }
  if (p === "/admin/prop") {
    const hid = q.get("host");
    const h = await env.DB.prepare("SELECT * FROM hosts WHERE id=?").bind(hid).first();
    if (!h) return go("/admin");
    const x = q.get("id") ? await env.DB.prepare("SELECT * FROM properties WHERE id=? AND host_id=?").bind(q.get("id"), hid).first() : { is_active: 1 };
    const others = (await env.DB.prepare("SELECT id, title FROM properties WHERE host_id=? AND id<>? ORDER BY id DESC").bind(hid, x && x.id || 0).all()).results;
    return propForm(x || { is_active: 1 }, hid, h, env, others);
  }
  // ڈیش بورڈ
  const { results } = await env.DB.prepare("SELECT h.*, (SELECT COUNT(*) FROM properties p WHERE p.host_id=h.id) AS pc FROM hosts h ORDER BY h.id DESC").all();
  return adminPage(`<h3>Hosts (${results.length})</h3><a class="b" href="/admin/host">+ New host</a>` + results.map(h => `<div class="c"><b>${esc(h.name)}</b> ${h.is_active === 0 ? "🔴" : "🟢"} · ${esc(h.city || "")} · ${h.pc} properties
<small>🔗 https://${esc(h.subdomain)}.${MAIN}</small><small>📊 https://${esc(h.subdomain)}.${MAIN}/r/${esc(h.report_token || "")}</small>
<a class="b b2" href="/admin/props?host=${h.id}">Properties</a><a class="b b2" href="/admin/links?host=${h.id}">Links</a><a class="b b2" href="/admin/host?id=${h.id}">Edit</a><a class="b b2" target="_blank" href="https://${esc(h.subdomain)}.${MAIN}">Open</a>${post("/admin/host/toggle", { id: h.id }, h.is_active === 0 ? "On" : "Off", "b2")}</div>`).join(""));
}
