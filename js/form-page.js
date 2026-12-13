import { createFormStore, FORM_ERROR } from "/js/wix/form-store.js";
import { esc } from "/js/common.js";

var mount = document.getElementById("form-mount");
var formId = mount.dataset.formId;
var store = createFormStore({ formId: formId });
var built = false;
var formEl, btnEl, formErrEl;

function inputType(c) {
  return { email: "email", url: "url", phone: "tel", number: "number", date: "date", time: "time", datetime: "datetime-local" }[c] || "text";
}

function fieldHtml(f, s) {
  var v = s.values[f.target];
  var id = "f_" + f.target;
  var req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : "";
  var help = f.description ? '<p class="help">' + esc(f.description) + "</p>" : "";
  var err = '<p class="err" data-err="' + esc(f.target) + '" role="alert" hidden></p>';
  var html = '<div class="field">';
  switch (f.control) {
    case "textarea":
      html += '<label for="' + id + '">' + esc(f.label) + req + "</label>" +
        '<textarea id="' + id + '" name="' + esc(f.target) + '"' + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") +
        (f.validation && f.validation.maxLength ? ' maxlength="' + f.validation.maxLength + '"' : "") + ">" + esc(v || "") + "</textarea>";
      break;
    case "select":
      html += '<label for="' + id + '">' + esc(f.label) + req + "</label>" +
        '<select id="' + id + '" name="' + esc(f.target) + '"><option value="">Choose one</option>' +
        (f.choices || []).map(function (c) { return '<option value="' + esc(c.value) + '"' + (v === c.value ? " selected" : "") + ">" + esc(c.label) + "</option>"; }).join("") +
        "</select>";
      break;
    case "radio":
      html += '<div class="label" id="' + id + '">' + esc(f.label) + req + "</div>" +
        (f.choices || []).map(function (c) {
          return '<label class="choice"><input type="radio" name="' + esc(f.target) + '" value="' + esc(c.value) + '"' + (v === c.value ? " checked" : "") + "> " + esc(c.label) + "</label>";
        }).join("");
      break;
    case "checkboxGroup":
    case "tags":
      html += '<div class="label" id="' + id + '">' + esc(f.label) + req + "</div>" +
        (f.choices || []).map(function (c) {
          var on = Array.isArray(v) && v.indexOf(c.value) >= 0;
          return '<label class="choice"><input type="checkbox" data-group="1" name="' + esc(f.target) + '" value="' + esc(c.value) + '"' + (on ? " checked" : "") + "> " + esc(c.label) + "</label>";
        }).join("");
      break;
    case "checkbox":
      html += '<label class="choice"><input type="checkbox" data-single="1" id="' + id + '" name="' + esc(f.target) + '"' + (v === true ? " checked" : "") + "> " + esc(f.label) + req + "</label>";
      break;
    case "payment":
    case "appointment":
    case "unknown":
      html += '<div class="label">' + esc(f.label) + '</div><p class="help">This part of the form is not available here.</p>';
      break;
    default:
      html += '<label for="' + id + '">' + esc(f.label) + req + "</label>" +
        '<input id="' + id + '" name="' + esc(f.target) + '" type="' + inputType(f.control) + '" value="' + esc(v || "") + '"' +
        (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + (f.readOnly ? " disabled" : "") + ">";
  }
  return html + help + err + "</div>";
}

function build(s) {
  var stepId = s.form.steps && s.form.steps[s.step] ? s.form.steps[s.step].id : null;
  var fields = s.form.fields.filter(function (f) { return !f.hidden && (!stepId || !f.stepId || f.stepId === stepId); });
  var last = !s.form.steps || s.step >= s.form.steps.length - 1;
  mount.innerHTML = '<form novalidate>' + fields.map(function (f) { return fieldHtml(f, s); }).join("") +
    '<p class="form-error" hidden></p>' +
    '<div style="display:flex;gap:12px;align-items:center">' +
    (s.step > 0 ? '<button type="button" class="btn ghost" data-prev>' + esc(s.form.previousText || "Back") + "</button>" : "") +
    '<button type="submit" class="btn">' + esc(last ? (s.form.submitText || "Submit") : (s.form.nextText || "Next")) + "</button></div></form>";
  formEl = mount.querySelector("form");
  btnEl = formEl.querySelector('button[type="submit"]');
  formErrEl = formEl.querySelector(".form-error");
  formEl.addEventListener("input", onInput);
  formEl.addEventListener("change", onInput);
  formEl.addEventListener("focusout", function (e) { if (e.target.name) store.validate(e.target.name); });
  formEl.addEventListener("submit", function (e) {
    var st = store.getState();
    if (st.form && st.form.steps && st.step < st.form.steps.length - 1) store.next(e); else store.submit(e);
  });
  var prev = formEl.querySelector("[data-prev]");
  if (prev) prev.addEventListener("click", function () { store.previous(); });
  built = s.step;
}

function onInput(e) {
  var t = e.target;
  if (!t.name) return;
  if (t.dataset.group) {
    var vals = Array.prototype.filter.call(formEl.querySelectorAll('input[name="' + CSS.escape(t.name) + '"]'), function (x) { return x.checked; }).map(function (x) { return x.value; });
    store.setValue(t.name, vals);
  } else if (t.dataset.single) {
    store.setValue(t.name, t.checked);
  } else if (t.type === "radio") {
    if (t.checked) store.setValue(t.name, t.value);
  } else if (t.type === "number") {
    store.setValue(t.name, t.value === "" ? "" : Number(t.value));
  } else {
    store.setValue(t.name, t.value);
  }
}

function render(s) {
  if (s.outcome) {
    if (s.outcome.url) { if (s.outcome.newTab) window.open(s.outcome.url, "_blank"); else location.href = s.outcome.url; return; }
    var msg = s.outcome.message || "Thank you. We have received your submission.";
    mount.innerHTML = '<div class="thanks"><h2>Received</h2>' + String(msg).split("\n").map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + "</div>";
    return;
  }
  if (s.closed) { mount.innerHTML = '<div class="empty"><h3>' + esc((s.form && s.form.disabledMessage) || "This form is not taking submissions right now.") + "</h3></div>"; return; }
  if (!s.form) {
    mount.innerHTML = s.errors && s.errors[FORM_ERROR] ? '<p class="form-error">' + esc(s.errors[FORM_ERROR]) + "</p>" : '<p class="loading">Loading the form…</p>';
    return;
  }
  if (built !== s.step) build(s);
  Array.prototype.forEach.call(formEl.querySelectorAll("[data-err]"), function (el) {
    var key = el.getAttribute("data-err");
    var msg = s.errors[key];
    el.hidden = !msg;
    el.textContent = msg || "";
    Array.prototype.forEach.call(formEl.querySelectorAll('[name="' + CSS.escape(key) + '"]'), function (inp) {
      if (msg) inp.setAttribute("aria-invalid", "true"); else inp.removeAttribute("aria-invalid");
    });
  });
  var fe = s.errors[FORM_ERROR];
  formErrEl.hidden = !fe;
  formErrEl.textContent = fe || "";
  btnEl.disabled = !!s.loading;
  btnEl.setAttribute("aria-busy", String(!!s.loading));
}

store.subscribe(render);
render(store.getState());
store.start();
