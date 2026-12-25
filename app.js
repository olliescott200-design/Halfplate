// Halfplate — Melbourne small-meal guide. Plain JS, no build step.
// Routes (real paths): /  /explore/?q=&near=&f=&sort=  /place/<id>/  /lists/  /list/<id>/  /specials/  /add/  /how/  /admin/
(function(){
"use strict";

const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = n => n == null ? null : "$" + (Number.isInteger(n) ? n : n.toFixed(2));
const byId = Object.fromEntries(VENUES.map(v => [v.id, v]));
const store = {
  get(k, d){ try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
const img = (src, w, alt="") => src ? `<img src="${src}&w=${w}" srcset="${src}&w=${w} 1x, ${src}&w=${w*2} 2x" alt="${esc(alt)}" loading="lazy">` : "";

const OFFERS = { half:"Half or small serves", each:"Sold by the piece", lunch:"Lunch-size or lunch menu", deal:"Day or time special" };
const FILTERS = [["half","Half or small serves"],["each","By the piece"],["lunch","Lunch menu"],["deal","Specials"],["cheap","Under $15"],["priced","Price listed"]];
const TYPES = ["Pub","Indian","Vietnamese","Mexican","Burgers","Bar","Club bistro","Indian vegetarian"];
const SORTS = [["price","Cheapest"],["name","A–Z"],["suburb","Suburb"]];

// No ratings yet: they come from diners. Reviews saved on this device count.
const reviewsFor = id => (store.get("hp_reviews", {})[id]) || [];
const score = v => { const r = reviewsFor(v.id); return r.length ? r.reduce((a,b) => a + b.stars, 0) / r.length : null; };
const priced = v => { const p = v.meals.filter(m => m.price != null && !m.side); return p.length ? p : v.meals.filter(m => m.price != null); };
const cheapest = v => { const p = priced(v); return p.length ? p.reduce((a,b) => b.price < a.price ? b : a) : v.meals[0]; };
const fromPrice = v => { const p = priced(v); return p.length ? Math.min(...p.map(m => m.price)) : null; };
const priceText = m => m.price != null ? money(m.price) : "Price to confirm";
const srcLink = v => v.source.url ? `<a href="${esc(v.source.url)}" target="_blank" rel="noopener">${esc(v.source.label)}</a>` : esc(v.source.label);
const where = v => v.street ? `${v.street}, ${v.suburb}` : v.suburb;
const bubbles = s => {
  const r = Math.round(s * 2) / 2; let h = "";
  for (let i = 1; i <= 5; i++) {
    const f = r >= i ? 1 : r >= i - .5 ? .5 : 0;
    h += `<svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/>${f === 1 ? '<circle cx="7" cy="7" r="4.3" fill="currentColor"/>' : f ? '<path d="M7 2.7a4.3 4.3 0 0 0 0 8.6z" fill="currentColor"/>' : ""}</svg>`;
  }
  return `<span class="bub" role="img" aria-label="${s.toFixed(1)} out of 5">${h}</span>`;
};
const rating = v => { const s = score(v), n = reviewsFor(v.id).length;
  return s != null ? `<span class="rate">${bubbles(s)} <b class="num">${s.toFixed(1)}</b> <span class="num">${n} ${n === 1 ? "rating" : "ratings"}</span></span>` : `<span class="rate">Not rated yet</span>`; };
const mealLine = m => `${esc(m.name)}${m.note ? `, ${esc(m.note.toLowerCase())}` : ""}${m.when ? ` (${esc(m.when)})` : ""}`;


/* ---------- restaurant photos (Google Places) ----------
   With a Google Maps key in config.js, each listing shows the restaurant's own photo
   from Google, with the photographer credit Google requires. Without a key, a clean
   name tile is shown instead. Photos are never copied or stored, only shown. */
const vimg = (v, w, big) => `<span class="gph${big ? " gph-big" : ""}${gKey() ? " gph-wait" : ""}" data-gphoto="${esc(v.id)}" data-w="${w}"><span class="gph-fallback"><b>${esc(v.name)}</b><small>${esc(v.cuisine)} · ${esc(v.suburb)}</small></span></span>`;
const photoCache = {};
const gKey = () => (window.HALFPLATE_CONFIG || {}).googleMapsKey;
// Google place IDs for the listed venues, looked up once in advance (Google allows keeping place IDs).
// Saves a slow search on every visit. New places are looked up the first time they're shown.
const PLACE_IDS = {
  "altona-sports-club": "ChIJGz8YBWFh1moRscoqoZTQeVQ", "avatar-indian-cuisine": "ChIJoVd-sT1B1moRzjBIIyJ_570",
  "curry-vault": "ChIJWZKyp0xd1moRLlaoxrFXzNc", "easeys-limerick-castle": "ChIJOeSMfTpd1moRa6h_hrE6lK0",
  "gertrude-hotel": "ChIJ7bheXtxC1moR-S4DFtMbn3U", "gopals": "ChIJa68S77VC1moRTdJLPEIk4Ok",
  "grosvenor-hotel-st-kilda": "ChIJeeeHwVto1moRl9hYHqwOdmU", "jai-ho-richmond": "ChIJO0T3vIxC1moRbE6iGTzmsh4",
  "le-taj": "ChIJPe8Oxzdd1moR5wkNGC7Qb2Y", "mesa-verde": "ChIJs9LLQcpC1moRw65MWReHbjg",
  "namaste-melbourne": "ChIJ74kkQxuJ1moRasHyPGj4gwE", "oxford-scholar-hotel": "ChIJ11JRb8tC1moRtDCI9eX2N6g",
  "pho-hung-vuong-saigon": "ChIJSXFuHJJd1moRJSatONyAnsk", "railway-hotel-south-melbourne": "ChIJT4jrePxn1moRGq9lqtw065Q",
  "saigon-square": "ChIJUwcHgudD1moRFf0xXBzcTZE", "super-bowl-pho": "ChIJte95AfxC1moRfpRM86nHXAs",
  "taquito-carlton": "ChIJ1ZyRtE1D1moRFf4vU40IRYg", "the-clyde-hotel": "ChIJ1ZLyzdVC1moRc7ziZ7d4x5s",
  "town-hall-hotel-north-melbourne": "ChIJdfbk6jld1moRwElnckgNb9M", "transport-public-bar": "ChIJg9Jjvi1d1moRB4vDIvSsfrM"
};
async function placeIdFor(v){
  if (PLACE_IDS[v.id]) return PLACE_IDS[v.id];
  const saved = store.get("hp_pid_" + v.id, null); if (saved) return saved;
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": gKey(), "X-Goog-FieldMask": "places.id" },
    body: JSON.stringify({ textQuery: `${v.name}, ${v.street ? v.street + ", " : ""}${v.suburb} VIC, Australia`, maxResultCount: 1, regionCode: "au",
      locationBias: { circle: { center: { latitude: v.lat, longitude: v.lng }, radius: 3000 } } })
  });
  const p = ((await res.json()).places || [])[0];
  if (p) store.set("hp_pid_" + v.id, p.id);
  return p ? p.id : null;
}
// Photo details are remembered on the visitor's device for half a day so repeat visits are instant.
async function photoFor(v, fresh){
  if (!fresh && photoCache[v.id] !== undefined) return photoCache[v.id];
  return photoCache[v.id] = (async () => {
    try {
      const k = "hp_ph_" + v.id, saved = store.get(k, null);
      if (!fresh && saved && Date.now() - saved.t < 432e5) return saved;
      const pid = await placeIdFor(v); if (!pid) return null;
      const d = await fetch(`https://places.googleapis.com/v1/places/${pid}?fields=photos&key=${encodeURIComponent(gKey())}`).then(r => r.json());
      const p = (d.photos || [])[0]; if (!p) return null;
      const a = (p.authorAttributions || [])[0];
      const out = { name: p.name, by: a ? a.displayName : null, byUri: a ? a.uri : null, t: Date.now() };
      store.set(k, out);
      return out;
    } catch(e){ return null; }
  })();
}
const photoUrl = (r, w) => `https://places.googleapis.com/v1/${r.name}/media?maxWidthPx=${w}&key=${encodeURIComponent(gKey())}`;
async function fillPhoto(el, fresh){
  const v = byId[el.dataset.gphoto]; if (!v) return;
  const r = await photoFor(v, fresh); if (!r || !el.isConnected) { el.classList.remove("gph-wait"); return; }
  const w = +el.dataset.w || 600;
  const img = new Image(); img.alt = ""; img.decoding = "async";
  img.onload = () => { el.classList.add("has-photo"); el.classList.remove("gph-wait"); };
  img.onerror = () => { img.remove(); if (!fresh) fillPhoto(el, true); else el.classList.remove("gph-wait"); };  // saved photo expired: get a new one
  img.src = photoUrl(r, Math.min(w * 2, 1600));
  el.prepend(img);
  if (el.querySelector(".gattr")) return;
  if (!el.classList.contains("gph-big")) { img.title = `Photo: Google Maps${r.by ? " · " + r.by : ""}`; const g = document.createElement("span"); g.className = "gattr gattr-sm"; g.textContent = "Google"; el.appendChild(g); return; }
  const cr = document.createElement("span"); cr.className = "gattr";
  cr.innerHTML = `Google Maps${r.by ? ` · ${r.byUri ? `<a href="${esc(r.byUri)}" target="_blank" rel="noopener">${esc(r.by)}</a>` : esc(r.by)}` : ""}`;
  el.appendChild(cr);
}
// Only load photos that are on screen (or about to be).
const photoIO = "IntersectionObserver" in window
  ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { photoIO.unobserve(e.target); fillPhoto(e.target); } }), { rootMargin: "400px 0px" })
  : null;
function hydratePhotos(root=document){
  if (!gKey()) return;
  $$(".gph[data-gphoto]:not([data-done])", root).forEach(el => { el.dataset.done = "1"; photoIO ? photoIO.observe(el) : fillPhoto(el); });
}
// Open connections early to the photo and map servers.
["https://places.googleapis.com", "https://lh3.googleusercontent.com", "https://tiles.openfreemap.org", "https://cdn.jsdelivr.net"].forEach(h => {
  const l = document.createElement("link"); l.rel = "preconnect"; l.href = h; l.crossOrigin = ""; document.head.appendChild(l);
});
new MutationObserver(() => { clearTimeout(window.__hpHyd); window.__hpHyd = setTimeout(() => hydratePhotos(), 60); }).observe(document.getElementById("app"), { childList: true, subtree: true });

/* ---------- routing ---------- */
// Old "#/..." links are moved to real page addresses, which search engines can index.
if (location.hash.startsWith("#/")) {
  const [p, q] = location.hash.slice(2).split("?");
  location.replace("/" + (p ? p.replace(/\/+$/, "") + "/" : "") + (q ? "?" + q : ""));
}
function parse(){
  const path = location.pathname.replace(/^\/+|\/+$/g, "");
  const parts = path.split("/").filter(Boolean);
  return { page: parts[0] || "home", id: parts[1], params: new URLSearchParams(location.search) };
}
let current = null;
function route(){
  const r = parse();
  const pages = { home, explore, place, lists, list, specials, add, how, admin };
  document.body.classList.toggle("explore-page", r.page === "explore");
  $$("#nav a").forEach(a => a.classList.toggle("on", a.dataset.nav === r.page || (r.page === "list" && a.dataset.nav === "lists") || (r.page === "place" && a.dataset.nav === "explore")));
  $("#nav").classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded", "false");
  (pages[r.page] || notFound)(r);
  if (!(r.page === "explore" && current === "explore")) window.scrollTo(0, 0);
  current = r.page;
}
window.addEventListener("popstate", route);
const exploreLink = p => {
  const sp = new URLSearchParams();
  if (p.q) sp.set("q", p.q);
  if (p.near) sp.set("near", p.near);
  if (p.type) sp.set("type", p.type);
  if (p.f && p.f.length) sp.set("f", p.f.join(","));
  if (p.sort && p.sort !== "price") sp.set("sort", p.sort);
  const s = sp.toString();
  return "/explore/" + (s ? "?" + s : "");
};
const setTitle = t => document.title = t ? `${t} – Halfplate` : "Halfplate – eat small in Melbourne";

/* ---------- shared pieces ---------- */
const card = v => {
  const m = cheapest(v);
  return `<a class="card" href="/place/${v.id}/">
    <div class="ph">${vimg(v, 480)}</div>
    <span class="kicker">${esc(v.suburb)} · ${esc(v.cuisine)}</span>
    <h3>${esc(v.name)}</h3>
    <p>${mealLine(m)}. <b>${priceText(m)}</b>${m.full ? ` <span class="was">(full ${money(m.full)})</span>` : ""}</p>
  </a>`;
};
const listCard = l => {
  const n = VENUES.filter(l.pick).length;
  return `<a class="list-card" href="/list/${l.id}/"><div class="ph">${img(l.photo, 640)}</div>
    <span class="kicker">${esc(l.kicker)}</span><h3>${esc(l.title)}</h3><p>${esc(l.dek)} <span class="num">${n} ${n === 1 ? "place" : "places"}.</span></p></a>`;
};

/* ---------- home ---------- */
function home(){
  setTitle("");
  const feature = ["town-hall-hotel-north-melbourne","curry-vault","saigon-square","gertrude-hotel","jai-ho-richmond","taquito-carlton","altona-sports-club","namaste-melbourne"].map(id => byId[id]).filter(Boolean);
  const counts = Object.fromEntries(SUBURBS.map(s => [s, VENUES.filter(v => v.suburb === s).length]));
  $("#app").innerHTML = `
  <div class="shell">
    <section class="lead">
      <a class="lead-main" href="/explore/">
        <div class="ph">${img(SITE_PHOTOS.hero, 1100, "A busy Melbourne laneway lined with cafés")}</div>
        <span class="kicker">The guide</span>
        <h1>Eat less, <span class="hl">pay less.</span> Melbourne's best small meals.</h1>
        <p class="dek">Half parmas, small pho, tacos by the each and half tandoori. Where to find them, what to ask for, and what it'll cost.</p>
      </a>
      <aside class="lead-side">
        <span class="kicker">The lists</span>
        ${LISTS.slice(0,3).map(l => `<a class="side-item" href="/list/${l.id}/"><div><span class="kicker mute">${esc(l.kicker)}</span><h3>${esc(l.title)}</h3></div>${img(l.photo, 192)}</a>`).join("")}
        <div class="side-cta"><h3>Found a good half serve?</h3><p>Tell us where, what you ordered and what it cost.</p><a class="btn dark sm" href="/add/">Add a place</a></div>
      </aside>
    </section>

    <section class="find">
      <form id="find" role="search">
        <label class="t" for="fq">Find a small meal</label>
        <input id="fq" name="q" placeholder="Parma, pho, tacos, a suburb…">
        <select name="near" aria-label="Suburb"><option value="">All of Melbourne</option>${SUBURBS.map(s => `<option>${s}</option>`).join("")}</select>
        <button type="submit">Search</button>
      </form>
      <div class="quick"><span>Popular:</span><a href="${exploreLink({ f:["half"] })}">Half serves</a><a href="${exploreLink({ f:["each"] })}">By the piece</a><a href="${exploreLink({ f:["cheap"] })}">Under $15</a><a href="${exploreLink({ type:"Pub" })}">Pubs</a><a href="${exploreLink({ type:"Indian" })}">Indian</a></div>
    </section>

    <section class="block">
      <div class="sec-head"><h2>Small meals worth knowing</h2><a href="/explore/">All ${VENUES.length} on the map →</a></div>
      <div class="grid4">${feature.map(card).join("")}</div>
    </section>

    <section class="block">
      <div class="sec-head"><h2>By suburb</h2></div>
      <div class="suburbs">${SUBURBS.filter(s => counts[s]).map(s => `<a href="${exploreLink({ near:s })}"><b>${s}</b><span class="num">${counts[s]} ${counts[s] === 1 ? "place" : "places"}</span></a>`).join("")}</div>
    </section>

    <section class="contrib">
      <div><h2>Know where to get half a parma?</h2><p>Every listing starts from a menu or a tip, and gets better when diners add what they ordered and paid. It takes a minute.</p></div>
      <a class="btn dark" href="/add/">Add a place</a>
    </section>
  </div>`;
  $("#find").addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    location.href = exploreLink({ q: fd.get("q").trim(), near: fd.get("near") });
  });
}

/* ---------- explore (list + map) ---------- */
const mealOK = (m, f) => !(f.has("cheap") && !(m.price != null && m.price < 15)) && !(f.has("priced") && m.price == null);
function results(q, near, type, f, sort){
  const ql = q.toLowerCase();
  const out = VENUES.filter(v => {
    if (near && v.suburb !== near) return false;
    if (type && !v.cuisine.startsWith(type)) return false;
    if (ql && ![v.name, v.cuisine, v.suburb, v.street || "", ...v.meals.map(m => m.name)].join(" ").toLowerCase().includes(ql)) return false;
    for (const k of Object.keys(OFFERS)) if (f.has(k) && !v.features[k]) return false;
    return v.meals.some(m => mealOK(m, f));
  }).map(v => {
    const ms0 = v.meals.filter(m => mealOK(m, f)), ms = ms0.some(m => !m.side) ? ms0.filter(m => !m.side) : ms0, p = ms.filter(m => m.price != null);
    return { v, m: p.length ? p.reduce((a,b) => b.price < a.price ? b : a) : ms[0] };
  });
  const cmp = { price: (a,b) => (a.m.price ?? 999) - (b.m.price ?? 999), name: (a,b) => a.v.name.localeCompare(b.v.name), suburb: (a,b) => a.v.suburb.localeCompare(b.v.suburb) || a.v.name.localeCompare(b.v.name) }[sort];
  return out.sort(cmp);
}
let map = null, layer = null, pins = {};
function explore(r){
  const q = r.params.get("q") || "", near = r.params.get("near") || "", type = r.params.get("type") || "", sort = r.params.get("sort") || "price";
  const f = new Set((r.params.get("f") || "").split(",").filter(Boolean));
  if (!$("#explore")) {
    $("#app").innerHTML = `
    <div class="explore" id="explore">
      <div class="ex-list">
        <div class="ex-head">
          <h1 id="exTitle"></h1>
          <form class="ex-search ex-search3" id="exSearch" role="search">
            <input id="exq" placeholder="Search dishes or places" aria-label="Search">
            <select id="extype" aria-label="Type of place"><option value="">All types</option>${TYPES.filter(t => !t.includes(" ") || t === "Club bistro").map(t => `<option>${t}</option>`).join("")}</select>
            <select id="exnear" aria-label="Suburb"><option value="">All suburbs</option>${SUBURBS.map(s => `<option>${s}</option>`).join("")}</select>
          </form>
        </div>
        <div class="ex-filters" id="exFilters">${FILTERS.map(([k,l]) => `<label class="chip"><input type="checkbox" value="${k}"><span>${l}</span></label>`).join("")}</div>
        <div class="ex-sort"><span id="exCount"></span><label>Sort: <select id="exsort">${SORTS.map(([k,l]) => `<option value="${k}">${l}</option>`).join("")}</select></label></div>
        <div id="exRows"></div>
        <p class="ex-note">Every listing links to its source. Prices change, so check before you go. Map pins are approximate.</p>
      </div>
      <div class="ex-map"><div id="map"></div><div class="map-card" id="mapCard" hidden></div></div>
      <button class="map-toggle" id="mapToggle" type="button">Show map</button>
    </div>`;
    const read = () => ({ q: $("#exq").value.trim(), near: $("#exnear").value, type: $("#extype").value, sort: $("#exsort").value, f: $$("#exFilters input:checked").map(i => i.value) });
    const update = () => { history.replaceState(null, "", exploreLink(read())); route(); };
    let t; $("#exq").addEventListener("input", () => { clearTimeout(t); t = setTimeout(update, 250); });
    $("#exSearch").addEventListener("submit", e => { e.preventDefault(); update(); });
    ["#exnear","#extype","#exsort"].forEach(s => $(s).addEventListener("change", update));
    $("#exFilters").addEventListener("change", update);
    $("#mapToggle").addEventListener("click", () => {
      const x = $("#explore"); x.classList.toggle("map-on");
      $("#mapToggle").textContent = x.classList.contains("map-on") ? "Show list" : "Show map";
      if (map) setTimeout(() => { map.resize(); fit(); }, 30);
    });
    initMap();
  }
  if (document.activeElement !== $("#exq")) $("#exq").value = q;
  $("#exnear").value = near; $("#extype").value = type; $("#exsort").value = sort;
  $$("#exFilters input").forEach(i => i.checked = f.has(i.value));
  setTitle(near ? `Small meals in ${near}` : "Explore");

  const res = results(q, near, type, f, sort);
  $("#exTitle").textContent = q ? `“${q}”` : `Small meals in ${near || "Melbourne"}`;
  $("#exCount").innerHTML = `<span class="num">${res.length}</span> ${res.length === 1 ? "place" : "places"}` + (q || near || type || f.size ? ` · <button type="button" id="exReset">Clear</button>` : "");
  if ($("#exReset")) $("#exReset").onclick = () => { location.href = "/explore/"; };
  $("#exRows").innerHTML = res.length ? res.map(({ v, m }, i) => `
    <a class="row" href="/place/${v.id}/" data-id="${v.id}">
      <div class="ph">${vimg(v, 300)}<span class="n num">${i+1}</span></div>
      <div>
        <span class="kicker mute">${esc(v.suburb)} · ${esc(v.cuisine)}</span>
        <h2>${esc(v.name)}</h2>
        ${rating(v)}
        <p class="quote">${esc(v.tip)}</p>
        <div class="meal"><b>${esc(m.name)}</b>${m.note ? ` · ${esc(m.note)}` : ""}${m.when ? ` · ${esc(m.when)}` : ""} · <b class="num">${priceText(m)}</b></div>
      </div>
    </a>`).join("") : `<div class="empty"><h2>Nothing here yet</h2><p>No places match all of that. Try fewer filters, or <a href="/add/">add one you know</a>.</p></div>`;
  $$(".row").forEach(el => {
    el.addEventListener("mouseenter", () => mark(el.dataset.id, true));
    el.addEventListener("mouseleave", () => mark(el.dataset.id, false));
  });
  drawPins(res);
}
/* Modern vector map: MapLibre with the free OpenFreeMap "Liberty" style (no key needed).
   Loaded only when a page has a map. */
const ML_URL = "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/";
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
let mlLoad = null;
function loadMapLib(){
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  return mlLoad || (mlLoad = new Promise((ok, fail) => {
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = ML_URL + "maplibre-gl.css"; document.head.appendChild(css);
    const s = document.createElement("script"); s.src = ML_URL + "maplibre-gl.js";
    s.onload = () => ok(window.maplibregl); s.onerror = () => { mlLoad = null; fail(); };
    document.head.appendChild(s);
  }));
}
// Soften the map colours for a clean, Airbnb-like look: white roads, pale land, soft greens and blues.
function softenMap(m){
  for (const l of m.getStyle().layers) { const id = l.id, t = l.type;
    try {
      if (t === "background") m.setPaintProperty(id, "background-color", "#f5f4f0");
      else if (/water/.test(id) && (t === "fill" || t === "line")) m.setPaintProperty(id, t + "-color", "#bfe0ee");
      else if (t === "fill" && /park|wood|grass|forest|pitch|garden/.test(id)) m.setPaintProperty(id, "fill-color", "#d3ebc8");
      else if (t === "fill" && /landuse|landcover/.test(id)) m.setPaintProperty(id, "fill-color", "#f0efea");
      else if (t === "fill" && /building/.test(id)) m.setPaintProperty(id, "fill-color", "#e9e8e3");
      else if (t === "fill-extrusion") m.setLayoutProperty(id, "visibility", "none");
      else if (t === "line" && /rail|transit/.test(id)) m.setPaintProperty(id, "line-color", "#dddbd6");
      else if (t === "line" && /road|highway|bridge|tunnel|motorway|trunk|primary|secondary|tertiary|street|minor|service|path|link/.test(id))
        m.setPaintProperty(id, "line-color", /casing|outline/.test(id) ? "#e0ded8" : /motorway/.test(id) ? "#fde6b0" : "#ffffff");
      else if (t === "symbol" && /poi|shield|aeroway|transit|rail|oneway/.test(id)) m.setLayoutProperty(id, "visibility", "none");
    } catch (e) {}
  }
}
function dotEl(id, on){
  const wrap = document.createElement("div"); wrap.className = "pin-wrap";
  wrap.innerHTML = `<span class="pin${on ? " on" : ""}"${id ? ` data-pin="${esc(id)}"` : ""}></span>`;
  return wrap;
}
let lastRes = [];
function initMap(){
  if (map) { try { map.remove(); } catch(e){} map = null; }
  pins = {};
  const box = $("#map"); if (!box) return;
  loadMapLib().then(ml => {
    if (!box.isConnected) return;
    map = new ml.Map({ container: box, style: MAP_STYLE, center: [144.96, -37.81], zoom: 10.5, attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false });
    map.touchZoomRotate.disableRotation();
    map.addControl(new ml.NavigationControl({ showCompass: false }), "top-left");
    map.on("load", () => softenMap(map));
    map.on("click", closeCard);
    // On phones the map starts hidden; when it appears, resize it and zoom to show every place.
    let wasHidden = true;
    new ResizeObserver(() => {
      const hidden = box.clientWidth === 0;
      if (map) map.resize();
      if (!hidden && wasHidden) fit();
      wasHidden = hidden;
    }).observe(box);
    drawPins(lastRes);
  }).catch(() => {});
}
function drawPins(res){
  lastRes = res;
  if (!map || !window.maplibregl) return;
  Object.values(pins).forEach(p => p.remove()); pins = {};
  closeCard();
  res.forEach(({ v, m }) => {
    const el = dotEl(v.id);
    el.setAttribute("role", "button"); el.setAttribute("aria-label", v.name); el.title = v.name;
    el.addEventListener("click", e => { e.stopPropagation(); openCard(v, m); });
    el.addEventListener("mouseenter", () => mark(v.id, true));
    el.addEventListener("mouseleave", () => mark(v.id, false));
    pins[v.id] = new maplibregl.Marker({ element: el }).setLngLat([v.lng, v.lat]).addTo(map);
  });
  fit();
}
function fit(){
  const pts = Object.values(pins).map(p => p.getLngLat());
  if (!map || !pts.length || !$("#map") || !$("#map").clientWidth) return;
  if (pts.length === 1) return map.jumpTo({ center: pts[0], zoom: 14 });
  const b = new maplibregl.LngLatBounds(pts[0], pts[0]); pts.forEach(p => b.extend(p));
  map.fitBounds(b, { padding: 56, maxZoom: 14, duration: 0 });
}
function openCard(v, m){
  const c = $("#mapCard"); if (!c) return;
  $$(".pin.sel").forEach(p => p.classList.remove("sel"));
  const p = $(`[data-pin="${v.id}"]`); if (p) p.classList.add("sel");
  Object.entries(pins).forEach(([id, mk]) => mk.getElement().style.zIndex = id === v.id ? 10 : "");
  c.innerHTML = `<a class="mc-link" href="/place/${v.id}/">
      <div class="mc-ph">${vimg(v, 240)}</div>
      <div class="mc-body"><span class="kicker mute">${esc(v.suburb)} · ${esc(v.cuisine)}</span>
        <h3>${esc(v.name)}</h3>
        <p><b>${esc(m.name)}</b>${m.note ? ` · ${esc(m.note)}` : ""}</p>
        <p class="mc-price">${priceText(m)}</p></div>
    </a><button class="mc-x" type="button" aria-label="Close">×</button>`;
  c.hidden = false;
  c.querySelector(".mc-x").addEventListener("click", closeCard);
}
function closeCard(){
  const c = $("#mapCard"); if (c) c.hidden = true;
  $$(".pin.sel").forEach(p => p.classList.remove("sel"));
}
function mark(id, on){
  const a = $(`.row[data-id="${id}"]`); if (a) a.classList.toggle("on", on);
  const p = $(`[data-pin="${id}"]`); if (p) p.classList.toggle("on", on);
  if (pins[id]) pins[id].getElement().style.zIndex = on ? 10 : "";
}

/* ---------- place ---------- */
function place(r){
  const v = byId[r.id]; if (!v) return notFound();
  setTitle(`${v.name}, ${v.suburb}`);
  const revs = reviewsFor(v.id), s = score(v), fp = fromPrice(v);
  const q = encodeURIComponent(`${v.name} ${where(v)} VIC`);
  $("#app").innerHTML = `
  <div class="hero">${vimg(v, 1600, true)}</div>
  <div class="shell">
    <div class="place-top">
      <span class="kicker">${esc(v.suburb)} · ${esc(v.cuisine)}</span>
      <h1>${esc(v.name)}</h1>
      <div>${rating(v)}</div>
      <p class="dek">${esc(v.tip)}</p>
    </div>
    <div class="facts">
      ${fp != null ? `<div><span class="kicker">Small meals from</span><b class="num">${money(fp)}</b></div>` : ""}
      <div><span class="kicker">Where</span><b>${esc(where(v))}</b></div>
      <div><span class="kicker">${v.community ? "Approved" : "Last checked"}</span><b>${esc(v.source.checked)}</b></div>
    </div>
    <div class="place-body">
      <div>
        <section class="part">
          <h2>What to order <small>${v.meals.length} ${v.meals.length === 1 ? "option" : "options"}</small></h2>
          <div class="twrap"><table class="menu">
            <thead><tr><th>Dish</th><th>When</th><th>Price</th></tr></thead>
            <tbody>${v.meals.map(m => `<tr><td class="d">${esc(m.name)}<small>${esc(m.note || "")}</small></td><td>${esc(m.when || "Any time")}</td>
              <td class="p num">${m.price != null ? money(m.price) : `<span class="tbc">To confirm</span>`}${m.full ? `<small>Full size ${money(m.full)}</small>` : ""}</td></tr>`).join("")}</tbody>
          </table></div>
          <p class="fine">From ${srcLink(v)}, ${v.community ? "approved" : "checked"} ${esc(v.source.checked)}. Prices change, so confirm with the venue.</p>
        </section>
        <section class="part">
          <h2>The details</h2>
          <ul class="offer">${Object.entries(OFFERS).map(([k,l]) => `<li class="${v.features[k] ? "" : "no"}"><span>${l}</span><b>${v.features[k] ? "Yes" : "Not confirmed"}</b></li>`).join("")}</ul>
        </section>
        <section class="part" id="reviews">
          <h2>Diner reviews <small>${revs.length ? revs.length + " on this device" : ""}</small></h2>
          ${s != null ? `<div class="scores" style="margin-bottom:16px"><div class="big num">${s.toFixed(1)}<small>${bubbles(s)}</small></div></div>` : ""}
          ${revs.length ? revs.map(x => `<div class="rev">${bubbles(x.stars)} <span class="meta">${esc(x.date)}${x.dish ? " · " + esc(x.dish) : ""}${x.price ? " · " + money(x.price) : ""}</span><p>${esc(x.text)}</p></div>`).join("") : `<p class="dek" style="margin:0 0 20px">Not rated yet. Had a small meal here? Tell others what you ordered and whether it was worth it.</p>`}
          <form class="form" id="revForm" style="margin-top:20px">
            <fieldset><legend>Your rating</legend><div class="stars-in" id="starsIn">${[1,2,3,4,5].map(n => `<button type="button" data-n="${n}" aria-label="${n} out of 5">${n}</button>`).join("")}</div></fieldset>
            <div class="two"><label>What did you order? <input type="text" name="dish"></label><label><span>Price paid <span class="opt">(optional)</span></span><input type="number" name="price" min="0" step="0.1"></label></div>
            <label class="cb"><input type="checkbox" name="smaller"> They were happy to do a smaller serve</label>
            <label class="cb"><input type="checkbox" name="fair"> The price was fair for the size</label>
            <label>Your review <textarea name="text" required></textarea></label>
            <div><button class="btn dark" type="submit">Post review</button></div>
          </form>
        </section>
      </div>
      <aside class="aside">
        <div class="mapbox"><div id="mini"></div></div>
        <div class="aside-box">
          <div><span class="kicker">Address</span><br>${v.street ? esc(v.street) + ", " : ""}${esc(v.suburb)} VIC${v.street ? "" : "<br><small class='tbc'>Street address to confirm</small>"}</div>
          <div><span class="kicker">Source</span><br>${srcLink(v)}</div>
        </div>
        <div class="btns">
          <a class="btn dark" href="#reviews" id="toRev">Rate your meal</a>
          <a class="btn" href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener">Directions</a>
          <a class="btn" href="/add/?update=${v.id}">Suggest an edit</a>
        </div>
      </aside>
    </div>
  </div>`;
  const miniBox = $("#mini");
  loadMapLib().then(ml => {
    const box = miniBox; if (!box || !box.isConnected) return;
    const mm = new ml.Map({ container: box, style: MAP_STYLE, center: [v.lng, v.lat], zoom: 14.5, interactive: false, attributionControl: { compact: true } });
    mm.on("load", () => softenMap(mm));
    new ml.Marker({ element: dotEl(null, true) }).setLngLat([v.lng, v.lat]).addTo(mm);
  }).catch(() => {});
  $("#toRev").addEventListener("click", e => { e.preventDefault(); $("#reviews").scrollIntoView({ behavior: "smooth" }); });
  let n = 0;
  $("#starsIn").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    n = +b.dataset.n; $("#starsIn").classList.remove("err");
    $$("#starsIn button").forEach(x => x.classList.toggle("on", +x.dataset.n <= n));
  });
  $("#revForm").addEventListener("submit", e => {
    e.preventDefault();
    if (!n) { $("#starsIn").classList.add("err"); return; }
    const fd = new FormData(e.target), all = store.get("hp_reviews", {});
    (all[v.id] = all[v.id] || []).unshift({ stars: n, dish: fd.get("dish").trim(), price: fd.get("price") ? +fd.get("price") : null, text: fd.get("text").trim(), smaller: !!fd.get("smaller"), fair: !!fd.get("fair"), date: new Date().toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }) });
    store.set("hp_reviews", all);
    place(r); $("#reviews").scrollIntoView();
  });
}

/* ---------- lists ---------- */
function lists(){
  setTitle("Lists");
  $("#app").innerHTML = `<div class="shell page">
    <div class="page-head"><span class="kicker">The lists</span><h1>Where to eat small</h1><p class="dek">Built from the listings. They grow as new places are added.</p></div>
    <div class="lists lists4">${LISTS.map(listCard).join("")}</div>
  </div>`;
}
function list(r){
  const l = LISTS.find(x => x.id === r.id); if (!l) return notFound();
  setTitle(l.title);
  const vs = VENUES.filter(l.pick).sort((a,b) => (fromPrice(a) ?? 999) - (fromPrice(b) ?? 999));
  $("#app").innerHTML = `<div class="hero">${img(l.photo, 1600)}</div>
  <div class="shell page">
    <div class="page-head" style="border-bottom:0;margin-bottom:8px"><span class="kicker">${esc(l.kicker)}</span><h1 style="text-transform:none">${esc(l.title)}</h1><p class="dek">${esc(l.dek)}</p></div>
    ${vs.map((v,i) => { const m = cheapest(v); return `<article class="entry">
      <div class="no num">${String(i+1).padStart(2,"0")}</div>
      <div><span class="kicker">${esc(v.suburb)} · ${esc(v.cuisine)}</span><h2><a href="/place/${v.id}/">${esc(v.name)}</a></h2>
        <p>${esc(v.tip)}</p>
        <div class="order">Order: <b>${esc(m.name)}</b>${m.note ? ` (${esc(m.note.toLowerCase())})` : ""}${m.when ? ` · ${esc(m.when)}` : ""} · <b class="num">${priceText(m)}</b></div>
        <p class="fine">Source: ${srcLink(v)}</p></div>
      <a class="ph" href="/place/${v.id}/">${vimg(v, 680)}</a>
    </article>`; }).join("")}
  </div>`;
}

/* ---------- specials (built from meals with a day/time) ---------- */
function specials(){
  setTitle("Specials");
  const deals = VENUES.flatMap(v => v.meals.filter(m => m.when && m.price != null).map(m => ({ v, m })));
  $("#app").innerHTML = `<div class="shell page">
    <div class="page-head"><span class="kicker">Deals</span><h1>Small-meal specials</h1><p class="dek">Day and time specials that suit a smaller appetite. Check the source before you go.</p></div>
    ${deals.map(({ v, m }) => `<a class="deal" href="/place/${v.id}/"><span class="deal-ph">${vimg(v, 400)}</span>
      <div><span class="kicker mute">${esc(v.name)} · ${esc(v.suburb)}</span><h2>${esc(m.name)}</h2><p>${esc(m.when)}${m.note ? " · " + esc(m.note) : ""}</p></div>
      <div class="pr num">${money(m.price)}${m.full ? `<s>${money(m.full)}</s>` : ""}</div></a>`).join("")}
  </div>`;
}

/* ---------- other pages ---------- */
/* ---------- database (Supabase) ---------- */
const CFG = window.HALFPLATE_CONFIG || {};
const sb = (CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase) ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey) : null;
const OFFER_KEYS = Object.keys(OFFERS);
const fmtDate = d => new Date(d).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
function photoKeyFor(c){ c = (c || "").toLowerCase();
  if (/indian|curry|nepal/.test(c)) return "indian";
  if (/viet|pho|noodle|asian|thai/.test(c)) return "pho";
  if (/mex|taco/.test(c)) return "tacos";
  if (/pub|club|bistro|burger|grill/.test(c)) return "pub";
  return "pubroom"; }
function toVenue(row){
  return { id: "d-" + row.id.slice(0, 8), dbId: row.id, community: true, name: row.name, suburb: row.suburb, street: row.street || null,
    cuisine: row.cuisine || "Restaurant", photoKey: photoKeyFor(row.cuisine), photo: PHOTO[photoKeyFor(row.cuisine)],
    lat: row.lat ?? -37.8136, lng: row.lng ?? 144.9631,
    features: Object.fromEntries((row.offers || []).filter(k => OFFER_KEYS.includes(k)).map(k => [k, true])),
    tip: row.tip || "Added by a diner.",
    meals: [{ name: row.dish || "Small meal", note: "From a diner", price: row.price != null ? Number(row.price) : null, full: null, when: row.when_text || null }],
    source: { label: "Diner submission, approved by Halfplate", url: null, checked: fmtDate(row.approved_at || row.created_at) } };
}
async function loadApproved(){
  if (!sb) return;
  const { data, error } = await sb.from("submissions").select("*").eq("status", "approved").is("update_of", null).order("approved_at", { ascending: false });
  if (error || !data) return;
  data.forEach(row => {
    const v = toVenue(row);
    if (byId[v.id]) return;
    VENUES.push(v); byId[v.id] = v;
    if (!SUBURBS.includes(v.suburb)) SUBURBS.push(v.suburb);
  });
}

/* ---------- add a place ---------- */
function add(r){
  const u = byId[r.params.get("update")];
  setTitle(u ? "Suggest an edit" : "Add a place");
  $("#app").innerHTML = `<div class="shell page">
    <div class="page-head"><span class="kicker">Help build the guide</span><h1>${u ? "Suggest an edit" : "Add a place"}</h1>
      <p class="dek">${u ? `What's changed at ${esc(u.name)}? Prices, sizes, days, anything.` : "Somewhere that'll do a half serve, a small bowl or an entrée as a main? Tell us. Every place is checked and approved before it goes up."}</p></div>
    <div class="thanks" id="done" hidden>Thanks, got it. It'll appear on Halfplate once it's been checked and approved. <a href="/explore/">Back to the guide</a></div>
    <form class="form" id="addForm" novalidate>
      <div class="two">
        <label>Restaurant <input type="text" name="name" required maxlength="120" value="${u ? esc(u.name) : ""}"></label>
        <label>Suburb <input type="text" name="suburb" required maxlength="80" value="${u ? esc(u.suburb) : ""}"></label>
      </div>
      <div class="two">
        <label><span>Street address <span class="opt">(helps us put it on the map)</span></span><input type="text" name="street" maxlength="160" value="${u && u.street ? esc(u.street) : ""}"></label>
        <label>Type of place <select name="cuisine"><option value="">Choose one</option>${["Pub","Café","Indian","Vietnamese","Japanese","Chinese","Mexican","Italian","Thai","Middle Eastern","Burgers","Other"].map(t => `<option${u && u.cuisine === t ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      </div>
      <fieldset><legend>What can you order smaller?</legend>
        <div class="cbs">${Object.entries(OFFERS).map(([k,l]) => `<label class="cb"><input type="checkbox" name="offers" value="${k}"${u && u.features[k] ? " checked" : ""}> ${l}</label>`).join("")}</div>
      </fieldset>
      <div class="two">
        <label><span>What you ordered <span class="opt">(e.g. half parma)</span></span><input type="text" name="dish" maxlength="160"></label>
        <label><span>What it cost <span class="opt">(optional)</span></span><input type="number" name="price" min="0" max="999" step="0.1"></label>
      </div>
      <label><span>Only on certain days or times? <span class="opt">(optional, e.g. Tue lunch)</span></span><input type="text" name="when_text" maxlength="80"></label>
      <label><span>Anything else? <span class="opt">(what to ask for, how staff were)</span></span><textarea name="notes" maxlength="1000"></textarea></label>
      <label class="hp" aria-hidden="true">Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label>
      <p class="form-err" id="addErr" hidden></p>
      <div><button class="btn dark" type="submit" id="addBtn">Send it in</button></div>
      <p class="opt">We don't ask for your name or email. What you send is checked before anything is published. <a href="/how/#privacy">Privacy</a></p>
    </form>
  </div>`;
  $("#addForm").addEventListener("submit", async e => {
    e.preventDefault();
    const form = e.target, fd = new FormData(form), err = $("#addErr");
    err.hidden = true;
    if (fd.get("website")) { form.hidden = true; $("#done").hidden = false; return; } // spam trap
    const row = {
      name: fd.get("name").trim(), suburb: fd.get("suburb").trim(), street: fd.get("street").trim() || null,
      cuisine: fd.get("cuisine") || null, offers: fd.getAll("offers"), dish: fd.get("dish").trim() || null,
      price: fd.get("price") ? Number(fd.get("price")) : null, when_text: fd.get("when_text").trim() || null,
      notes: fd.get("notes").trim() || null, update_of: u ? u.id : null
    };
    if (row.name.length < 2 || row.suburb.length < 2) { err.textContent = "Add the restaurant's name and suburb."; err.hidden = false; return; }
    const btn = $("#addBtn"); btn.disabled = true; btn.textContent = "Sending…";
    if (sb) {
      const { error } = await sb.from("submissions").insert(row);
      if (error) { btn.disabled = false; btn.textContent = "Send it in"; err.textContent = "That didn't send. Check your connection and try again."; err.hidden = false; return; }
    } else {
      const subs = store.get("hp_submissions", []); subs.push({ ...row, at: new Date().toISOString() }); store.set("hp_submissions", subs);
    }
    form.hidden = true; $("#done").hidden = false; window.scrollTo(0, 0);
  });
}

/* ---------- admin (#/admin) ---------- */
let adminTab = "pending";
async function admin(){
  setTitle("Admin");
  const shell = html => { $("#app").innerHTML = `<div class="shell page"><div class="page-head"><span class="kicker">Private</span><h1>Submissions</h1></div>${html}</div>`; };
  if (!sb) return shell(`<p class="dek">The database isn't connected yet. Follow SETUP.md, then add your Supabase details to config.js.</p>`);
  const { data: { session } } = await sb.auth.getSession();
  if (!session) {
    shell(`<form class="form" id="login" style="max-width:420px">
      <label>Email <input type="email" name="email" required autocomplete="username"></label>
      <label>Password <input type="password" name="password" required autocomplete="current-password"></label>
      <p class="form-err" id="loginErr" hidden></p>
      <div><button class="btn dark" type="submit">Sign in</button></div></form>`);
    $("#login").addEventListener("submit", async e => {
      e.preventDefault(); const fd = new FormData(e.target);
      const { error } = await sb.auth.signInWithPassword({ email: fd.get("email"), password: fd.get("password") });
      if (error) { $("#loginErr").textContent = "Wrong email or password."; $("#loginErr").hidden = false; return; }
      admin();
    });
    return;
  }
  const { data: me } = await sb.from("admins").select("user_id").eq("user_id", session.user.id).maybeSingle();
  if (!me) return shell(`<p class="dek">This account isn't set up as an admin. See step 5 in SETUP.md.</p><p><button class="btn" id="out">Sign out</button></p>`), $("#out").addEventListener("click", async () => { await sb.auth.signOut(); admin(); });
  const { data: rows, error } = await sb.from("submissions").select("*").order("created_at", { ascending: false });
  if (error) return shell(`<p class="dek">Couldn't load submissions: ${esc(error.message)}</p>`);
  const count = s => rows.filter(x => x.status === s).length;
  const list = rows.filter(x => x.status === adminTab);
  shell(`<div class="adm-bar">
      <div class="adm-tabs">${["pending","approved","rejected"].map(t => `<button class="chip-btn${adminTab === t ? " on" : ""}" data-tab="${t}">${t[0].toUpperCase() + t.slice(1)} <span class="num">${count(t)}</span></button>`).join("")}</div>
      <button class="btn sm" id="out">Sign out</button></div>
    ${list.length ? list.map(admCard).join("") : `<p class="dek">Nothing ${adminTab} right now.</p>`}`);
  $$(".chip-btn").forEach(b => b.addEventListener("click", () => { adminTab = b.dataset.tab; admin(); }));
  $("#out").addEventListener("click", async () => { await sb.auth.signOut(); admin(); });
  $$(".adm-card").forEach(c => c.addEventListener("click", e => {
    const b = e.target.closest("button[data-act]"); if (b) admAction(c, b.dataset.act, rows.find(x => x.id === c.dataset.id));
  }));
}
function admCard(x){
  const f = (k, label, max, type="text") => `<label>${label}<input type="${type}" name="${k}" value="${esc(x[k] ?? "")}" ${type === "number" ? 'step="0.1" min="0"' : `maxlength="${max}"`}></label>`;
  const target = x.update_of ? byId[x.update_of] : null;
  return `<article class="adm-card" data-id="${x.id}">
    <div class="adm-head"><div><span class="kicker mute">${fmtDate(x.created_at)}${x.update_of ? ` · Edit to ${esc(target ? target.name : x.update_of)}` : " · New place"}</span><h2>${esc(x.name)}</h2></div>
      <span class="adm-status ${x.status}">${x.status}</span></div>
    ${x.notes ? `<p class="adm-notes"><b>Their notes:</b> ${esc(x.notes)}</p>` : ""}
    <form class="form adm-form" onsubmit="return false">
      <div class="two">${f("name","Name",120)}${f("suburb","Suburb",80)}</div>
      <div class="two">${f("street","Street address",160)}${f("cuisine","Type of place",60)}</div>
      <div class="two">${f("dish","Dish to order",160)}${f("price","Price ($)",0,"number")}</div>
      <div class="two">${f("when_text","Days or times",80)}<label>Shown as<input type="text" disabled value="${x.lat != null ? "Mapped" : "Will be mapped from the address on approval"}"></label></div>
      <label>Ordering tip shown on the site <span class="opt">(write it in your words)</span><textarea name="tip" maxlength="400">${esc(x.tip || "")}</textarea></label>
      <fieldset><legend>What they offer</legend><div class="cbs">${Object.entries(OFFERS).map(([k,l]) => `<label class="cb"><input type="checkbox" name="offers" value="${k}"${(x.offers || []).includes(k) ? " checked" : ""}> ${l}</label>`).join("")}</div></fieldset>
      <p class="form-err" hidden></p>
      <div class="adm-actions">
        ${x.status !== "approved" ? `<button class="btn dark sm" data-act="approve">${x.update_of ? "Mark as done" : "Approve and publish"}</button>` : `<button class="btn sm" data-act="save">Save changes</button><button class="btn sm" data-act="pending">Unpublish</button>`}
        ${x.status !== "rejected" ? `<button class="btn sm" data-act="reject">Reject</button>` : `<button class="btn sm" data-act="delete">Delete for good</button>`}
      </div>
    </form>
  </article>`;
}
async function geocode(street, suburb){
  try {
    const q = encodeURIComponent(`${street ? street + ", " : ""}${suburb}, Victoria, Australia`);
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=au&q=${q}`, { headers: { "Accept": "application/json" } });
    const j = await res.json();
    return j && j[0] ? { lat: Number(j[0].lat), lng: Number(j[0].lon) } : null;
  } catch(e){ return null; }
}
async function admAction(card, act, x){
  const form = $(".adm-form", card), err = $(".form-err", card), fd = new FormData(form);
  const fields = {
    name: fd.get("name").trim(), suburb: fd.get("suburb").trim(), street: fd.get("street").trim() || null, cuisine: fd.get("cuisine").trim() || null,
    dish: fd.get("dish").trim() || null, price: fd.get("price") ? Number(fd.get("price")) : null, when_text: fd.get("when_text").trim() || null,
    tip: fd.get("tip").trim() || null, offers: fd.getAll("offers")
  };
  $$("button", card).forEach(b => b.disabled = true);
  let res;
  if (act === "delete") {
    if (!card.dataset.confirm) { card.dataset.confirm = "1"; err.textContent = "Click 'Delete for good' again to remove it permanently."; err.hidden = false; $$("button", card).forEach(b => b.disabled = false); return; }
    res = await sb.from("submissions").delete().eq("id", x.id);
  } else {
    const upd = { ...fields };
    if (act === "approve") {
      upd.status = "approved"; upd.approved_at = new Date().toISOString();
      if (!x.update_of && (x.lat == null || fields.street !== x.street || fields.suburb !== x.suburb)) {
        const pt = await geocode(fields.street, fields.suburb);
        if (pt) { upd.lat = pt.lat; upd.lng = pt.lng; }
      }
    }
    if (act === "reject") upd.status = "rejected";
    if (act === "pending") { upd.status = "pending"; upd.approved_at = null; }
    res = await sb.from("submissions").update(upd).eq("id", x.id);
  }
  if (res.error) { err.textContent = "That didn't save: " + res.error.message; err.hidden = false; $$("button", card).forEach(b => b.disabled = false); return; }
  // keep the public listings in step without a reload
  VENUES.splice(0, VENUES.length, ...VENUES.filter(v => v.dbId !== x.id)); Object.keys(byId).forEach(k => { if (byId[k].dbId === x.id) delete byId[k]; });
  await loadApproved();
  admin();
}

function how(){
  setTitle("How it works");
  $("#app").innerHTML = `<div class="shell page">
    <div class="page-head"><span class="kicker">About the guide</span><h1>How it works</h1><p class="dek">Where the listings come from, and how ratings will work.</p></div>
    <div class="prose narrow">
      <h2>Where listings come from</h2><p>Each place starts from its own menu, or a recent food guide that names a smaller option: a half serve, a small bowl, tacos sold singly, a lunch-size plate. Every listing links to its source and shows when we last checked it.</p>
      <h2>"To confirm"</h2><p>If a source says a small size exists but doesn't give the price, we say so rather than guess. Diners and restaurants fill the gaps.</p>
      <h2>Ratings</h2><p>Ratings come only from diners. They cover whether you could get a smaller meal, whether it was priced fairly, and how staff handled it.</p>
      <h2>Photos</h2><p>Restaurant photos come from Google Maps and are credited to the person who took them. Where there isn't one, we show the restaurant's name instead.</p>
      <h2 id="privacy">Privacy</h2><p>We don't ask for your name or email, and there are no accounts, ads or tracking cookies. When you add a place, what you type (the restaurant, the dish, the price and any notes) is stored so we can check it. Only the details about the place and what you ordered are published; your notes are just for us. Reviews and ratings stay on your own device. Photos and the map come from Google Maps and OpenStreetMap, which see the usual web details, like your IP address, when they load. If you'd like something you sent removed, suggest an update on that place.</p>
      <h2>The fine print</h2><p>Prices and specials change. Check with the venue before you go. Halfplate is a food guide, not medical advice.</p>
    </div>
  </div>`;
  if (location.hash === "#privacy") { $("#privacy").scrollIntoView(); scrollBy(0, -90); }
}
function notFound(){
  setTitle("Not found");
  $("#app").innerHTML = `<div class="shell page"><div class="page-head"><h1>Not here</h1><p class="dek">That page doesn't exist. <a href="/">Back to the guide</a>.</p></div></div>`;
}

$("#menuBtn").addEventListener("click", () => {
  const n = $("#nav"); n.classList.toggle("open");
  $("#menuBtn").setAttribute("aria-expanded", n.classList.contains("open"));
});
document.querySelectorAll('a[href="/business/"]').forEach(x => (x.closest("footer div") && x.closest("footer div").querySelectorAll("a").length === 1 ? x.closest("footer div") : x).remove());
$("#app").innerHTML = ""; // drop the pre-rendered copy (for search engines) and draw the live page
route();
loadApproved().then(() => { if (current !== "admin" && current !== "add") route(); });
})();
