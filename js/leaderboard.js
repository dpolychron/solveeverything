import { createCollectionStore } from "/js/wix/collection-store.js";
import { esc, num, shortDate } from "/js/common.js";

var body = document.getElementById("board");
var head = document.getElementById("board-head");
var sortField = "points";
var store = createCollectionStore({ collectionId: "Contributors", sort: [{ field: sortField, direction: "desc" }], limit: 50 });

head.addEventListener("click", function (e) {
  var b = e.target.closest("button[data-sort]");
  if (!b) return;
  sortField = b.dataset.sort;
  Array.prototype.forEach.call(head.querySelectorAll("button[data-sort]"), function (x) { x.setAttribute("aria-pressed", String(x.dataset.sort === sortField)); });
  store.setQuery({ filters: [], sort: [{ field: sortField, direction: "desc" }] });
});
document.getElementById("more").addEventListener("click", function () { store.loadMore(); });

function render(s) {
  var more = document.getElementById("more");
  more.hidden = !s.hasNext;
  more.disabled = !!s.loadingMore;
  var wrap = document.getElementById("board-wrap");
  var empty = document.getElementById("board-empty");
  if (s.error) { empty.hidden = false; empty.innerHTML = "<h3>The leaderboard could not load</h3><p>Please refresh the page.</p>"; wrap.hidden = true; return; }
  if (s.items === null) { body.innerHTML = '<tr><td colspan="7" class="loading">Loading…</td></tr>'; return; }
  if (!s.items.length) { wrap.hidden = true; empty.hidden = false; return; }
  wrap.hidden = false; empty.hidden = true;
  wrap.classList.toggle("dim", !!s.fetching);
  body.innerHTML = s.items.map(function (c, i) {
    return "<tr><td class=\"rank\">" + (i + 1) + "</td><td><strong>" + esc(c.handle) + "</strong>" +
      (c.team ? '<br><span class="faint">' + esc(c.team) + "</span>" : "") + "</td>" +
      "<td>" + esc(c.aiSystems || "") + "</td>" +
      '<td class="num">' + num(c.points) + '</td><td class="num">' + num(c.units) + '</td><td class="num">' + num(c.replicated) + "</td>" +
      "<td>" + esc(shortDate(c.joined)) + "</td></tr>";
  }).join("");
}
store.subscribe(render);
render(store.getState());
store.start();
