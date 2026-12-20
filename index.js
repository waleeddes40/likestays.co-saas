// =====================================================
//  index.js — راؤٹر، ایڈمن، سیٹ اپ، ٹیلیگرام
//  یوزر والی سائیڈ public.js میں ہے
// =====================================================
import { esc, num, slugify, go, pk, lines, ymd, CATS, MAIN, shell, THEMES, propSlug, sha256, getCookie, recordClick, reportPage, homePage, propPage } from "./public.js";

// ---------- سیٹ اپ (ایک بار کھولیں، بار بار بھی محفوظ) ----------
const HOSTC = ["is_active INTEGER DEFAULT 1", "billing_day INTEGER DEFAULT 1", "monthly_fee INTEGER DEFAULT 0", "price_per_lead INTEGER DEFAULT 0", "last_paid_at TEXT", "report_token TEXT", "city TEXT", "about TEXT", "seo_title TEXT", "seo_description TEXT", "theme TEXT DEFAULT 'rihaesh'", "default_currency TEXT DEFAULT 'PKR'", "default_lang TEXT DEFAULT 'en'", "seo_keywords TEXT", "og_image TEXT", "logo_url TEXT", "hero_image TEXT", "hero_title TEXT", "brand_color TEXT", "faq TEXT", "footer_text TEXT", "google_verify TEXT", "noindex INTEGER DEFAULT 0"];
const PROPC = ["bedrooms INTEGER", "amenities TEXT", "location_url TEXT", "seo_title TEXT", "seo_description TEXT", "is_active INTEGER DEFAULT 1", "category TEXT", "bathrooms INTEGER", "max_guests INTEGER", "hourly_enabled INTEGER DEFAULT 0", "price_hourly INTEGER", "deal_percent INTEGER", "deal_ends_at TEXT", "weekly_discount INTEGER", "monthly_discount INTEGER", "checkin_time TEXT", "self_checkin INTEGER DEFAULT 0", "video_url TEXT", "slug TEXT", "seo_keywords TEXT", "focus_keyword TEXT", "short_description TEXT", "address TEXT", "og_image TEXT", "faq TEXT", "nearby TEXT", "house_rules TEXT", "checkout_time TEXT", "cancellation TEXT", "h1 TEXT", "noindex INTEGER DEFAULT 0"];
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

// ---------- ایڈمن ----------
const ACSS = `body{font-family:system-ui,sans-serif;margin:0;background:#f4f5f7;color:#111}nav{background:#111;padding:12px 16px}nav a{color:#fff;margin-right:16px;text-decoration:none;font-weight:600}
.w{max-width:760px;margin:0 auto;padding:14px}.c{background:#fff;border-radius:12px;padding:14px;margin:10px 0;box-shadow:0 1px 3px #0001}
label{display:block;margin:10px 0 2px;font-size:13px;color:#555}input,select,textarea{width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;font:inherit;box-sizing:border-box}
label.ck{display:flex;gap:8px;align-items:center}label.ck input{width:auto}button,.b{display:inline-block;background:#F53B00;color:#fff;border:0;border-radius:8px;padding:10px 14px;font:inherit;font-weight:600;text-decoration:none;cursor:pointer;margin:4px 4px 0 0}
.b2{background:#374151}.b3{background:#b91c1c}small{color:#666;word-break:break-all;display:block}.f{max-width:340px;margin:60px auto;background:#fff;padding:20px;border-radius:12px}h3{margin:0 0 6px}
h4{margin:22px 0 4px;padding-top:12px;border-top:2px solid #eee;color:#F53B00}.ok{color:#15803d}.no{color:#b91c1c}
.pv{border:1px solid #ddd;border-radius:10px;padding:10px;background:#fff;margin:8px 0}.pv .t{color:#1a0dab;font-size:18px}.pv .u{color:#006621;font-size:13px;word-break:break-all}.pv .d{color:#545454;font-size:13px}#seo div{margin:3px 0;font-size:14px}`;
const fld = (n, l, v = "", t = "text", x = "", hint = "") => `<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${x}>${hint ? `<small>${hint}</small>` : ""}</label>`;
const area = (n, l, v = "", r = 4, x = "", hint = "") => `<label>${l}<textarea name="${n}" rows="${r}" ${x}>${esc(v)}</textarea>${hint ? `<small>${hint}</small>` : ""}</label>`;
const sel = (n, l, v, o) => `<label>${l}<select name="${n}">${o.map(x => `<option ${x === v ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
const chk = (n, l, v) => `<label class="ck"><input type="checkbox" name="${n}" value="1" ${v ? "checked" : ""}> ${l}</label>`;
const upl = (t, l, multi = false, v = "") => `<label>${l}<input type="file" data-t="${t}" ${v ? `data-v="${v}"` : ""} accept="image/*${v ? ",video/*" : ""}" ${multi ? "multiple" : ""}><small></small></label>`;
const post = (action, fields, label, cls = "", confirmMsg = "") => `<form method="post" action="${action}" style="display:inline" ${confirmMsg ? `onsubmit="return confirm('${confirmMsg}')"` : ""}>${Object.entries(fields).map(([k, v]) => `<input type="hidden" name="${k}" value="${esc(v)}">`).join("")}<button class="${cls}">${label}</button></form>`;
const adminPage = body => shell("Admin", `<nav><a href="/admin">Dashboard</a><a href="/admin/host">+ Host</a></nav><div class="w">${body}</div>`, ACSS);
const adminOk = async (r, env) => !!env.ADMIN_KEY && getCookie(r, "adm") === await sha256("adm|" + env.ADMIN_KEY);

const upJs = env => `<script>const CL=${JSON.stringify(env.CLOUDINARY_CLOUD || "")},PR=${JSON.stringify(env.CLOUDINARY_PRESET || "")};
document.querySelectorAll("input[data-t]").forEach(inp=>inp.onchange=async()=>{const st=inp.nextElementSibling;if(!CL||!PR){st.textContent="CLOUDINARY secrets missing";return}
for(const f of inp.files){st.textContent="Uploading "+f.name+"...";const d=new FormData();d.append("file",f);d.append("upload_preset",PR);
try{const r=await fetch("https://api.cloudinary.com/v1_1/"+CL+"/auto/upload",{method:"POST",body:d});const j=await r.json();
if(!j.secure_url){st.textContent="Error: "+(j.error&&j.error.message);return}
const name=(j.resource_type=="video"&&inp.dataset.v)?inp.dataset.v:inp.dataset.t;const t=document.querySelector("[name="+name+"]");
if(t.tagName=="TEXTAREA")t.value=(t.value.trim()+"\\n"+j.secure_url).trim();else t.value=j.secure_url;t.dispatchEvent(new Event("input"))}catch(x){st.textContent="Error: "+x.message;return}}
st.textContent="Done ✅";inp.value=""});</script>`;

// SEO چیکر (Yoast جیسا): لائیو گوگل پریویو + چیک لسٹ
const seoJs = (sub, id) => `<div class="c"><b>Google preview</b><div class="pv"><div class="t" id="pt"></div><div class="u" id="pu"></div><div class="d" id="pd"></div></div><b>SEO checklist</b><div id="seo"></div></div>
<script>(function(){const g=n=>document.querySelector("[name="+n+"]"),e=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
function run(){const title=(g("seo_title").value||g("title").value).trim(),desc=(g("seo_description").value||g("short_description").value||g("description").value).replace(/\\s+/g," ").trim(),fk=g("focus_keyword").value.trim().toLowerCase(),
slug=(g("slug").value||g("title").value).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),long=g("description").value.trim(),imgs=g("images").value.split("\\n").filter(x=>x.trim()),
alts=imgs.filter(x=>x.indexOf("|")>0&&x.split("|")[1].trim()).length,fs=fk.replace(/[^a-z0-9]+/g,"-");
const C=[[title.length>=30&&title.length<=60,"Title length 30–60 ("+title.length+")"],[desc.length>=120&&desc.length<=160,"Description length 120–160 ("+desc.length+")"],[!!fk,"Focus keyword set"],
[!!fk&&title.toLowerCase().indexOf(fk)>=0,"Keyword in title"],[!!fk&&desc.toLowerCase().indexOf(fk)>=0,"Keyword in description"],[!!fk&&slug.indexOf(fs)>=0,"Keyword in URL"],
[!!fk&&long.toLowerCase().indexOf(fk)>=0,"Keyword in long description"],[long.length>=300,"Long description 300+ chars ("+long.length+")"],[imgs.length>=3,"3+ photos ("+imgs.length+")"],
[imgs.length>0&&alts==imgs.length,"Every photo has alt text ("+alts+"/"+imgs.length+")"],[!!g("faq").value.trim(),"FAQ added (helps Google rich results)"]];
document.getElementById("seo").innerHTML=C.map(c=>'<div class="'+(c[0]?"ok":"no")+'">'+(c[0]?"✔ ":"✖ ")+e(c[1])+"</div>").join("");
document.getElementById("pt").textContent=title.slice(0,60);document.getElementById("pu").textContent="https://${sub}.${MAIN}/p/${id}-"+slug;document.getElementById("pd").textContent=desc.slice(0,160)}
document.querySelectorAll("input,textarea").forEach(x=>x.addEventListener("input",run));run()})();</script>`;

const HTXT = ["name", "city", "phone", "whatsapp", "email", "about", "seo_title", "seo_description", "seo_keywords", "og_image", "logo_url", "hero_image", "hero_title", "brand_color", "faq", "footer_text", "google_verify", "theme", "default_currency", "default_lang"];
const HNUM = ["monthly_fee", "price_per_lead", "billing_day"];
const HFLG = ["noindex"];
const PTXT = ["title", "slug", "h1", "category", "city", "address", "short_description", "description", "amenities", "nearby", "house_rules", "cancellation", "checkin_time", "checkout_time", "location_url", "deal_ends_at", "images", "video_url", "og_image", "focus_keyword", "seo_title", "seo_description", "seo_keywords", "faq"];
const PNUM = ["price", "bedrooms", "bathrooms", "max_guests", "price_hourly", "deal_percent", "weekly_discount", "monthly_discount"];
const PFLG = ["hourly_enabled", "self_checkin", "is_active", "noindex"];
const RESERVED = ["whatsapp", "phone", "email", "location"];

async function admin(request, env, url) {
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
    const cols = [...PTXT, ...PNUM, ...PFLG];
    const v = [...PTXT.map(k => k === "images" ? lines(f.get(k)).join("\n") : k === "slug" ? slugify(f.get("slug") || f.get("title")) : String(f.get(k) || "").trim()),
      ...PNUM.map(k => num(f.get(k))), ...PFLG.map(k => f.get(k) ? 1 : 0)];
    const hid = f.get("host_id");
    if (f.get("id")) await env.DB.prepare(`UPDATE properties SET ${cols.map(c => c + "=?").join(",")} WHERE id=? AND host_id=?`).bind(...v, f.get("id"), hid).run();
    else await env.DB.prepare(`INSERT INTO properties (host_id,${cols.join(",")}) VALUES (?,${cols.map(() => "?").join(",")})`).bind(hid, ...v).run();
    return go("/admin/props?host=" + hid);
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
    return adminPage(`<form method="post" action="/admin/host/save" class="c"><h3>${h.id ? "Edit" : "New"} Host</h3><input type="hidden" name="id" value="${h.id || ""}">
<h4>Basic</h4>${fld("name", "Host / Company name", h.name)}${fld("subdomain", "Subdomain", h.subdomain, "text", "", "ahmed ← ahmed.likestays.co (چھوٹے حروف اور نمبر)")}${fld("city", "City", h.city)}
${fld("phone", "Phone", h.phone, "text", "", "0300...")}${fld("whatsapp", "WhatsApp", h.whatsapp, "text", "", "92300... (بغیر + کے)")}${fld("email", "Email", h.email)}${area("about", "About (hero کے نیچے دکھے گا)", h.about)}
<h4>Look</h4>${sel("theme", "Theme", h.theme || "rihaesh", Object.keys(THEMES))}${fld("brand_color", "Main colour", h.brand_color, "text", "", "مثلاً #F53B00 (خالی = تھیم کا رنگ)")}
${upl("logo_url", "Upload logo")}${fld("logo_url", "Logo link", h.logo_url)}${upl("hero_image", "Upload hero (cover) image")}${fld("hero_image", "Hero image link", h.hero_image)}
${fld("hero_title", "Main heading (H1)", h.hero_title, "text", "", "خالی = ہوسٹ کا نام۔ گوگل کے لیے اس میں اپنا اہم کی ورڈ لکھیں، مثلاً: Luxury Apartments in Lahore")}${area("footer_text", "Footer text", h.footer_text, 2)}
<h4>SEO (Google)</h4>${fld("seo_title", "SEO title", h.seo_title, "text", "", "50–60 حروف، کی ورڈ شروع میں")}${area("seo_description", "SEO description", h.seo_description, 3, "", "120–160 حروف")}
${fld("seo_keywords", "Keywords", h.seo_keywords, "text", "", "کوما سے الگ: apartments in lahore, short stay lahore")}${upl("og_image", "Upload share image")}${fld("og_image", "Share image (WhatsApp/Facebook)", h.og_image)}
${area("faq", "FAQ", h.faq, 5, "", "ہر لائن میں: سوال | جواب (گوگل میں رچ نتائج میں آ سکتا ہے)")}${fld("google_verify", "Google Search Console code", h.google_verify, "text", "", "صرف کوڈ (content=\"...\" کے اندر والا)")}${chk("noindex", "Hide this site from Google (noindex)", h.noindex)}
<h4>Billing &amp; defaults</h4>${fld("monthly_fee", "Monthly fee", h.monthly_fee ?? 0, "number")}${fld("price_per_lead", "Price per lead", h.price_per_lead ?? 0, "number")}${fld("billing_day", "Billing day (1-28)", h.billing_day ?? 1, "number")}
${sel("default_currency", "Default currency", h.default_currency || "PKR", ["PKR", "USD", "AED", "SAR", "GBP", "EUR"])}${sel("default_lang", "Default language", h.default_lang || "en", ["en", "ur"])}
<button>Save</button></form>${upJs(env)}`);
  }
  if (p === "/admin/props") {
    const h = await env.DB.prepare("SELECT * FROM hosts WHERE id=?").bind(q.get("host")).first();
    if (!h) return go("/admin");
    const { results } = await env.DB.prepare("SELECT * FROM properties WHERE host_id=? ORDER BY id DESC").bind(h.id).all();
    return adminPage(`<h3>${esc(h.name)} — Properties</h3><a class="b" href="/admin/prop?host=${h.id}">+ New property</a>` + results.map(x => `<div class="c"><b>${esc(x.title)}</b> ${x.is_active === 0 ? "🔴" : "🟢"}<small>${esc(x.category || "")} · ${esc(x.city || "")} · ${pk(x.price)}${x.deal_percent ? " · Deal " + x.deal_percent + "%" : ""}</small>
<a class="b b2" href="/admin/prop?host=${h.id}&id=${x.id}">Edit</a><a class="b b2" target="_blank" href="https://${h.subdomain}.${MAIN}/p/${propSlug(x)}">View</a>${post("/admin/prop/toggle", { id: x.id, host_id: h.id }, x.is_active === 0 ? "On" : "Off", "b2")}${post("/admin/prop/del", { id: x.id, host_id: h.id }, "Delete", "b3", "Delete?")}</div>`).join(""));
  }
  if (p === "/admin/prop") {
    const hid = q.get("host");
    const h = await env.DB.prepare("SELECT subdomain FROM hosts WHERE id=?").bind(hid).first();
    if (!h) return go("/admin");
    const x = q.get("id") ? await env.DB.prepare("SELECT * FROM properties WHERE id=? AND host_id=?").bind(q.get("id"), hid).first() : { is_active: 1 };
    return adminPage(`<form method="post" action="/admin/prop/save" class="c"><h3>${x.id ? "Edit" : "New"} Property</h3><input type="hidden" name="id" value="${x.id || ""}"><input type="hidden" name="host_id" value="${esc(hid)}">
<h4>Basics</h4>${fld("title", "Title", x.title)}${sel("category", "Category", x.category || "Apartment", CATS)}${fld("city", "City / Area", x.city)}${fld("address", "Address / Society", x.address)}${fld("price", "Price per night (PKR)", x.price, "number")}
${fld("bedrooms", "Bedrooms", x.bedrooms, "number")}${fld("bathrooms", "Bathrooms", x.bathrooms, "number")}${fld("max_guests", "Max guests", x.max_guests, "number")}
<h4>Content</h4>${fld("h1", "Page heading (H1)", x.h1, "text", "", "خالی = Title۔ گوگل پر سب سے اہم سرخی")}${area("short_description", "Short description", x.short_description, 3, "", "1-2 جملے، کارڈ اور SEO کے لیے")}
${area("description", "Long description", x.description, 10, "", "جتنا چاہیں لکھیں۔ 300+ حروف بہتر۔ اپنا کی ورڈ قدرتی انداز میں شامل کریں")}${fld("amenities", "Amenities", x.amenities, "text", "", "کوما سے الگ: WiFi, AC, Parking")}
${area("nearby", "Nearby places", x.nearby, 4, "", "ہر لائن میں ایک: Packages Mall - 5 min")}${area("house_rules", "House rules", x.house_rules, 3)}${area("cancellation", "Cancellation policy", x.cancellation, 2)}
${fld("checkin_time", "Check-in time", x.checkin_time, "time")}${fld("checkout_time", "Check-out time", x.checkout_time, "time")}${chk("self_checkin", "Self check-in", x.self_checkin)}${fld("location_url", "Google Maps link", x.location_url)}
<h4>Offers</h4>${chk("hourly_enabled", "Hourly booking", x.hourly_enabled)}${fld("price_hourly", "Price per hour", x.price_hourly, "number")}
${fld("deal_percent", "Day deal % (blank = no deal)", x.deal_percent, "number")}${fld("deal_ends_at", "Deal ends (YYYY-MM-DD, optional)", x.deal_ends_at)}
${fld("weekly_discount", "Weekly discount % (7+ days)", x.weekly_discount, "number")}${fld("monthly_discount", "Monthly discount % (30+ days)", x.monthly_discount, "number")}
<h4>Photos &amp; video</h4>${upl("images", "Upload photos / video", true, "video_url")}
${area("images", "Photos (one per line, first = cover)", x.images, 6, "", "فارمیٹ: لنک | تصویر کا alt متن — مثلاً: https://... | Two bed apartment living room Lahore (گوگل امیجز کے لیے)")}${fld("video_url", "Video link", x.video_url)}${upl("og_image", "Upload share image")}${fld("og_image", "Share image (optional)", x.og_image, "text", "", "خالی = پہلی تصویر")}
<h4>SEO</h4>${fld("focus_keyword", "Focus keyword", x.focus_keyword, "text", "", "جس لفظ پر گوگل میں آنا ہے، مثلاً: 2 bed apartment lahore")}${fld("seo_title", "SEO title", x.seo_title, "text", "", "50–60 حروف")}
${area("seo_description", "SEO description", x.seo_description, 3, "", "120–160 حروف")}${fld("seo_keywords", "Extra keywords", x.seo_keywords, "text", "", "کوما سے الگ")}${fld("slug", "URL slug", x.slug, "text", "", "انگریزی، چھوٹے حروف، ڈیش سے الگ: two-bed-apartment-lahore (خالی = Title سے خود بنے گا)")}
${area("faq", "FAQ", x.faq, 5, "", "ہر لائن میں: سوال | جواب")}${chk("noindex", "Hide from Google (noindex)", x.noindex)}${chk("is_active", "Active (visible on site)", x.is_active !== 0)}
<button>Save</button></form>${seoJs(h.subdomain, x.id || "ID")}${upJs(env)}`);
  }
  // ڈیش بورڈ
  const { results } = await env.DB.prepare("SELECT h.*, (SELECT COUNT(*) FROM properties p WHERE p.host_id=h.id) AS pc FROM hosts h ORDER BY h.id DESC").all();
  return adminPage(`<h3>Hosts (${results.length})</h3><a class="b" href="/admin/host">+ New host</a>` + results.map(h => `<div class="c"><b>${esc(h.name)}</b> ${h.is_active === 0 ? "🔴" : "🟢"} · ${esc(h.city || "")} · ${h.pc} properties
<small>🔗 https://${esc(h.subdomain)}.${MAIN}</small><small>📊 https://${esc(h.subdomain)}.${MAIN}/r/${esc(h.report_token || "")}</small>
<a class="b b2" href="/admin/props?host=${h.id}">Properties</a><a class="b b2" href="/admin/links?host=${h.id}">Links</a><a class="b b2" href="/admin/host?id=${h.id}">Edit</a><a class="b b2" target="_blank" href="https://${esc(h.subdomain)}.${MAIN}">Open</a>${post("/admin/host/toggle", { id: h.id }, h.is_active === 0 ? "On" : "Off", "b2")}</div>`).join(""));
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
        const prop = pid ? await env.DB.prepare("SELECT title, city, location_url FROM properties WHERE id=? AND host_id=?").bind(pid, h.id).first() : null;
        let target = null;
        if (type === "whatsapp" && h.whatsapp) target = `https://wa.me/${h.whatsapp}${prop ? "?text=" + encodeURIComponent("Hi, I am interested in: " + prop.title) : ""}`;
        else if (type === "phone" && h.phone) target = `tel:${h.phone}`;
        else if (type === "email" && h.email) target = `mailto:${h.email}`;
        else if (type === "location") target = (prop && prop.location_url) || `https://www.google.com/maps/search/${encodeURIComponent((prop && (prop.city || prop.title)) || h.city || h.name)}`;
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
