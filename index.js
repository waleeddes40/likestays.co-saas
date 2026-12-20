const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = v => (v === "" || v == null || isNaN(Number(v))) ? null : Number(v);
const slugify = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "stay";
const go = to => new Response(null, { status: 302, headers: { location: to } });
const pk = n => "PKR " + Number(n || 0).toLocaleString("en-US");
const lines = s => String(s || "").split("\n").map(x => x.trim()).filter(Boolean);
const propSlug = p => `${p.id}-${p.slug || slugify(p.title)}`;
const imgList = (p, alt) => lines(p.images).map((l, i) => { const [u, a] = l.split("|").map(x => x.trim()); return { u, a: a || `${alt} ${i + 1}` }; }).filter(x => x.u);
const faqList = s => lines(s).map(l => { const i = l.indexOf("|"); return i > 0 ? { q: l.slice(0, i).trim(), a: l.slice(i + 1).trim() } : null; }).filter(Boolean);
const pad = n => String(n).padStart(2, "0");
const ymd = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|monitor/i;
const CATS = ["Apartment", "House", "Villa", "Farmhouse", "Cottage", "Penthouse", "Room", "Hotel"];
const MAIN = "likestays.co";

async function sha256(t) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
function getCookie(r, n) {
  const m = (r.headers.get("cookie") || "").match(new RegExp("(?:^|; )" + n + "=([^;]*)"));
  return m ? m[1] : null;
}
const shell = (title, body, css, head = "", status = 200) => new Response(
  `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>${head}<style>${css}</style></head><body>${body}</body></html>`,
  { status, headers: { "content-type": "text/html; charset=utf-8" } });

// ---------- تھیم (باقی تھیمز بعد میں یہیں شامل ہوں گی) ----------
const THEMES = {
  rihaesh: `:root{--c:#F53B00;--t:#111827;--m:#6b7280;--l:#e5e7eb}
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;color:var(--t);background:#fff;padding-bottom:76px}
a{color:inherit;text-decoration:none}
.top{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--l);position:sticky;top:0;background:#fff;z-index:5}
.top b{font-size:20px;color:var(--c)}.top select{border:1px solid var(--l);border-radius:20px;padding:6px 8px;background:#fff;font:inherit;font-size:13px}
.hero{padding:26px 16px 6px;text-align:center}.hero h1{font-size:30px;margin:0 0 6px}.hero p{color:var(--m);margin:0}
.chips{display:flex;gap:8px;overflow-x:auto;padding:14px 16px}.chip{border:1px solid var(--l);background:#fff;border-radius:22px;padding:9px 18px;font:inherit;white-space:nowrap;cursor:pointer}.chip.on{background:var(--c);color:#fff;border-color:var(--c)}
h2.sec{display:inline-block;background:var(--c);color:#fff;border-radius:10px;padding:8px 16px;margin:18px 16px 4px;font-size:20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:22px;padding:12px 16px}
.ph{position:relative;aspect-ratio:4/3;border-radius:24px;overflow:hidden;background:#eee}.ph img{width:100%;height:100%;object-fit:cover}
.bd{position:absolute;left:10px;bottom:10px;background:var(--c);color:#fff;border-radius:14px;padding:5px 11px;font-size:13px;font-weight:700}
.card h3{margin:10px 0 2px;font-size:18px}.sub{color:var(--m);font-size:15px}.pr{font-size:20px;font-weight:800;margin-top:4px}.pr.d{color:var(--c)}.pr s{font-size:15px;color:var(--m);font-weight:500;margin:0 6px}.pr small{font-size:14px;color:var(--m);font-weight:400}
.acts{display:flex;gap:8px;margin:8px 0}.btn{flex:1;text-align:center;padding:10px;border-radius:12px;border:1px solid var(--l);font-weight:600;font-size:14px;background:#fff}.btn.p{background:var(--c);border-color:var(--c);color:#fff}
.bar{position:fixed;bottom:0;left:0;right:0;display:flex;gap:8px;padding:10px 12px;background:#fff;border-top:1px solid var(--l);z-index:6}
.wrap{max-width:820px;margin:0 auto;padding:0 16px}.gal{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding:12px 16px}.gal img{height:300px;max-width:88%;border-radius:20px;scroll-snap-align:center;object-fit:cover}
.tag{display:inline-block;border:1px solid var(--l);border-radius:18px;padding:6px 12px;margin:3px;font-size:14px}.desc{white-space:pre-line;line-height:1.7}
.rep{width:100%;border-collapse:collapse}.rep td,.rep th{border-bottom:1px solid var(--l);padding:8px;text-align:center}
.hero.img{background-size:cover;background-position:center;color:#fff;padding:70px 16px}.hero.img p{color:#fff}.logo{height:34px;max-width:160px;object-fit:contain}
.faq details{border-bottom:1px solid var(--l);padding:10px 0}.faq summary{font-weight:600;cursor:pointer}ul.nb{padding-left:18px;line-height:1.8}h2{font-size:20px;margin:22px 0 8px}` };

// ---------- کلائنٹ سائیڈ (زبان + کرنسی) ----------
const CLIENT = (l, c) => `<script>
const T={en:{all:"All",deals:"Today's Discounts",stays:"All stays",night:"/night",hour:"/hour",beds:"beds",baths:"baths",guests:"guests",wa:"WhatsApp",call:"Call",loc:"Location",weekly:"Weekly discount",monthly:"Monthly discount",hourly:"Hourly booking",amen:"Amenities",checkin:"Check-in",self:"Self check-in",links:"Links",deal:"Deal",off:"off"},
ur:{all:"سب",deals:"آج کی رعایتیں",stays:"تمام رہائشیں",night:"/رات",hour:"/گھنٹہ",beds:"بیڈ",baths:"باتھ",guests:"مہمان",wa:"واٹس ایپ",call:"کال",loc:"لوکیشن",weekly:"ہفتہ وار رعایت",monthly:"ماہانہ رعایت",hourly:"ہاورلی بکنگ",amen:"سہولیات",checkin:"چیک اِن",self:"سیلف چیک اِن",links:"لنکس",deal:"ڈیل",off:"رعایت"}};
const R={PKR:1,USD:.0036,AED:.0132,SAR:.0135,GBP:.0028,EUR:.0033};
let L=localStorage.getItem("l")||"${l}",C=localStorage.getItem("c")||"${c}";
function ap(){document.documentElement.lang=L;document.documentElement.dir=L=="ur"?"rtl":"ltr";
document.querySelectorAll("[data-i]").forEach(e=>{e.textContent=T[L][e.dataset.i]||e.textContent});
document.querySelectorAll("[data-p]").forEach(e=>{e.textContent=C+" "+Math.round(e.dataset.p*(R[C]||1)).toLocaleString("en-US")});
document.getElementById("ls").value=L;document.getElementById("cs").value=C}
document.getElementById("ls").onchange=e=>{L=e.target.value;localStorage.setItem("l",L);ap()};
document.getElementById("cs").onchange=e=>{C=e.target.value;localStorage.setItem("c",C);ap()};
document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("on"));b.classList.add("on");document.querySelectorAll(".card").forEach(k=>{k.style.display=(!b.dataset.c||k.dataset.cat==b.dataset.c)?"":"none"})});
ap();
fetch("https://open.er-api.com/v6/latest/PKR").then(r=>r.json()).then(j=>{if(j.rates){for(const k in R)if(j.rates[k])R[k]=j.rates[k];ap()}}).catch(()=>{});
</script>`;

const HEAD_FONT = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">`;
const topBar = h => `<header class="top">${h.logo_url ? `<img class="logo" src="${esc(imgU(h.logo_url, 300))}" alt="${esc(h.name)}">` : `<b>${esc(h.name)}</b>`}<span><select id="cs">${["PKR", "USD", "AED", "SAR", "GBP", "EUR"].map(x => `<option>${x}</option>`).join("")}</select> <select id="ls"><option value="en">English</option><option value="ur">اردو</option></select></span></header>`;
const imgU = (u, w) => u.includes("res.cloudinary.com") ? u.replace("/upload/", `/upload/f_auto,q_auto,w_${w}/`) : u;
const dealOf = (p, today) => (p.deal_percent > 0 && (!p.deal_ends_at || p.deal_ends_at >= today)) ? { now: Math.round((p.price || 0) * (100 - p.deal_percent) / 100), old: p.price || 0, pct: p.deal_percent } : null;
const priceHtml = (p, d) => d
  ? `<div class="pr d"><span data-p="${d.now}">${pk(d.now)}</span><s data-p="${d.old}">${pk(d.old)}</s><small data-i="night">/night</small></div>`
  : `<div class="pr"><span data-p="${p.price || 0}">${pk(p.price)}</span> <small data-i="night">/night</small></div>`;
const stats = p => [p.bedrooms && `${p.bedrooms} <span data-i="beds">beds</span>`, p.bathrooms && `${p.bathrooms} <span data-i="baths">baths</span>`, p.max_guests && `${p.max_guests} <span data-i="guests">guests</span>`].filter(Boolean).join(" · ");

function card(p, today) {
  const d = dealOf(p, today), im0 = imgList(p, p.title)[0], im = im0 && im0.u;
  const link = `/p/${propSlug(p)}`;
  return `<article class="card" data-cat="${esc(p.category)}"><a href="${link}"><div class="ph">${im ? `<img loading="lazy" src="${esc(imgU(im, 700))}" alt="${esc(im0.a)}">` : ""}${d ? `<span class="bd">${d.pct}% <span data-i="off">off</span></span>` : ""}</div>
<h3>${esc(p.title)}</h3><div class="sub">${esc(p.category || "")}${p.city ? " · " + esc(p.city) : ""}</div><div class="sub">${stats(p)}</div>${priceHtml(p, d)}</a>
<div class="acts"><a class="btn p" href="/go/whatsapp?p=${p.id}" data-i="wa">WhatsApp</a><a class="btn" href="/go/phone?p=${p.id}" data-i="call">Call</a><a class="btn" href="/go/location?p=${p.id}" data-i="loc">Location</a></div></article>`;
}
const barHtml = `<div class="bar"><a class="btn p" href="/go/whatsapp" data-i="wa">WhatsApp</a><a class="btn" href="/go/phone" data-i="call">Call</a></div>`;

// ---------- کلک ریکارڈ ----------
async function recordClick(env, request, hostId, type, propertyId = null) {
  try {
    const ua = request.headers.get("user-agent") || "";
    if (BOT.test(ua)) return;
    const ip = request.headers.get("cf-connecting-ip") || "0";
    const day = ymd(new Date());
    const v = await sha256(`${ip}|${ua}|${day}|${hostId}`);
    await env.DB.prepare("INSERT OR IGNORE INTO leads (host_id, property_id, type, visitor_hash, day) VALUES (?, ?, ?, ?, ?)")
      .bind(hostId, propertyId, type, v, day).run();
  } catch (e) {}
}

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

// ---------- ہوسٹ کی رپورٹ ----------
async function reportPage(env, token) {
  const h = token ? await env.DB.prepare("SELECT * FROM hosts WHERE report_token=?").bind(token).first() : null;
  if (!h) return shell("Not found", "<p>Not found</p>", "", "", 404);
  const since = ymd(new Date(Date.now() - 30 * 864e5));
  const t = (await env.DB.prepare("SELECT type, COUNT(*) c FROM leads WHERE host_id=? AND day>=? GROUP BY type").bind(h.id, since).all()).results;
  const pp = (await env.DB.prepare("SELECT p.id, p.title, l.type, COUNT(*) c FROM leads l JOIN properties p ON p.id=l.property_id WHERE l.host_id=? AND l.day>=? GROUP BY p.id, l.type").bind(h.id, since).all()).results;
  const tot = {}; t.forEach(r => tot[r.type] = r.c);
  const by = {}; pp.forEach(r => { (by[r.id] ||= { title: r.title })[r.type] = r.c; });
  const col = ["card", "whatsapp", "phone", "location"];
  return shell("Report " + h.name, `<div class="wrap"><h2>${esc(h.name)}</h2><p>Last 30 days</p>
<table class="rep"><tr><th>Visits</th><th>Cards</th><th>Location</th><th>WhatsApp</th><th>Phone</th><th>Email</th></tr>
<tr><td>${tot.view || 0}</td><td>${tot.card || 0}</td><td>${tot.location || 0}</td><td>${tot.whatsapp || 0}</td><td>${tot.phone || 0}</td><td>${tot.email || 0}</td></tr></table>
<h3>Properties</h3><table class="rep"><tr><th></th><th>Views</th><th>WhatsApp</th><th>Call</th><th>Map</th></tr>${Object.values(by).map(r => `<tr><td>${esc(r.title)}</td>${col.map(k => `<td>${r[k] || 0}</td>`).join("")}</tr>`).join("") || "<tr><td colspan=5>-</td></tr>"}</table></div>`,
    THEMES.rihaesh, `<meta name="robots" content="noindex">`);
}

// ---------- SEO ہیلپرز ----------
const themeCss = h => (THEMES[h.theme] || THEMES.rihaesh) + (/^#[0-9a-fA-F]{3,8}$/.test(h.brand_color || "") ? `:root{--c:${h.brand_color}}` : "");
const jld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const faqHtml = f => f.length ? `<div class="faq"><h3>FAQ</h3>${f.map(x => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join("")}</div>` : "";
const faqLd = f => f.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: f.map(x => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) } : null;
function seoHead({ title, desc, canon, img, kw, noindex, ld = [], verify, type = "website" }) {
  return `${HEAD_FONT}<meta name="description" content="${esc(desc)}">${kw ? `<meta name="keywords" content="${esc(kw)}">` : ""}<link rel="canonical" href="${esc(canon)}">
<meta name="robots" content="${noindex ? "noindex,nofollow" : "index,follow,max-image-preview:large"}">${verify ? `<meta name="google-site-verification" content="${esc(verify)}">` : ""}
<meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canon)}">${img ? `<meta property="og:image" content="${esc(img)}">` : ""}
<meta name="twitter:card" content="${img ? "summary_large_image" : "summary"}"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}">${ld.filter(Boolean).map(jld).join("")}`;
}

// ---------- پراپرٹی صفحہ ----------
async function propPage(env, request, h, pid, today, path) {
  const p = await env.DB.prepare("SELECT * FROM properties WHERE id=? AND host_id=? AND COALESCE(is_active,1)=1").bind(pid, h.id).first();
  if (!p) return shell("Not found", `<div class="wrap"><h2>Not found</h2></div>`, themeCss(h), "", 404);
  if (path !== "/p/" + propSlug(p)) return new Response(null, { status: 301, headers: { location: "/p/" + propSlug(p) } });
  await recordClick(env, request, h.id, "card", p.id);
  const d = dealOf(p, today), ims = imgList(p, p.title), am = String(p.amenities || "").split(/[,\n]/).map(s => s.trim()).filter(Boolean);
  const nb = lines(p.nearby), faq = faqList(p.faq);
  const desc = p.seo_description || p.short_description || String(p.description || "").replace(/\s+/g, " ").slice(0, 155);
  const title = p.seo_title || `${p.title} | ${h.name}`;
  const base = `https://${h.subdomain}.${MAIN}`, canon = `${base}/p/${propSlug(p)}`;
  const lodging = {
    "@context": "https://schema.org", "@type": "LodgingBusiness", name: p.title, description: desc, url: canon,
    image: ims.slice(0, 6).map(x => imgU(x.u, 1200)), telephone: h.phone || undefined, priceRange: pk(d ? d.now : p.price),
    address: { "@type": "PostalAddress", streetAddress: p.address || undefined, addressLocality: p.city || h.city || "", addressCountry: "PK" },
    numberOfRooms: p.bedrooms || undefined, checkinTime: p.checkin_time || undefined, checkoutTime: p.checkout_time || undefined,
    amenityFeature: am.map(a => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
    makesOffer: { "@type": "Offer", price: d ? d.now : p.price, priceCurrency: "PKR" },
  };
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: h.name, item: base + "/" }, { "@type": "ListItem", position: 2, name: p.title, item: canon }] };
  const head = seoHead({ title, desc, canon, img: imgU(p.og_image || (ims[0] && ims[0].u) || "", 1200) || "", kw: [p.focus_keyword, p.seo_keywords].filter(Boolean).join(", "), noindex: p.noindex || h.noindex, ld: [lodging, crumbs, faqLd(faq)], verify: h.google_verify });
  const body = `${topBar(h)}${ims.length ? `<div class="gal">${ims.map((x, i) => `<img src="${esc(imgU(x.u, 1000))}" alt="${esc(x.a)}" ${i ? 'loading="lazy"' : ""}>`).join("")}</div>` : ""}
<div class="wrap"><h1>${esc(p.h1 || p.title)}</h1><div class="sub">${esc(p.category || "")}${p.city ? " · " + esc(p.city) : ""}${p.address ? " · " + esc(p.address) : ""}</div><div class="sub">${stats(p)}</div>${priceHtml(p, d)}
${p.short_description ? `<p><b>${esc(p.short_description)}</b></p>` : ""}
${p.hourly_enabled && p.price_hourly ? `<p>⏱ <span data-i="hourly">Hourly booking</span>: <b data-p="${p.price_hourly}">${pk(p.price_hourly)}</b><small data-i="hour">/hour</small></p>` : ""}
${p.weekly_discount ? `<p>🏷 <span data-i="weekly">Weekly discount</span>: ${p.weekly_discount}%</p>` : ""}${p.monthly_discount ? `<p>🏷 <span data-i="monthly">Monthly discount</span>: ${p.monthly_discount}%</p>` : ""}
${p.checkin_time || p.checkout_time ? `<p>🕑 <span data-i="checkin">Check-in</span>: ${esc(p.checkin_time || "-")} · Check-out: ${esc(p.checkout_time || "-")}${p.self_checkin ? ` · 🔑 <span data-i="self">Self check-in</span>` : ""}</p>` : ""}
<div class="desc">${esc(p.description || "")}</div>${am.length ? `<h2 data-i="amen">Amenities</h2>${am.map(a => `<span class="tag">${esc(a)}</span>`).join("")}` : ""}
${nb.length ? `<h2>Nearby</h2><ul class="nb">${nb.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${p.house_rules ? `<h2>House rules</h2><div class="desc">${esc(p.house_rules)}</div>` : ""}${p.cancellation ? `<h2>Cancellation</h2><div class="desc">${esc(p.cancellation)}</div>` : ""}
${p.video_url ? `<video controls preload="none" style="width:100%;border-radius:16px;margin-top:14px" src="${esc(p.video_url)}"></video>` : ""}${faqHtml(faq)}
<div class="acts"><a class="btn p" href="/go/whatsapp?p=${p.id}" data-i="wa">WhatsApp</a><a class="btn" href="/go/phone?p=${p.id}" data-i="call">Call</a><a class="btn" href="/go/location?p=${p.id}" data-i="loc">Location</a></div></div>${barHtml}${CLIENT(h.default_lang || "en", h.default_currency || "PKR")}`;
  return shell(title, body, themeCss(h), head);
}

// ---------- ہوسٹ کا ہوم ----------
async function homePage(env, request, h, today) {
  await recordClick(env, request, h.id, "view");
  const props = (await env.DB.prepare("SELECT * FROM properties WHERE host_id=? AND COALESCE(is_active,1)=1 ORDER BY id DESC").bind(h.id).all()).results;
  const links = (await env.DB.prepare("SELECT label, url FROM host_links WHERE host_id=?").bind(h.id).all()).results;
  const deals = props.filter(x => dealOf(x, today)), cats = [...new Set(props.map(x => x.category).filter(Boolean))], faq = faqList(h.faq);
  const title = h.seo_title || `${h.hero_title || h.name}${h.city ? " - " + h.city : ""}`, desc = h.seo_description || h.about || `${h.name} stays`;
  const base = `https://${h.subdomain}.${MAIN}`;
  const org = { "@context": "https://schema.org", "@type": "Organization", name: h.name, url: base + "/", logo: h.logo_url || undefined, telephone: h.phone || undefined, sameAs: links.map(l => l.url) };
  const site = { "@context": "https://schema.org", "@type": "WebSite", name: h.name, url: base + "/" };
  const head = seoHead({ title, desc, canon: base + "/", img: imgU(h.og_image || h.hero_image || (props[0] ? (imgList(props[0], "")[0] || {}).u : "") || "", 1200), kw: h.seo_keywords, noindex: h.noindex, ld: [org, site, faqLd(faq)], verify: h.google_verify });
  const hs = h.hero_image ? ` style="background-image:linear-gradient(#0006,#0006),url('${esc(imgU(h.hero_image, 1400))}')"` : "";
  const body = `${topBar(h)}<div class="hero${h.hero_image ? " img" : ""}"${hs}><h1>${esc(h.hero_title || h.name)}</h1><p>${esc(h.about || "")}</p></div>
<div class="chips"><button class="chip on" data-c="" data-i="all">All</button>${cats.map(c => `<button class="chip" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>
${deals.length ? `<h2 class="sec" data-i="deals">Today's Discounts</h2><div class="grid">${deals.map(x => card(x, today)).join("")}</div>` : ""}
<h2 class="sec" data-i="stays">All stays</h2><div class="grid">${props.map(x => card(x, today)).join("")}</div>
${links.length ? `<div class="wrap"><h3 data-i="links">Links</h3>${links.map(l => `<a class="tag" href="/go/${esc(l.label)}">${esc(l.label)}</a>`).join("")}</div>` : ""}
<div class="wrap">${faqHtml(faq)}${h.footer_text ? `<p class="sub">${esc(h.footer_text)}</p>` : ""}</div>${barHtml}${CLIENT(h.default_lang || "en", h.default_currency || "PKR")}`;
  return shell(title, body, themeCss(h), head);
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
