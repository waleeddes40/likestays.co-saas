// =====================================================
//  public.js — یوزر والی سائیڈ (ہوسٹ کا ہوم، پراپرٹی صفحہ، رپورٹ)
//  اس فائل میں ڈیزائن، تھیم اور SEO ہے۔ ایڈمن index.js میں ہے۔
// =====================================================
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const num = v => (v === "" || v == null || isNaN(Number(v))) ? null : Number(v);
export const slugify = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "stay";
export const go = to => new Response(null, { status: 302, headers: { location: to } });
export const pk = n => "PKR " + Number(n || 0).toLocaleString("en-US");
export const lines = s => String(s || "").split("\n").map(x => x.trim()).filter(Boolean);
const pad = n => String(n).padStart(2, "0");
export const ymd = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
export const CATS = ["Apartment", "House", "Villa", "Farmhouse", "Cottage", "Penthouse", "Room", "Hotel"];
export const MAIN = "likestays.co";
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|monitor/i;

export const propSlug = p => `${p.id}-${p.slug || slugify(p.title)}`;
const imgList = (p, alt) => lines(p.images).map((l, i) => { const [u, a, c] = l.split("|").map(x => x.trim()); return { u, a: a || `${alt} ${i + 1}`, c: c || "" }; }).filter(x => x.u);
const faqList = s => lines(s).map(l => { const i = l.indexOf("|"); return i > 0 ? { q: l.slice(0, i).trim(), a: l.slice(i + 1).trim() } : null; }).filter(Boolean);

export async function sha256(t) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
export function getCookie(r, n) {
  const m = (r.headers.get("cookie") || "").match(new RegExp("(?:^|; )" + n + "=([^;]*)"));
  return m ? m[1] : null;
}
export const shell = (title, body, css, head = "", status = 200) => new Response(
  `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>${head}<style>${css}</style></head><body>${body}</body></html>`,
  { status, headers: { "content-type": "text/html; charset=utf-8" } });

// ---------- تھیم (باقی تھیمز بعد میں یہیں شامل ہوں گی) ----------
export const THEMES = {
  rihaesh: `:root{--c:#F53B00;--t:#111827;--m:#6b7280;--l:#e5e7eb;--bg:#fff;--s:#f9fafb}
body.dk{--t:#f3f4f6;--m:#9ca3af;--l:#2a2e37;--bg:#0f1115;--s:#171a21}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:Inter,system-ui,sans-serif;color:var(--t);background:var(--bg);padding-bottom:84px}
a{color:inherit;text-decoration:none}img{max-width:100%}button{font:inherit;color:inherit}
.top{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 16px;border-bottom:1px solid var(--l);position:sticky;top:0;background:var(--bg);z-index:5}
.top b{font-size:20px;color:var(--c)}.logo{height:34px;max-width:150px;object-fit:contain}.tools{display:flex;gap:6px;align-items:center}
.top select,.ib{border:1px solid var(--l);border-radius:20px;padding:6px 9px;background:var(--bg);color:var(--t);font:inherit;font-size:13px;cursor:pointer}
.hero{padding:30px 16px 8px;text-align:center}.hero h1{font-size:30px;margin:0 0 6px;line-height:1.25}.hero p{color:var(--m);margin:0}
.hero.img{background-size:cover;background-position:center;color:#fff;padding:70px 16px}.hero.img p{color:#fff}
.srch{display:flex;align-items:center;gap:8px;margin:16px;border:1px solid var(--l);border-radius:40px;padding:6px 8px 6px 18px;box-shadow:0 4px 14px #0001;background:var(--bg)}
.srch input{flex:1;border:0;outline:0;background:transparent;color:var(--t);font:inherit;font-size:16px;min-width:0}.srch span{background:var(--c);color:#fff;border-radius:50%;width:38px;height:38px;display:grid;place-items:center}
.chips{display:flex;gap:8px;overflow-x:auto;padding:4px 16px 12px;scrollbar-width:none}.chip{border:1px solid var(--l);background:var(--bg);border-radius:22px;padding:9px 18px;white-space:nowrap;cursor:pointer}.chip.on{background:var(--c);color:#fff;border-color:var(--c)}
h2.sec{display:inline-block;background:var(--c);color:#fff;border-radius:10px;padding:8px 16px;margin:18px 16px 4px;font-size:20px}
h2{font-size:20px;margin:22px 0 8px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:24px;padding:12px 16px}
.card{position:relative}.ph{position:relative;aspect-ratio:4/3;border-radius:24px;overflow:hidden;background:var(--s)}
.sl{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;height:100%;scrollbar-width:none}.sl::-webkit-scrollbar{display:none}
.sl a{flex:0 0 100%;scroll-snap-align:center;display:block;height:100%}.sl img{width:100%;height:100%;object-fit:cover;display:block}
.dots{position:absolute;bottom:10px;right:12px;display:flex;gap:5px;pointer-events:none}.dots span{width:7px;height:7px;border-radius:7px;background:#fff8;transition:.2s}.dots span.on{background:#fff;width:20px}
.hrt,.shr{position:absolute;right:10px;width:38px;height:38px;border-radius:50%;border:0;background:#fffe;display:grid;place-items:center;font-size:19px;cursor:pointer;color:#111}.hrt{top:10px}.shr{top:56px}.hrt.on{color:var(--c)}
.bd{position:absolute;left:10px;bottom:10px;background:var(--c);color:#fff;border-radius:14px;padding:5px 11px;font-size:13px;font-weight:700;pointer-events:none}
.card h3{margin:10px 0 2px;font-size:18px}.sub{color:var(--m);font-size:15px}.pr{font-size:20px;font-weight:800;margin-top:4px}.pr.d{color:var(--c)}.pr s{font-size:15px;color:var(--m);font-weight:500;margin:0 6px}.pr small{font-size:14px;color:var(--m);font-weight:400}
.acts{display:flex;gap:8px;margin:8px 0}.btn{flex:1;text-align:center;padding:11px;border-radius:12px;border:1px solid var(--l);font-weight:600;font-size:14px;background:var(--bg)}.btn.p{background:var(--c);border-color:var(--c);color:#fff}
.bar{position:fixed;bottom:0;left:0;right:0;display:flex;gap:8px;align-items:center;padding:10px 12px;background:var(--bg);border-top:1px solid var(--l);z-index:6}.bar .bp{flex:1.3;font-weight:800;font-size:17px;line-height:1.2}.bar .bp small{display:block;font-weight:400;color:var(--m);font-size:12px}
.wrap{max-width:860px;margin:0 auto;padding:0 16px}.crumb{font-size:13px;color:var(--m);padding:10px 0}
.gal{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px 16px;scrollbar-width:none}.gal img{height:320px;max-width:90%;border-radius:20px;scroll-snap-align:center;object-fit:cover;cursor:zoom-in}
.lb{position:fixed;inset:0;background:#000e;display:grid;place-items:center;z-index:50;cursor:zoom-out}.lb img{max-width:96%;max-height:92%;border-radius:8px}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:10px;margin:14px 0}.fact{border:1px solid var(--l);border-radius:14px;padding:10px;text-align:center;background:var(--s);font-size:13px;color:var(--m)}.fact b{display:block;font-size:18px;color:var(--t)}
.tag{display:inline-block;border:1px solid var(--l);border-radius:18px;padding:6px 12px;margin:3px;font-size:14px}.desc{white-space:pre-line;line-height:1.75}
.faq details{border-bottom:1px solid var(--l);padding:10px 0}.faq summary{font-weight:600;cursor:pointer}ul.nb{padding-left:18px;line-height:1.8}
.toast{position:fixed;bottom:96px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 18px;border-radius:20px;z-index:60;font-size:14px}
.cover{position:relative;max-width:1100px;margin:0 auto 38px}.cover>img:first-child{width:100%;height:auto;aspect-ratio:10/3;object-fit:cover;display:block;border-radius:0 0 24px 24px}
.avatar{width:84px;height:84px;border-radius:50%;object-fit:cover;border:4px solid var(--bg);position:absolute;left:20px;bottom:-34px;background:var(--s)}.avatar.s{position:static;width:40px;height:40px;border-width:2px;vertical-align:middle}
.toc{border:1px solid var(--l);border-radius:14px;padding:12px;margin:14px 0;background:var(--s)}.toc a{display:block;padding:4px 0;color:var(--c)}.toc b{display:block;margin-bottom:4px}
iframe.map{width:100%;height:260px;border:0;border-radius:16px}details.more{margin:12px 0;color:var(--m)}details.more summary{cursor:pointer;font-weight:600}
.rep{width:100%;border-collapse:collapse}.rep td,.rep th{border-bottom:1px solid var(--l);padding:8px;text-align:center}` };

export const themeCss = h => (THEMES[h.theme] || THEMES.rihaesh) + (/^#[0-9a-fA-F]{3,8}$/.test(h.brand_color || "") ? `:root{--c:${h.brand_color}}` : "");

// ---------- کلائنٹ سائیڈ: زبان، کرنسی، سرچ، فیورٹ، سلائیڈر، شیئر، ڈارک ----------
const CLIENT = (l, c) => `<script>
const T={en:{all:"All",deals:"Today's Discounts",stays:"All stays",night:"/night",hour:"/hour",beds:"beds",baths:"baths",guests:"guests",wa:"WhatsApp",call:"Call",loc:"Location",weekly:"Weekly discount",monthly:"Monthly discount",hourly:"Hourly booking",amen:"Amenities",checkin:"Check-in",self:"Self check-in",links:"Links",off:"off",search:"Search city, area or name",saved:"Saved",copied:"Link copied",none:"No stays found",similar:"More stays",nearby:"Nearby",rules:"House rules",cancel:"Cancellation",faq:"FAQ",services:"Extra services",free:"Free",map:"Location",more:"More",toc:"On this page"},
ur:{all:"سب",deals:"آج کی رعایتیں",stays:"تمام رہائشیں",night:"/رات",hour:"/گھنٹہ",beds:"بیڈ",baths:"باتھ",guests:"مہمان",wa:"واٹس ایپ",call:"کال",loc:"لوکیشن",weekly:"ہفتہ وار رعایت",monthly:"ماہانہ رعایت",hourly:"ہاورلی بکنگ",amen:"سہولیات",checkin:"چیک اِن",self:"سیلف چیک اِن",links:"لنکس",off:"رعایت",search:"شہر، علاقہ یا نام تلاش کریں",saved:"محفوظ",copied:"لنک کاپی ہو گیا",none:"کوئی رہائش نہیں ملی",similar:"مزید رہائشیں",nearby:"قریبی مقامات",rules:"گھر کے اصول",cancel:"کینسلیشن",faq:"عام سوالات",services:"اضافی سروسز",free:"مفت",map:"لوکیشن",more:"مزید",toc:"اس صفحے پر"}};
const R={PKR:1,USD:.0036,AED:.0132,SAR:.0135,GBP:.0028,EUR:.0033};
const $=s=>document.querySelectorAll(s);
let L=localStorage.getItem("l")||"${l}",C=localStorage.getItem("c")||"${c}",F=[],CAT="",Q="",SV=false;
try{F=JSON.parse(localStorage.getItem("fav")||"[]")}catch(e){}
if(localStorage.getItem("dk")=="1")document.body.classList.add("dk");
function ap(){document.documentElement.lang=L;document.documentElement.dir=L=="ur"?"rtl":"ltr";
$("[data-i]").forEach(e=>{e.textContent=T[L][e.dataset.i]||e.textContent});
$("[data-ph]").forEach(e=>{e.placeholder=T[L][e.dataset.ph]||e.placeholder});
$("[data-p]").forEach(e=>{e.textContent=C+" "+Math.round(e.dataset.p*(R[C]||1)).toLocaleString("en-US")});
document.getElementById("ls").value=L;document.getElementById("cs").value=C}
function hr(){$(".hrt").forEach(b=>{const on=F.indexOf(b.dataset.id)>=0;b.classList.toggle("on",on);b.textContent=on?"♥":"♡"})}
function flt(){let n=0;$(".card").forEach(k=>{const ok=(!CAT||k.dataset.cat==CAT)&&(!Q||k.dataset.t.indexOf(Q)>=0)&&(!SV||F.indexOf(k.dataset.id)>=0);k.style.display=ok?"":"none";if(ok)n++});
const e=document.getElementById("none");if(e)e.style.display=n?"none":"block"}
function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
document.getElementById("ls").onchange=e=>{L=e.target.value;localStorage.setItem("l",L);ap()};
document.getElementById("cs").onchange=e=>{C=e.target.value;localStorage.setItem("c",C);ap()};
document.getElementById("dk").onclick=()=>{document.body.classList.toggle("dk");localStorage.setItem("dk",document.body.classList.contains("dk")?"1":"0")};
$(".chip[data-c]").forEach(b=>b.onclick=()=>{$(".chip[data-c]").forEach(x=>x.classList.remove("on"));b.classList.add("on");CAT=b.dataset.c;flt()});
const sv=document.getElementById("sv");if(sv)sv.onclick=()=>{SV=!SV;sv.classList.toggle("on",SV);flt()};
const q=document.getElementById("q");if(q)q.oninput=()=>{Q=q.value.toLowerCase().trim();flt()};
$(".hrt").forEach(b=>b.onclick=e=>{e.preventDefault();const id=b.dataset.id,i=F.indexOf(id);if(i<0)F.push(id);else F.splice(i,1);localStorage.setItem("fav",JSON.stringify(F));hr();if(SV)flt()});
$(".shr").forEach(b=>b.onclick=e=>{e.preventDefault();const u=location.origin+b.dataset.u;if(navigator.share){navigator.share({title:b.dataset.n,url:u}).catch(()=>{})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(()=>toast(T[L].copied))}});
$(".sl").forEach(s=>{const d=s.parentElement.querySelectorAll(".dots span");if(!d.length)return;s.addEventListener("scroll",()=>{const i=Math.round(Math.abs(s.scrollLeft)/s.clientWidth);d.forEach((x,j)=>x.classList.toggle("on",j==i))},{passive:true})});
$(".gal img").forEach(im=>im.onclick=()=>{const o=document.createElement("div");o.className="lb";const i=document.createElement("img");i.src=im.src;o.appendChild(i);o.onclick=()=>o.remove();document.body.appendChild(o)});
ap();hr();
fetch("https://open.er-api.com/v6/latest/PKR").then(r=>r.json()).then(j=>{if(j.rates){for(const k in R)if(j.rates[k])R[k]=j.rates[k];ap()}}).catch(()=>{});
</script>`;

const HEAD_FONT = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://res.cloudinary.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">`;
const topBar = h => `<header class="top">${h.logo_url ? `<a href="/"><img class="logo" src="${esc(imgU(h.logo_url, 300))}" alt="${esc(h.name)}"></a>` : `<a href="/"><b>${esc(h.name)}</b></a>`}<span class="tools"><button class="ib" id="dk" aria-label="Dark mode">🌙</button><select id="cs" aria-label="Currency">${["PKR", "USD", "AED", "SAR", "GBP", "EUR"].map(x => `<option>${x}</option>`).join("")}</select><select id="ls" aria-label="Language"><option value="en">English</option><option value="ur">اردو</option></select></span></header>`;
const imgU = (u, w) => u && u.includes("res.cloudinary.com") ? u.replace("/upload/", `/upload/f_auto,q_auto,w_${w}/`) : u;
const dealOf = (p, today) => (p.deal_percent > 0 && (!p.deal_ends_at || p.deal_ends_at >= today)) ? { now: Math.round((p.price || 0) * (100 - p.deal_percent) / 100), old: p.price || 0, pct: p.deal_percent } : null;
const priceHtml = (p, d) => d
  ? `<div class="pr d"><span data-p="${d.now}">${pk(d.now)}</span><s data-p="${d.old}">${pk(d.old)}</s><small data-i="night">/night</small></div>`
  : `<div class="pr"><span data-p="${p.price || 0}">${pk(p.price)}</span> <small data-i="night">/night</small></div>`;
const stats = p => [p.bedrooms && `${p.bedrooms} <span data-i="beds">beds</span>`, p.bathrooms && `${p.bathrooms} <span data-i="baths">baths</span>`, p.max_guests && `${p.max_guests} <span data-i="guests">guests</span>`].filter(Boolean).join(" · ");

function card(p, today, i = 9) {
  const d = dealOf(p, today), link = "/p/" + propSlug(p);
  let ims = imgList(p, p.title).slice(0, 5); if (!ims.length && p.cover_photo) ims = [{ u: p.cover_photo, a: p.title }];
  const t = [p.title, p.city, p.category, p.address].filter(Boolean).join(" ").toLowerCase();
  return `<article class="card" data-id="${p.id}" data-cat="${esc(p.category)}" data-t="${esc(t)}"><div class="ph"><div class="sl">${ims.length
    ? ims.map((x, j) => `<a href="${link}" tabindex="-1"><img ${i < 2 && j === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="600" height="450" src="${esc(imgU(x.u, 600))}" alt="${esc(x.a)}"></a>`).join("")
    : `<a href="${link}"></a>`}</div>
${d ? `<span class="bd">${d.pct}% <span data-i="off">off</span></span>` : ""}<button class="hrt" data-id="${p.id}" aria-label="Save">♡</button><button class="shr" data-u="${link}" data-n="${esc(p.title)}" aria-label="Share">↗</button>
${ims.length > 1 ? `<div class="dots">${ims.map((_, j) => `<span class="${j ? "" : "on"}"></span>`).join("")}</div>` : ""}</div>
<a href="${link}"><h3>${esc(p.title)}</h3><div class="sub">${esc(p.category || "")}${p.city ? " · " + esc(p.city) : ""}</div><div class="sub">${stats(p)}</div>${priceHtml(p, d)}</a>
<div class="acts"><a class="btn p" href="/go/whatsapp?p=${p.id}" data-i="wa">WhatsApp</a><a class="btn" href="/go/phone?p=${p.id}" data-i="call">Call</a><a class="btn" href="/go/location?p=${p.id}" data-i="loc">Location</a></div></article>`;
}
const barHtml = (inner = "") => `<div class="bar">${inner}<a class="btn p" href="/go/whatsapp" data-i="wa">WhatsApp</a><a class="btn" href="/go/phone" data-i="call">Call</a></div>`;

// ---------- کلک ریکارڈ ----------
export async function recordClick(env, request, hostId, type, propertyId = null) {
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

// ---------- ہوسٹ کی رپورٹ (خفیہ لنک) ----------
export async function reportPage(env, token) {
  const h = token ? await env.DB.prepare("SELECT * FROM hosts WHERE report_token=?").bind(token).first() : null;
  if (!h) return shell("Not found", "<p>Not found</p>", "", "", 404);
  const since = ymd(new Date(Date.now() - 30 * 864e5));
  const t = (await env.DB.prepare("SELECT type, COUNT(*) c FROM leads WHERE host_id=? AND day>=? GROUP BY type").bind(h.id, since).all()).results;
  const pp = (await env.DB.prepare("SELECT p.id, p.title, l.type, COUNT(*) c FROM leads l JOIN properties p ON p.id=l.property_id WHERE l.host_id=? AND l.day>=? GROUP BY p.id, l.type").bind(h.id, since).all()).results;
  const tot = {}; t.forEach(r => tot[r.type] = r.c);
  const by = {}; pp.forEach(r => { (by[r.id] ||= { title: r.title })[r.type] = r.c; });
  const col = ["card", "whatsapp", "phone", "location"];
  const extra = Object.keys(tot).filter(k => !["view", "card", "whatsapp", "phone", "email", "location"].includes(k));
  return shell("Report " + h.name, `<div class="wrap"><h2>${esc(h.name)}</h2><p>Last 30 days</p>
<table class="rep"><tr><th>Visits</th><th>Cards</th><th>Location</th><th>WhatsApp</th><th>Phone</th><th>Email</th></tr>
<tr><td>${tot.view || 0}</td><td>${tot.card || 0}</td><td>${tot.location || 0}</td><td>${tot.whatsapp || 0}</td><td>${tot.phone || 0}</td><td>${tot.email || 0}</td></tr></table>
${extra.length ? `<h3>Other links</h3><table class="rep">${extra.map(k => `<tr><td>${esc(k)}</td><td>${tot[k]}</td></tr>`).join("")}</table>` : ""}
<h3>Properties</h3><table class="rep"><tr><th></th><th>Views</th><th>WhatsApp</th><th>Call</th><th>Map</th></tr>${Object.values(by).map(r => `<tr><td>${esc(r.title)}</td>${col.map(k => `<td>${r[k] || 0}</td>`).join("")}</tr>`).join("") || "<tr><td colspan=5>-</td></tr>"}</table></div>`,
    THEMES.rihaesh, `<meta name="robots" content="noindex">`);
}

// ---------- SEO ہیلپرز ----------
const jld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const faqHtml = f => f.length ? `<div class="faq"><h2 data-i="faq">FAQ</h2>${f.map(x => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join("")}</div>` : "";
const faqLd = f => f.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: f.map(x => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) } : null;
function seoHead({ title, desc, canon, img, kw, noindex, nofollow, ld = [], verify, type = "website", ogTitle, ogDesc }) {
  const ot = ogTitle || title, od = ogDesc || desc;
  return `${HEAD_FONT}<meta name="description" content="${esc(desc)}">${kw ? `<meta name="keywords" content="${esc(kw)}">` : ""}<link rel="canonical" href="${esc(canon)}">
<meta name="robots" content="${noindex ? "noindex,nofollow" : (nofollow ? "index,nofollow" : "index,follow") + ",max-image-preview:large"}">${verify ? `<meta name="google-site-verification" content="${esc(verify)}">` : ""}
<meta property="og:type" content="${type}"><meta property="og:title" content="${esc(ot)}"><meta property="og:description" content="${esc(od)}"><meta property="og:url" content="${esc(canon)}">${img ? `<meta property="og:image" content="${esc(img)}">` : ""}
<meta name="twitter:card" content="${img ? "summary_large_image" : "summary"}"><meta name="twitter:title" content="${esc(ot)}"><meta name="twitter:description" content="${esc(od)}">${ld.filter(Boolean).map(jld).join("")}`;
}

// ---------- پراپرٹی صفحہ ----------
const SCHEMA_OK = ["LodgingBusiness", "Hotel", "Resort", "Hostel", "Motel", "BedAndBreakfast", "Apartment", "House", "Campground"];
const BUSINESS = new Set(["LodgingBusiness", "Hotel", "Resort", "Hostel", "Motel", "BedAndBreakfast", "Campground"]);
const parseJ = (s, d) => { try { const v = JSON.parse(s); return v ?? d; } catch (e) { return d; } };
const safeUrl = u => /^(\/(?!\/)|https?:\/\/)/i.test(String(u || "").trim()) ? String(u).trim() : "";
const linkList = s => lines(s).map(l => { const a = l.split("|").map(x => x.trim()); return { t: a[0], u: safeUrl(a[1]), nf: /nofollow/i.test(a[2] || "") }; }).filter(x => x.t && x.u);
const hid = s => slugify(s);

export async function propPage(env, request, h, pid, today, path) {
  const p = await env.DB.prepare("SELECT * FROM properties WHERE id=? AND host_id=? AND COALESCE(is_active,1)=1").bind(pid, h.id).first();
  if (!p) return shell("Not found", `${topBar(h)}<div class="wrap"><h2>Not found</h2><a class="btn p" href="/">←</a></div>${CLIENT(h.default_lang || "en", h.default_currency || "PKR")}`, themeCss(h), "", 404);
  if (path !== "/p/" + propSlug(p)) return new Response(null, { status: 301, headers: { location: "/p/" + propSlug(p) } });
  await recordClick(env, request, h.id, "card", p.id);

  const d = dealOf(p, today), ims = imgList(p, p.title), am = String(p.amenities || "").split(/[,\n]/).map(s => s.trim()).filter(Boolean);
  const nb = lines(p.nearby).map(l => { const i = l.indexOf("|"); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : [l, ""]; });
  const faq = faqList(p.faq), secs = parseJ(p.sections, []).filter(s => s && (s.h || s.b)), svc = parseJ(p.extra_services, []);
  const inl = linkList(p.internal_links), exl = linkList(p.external_links);
  const relIds = String(p.related_ids || "").split(",").map(s => parseInt(s, 10)).filter(n => n > 0 && n !== p.id).slice(0, 6);
  let related = [];
  if (relIds.length) related = (await env.DB.prepare(`SELECT * FROM properties WHERE host_id=? AND COALESCE(is_active,1)=1 AND id IN (${relIds.join(",")})`).bind(h.id).all()).results;
  if (!related.length) related = (await env.DB.prepare("SELECT * FROM properties WHERE host_id=? AND id<>? AND COALESCE(is_active,1)=1 ORDER BY id DESC LIMIT 4").bind(h.id, p.id).all()).results;

  const desc = p.seo_description || p.short_description || String(p.description || "").replace(/\s+/g, " ").slice(0, 155);
  const title = p.seo_title || `${p.title} | ${h.name}`;
  const base = `https://${h.subdomain}.${MAIN}`, own = `${base}/p/${propSlug(p)}`, canon = /^https:\/\//.test(p.canonical_url || "") ? p.canonical_url : own;
  const phone = p.contact_phone || h.phone, stype = SCHEMA_OK.includes(p.schema_type) ? p.schema_type : "LodgingBusiness";
  const hasGeo = p.lat != null && p.lng != null && p.lat !== "" && p.lng !== "";
  const mapQ = hasGeo ? `${p.lat},${p.lng}` : "";
  const thumb = p.video_thumb || (ims[0] && ims[0].u) || "";

  const main = {
    "@context": "https://schema.org", "@type": stype, name: p.title, description: desc, url: own,
    image: ims.slice(0, 8).map(x => ({ "@type": "ImageObject", url: imgU(x.u, 1200), caption: x.c || x.a })), telephone: phone || undefined, priceRange: pk(d ? d.now : p.price),
    address: { "@type": "PostalAddress", streetAddress: p.address || undefined, addressLocality: p.city || h.city || "", addressCountry: p.country || "PK" },
    geo: hasGeo ? { "@type": "GeoCoordinates", latitude: Number(p.lat), longitude: Number(p.lng) } : undefined, hasMap: safeUrl(p.location_url) || undefined,
    numberOfRooms: p.bedrooms || undefined, checkinTime: p.checkin_time || undefined, checkoutTime: p.checkout_time || undefined, petsAllowed: p.rule_pets ? true : undefined,
    amenityFeature: am.map(a => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
    makesOffer: BUSINESS.has(stype) ? { "@type": "Offer", price: d ? d.now : p.price, priceCurrency: "PKR" } : undefined,
    aggregateRating: (p.rating_value >= 1 && p.rating_value <= 5 && p.rating_count > 0) ? { "@type": "AggregateRating", ratingValue: p.rating_value, reviewCount: p.rating_count } : undefined,
  };
  const video = p.video_url ? { "@context": "https://schema.org", "@type": "VideoObject", name: p.video_title || p.title, description: p.video_description || desc, thumbnailUrl: thumb ? [imgU(thumb, 1200)] : undefined, contentUrl: p.video_url, uploadDate: String(p.created_at || "").replace(" ", "T") + "Z" } : null;
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: h.name, item: base + "/" }, { "@type": "ListItem", position: 2, name: p.title, item: own }] };
  const custom = parseJ(p.custom_schema, null);
  const head = seoHead({
    title, desc, canon, img: imgU(p.og_image || thumb || p.cover_photo || "", 1200) || "", ogTitle: p.og_title, ogDesc: p.og_description,
    kw: [p.focus_keyword, p.secondary_keywords, p.lsi_keywords, p.seo_keywords].filter(Boolean).join(", "), noindex: p.noindex || h.noindex, nofollow: p.nofollow,
    ld: [main, crumbs, faqLd(faq), video, custom && typeof custom === "object" ? custom : null], verify: h.google_verify, type: "article",
  });

  const fact = (v, l) => v ? `<div class="fact"><b>${v}</b>${l}</div>` : "";
  const toc = secs.filter(s => s.h);
  const secHtml = secs.map(s => `${s.h ? `<${s.l === "h3" ? "h3" : "h2"} id="${hid(s.h)}">${esc(s.h)}</${s.l === "h3" ? "h3" : "h2"}>` : ""}${s.b ? `<div class="desc">${esc(s.b)}</div>` : ""}`).join("");
  const rule = (on, a, b) => `<li>${on ? "✔" : "✖"} ${a}: <b>${on ? "Allowed" : "Not allowed"}</b></li>`;
  const cxp = (lab, hrs, ref) => (hrs != null && hrs !== "") ? `<li><b>${lab}:</b> free cancellation up to ${hrs} hours before check-in${ref != null && ref !== "" ? `; later cancellations get ${ref}% refund` : ""}.</li>` : "";
  const cx = [cxp("Daily stays", p.cx_daily_hours, p.cx_daily_refund), cxp("Hourly stays", p.cx_hourly_hours, p.cx_hourly_refund), cxp("Special offers", p.cx_offer_hours, p.cx_offer_refund)].join("");
  const hasRules = p.rule_smoking != null || p.rule_pets != null || p.rule_parties != null || p.rule_shoots != null;

  const body = `${topBar(h)}${p.cover_photo ? `<div class="cover"><img src="${esc(imgU(p.cover_photo, 1400))}" alt="${esc(p.title)}" width="1400" height="420" fetchpriority="high" decoding="async">${p.profile_pic ? `<img class="avatar" src="${esc(imgU(p.profile_pic, 200))}" alt="${esc(h.name)}" width="84" height="84">` : ""}</div>` : ""}
${ims.length ? `<div class="gal">${ims.map((x, i) => `<img ${i || p.cover_photo ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" width="480" height="320" src="${esc(imgU(x.u, 1000))}" alt="${esc(x.a)}"${x.c ? ` title="${esc(x.c)}"` : ""}>`).join("")}</div>` : ""}
<div class="wrap"><nav class="crumb"><a href="/">${esc(h.name)}</a> › ${esc(p.category || "")}${p.city ? " › " + esc(p.city) : ""}</nav>
<h1>${p.profile_pic && !p.cover_photo ? `<img class="avatar s" src="${esc(imgU(p.profile_pic, 120))}" alt="" width="40" height="40"> ` : ""}${esc(p.h1 || p.title)}</h1><div class="sub">${esc(p.category || "")}${p.city ? " · " + esc(p.city) : ""}${p.address ? " · " + esc(p.address) : ""}</div>${priceHtml(p, d)}
<div class="facts">${fact(p.bedrooms, `<span data-i="beds">beds</span>`)}${fact(p.bathrooms, `<span data-i="baths">baths</span>`)}${fact(p.max_guests, `<span data-i="guests">guests</span>`)}${fact(p.kitchens, "kitchens")}${fact(p.lounges, "lounge")}${fact(p.sofa_beds, "sofa beds")}${fact(p.checkin_time, `<span data-i="checkin">Check-in</span>`)}${fact(p.checkout_time, "Check-out")}</div>
${p.short_description ? `<p><b>${esc(p.short_description)}</b></p>` : ""}
${p.hourly_enabled && p.price_hourly ? `<p>⏱ <span data-i="hourly">Hourly booking</span>: <b data-p="${p.price_hourly}">${pk(p.price_hourly)}</b><small data-i="hour">/hour</small>${p.min_hours ? ` · min ${p.min_hours}h` : ""}</p>` : ""}
${p.weekly_discount ? `<p>🏷 <span data-i="weekly">Weekly discount</span>: ${p.weekly_discount}%</p>` : ""}${p.monthly_discount ? `<p>🏷 <span data-i="monthly">Monthly discount</span>: ${p.monthly_discount}%</p>` : ""}
${p.self_checkin ? `<p>🔑 <span data-i="self">Self check-in</span>${p.self_checkin_type ? ": " + esc(p.self_checkin_type) : ""}${p.self_checkin_note ? `<br><small>${esc(p.self_checkin_note)}</small>` : ""}</p>` : ""}
${toc.length >= 3 ? `<nav class="toc"><b data-i="toc">On this page</b>${toc.map(s => `<a href="#${hid(s.h)}">${esc(s.h)}</a>`).join("")}</nav>` : ""}
<div class="desc">${esc(p.description || "")}</div>${secHtml}
${am.length ? `<h2 data-i="amen">Amenities</h2>${am.map(a => `<span class="tag">${esc(a)}</span>`).join("")}` : ""}
${svc.length ? `<h2 data-i="services">Extra services</h2><ul class="nb">${svc.map(s => `<li>${esc(s.name)} — ${s.free || !s.price ? `<b data-i="free">Free</b>` : `<b data-p="${s.price}">${pk(s.price)}</b>`}</li>`).join("")}</ul>` : ""}
${nb.length ? `<h2 data-i="nearby">Nearby</h2><ul class="nb">${nb.map(r => `<li>${esc(r[0])}${r[1] ? ` — <b>${esc(r[1])}</b>` : ""}</li>`).join("")}</ul>` : ""}
${hasRules || p.house_rules ? `<h2 data-i="rules">House rules</h2><ul class="nb">${p.rule_smoking != null ? rule(p.rule_smoking, "Smoking") : ""}${p.rule_pets != null ? rule(p.rule_pets, "Pets") : ""}${p.rule_parties != null ? rule(p.rule_parties, "Parties / events") : ""}${p.rule_shoots != null ? rule(p.rule_shoots, "Photo shoots") : ""}</ul>${p.house_rules ? `<div class="desc">${esc(p.house_rules)}</div>` : ""}` : ""}
${cx ? `<h2 data-i="cancel">Cancellation</h2><ul class="nb">${cx}</ul>` : ""}
${hasGeo ? `<h2 data-i="map">Location</h2><iframe class="map" loading="lazy" title="Map: ${esc(p.title)}" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${esc(mapQ)}&z=15&output=embed"></iframe>` : ""}
${p.video_url ? `<video controls preload="none" playsinline${thumb ? ` poster="${esc(imgU(thumb, 800))}"` : ""} style="width:100%;border-radius:16px;margin-top:14px" src="${esc(p.video_url)}"></video>` : ""}
${p.nearby_keywords ? `<details class="more"><summary data-i="more">More</summary><p>${esc(p.nearby_keywords)}</p></details>` : ""}${faqHtml(faq)}
${inl.length || exl.length ? `<h2 data-i="links">Links</h2><div>${inl.map(l => `<a class="tag" href="${esc(l.u)}">${esc(l.t)}</a>`).join("")}${exl.map(l => `<a class="tag" href="${esc(l.u)}" target="_blank" rel="noopener${l.nf ? " nofollow" : ""}">${esc(l.t)} ↗</a>`).join("")}</div>` : ""}
<div class="acts"><a class="btn" href="/go/location?p=${p.id}" data-i="loc">Location</a><a class="btn" href="/go/email?p=${p.id}">Email</a>${p.extra_link ? `<a class="btn" href="/go/link?p=${p.id}" rel="nofollow">More ↗</a>` : ""}</div></div>
${related.length ? `<h2 class="sec" data-i="similar">More stays</h2><div class="grid">${related.map((x, i) => card(x, today, i + 9)).join("")}</div>` : ""}
${barHtml(`<div class="bp"><span data-p="${d ? d.now : p.price || 0}">${pk(d ? d.now : p.price)}</span><small data-i="night">/night</small></div>`).replace('href="/go/whatsapp"', `href="/go/whatsapp?p=${p.id}"`).replace('href="/go/phone"', `href="/go/phone?p=${p.id}"`)}${CLIENT(h.default_lang || "en", h.default_currency || "PKR")}`;
  return shell(title, body, themeCss(h), head);
}

// ---------- ہوسٹ کا ہوم ----------
export async function homePage(env, request, h, today) {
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
<div class="srch"><input id="q" type="search" data-ph="search" placeholder="Search city, area or name" aria-label="Search"><span>🔍</span></div>
<div class="chips"><button class="chip on" data-c="" data-i="all">All</button>${cats.map(c => `<button class="chip" data-c="${esc(c)}">${esc(c)}</button>`).join("")}<button class="chip" id="sv">♥ <span data-i="saved">Saved</span></button></div>
${deals.length ? `<h2 class="sec" data-i="deals">Today's Discounts</h2><div class="grid">${deals.map((x, i) => card(x, today, i)).join("")}</div>` : ""}
<h2 class="sec" data-i="stays">All stays</h2><div class="grid">${props.map((x, i) => card(x, today, deals.length ? 9 : i)).join("")}</div>
<p id="none" class="sub" style="display:none;text-align:center" data-i="none">No stays found</p>
${links.length ? `<div class="wrap"><h2 data-i="links">Links</h2>${links.map(l => `<a class="tag" href="/go/${esc(l.label)}">${esc(l.label)}</a>`).join("")}</div>` : ""}
<div class="wrap">${faqHtml(faq)}${h.footer_text ? `<p class="sub">${esc(h.footer_text)}</p>` : ""}</div>${barHtml()}${CLIENT(h.default_lang || "en", h.default_currency || "PKR")}`;
  return shell(title, body, themeCss(h), head);
}

export const notFoundPage = (t, code = 404) => shell(t, `<div class="hero"><h1>${esc(t)}</h1></div>`, THEMES.rihaesh, "", code);
