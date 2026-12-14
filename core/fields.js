/* شفا — حقول الفورم المشتركة بين الموديلات: رقم، اختيار، ومفتاح نعم/لا */
(function (root) {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function domId(key) {
    return "f-" + String(key).replace(/[^a-zA-Z0-9_-]+/g, "-").toLowerCase();
  }

  function optionValue(field, raw) {
    for (var i = 0; i < field.options.length; i++) {
      if (String(field.options[i].value) === String(raw)) return field.options[i].value;
    }
    return raw;
  }

  function numberHtml(f) {
    var id = domId(f.key);
    var hasUnit = !!f.unit;
    return (
      '<div class="field' + (f.wide ? " is-wide" : "") + '" data-field="' + esc(f.key) + '">' +
        '<label for="' + id + '">' + esc(f.label) + "</label>" +
        '<div class="input-wrap' + (hasUnit ? "" : " no-unit") + '">' +
          '<input id="' + id + '" name="' + id + '" type="number" inputmode="decimal"' +
            ' step="' + esc(f.step || "any") + '"' +
            (f.min != null ? ' min="' + f.min + '"' : "") +
            (f.max != null ? ' max="' + f.max + '"' : "") +
            ' placeholder="' + esc(f.placeholder || "") + '" autocomplete="off">' +
          (hasUnit ? '<span class="unit">' + esc(f.unit) + "</span>" : "") +
        "</div>" +
        (f.hint ? '<p class="field-hint">' + esc(f.hint) + "</p>" : "") +
        '<p class="field-error" hidden></p>' +
      "</div>"
    );
  }

  function choiceHtml(f) {
    var two = f.options.length === 2;
    var buttons = f.options.map(function (o) {
      return '<button type="button" class="' + (two ? "seg" : "choice") + '" data-value="' + esc(o.value) +
        '" role="radio" aria-checked="false">' + esc(o.label) + "</button>";
    }).join("");
    return (
      '<div class="field' + (f.wide ? " is-wide" : "") + '" data-field="' + esc(f.key) + '">' +
        '<span class="label">' + esc(f.label) + "</span>" +
        '<div class="' + (two ? "segmented" : "choice-row") + '" role="radiogroup" aria-label="' + esc(f.label) + '">' + buttons + "</div>" +
        (f.hint ? '<p class="field-hint">' + esc(f.hint) + "</p>" : "") +
        '<p class="field-error" hidden></p>' +
      "</div>"
    );
  }

  function booleanHtml(f) {
    return (
      '<label class="sym" data-field="' + esc(f.key) + '">' +
        '<span class="sym-text">' +
          '<span class="sym-ar">' + esc(f.label) + "</span>" +
          '<span class="sym-en">' + esc(f.en || f.key) + "</span>" +
        "</span>" +
        '<span class="switch">' +
          '<input type="checkbox" data-feature="' + esc(f.key) + '" aria-label="' + esc(f.label) + '">' +
          '<span class="track"><span class="thumb"></span></span>' +
        "</span>" +
      "</label>"
    );
  }

  function html(f) {
    if (f.type === "choice") return choiceHtml(f);
    if (f.type === "boolean") return booleanHtml(f);
    return numberHtml(f);
  }

  /** قسم كامل: عنوان + شبكة الحقول الرقمية/الاختيارية + مفاتيح نعم/لا */
  function section(group, fields) {
    var inGroup = fields.filter(function (f) { return (f.group || "main") === group.id; });
    if (!inGroup.length) return "";
    var grid = inGroup.filter(function (f) { return f.type !== "boolean"; }).map(html).join("");
    var bools = inGroup.filter(function (f) { return f.type === "boolean"; }).map(html).join("");
    return (
      '<div class="form-section" data-group="' + esc(group.id) + '">' +
        '<p class="section-label">' + esc(group.label) + (group.desc ? "<span>" + esc(group.desc) + "</span>" : "") + "</p>" +
        (grid ? '<div class="field-grid">' + grid + "</div>" : "") +
        (bools ? '<div class="symptoms">' + bools + "</div>" : "") +
      "</div>"
    );
  }

  function shake(el) {
    if (!el) return;
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
  }

  /** يربط الحقول بالـDOM ويرجّع متحكم فيه */
  function bind(form, fields) {
    var state = { values: {}, booleans: {} };
    var entries = [];

    fields.forEach(function (f) {
      var host = form.querySelector('[data-field="' + f.key + '"]');
      if (!host) return;
      var err = host.querySelector(".field-error");

      if (f.type === "number") {
        var input = host.querySelector("input");
        entries.push({ field: f, kind: "number", host: host, el: input, err: err });
        input.addEventListener("input", function () {
          host.classList.remove("invalid");
          if (err) err.hidden = true;
        });
      } else if (f.type === "choice") {
        var groupEl = host.querySelector('[role="radiogroup"]');
        var buttons = groupEl.querySelectorAll("button");
        entries.push({ field: f, kind: "choice", host: host, el: groupEl, err: err, buttons: buttons });
        Array.prototype.forEach.call(buttons, function (btn) {
          btn.addEventListener("click", function () {
            state.values[f.key] = optionValue(f, btn.dataset.value);
            Array.prototype.forEach.call(buttons, function (b) {
              b.setAttribute("aria-checked", b === btn ? "true" : "false");
            });
            if (err) err.hidden = true;
          });
        });
      } else {
        var cb = host.querySelector('input[type="checkbox"]');
        state.booleans[f.key] = false;
        entries.push({ field: f, kind: "boolean", host: host, el: cb });
        cb.addEventListener("change", function () {
          state.booleans[f.key] = cb.checked;
          host.classList.toggle("on", cb.checked);
        });
      }
    });

    function validate() {
      var ok = true;
      entries.forEach(function (e) {
        var f = e.field;
        if (e.kind === "number") {
          var raw = String(e.el.value).trim();
          var n = Number(raw);
          var bad = raw === "" || !isFinite(n) ||
            (f.min != null && n < f.min) || (f.max != null && n > f.max);
          if (bad) {
            ok = false;
            e.host.classList.add("invalid");
            e.el.classList.add("invalid");
            if (e.err) {
              e.err.textContent = f.error || (raw === ""
                ? "اكتب " + f.label + "."
                : "اكتب " + f.label + " بين " + f.min + " و" + f.max + ".");
              e.err.hidden = false;
            }
            shake(e.host);
          }
        } else if (e.kind === "choice") {
          if (state.values[f.key] === undefined || state.values[f.key] === null) {
            ok = false;
            if (e.err) { e.err.textContent = "اختار " + f.label + " الأول."; e.err.hidden = false; }
            shake(e.host);
          }
        }
      });
      return ok;
    }

    function collect() {
      var row = {};
      entries.forEach(function (e) {
        var f = e.field;
        if (e.kind === "number") row[f.key] = Number(String(e.el.value).trim());
        else if (e.kind === "choice") row[f.key] = state.values[f.key];
        else row[f.key] = state.booleans[f.key] ? 1 : 0;
      });
      return row;
    }

    function fill(row) {
      entries.forEach(function (e) {
        var f = e.field;
        if (e.kind === "number") {
          var v = row[f.key];
          e.el.value = v == null ? "" : String(v);
          e.host.classList.remove("invalid");
          e.el.classList.remove("invalid");
          if (e.err) e.err.hidden = true;
        } else if (e.kind === "choice") {
          state.values[f.key] = row[f.key];
          Array.prototype.forEach.call(e.buttons, function (b) {
            b.setAttribute("aria-checked", String(b.dataset.value) === String(row[f.key]) ? "true" : "false");
          });
          if (e.err) e.err.hidden = true;
        } else {
          var on = !!row[f.key] && row[f.key] !== 0 && row[f.key] !== "0";
          e.el.checked = on;
          state.booleans[f.key] = on;
          e.host.classList.toggle("on", on);
        }
      });
    }

    function reset() {
      entries.forEach(function (e) {
        var f = e.field;
        if (e.kind === "number") {
          e.el.value = f.prefill != null ? String(f.prefill) : "";
          e.host.classList.remove("invalid");
          e.el.classList.remove("invalid");
          if (e.err) e.err.hidden = true;
        } else if (e.kind === "choice") {
          state.values[f.key] = f.prefill != null ? optionValue(f, f.prefill) : undefined;
          Array.prototype.forEach.call(e.buttons, function (b) {
            b.setAttribute("aria-checked",
              f.prefill != null && String(b.dataset.value) === String(f.prefill) ? "true" : "false");
          });
          if (e.err) e.err.hidden = true;
        } else {
          e.el.checked = false;
          state.booleans[f.key] = false;
          e.host.classList.remove("on");
        }
      });
    }

    reset();

    return {
      entries: entries,
      state: state,
      validate: validate,
      collect: collect,
      fill: fill,
      reset: reset,
      shake: shake
    };
  }

  root.ShifaFields = { html: html, section: section, bind: bind, shake: shake };
})(typeof window !== "undefined" ? window : globalThis);
