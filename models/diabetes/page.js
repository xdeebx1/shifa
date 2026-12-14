/* صفحة موديل السكري: الماركب + ربط الفورم بكارت النتيجة والشات */
(function (root) {
  "use strict";

  var PAGES = (root.ShifaModelPages = root.ShifaModelPages || {});

  function fieldMarkup(f) {
    if (f.type === "number") {
      return (
        '<div class="field">' +
          '<label for="' + f.key.toLowerCase() + '">' + f.label + "</label>" +
          '<div class="input-wrap">' +
            '<input id="' + f.key.toLowerCase() + '" name="' + f.key.toLowerCase() + '" type="number" inputmode="numeric" min="' + f.min + '" max="' + f.max + '" placeholder="' + (f.placeholder || "") + '" autocomplete="off">' +
            '<span class="unit">' + f.unit + "</span>" +
          "</div>" +
          '<p class="field-error" id="' + f.key.toLowerCase() + '-error" hidden>اكتب ' + f.label.toLowerCase() + " بين " + f.min + " و" + f.max + ".</p>" +
        "</div>"
      );
    }
    if (f.type === "choice") {
      var segs = f.options.map(function (o) {
        return '<button type="button" class="seg" data-value="' + o.value + '" role="radio" aria-checked="false">' + o.label + "</button>";
      }).join("");
      return (
        '<div class="field">' +
          '<span class="label">' + f.label + "</span>" +
          '<div class="segmented" id="' + f.key.toLowerCase() + '-group" role="radiogroup" aria-label="' + f.label + '">' + segs + "</div>" +
          '<p class="field-error" id="' + f.key.toLowerCase() + '-error" hidden>اختار ' + f.label + " الأول.</p>" +
        "</div>"
      );
    }
    return "";
  }

  function symptomMarkup(f) {
    return (
      '<label class="sym">' +
        '<span class="sym-text">' +
          '<span class="sym-ar">' + f.label + "</span>" +
          '<span class="sym-en">' + (f.en || f.key) + "</span>" +
        "</span>" +
        '<span class="switch">' +
          '<input type="checkbox" data-feature="' + f.key + '" aria-label="' + f.label + '">' +
          '<span class="track"><span class="thumb"></span></span>' +
        "</span>" +
      "</label>"
    );
  }

  function template(meta) {
    var ageField = meta.fields.filter(function (f) { return f.type === "number"; })[0];
    var choiceField = meta.fields.filter(function (f) { return f.type === "choice"; })[0];
    var booleans = meta.fields.filter(function (f) { return f.type === "boolean"; });

    return (
      '<div class="page-head">' +
        '<a class="back-link" href="#/">' + root.ShifaIcons.get("arrow-back") + "كل التخصصات</a>\n      " +
        '<p class="eyebrow">' + meta.eyebrow + "</p>" +
        "<h1>" + (meta.pageTitle || meta.name) + "</h1>" +
        '<p class="page-lead">' + meta.lead + "</p>" +
      "</div>" +

      '<div class="layout">' +
        '<form class="card form-card" id="risk-form" novalidate>' +
          '<div class="card-head">' +
            "<div><h2>بيانات الحالة</h2>" +
            '<p class="card-sub">' + ageField.label + " و" + choiceField.label + ' و<span id="sym-count">' + booleans.length + "</span> عرض</p></div>" +
            '<button type="button" class="ghost-btn" id="reset-btn">إعادة تعيين</button>' +
          "</div>" +
          '<div class="field-row">' + fieldMarkup(ageField) + fieldMarkup(choiceField) + "</div>" +
          '<div class="divider"><span>الأعراض · <b id="sym-on">0</b>/<span id="sym-total">' + booleans.length + "</span></span></div>" +
          '<div class="symptoms" id="symptoms">' + booleans.map(symptomMarkup).join("") + "</div>" +
          '<div class="form-actions">' +
            '<button type="submit" class="primary-btn" id="calc-btn">' +
              '<span class="btn-spinner" aria-hidden="true"></span>' +
              root.ShifaIcons.get("calc") +
              '<span class="btn-label">احسب النتيجة</span>' +
            "</button>" +
            '<p class="form-hint">الحساب بيتم على الجهاز في أقل من مللي ثانية.</p>' +
          "</div>" +
        "</form>" +

        '<aside class="side">' +
          '<div class="card result-card is-empty" id="result-card" aria-live="polite">' +
            '<div class="result-empty" id="result-empty">' +
              '<div class="empty-icon" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 5"/><path d="M14 25h6l3-6 4 12 3-6h4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
              '<p class="empty-title">النتيجة هتظهر هنا</p>' +
              '<p class="empty-sub">املأ البيانات واضغط «احسب النتيجة».</p>' +
            "</div>" +
            '<div class="result-body" id="result-body" hidden>' +
              '<div class="result-top">' +
                '<span class="result-tag" id="result-tag">Positive</span>' +
                '<span class="result-threshold" id="result-threshold">العتبة ' + meta.model.threshold + "</span>" +
              "</div>" +
              '<p class="result-label" id="result-label">احتمال مرتفع</p>' +
              '<div class="prob-row"><span class="prob-value" id="prob-value">0.0%</span><span class="prob-caption">احتمال الإصابة</span></div>' +
              '<div class="meter" aria-hidden="true"><div class="meter-fill" id="meter-fill"></div><div class="meter-threshold" id="meter-threshold" title="العتبة ' + meta.model.threshold + '"></div></div>' +
              '<div class="meter-scale"><span>0%</span><span>50%</span><span>100%</span></div>' +
              '<p class="result-note" id="result-note"></p>' +
            "</div>" +
          "</div>" +

          '<div class="card info-card">' +
            "<h3>عن النموذج</h3>" +
            '<ul class="info-list">' +
              "<li><span>الخوارزمية</span><strong>" + meta.model.algorithm + "</strong></li>" +
              "<li><span>الداتا</span><strong>" + meta.model.dataset + "</strong></li>" +
              "<li><span>العتبة</span><strong>" + meta.model.threshold + "</strong></li>" +
              "<li><span>الدقة على داتا الاختبار</span><strong>" + meta.model.accuracyTest + "</strong></li>" +
            "</ul>" +
            '<p class="info-foot">نفس الموديل المدرَّب في model.joblib، اتصدّرت باراميترزه لـ JSON واتنقل حسابه للجافاسكريبت.</p>' +
          "</div>" +
        "</aside>" +
      "</div>" +

      '<section class="card chat-card" id="chat-card"></section>' +

      '<p class="mini-note">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.1" fill="currentColor"/><path d="M12 3.5 21 20H3L12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' +
        "<span>مشروع تعليمي، مش تشخيص طبي. <a href=\"#/warnings\">التحذيرات والتنبيهات</a></span>" +
      "</p>"
    );
  }

  PAGES.diabetes = {
    mount: function (section, ctx) {
      var meta = ctx.meta;
      var params = ctx.params;
      var NB = root.ShifaInference;
      var EX = root.ShifaExplain.create(meta, params);
      var doc = root.document;

      section.innerHTML = template(meta);

      var form = section.querySelector("#risk-form");
      var symptomsEl = section.querySelector("#symptoms");
      var ageEl = section.querySelector("#age");
      var ageError = section.querySelector("#age-error");
      var genderGroup = section.querySelector("#gender-group");
      var genderError = section.querySelector("#gender-error");
      var resetBtn = section.querySelector("#reset-btn");
      var resultCard = section.querySelector("#result-card");
      var resultEmpty = section.querySelector("#result-empty");
      var resultBody = section.querySelector("#result-body");
      var tagEl = section.querySelector("#result-tag");
      var labelEl = section.querySelector("#result-label");
      var probEl = section.querySelector("#prob-value");
      var noteEl = section.querySelector("#result-note");
      var meterFill = section.querySelector("#meter-fill");
      var meterThreshold = section.querySelector("#meter-threshold");
      var thresholdEl = section.querySelector("#result-threshold");
      var calcBtn = section.querySelector("#calc-btn");
      var symOn = section.querySelector("#sym-on");

      var booleanKeys = meta.fields.filter(function (f) { return f.type === "boolean"; }).map(function (f) { return f.key; });
      var state = { gender: null, symptoms: {} };

      function updateSymCount() {
        var n = 0;
        Object.keys(state.symptoms).forEach(function (k) { if (state.symptoms[k]) n++; });
        symOn.textContent = String(n);
      }
      function shake(el) {
        if (!el) return;
        el.classList.remove("shake");
        void el.offsetWidth;
        el.classList.add("shake");
      }
      function fmtPct(target, v) { return (target >= 99.9 ? v.toFixed(2) : v.toFixed(1)) + "%"; }
      function countUp(el, target) {
        var start = root.performance.now(), dur = 620;
        function tick(now) {
          var t = Math.min(1, (now - start) / dur);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = fmtPct(target, target * eased);
          if (t < 1) root.requestAnimationFrame(tick);
          else el.textContent = fmtPct(target, target);
        }
        root.requestAnimationFrame(tick);
      }

      Array.prototype.forEach.call(symptomsEl.querySelectorAll("input"), function (input) {
        var feature = input.dataset.feature;
        state.symptoms[feature] = false;
        input.addEventListener("change", function () {
          state.symptoms[feature] = input.checked;
          input.closest(".sym").classList.toggle("on", input.checked);
          updateSymCount();
        });
      });

      Array.prototype.forEach.call(genderGroup.querySelectorAll(".seg"), function (btn) {
        btn.addEventListener("click", function () {
          state.gender = btn.dataset.value;
          Array.prototype.forEach.call(genderGroup.querySelectorAll(".seg"), function (b) {
            b.setAttribute("aria-checked", b === btn ? "true" : "false");
          });
          genderError.hidden = true;
        });
      });

      function validate() {
        var ok = true;
        var age = Number(ageEl.value);
        var badAge = ageEl.value === "" || !isFinite(age) || age < 1 || age > 120;
        ageError.hidden = !badAge;
        ageEl.classList.toggle("invalid", badAge);
        if (badAge) { ok = false; shake(ageEl.closest(".field")); }
        if (!state.gender) {
          genderError.hidden = false;
          ok = false;
          shake(genderGroup);
        }
        return ok;
      }

      function collect() {
        var row = { Age: Number(ageEl.value), Gender: state.gender };
        booleanKeys.forEach(function (f) { row[f] = state.symptoms[f] ? "Yes" : "No"; });
        return row;
      }

      function renderResult(res) {
        var positive = res.label === "Positive";
        var p = res.probability * 100;
        tagEl.textContent = res.label;
        labelEl.textContent = positive ? "احتمال مرتفع" : "احتمال منخفض";
        countUp(probEl, p);
        thresholdEl.textContent = "العتبة " + res.threshold;
        meterFill.style.width = Math.max(1.5, Math.min(100, p)) + "%";
        meterThreshold.style.insetInlineStart = "calc(" + res.threshold * 100 + "% - 1px)";
        noteEl.textContent = positive
          ? "الاحتمال طلع فوق العتبة " + res.threshold + "، فالحالة بتتصنّف إيجابية. العتبة أقل من 0.5 عشان ترفع الحساسية وتقلّل الحالات اللي بتفوت."
          : "الاحتمال طلع تحت العتبة " + res.threshold + "، فالحالة بتتصنّف سلبية.";

        resultCard.classList.remove("is-empty", "is-positive", "is-negative", "result-pop");
        resultCard.classList.add(positive ? "is-positive" : "is-negative");
        resultEmpty.hidden = true;
        resultBody.hidden = false;
        void resultCard.offsetWidth;
        resultCard.classList.add("result-pop");
      }

      var chat = root.ShifaChat.create({
        mount: section.querySelector("#chat-card"),
        explainer: EX,
        subtitle: "شرح مبني على نتيجة الموديل والأعراض اللي اخترتها"
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (calcBtn.classList.contains("is-loading")) return;
        if (!validate()) return;
        var input = collect();
        calcBtn.classList.add("is-loading");
        calcBtn.disabled = true;
        root.setTimeout(function () {
          var res = NB.predict(input, params);
          renderResult(res);
          chat.setContext(res, input);
          calcBtn.classList.remove("is-loading");
          calcBtn.disabled = false;
          if (root.innerWidth <= 1000) {
            resultCard.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, 180);
      });

      ageEl.addEventListener("input", function () {
        if (!ageError.hidden) validate();
      });

      function resetAll() {
        form.reset();
        state.gender = null;
        Object.keys(state.symptoms).forEach(function (k) { state.symptoms[k] = false; });
        Array.prototype.forEach.call(symptomsEl.querySelectorAll("input"), function (i) { i.checked = false; });
        Array.prototype.forEach.call(symptomsEl.querySelectorAll(".sym"), function (r) { r.classList.remove("on"); });
        Array.prototype.forEach.call(genderGroup.querySelectorAll(".seg"), function (b) { b.setAttribute("aria-checked", "false"); });
        ageError.hidden = true;
        ageEl.classList.remove("invalid");
        resultCard.classList.remove("is-positive", "is-negative", "result-pop");
        resultCard.classList.add("is-empty");
        resultBody.hidden = true;
        resultEmpty.hidden = false;
        updateSymCount();
        chat.reset();
      }

      resetBtn.addEventListener("click", resetAll);
      updateSymCount();

      function fill(row) {
        ageEl.value = row.Age;
        state.gender = row.Gender;
        Array.prototype.forEach.call(genderGroup.querySelectorAll(".seg"), function (b) {
          b.setAttribute("aria-checked", b.dataset.value === row.Gender ? "true" : "false");
        });
        Array.prototype.forEach.call(symptomsEl.querySelectorAll("input"), function (i) {
          var on = row[i.dataset.feature] === "Yes";
          i.checked = on;
          state.symptoms[i.dataset.feature] = on;
          i.closest(".sym").classList.toggle("on", on);
        });
        updateSymCount();
      }

      return {
        id: meta.id,
        predict: function (row) { return NB.predict(row, params); },
        fill: fill,
        ask: chat.ask,
        messages: chat.messages,
        reset: resetAll
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
