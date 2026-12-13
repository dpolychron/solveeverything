// Shared helpers for SolveEverything pages.
export function esc(v) {
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

var ICONS = {
  Medicine: '<svg viewBox="0 0 24 24" fill="none" stroke="#ff9fb2" stroke-width="2" stroke-linecap="round"><path d="M7 3c0 6 10 6 10 12s-10 6-10 6"/><path d="M17 3c0 6-10 6-10 12s10 6 10 6"/><path d="M8 7h8M8 17h8"/></svg>',
  Physics: '<svg viewBox="0 0 24 24" fill="none" stroke="#7fd7ff" stroke-width="2"><circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg>',
  Astronomy: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffb800" stroke-width="2" stroke-linejoin="round"><path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.6z"/></svg>',
  Materials: '<svg viewBox="0 0 24 24" fill="none" stroke="#a6f0a0" stroke-width="2" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/></svg>'
};
var DEFAULT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="#00f0ff" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>';

export function fieldIcon(field) {
  return '<span class="icon" aria-hidden="true">' + (ICONS[field] || DEFAULT_ICON) + "</span>";
}

export function badge(status) {
  if (!status) return "";
  var cls = String(status).toLowerCase().replace(/[^a-z]+/g, "");
  if (cls === "underreview") cls = "review";
  return '<span class="badge ' + cls + '">' + esc(status) + "</span>";
}

export function shortDate(iso) {
  if (!iso) return "";
  var d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function num(n) {
  return typeof n === "number" ? n.toLocaleString() : "0";
}
