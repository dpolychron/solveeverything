import { createCollectionStore } from "/js/wix/collection-store.js";
import { esc, fieldIcon, badge } from "/js/common.js";

var SORT = [{ field: "order", direction: "asc" }];
var listEl = document.getElementById("campaign-list");
var chipsEl = document.getElementById("campaign-chips");
var store = createCollectionStore({ collectionId: "Campaigns", sort: SORT, limit: 24 });
var current = "";

chipsEl.addEventListener("click", function (e) {
  var b = e.target.closest("button");
  if (!b) return;
  current = b.dataset.status || "";
  Array.prototype.forEach.call(chipsEl.querySelectorAll("button"), function (x) {
    x.setAttribute("aria-pressed", String((x.dataset.status || "") === current));
  });
  store.setQuery({ filters: current ? [{ field: "status", op: "eq", value: current }] : [], sort: SORT });
});

function render(s) {
  if (s.error) { listEl.innerHTML = '<p class="muted">Campaigns could not load. <button class="textlink" id="retry">Try again</button></p>'; document.getElementById("retry").onclick = function () { store.retry(); }; return; }
  if (s.items === null) { listEl.innerHTML = '<p class="loading">Loading campaigns…</p>'; return; }
  if (!s.items.length) { listEl.innerHTML = '<div class="empty"><h3>No campaigns match</h3></div>'; return; }
  listEl.className = "grid" + (s.fetching ? " dim" : "");
  listEl.innerHTML = s.items.map(function (c) {
    return '<a class="card" href="/campaign.html?slug=' + encodeURIComponent(c.slug) + '">' +
      '<div class="top">' + fieldIcon(c.field) + badge(c.status) + "</div>" +
      '<span class="faint">' + esc(c.field) + "</span>" +
      "<h3>" + esc(c.title) + "</h3><p>" + esc(c.summary) + "</p>" +
      '<span class="more">Open campaign &rarr;</span></a>';
  }).join("");
}
store.subscribe(render);
render(store.getState());
store.start();
