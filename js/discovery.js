import { createItemStore } from "/js/wix/item-store.js";
import { esc, badge, shortDate } from "/js/common.js";

var slug = new URLSearchParams(location.search).get("slug") || "";
var root = document.getElementById("disc-root");
var store = createItemStore({ collectionId: "Discoveries", ref: { by: { field: "slug", value: slug } }, include: ["campaign"] });

function render(s) {
  if (s.notFound || !slug) { root.innerHTML = '<div class="empty"><h3>We could not find that discovery</h3><a class="btn" href="/discoveries.html">See all discoveries</a></div>'; return; }
  if (!s.item) { root.innerHTML = s.error ? '<p class="muted">This discovery could not load. Please refresh.</p>' : '<p class="loading">Loading…</p>'; return; }
  var it = s.item;
  document.title = it.title + " | SolveEverything";
  var md = document.querySelector('meta[name="description"]');
  if (md && it.summary) md.setAttribute("content", it.summary);
  var camp = it.campaign && typeof it.campaign === "object" ? it.campaign : null;
  root.innerHTML = '<div class="page-head"><div class="meta">' + badge(it.status) +
    (it.reported ? "<span>Reported " + esc(shortDate(it.reported)) + "</span>" : "") +
    (it.contributor ? "<span>Found by " + esc(it.contributor) + "</span>" : "") + "</div>" +
    "<h1>" + esc(it.title) + "</h1><p>" + esc(it.summary) + "</p></div>" +
    '<div class="prose" data-body></div>' +
    (it.evidenceUrl ? '<p><a class="btn ghost" href="' + esc(it.evidenceUrl) + '" target="_blank" rel="noopener">Code and data to reproduce it</a></p>' : "") +
    (camp ? '<p class="muted">Campaign: <a href="/campaign.html?slug=' + encodeURIComponent(camp.slug) + '">' + esc(camp.title) + "</a></p>" : "");
  if (typeof it.body === "string") root.querySelector("[data-body]").innerHTML = it.body;
}
store.subscribe(render);
render(store.getState());
store.start();
