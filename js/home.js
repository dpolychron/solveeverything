import { queryItems, countItems } from "/js/wix/items.js";
import { esc, fieldIcon, badge, shortDate } from "/js/common.js";

function setStat(id, n) {
  var el = document.getElementById(id);
  if (el) el.textContent = typeof n === "number" ? n.toLocaleString() : "0";
}

Promise.allSettled([
  countItems("Campaigns", [{ field: "status", op: "eq", value: "Active" }]),
  countItems("Datasets"),
  countItems("Contributors"),
  countItems("Discoveries")
]).then(function (r) {
  setStat("stat-campaigns", r[0].value);
  setStat("stat-datasets", r[1].value);
  setStat("stat-volunteers", r[2].value);
  setStat("stat-discoveries", r[3].value);
});

var campEl = document.getElementById("home-campaigns");
queryItems("Campaigns", { sort: [{ field: "order", direction: "asc" }], limit: 4 }).then(function (res) {
  if (!res.items.length) { campEl.innerHTML = '<div class="empty"><h3>Campaigns are being set up</h3></div>'; return; }
  campEl.innerHTML = res.items.map(function (c) {
    return '<a class="card" href="/campaign.html?slug=' + encodeURIComponent(c.slug) + '">' +
      '<div class="top">' + fieldIcon(c.field) + badge(c.status) + "</div>" +
      "<h3>" + esc(c.title) + "</h3>" +
      "<p>" + esc(c.summary) + "</p>" +
      '<span class="more">Open campaign &rarr;</span></a>';
  }).join("");
}).catch(function () { campEl.innerHTML = '<p class="muted">Campaigns could not load. Please refresh.</p>'; });

var discEl = document.getElementById("home-discoveries");
queryItems("Discoveries", { sort: [{ field: "reported", direction: "desc" }], limit: 3 }).then(function (res) {
  if (!res.items.length) {
    discEl.innerHTML = '<div class="empty"><h3>Discovery No. 1 is still out there</h3>' +
      "<p>No finding has been reproduced yet. The first one to pass independent replication will be listed here, with its finder's name.</p>" +
      '<a class="btn" href="/join.html">Help find it</a></div>';
    return;
  }
  discEl.innerHTML = '<div class="grid">' + res.items.map(function (d) {
    return '<a class="card" href="/discovery.html?slug=' + encodeURIComponent(d.slug) + '">' +
      '<div class="top">' + badge(d.status) + '<span class="faint">' + esc(shortDate(d.reported)) + "</span></div>" +
      "<h3>" + esc(d.title) + "</h3><p>" + esc(d.summary) + "</p></a>";
  }).join("") + "</div>";
}).catch(function () { discEl.innerHTML = '<p class="muted">Discoveries could not load. Please refresh.</p>'; });
