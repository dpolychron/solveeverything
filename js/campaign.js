import { createItemStore } from "/js/wix/item-store.js";
import { queryItems } from "/js/wix/items.js";
import { esc, fieldIcon, badge, shortDate } from "/js/common.js";

var slug = new URLSearchParams(location.search).get("slug") || "";
var root = document.getElementById("campaign-root");
var store = createItemStore({ collectionId: "Campaigns", ref: { by: { field: "slug", value: slug } } });
var loadedFor = null;

function renderSide(it) {
  var dsEl = document.getElementById("datasets");
  var discEl = document.getElementById("campaign-discoveries");
  queryItems("Datasets", { filters: [{ field: "campaign", op: "eq", value: it._id }], limit: 50 }).then(function (res) {
    if (!res.items.length) { dsEl.innerHTML = '<p class="muted">Datasets for this campaign are being chosen.</p>'; return; }
    dsEl.innerHTML = res.items.map(function (d) {
      return '<div class="dataset"><h3>' + esc(d.name) + "</h3>" +
        '<span class="faint">' + esc(d.publisher) + (d.access ? " &middot; " + esc(d.access) : "") + "</span>" +
        (d.description ? "<p>" + esc(d.description) + "</p>" : "") +
        (d.url ? '<p><a href="' + esc(d.url) + '" target="_blank" rel="noopener">Go to the source &rarr;</a></p>' : "") + "</div>";
    }).join("");
  }).catch(function () { dsEl.innerHTML = '<p class="muted">Datasets could not load.</p>'; });
  queryItems("Discoveries", { filters: [{ field: "campaign", op: "eq", value: it._id }], sort: [{ field: "reported", direction: "desc" }], limit: 20 }).then(function (res) {
    if (!res.items.length) { discEl.innerHTML = '<div class="empty"><h3>No findings yet</h3><p>The first reproduced finding in this campaign will appear here.</p></div>'; return; }
    discEl.innerHTML = res.items.map(function (d) {
      return '<p><a href="/discovery.html?slug=' + encodeURIComponent(d.slug) + '">' + esc(d.title) + "</a> " + badge(d.status) + ' <span class="faint">' + esc(shortDate(d.reported)) + "</span></p>";
    }).join("");
  }).catch(function () { discEl.innerHTML = '<p class="muted">Findings could not load.</p>'; });
}

function render(s) {
  if (s.notFound || !slug) { root.innerHTML = '<div class="empty"><h3>We could not find that campaign</h3><a class="btn" href="/campaigns.html">See all campaigns</a></div>'; return; }
  if (!s.item) { root.innerHTML = s.error ? '<p class="muted">This campaign could not load. Please refresh.</p>' : '<p class="loading">Loading…</p>'; return; }
  var it = s.item;
  if (loadedFor === it._id) return;
  loadedFor = it._id;
  document.title = it.title + " | SolveEverything";
  var md = document.querySelector('meta[name="description"]');
  if (md && it.summary) md.setAttribute("content", it.summary);
  root.innerHTML =
    '<div class="page-head"><div class="meta">' + fieldIcon(it.field) + "<span>" + esc(it.field) + "</span>" + badge(it.status) + "</div>" +
    "<h1>" + esc(it.title) + "</h1><p>" + esc(it.summary) + "</p></div>" +
    '<div class="two-col"><div>' +
      (it.goal ? '<div class="goal"><strong>The goal</strong>' + esc(it.goal) + "</div>" : "") +
      '<div class="prose" data-body></div>' +
      '<h2>Datasets</h2><div class="panel" id="datasets"><p class="loading">Loading datasets…</p></div>' +
    "</div><aside>" +
      '<div class="panel"><h3>Take part</h3><p class="muted">Sign up and pick this campaign. You will get a narrow slice of data and a clear question to point your AI at.</p>' +
      '<p><a class="btn" href="/join.html">Volunteer</a></p><p><a href="/report.html">Report a finding &rarr;</a></p></div>' +
      '<h3 style="margin-top:24px">Findings</h3><div id="campaign-discoveries"><p class="loading">Loading…</p></div>' +
    "</aside></div>";
  if (typeof it.body === "string") root.querySelector("[data-body]").innerHTML = it.body;
  renderSide(it);
}
store.subscribe(render);
render(store.getState());
store.start();
