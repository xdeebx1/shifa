/* صفحة موديل جدولي مشترك (أرقام + اختيارات) — الفورم، الترميز، الحساب، كارت النتيجة */
(function (root) {
  "use strict";

  function pct(v) { return (v * 100 >= 99.9 ? (v * 100).toFixed(2) : (v * 100).toFixed(1)) + "%"; }

  /** نفس buildFeatureVector بتاع ميديكس: أرقام ← مؤشرات النقص ← one-hot للفئات. */
  function encode(input, meta) {
    var t = meta.tabular;
    var v = [];
    for (var i = 0; i < t.numeric.length; i++) {
      var n = Number(input[t.numeric[i]]);
      if (!isFinite(n)) throw new Error("قيمة غير صالحة للحقل " + t.numeric[i]);
      v.push(n);
    }
    for (var m = 0; m < (t.missingIndicators || []).length; m++) v.push(0);
    var D = t.derived || [];
    for (var di = 0; di < D.length; di++) {
      var dd = D[di], av = Number(input[dd.a]), bv = Number(input[dd.b]);
      if (!isFinite(av) || !isFinite(bv)) throw new Error("قيمة غير صالحة للحقل " + dd.a);
      if (dd.op === "div") v.push(bv === 0 ? 0 : av / bv);
      else if (dd.op === "mul_log") v.push(av * Math.log(Math.max(bv, 18)));
      else throw new Error("عملية غير معروفة " + dd.op);
    }
    for (var c = 0; c < (t.categorical || []).length; c++) {
      var f = t.categorical[c];
      var val = String(input[f.name]);
      if (f.categories.indexOf(val) < 0) throw new Error("قيمة غير معروفة للحقل " + f.name);
      for (var k = 0; k < f.categories.length; k++) v.push(f.categories[k] === val ? 1 : 0);
    }
    if (v.length !== t.inputSize) throw new Error("عدد الحقول مش متوافق مع الموديل.");
    if (t.zeroMeansMissing) v = v.map(function (x) { return x === 0 ? NaN : x; });
    return v;
  }

  function template(meta) {
    var groups = (meta.groups || []).map(function (g) {
      return root.ShifaFields.section(g, meta.fields);
    }).join("");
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
            '<p class="card-sub">' + meta.tabular.inputSize + " حقل للموديل · الحساب على جهازك</p></div>" +
            '<button type="button" class="ghost-btn" id="reset-btn">إعادة تعيين</button>' +
          "</div>" + groups +
          '<div class="form-actions">' +
            '<button type="submit" class="primary-btn" id="calc-btn">' +
              '<span class="btn-spinner" aria-hidden="true"></span>' + root.ShifaIcons.get("calc") +
              '<span class="btn-label">احسب النتيجة</span></button>' +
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
              '<div class="result-top"><span class="result-tag" id="result-tag">Positive</span>' +
                '<span class="result-threshold" id="result-threshold">العتبة ' + meta.model.threshold + "</span></div>" +
              '<p class="result-label" id="result-label">احتمال مرتفع</p>' +
              '<div class="prob-row"><span class="prob-value" id="prob-value">0.0%</span><span class="prob-caption">' + meta.tabular.probCaption + "</span></div>" +
              '<div class="meter" aria-hidden="true"><div class="meter-fill" id="meter-fill"></div><div class="meter-threshold" id="meter-threshold"></div></div>' +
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
              "<li><span>" + (meta.model.accuracyLabel || "الدقة المسجلة") + "</span><strong>" + meta.model.accuracyTest + "</strong></li>" +
            "</ul>" +
            '<p class="info-foot">' + (meta.tabular.limits || "") + "</p>" +
          "</div>" +
        "</aside>" +
      "</div>" +
      '<p class="mini-note">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.1" fill="currentColor"/><path d="M12 3.5 21 20H3L12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' +
        "<span>مشروع تعليمي، مش تشخيص طبي. <a href=\"#/warnings\">التحذيرات والتنبيهات</a></span></p>"
    );
  }

  var page = {
    mount: function (section, ctx) {
      var meta = ctx.meta;
      var params = ctx.params;
      var T = root.ShifaModelInference.trees;
      section.innerHTML = template(meta);

      var form = section.querySelector("#risk-form");
      var fields = root.ShifaFields.bind(form, meta.fields);
      var calcBtn = section.querySelector("#calc-btn");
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

      function predict(row) {
        var v = encode(row, meta);
        var p = (params && params.knn) ? root.ShifaModelInference.knn.predictProbability(v, params.knn) : T.predictProbability(v, params);
        var positive = p >= meta.model.threshold;
        return { label: positive ? "positive" : "negative", probability: p, threshold: meta.model.threshold };
      }

      function render(res) {
        var pos = res.label === "positive";
        var p = res.probability * 100;
        tagEl.textContent = pos ? "Positive" : "Negative";
        labelEl.textContent = pos ? meta.tabular.positiveLabel : meta.tabular.negativeLabel;
        probEl.textContent = pct(res.probability);
        thresholdEl.textContent = "العتبة " + res.threshold;
        meterFill.style.width = Math.max(1.5, Math.min(100, p)) + "%";
        meterThreshold.style.insetInlineStart = "calc(" + res.threshold * 100 + "% - 1px)";
        noteEl.textContent = (pos ? meta.tabular.notePositive : meta.tabular.noteNegative) + " ده تقدير إحصائي مش تشخيص.";
        resultCard.classList.remove("is-empty", "is-positive", "is-negative", "result-pop");
        resultCard.classList.add(pos ? "is-positive" : "is-negative");
        resultEmpty.hidden = true;
        resultBody.hidden = false;
        void resultCard.offsetWidth;
        resultCard.classList.add("result-pop");
      }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (calcBtn.classList.contains("is-loading")) return;
        if (!fields.validate()) return;
        var row = fields.collect();
        calcBtn.classList.add("is-loading");
        calcBtn.disabled = true;
        root.setTimeout(function () {
          try {
            render(predict(row));
          } catch (err) {
            resultEmpty.hidden = false;
            resultBody.hidden = true;
            resultEmpty.querySelector(".empty-sub").textContent = String(err.message || err);
          }
          calcBtn.classList.remove("is-loading");
          calcBtn.disabled = false;
          if (root.innerWidth <= 1000) resultCard.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 160);
      });

      function resetAll() {
        fields.reset();
        resultCard.classList.remove("is-positive", "is-negative", "result-pop");
        resultCard.classList.add("is-empty");
        resultBody.hidden = true;
        resultEmpty.hidden = false;
      }
      resetBtn.addEventListener("click", resetAll);

      return {
        id: meta.id,
        predict: function (row) { return predict(row); },
        encode: function (row) { return encode(row, meta); },
        fill: function (row) { fields.fill(row); },
        ask: function () { return false; },
        messages: function () { return []; },
        reset: resetAll
      };
    }
  };

  root.ShifaTabularPage = { page: page, encode: encode };
})(typeof window !== "undefined" ? window : globalThis);
