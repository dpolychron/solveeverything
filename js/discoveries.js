import { createCollectionStore } from "/js/wix/collection-store.js";
import { esc, badge, shortDate } from "/js/common.js";

var SORT = [{ field: "reported", direction: "desc" }];
var listEl = document.getElementById("disc-list");
var chipsEl = document.getElementById("disc-chips");
var store = createCollectionStore({ collectionId: "Discoveries", sort: SORT, limit: 20, include: ["campaign"] });
var current = "";

chipsEl.addEventListener("click", function (e) {
  var b = e.target.closest("button");
  if (!b) return;
  current = b.dataset.status || "";
  Array.prototype.forEach.call(chipsEl.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", String((x.dataset.status || "") === current)); });
  store.setQuery({ filters: current ? [{ field: "status", op: "eq", value: current }] : [], sort: SORT });
});
document.getElementById("more").addEventListener("click", function () { store.loadMore(); });

function render(s) {
  var more = document.getElementById("more");
  more.hidden = !s.hasNext;
  more.disabled = !!s.loadingMore;
  if (s.error) { listEl.innerHTML = '<p class="muted">Discoveries could not load. Please refresh.</p>'; return; }
  if (s.items === null) { listEl.innerHTML = '<p class="loading">Loading…</p>'; return; }
  if (!s.items.length) {
    listEl.innerHTML = current
      ? '<div class="empty"><h3>Nothing with that status yet</h3></div>'
      : '<div class="empty"><h3>No discoveries yet</h3><p>Every finding is reproduced by a second volunteer before it is listed. The first one will appear here with its finder\'s name and the code to check it.</p><a class="btn" href="/report.html">Report a finding</a></div>';
    return;
  }
  listEl.className = "grid" + (s.fetching ? " dim" : "");
  listEl.innerHTML = s.items.map(function (d) {
    var camp = d.campaign && typeof d.campaign === "object" ? d.campaign.title : "";
    return '<a class="card" href="/discovery.html?slug=' + encodeURIComponent(d.slug) + '">' +
      '<div class="top">' + badge(d.status) + '<span class="faint">' + esc(shortDate(d.reported)) + "</span></div>" +
      "<h3>" + esc(d.title) + "</h3><p>" + esc(d.summary) + "</p>" +
      '<span class="faint">' + esc(camp) + (d.contributor ? " &middot; found by " + esc(d.contributor) : "") + "</span></a>";
  }).join("");
}
store.subscribe(render);
render(store.getState());
store.start();
