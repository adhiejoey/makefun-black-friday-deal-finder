// Deal Finder behaviour: search, filters, sorting, verdicts and top picks.
// All data comes from deals.js (baked into the site). Nothing here makes a
// network request: every deal, price and verdict is already in the page.

import { CHECKED_AT, DEALS, SALE_WINDOW } from "./deals.js";

const VERDICT_LABEL = { real: "REAL DEAL", solid: "SOLID DEAL", weak: "WEAK — CHECK IT" };
const VERDICT_CLASS = { real: "verdict-real", solid: "verdict-solid", weak: "verdict-weak" };

const $ = (id) => document.getElementById(id);
const money = (n) => "$" + n.toFixed(2).replace(/\.00$/, "");
const pctOff = (d) => Math.round((1 - d.sale / d.usual) * 100);
const saved = (d) => d.usual - d.sale;

function dealCard(d) {
  const pct = pctOff(d);
  const el = document.createElement("article");
  el.className = "card";
  el.dataset.name = d.name.toLowerCase();
  el.innerHTML =
    '<div class="card-top"><span class="badge ' + VERDICT_CLASS[d.verdict] + '">' + VERDICT_LABEL[d.verdict] + '</span>' +
    '<span class="off">-' + pct + '%</span></div>' +
    '<h3 class="card-name"></h3>' +
    '<p class="card-meta"><span class="store"></span> · <span class="cat"></span></p>' +
    '<p class="prices"><span class="sale">' + money(d.sale) + '</span> <s class="usual">' + money(d.usual) + '</s> <span class="save">save ' + money(saved(d)) + '</span></p>' +
    '<p class="why"></p>' +
    '<p class="checked">Checked ' + CHECKED_AT + ' · Source: <span class="src"></span></p>' +
    '<a class="buy" target="_blank" rel="noopener">View at ' + d.store + ' →</a>';
  el.querySelector(".card-name").textContent = d.name;
  el.querySelector(".store").textContent = d.store;
  el.querySelector(".cat").textContent = d.category;
  el.querySelector(".why").textContent = d.why;
  el.querySelector(".src").textContent = d.source;
  const link = el.querySelector(".buy");
  link.href = d.url;
  return el;
}

function topPickRow(d, rank) {
  const el = document.createElement("li");
  el.className = "pick";
  el.innerHTML =
    '<span class="pick-rank">#' + rank + '</span>' +
    '<span class="pick-body"><strong class="pick-name"></strong>' +
    '<span class="pick-sub"></span></span>' +
    '<span class="pick-price">' + money(d.sale) + ' <s>' + money(d.usual) + '</s> <b>-' + pctOff(d) + '%</b></span>';
  el.querySelector(".pick-name").textContent = d.name;
  el.querySelector(".pick-sub").textContent = d.store + " · " + VERDICT_LABEL[d.verdict] + " · save " + money(saved(d));
  return el;
}

function fillSelect(select, values) {
  for (const v of values) {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    select.appendChild(opt);
  }
}

function currentFilters() {
  return {
    q: $("search").value.trim().toLowerCase(),
    cat: $("filter-category").value,
    store: $("filter-store").value,
    band: $("filter-discount").value,
    sort: $("sort").value,
  };
}

function syncHash() {
  const f = currentFilters();
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.cat !== "all") params.set("cat", f.cat);
  if (f.store !== "all") params.set("store", f.store);
  if (f.band !== "all") params.set("band", f.band);
  if (f.sort !== "discount") params.set("sort", f.sort);
  const hash = params.toString();
  history.replaceState(null, "", hash ? "#" + hash : location.pathname + location.search);
}

function readHash() {
  const params = new URLSearchParams(location.hash.slice(1));
  const q = params.get("q");
  if (q) $("search").value = q;
  for (const [key, id] of [["cat", "filter-category"], ["store", "filter-store"], ["band", "filter-discount"], ["sort", "sort"]]) {
    const v = params.get(key);
    if (v && [...$(id).options].some((o) => o.value === v)) $(id).value = v;
  }
}

function applyFilters() {
  const f = currentFilters();
  let list = DEALS.filter((d) => {
    if (f.q && !(d.name + " " + d.store + " " + d.category).toLowerCase().includes(f.q)) return false;
    if (f.cat !== "all" && d.category !== f.cat) return false;
    if (f.store !== "all" && d.store !== f.store) return false;
    if (f.band !== "all") {
      const pct = pctOff(d);
      if (f.band === "50" && pct < 50) return false;
      if (f.band === "40" && (pct < 40 || pct >= 50)) return false;
      if (f.band === "25" && (pct < 25 || pct >= 40)) return false;
      if (f.band === "0" && pct >= 25) return false;
    }
    return true;
  });
  if (f.sort === "discount") list = [...list].sort((a, b) => pctOff(b) - pctOff(a) || saved(b) - saved(a));
  if (f.sort === "price-asc") list = [...list].sort((a, b) => a.sale - b.sale);
  if (f.sort === "price-desc") list = [...list].sort((a, b) => b.sale - a.sale);
  if (f.sort === "save") list = [...list].sort((a, b) => saved(b) - saved(a));

  const grid = $("grid");
  grid.replaceChildren();
  for (const d of list) grid.appendChild(dealCard(d));
  $("count").textContent = list.length + (list.length === 1 ? " deal" : " deals");
  $("empty").hidden = list.length > 0;
  return list.length;
}

function init() {
  $("checked-line").textContent = "All prices checked " + CHECKED_AT + " · " + SALE_WINDOW;
  $("stat-deals").textContent = String(DEALS.length);
  $("stat-stores").textContent = String(new Set(DEALS.map((d) => d.store)).size);
  $("stat-cats").textContent = String(new Set(DEALS.map((d) => d.category)).size);
  $("stat-real").textContent = String(DEALS.filter((d) => d.verdict === "real").length);

  const cats = [...new Set(DEALS.map((d) => d.category))].sort();
  const stores = [...new Set(DEALS.map((d) => d.store))].sort();
  fillSelect($("filter-category"), cats);
  fillSelect($("filter-store"), stores);

  // Top picks: the biggest verified savings, real verdicts first.
  const picks = [...DEALS]
    .filter((d) => d.verdict === "real")
    .sort((a, b) => saved(b) - saved(a))
    .slice(0, 5);
  const pickList = $("picks");
  picks.forEach((d, i) => pickList.appendChild(topPickRow(d, i + 1)));

  for (const id of ["search", "filter-category", "filter-store", "filter-discount", "sort"]) {
    $(id).addEventListener("input", () => { applyFilters(); syncHash(); });
    $(id).addEventListener("change", () => { applyFilters(); syncHash(); });
  }
  $("reset").addEventListener("click", () => {
    $("search").value = "";
    $("filter-category").value = "all";
    $("filter-store").value = "all";
    $("filter-discount").value = "all";
    $("sort").value = "discount";
    applyFilters();
    syncHash();
  });
  readHash();
  applyFilters();
}

init();
