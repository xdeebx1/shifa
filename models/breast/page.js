/* صفحة موديل سرطان الثدي: الفورم + كارت النتيجة + الشات */
(function (root) {
  "use strict";

  var PAGES = (root.ShifaModelPages = root.ShifaModelPages || {});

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
            "<div><h2>قياسات التحليل</h2>" +
            '<p class="card-sub">٣٠ قياس · الحساب على جهازك</p></div>' +
            '<button type="button" class="ghost-btn" id="reset-btn">إعادة تعيين</button>' +
          "</div>" +
          '<p class="prefill-note">' + meta.prefillNote + "</p>" +
          groups +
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
              '<div class="empty-icon" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 5"/><path d="M24 15c-3.4 3-5.2 6.2-5.2 9.2 0 3 2.3 5.3 5.2 5.3s5.2-2.3 5.2-5.3c0-3-1.8-6.2-5.2-9.2Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg></div>' +
              '<p class="empty-title">النتيجة هتظهر هنا</p>' +
              '<p class="empty-sub">عبّي القياسات واضغط «احسب النتيجة».</p>' +
            "</div>" +
            '<div class="result-body" id="result-body" hidden>' +
              '<div class="result-top">' +
                '<span class="result-tag" id="result-tag">Malignant</span>' +
                '<span class="result-threshold" id="result-threshold">العتبة ' + meta.model.threshold + "</span>" +
              "</div>" +
              '<p class="result-label" id="result-label">احتمال خباثة مرتفع</p>' +
              '<div class="prob-row"><span class="prob-value" id="prob-value">0.0%</span><span class="prob-caption">احتمال أن يكون خبيثًا</span></div>' +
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
              "<li><span>" + (meta.model.accuracyLabel || "الدقة على داتا الاختبار") + "</span><strong>" + meta.model.accuracyTest + "</strong></li>" +
            "</ul>" +
            '<p class="info-foot">نموذج اتدرب في Python (StandardScaler + SVC RBF + معايرة بلَت)، واتصدّر ٥٢ متجه دعم وأوزانهم لـJSON، والحساب في الجافاسكريبت مطابق لـscikit-learn على الـ٥٦٩ صف.</p>' +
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

  PAGES.breast = {
    mount: function (section, ctx) {
      var meta = ctx.meta;
      var params = ctx.params;
      var INF = (root.ShifaModelInference || {}).breast;
      var EX = root.ShifaModelExplain.breast.create(meta, params);
      var F = root.ShifaFields;

      section.innerHTML = template(meta);

      var form = section.querySelector("#risk-form");
      var resetBtn = section.querySelector("#reset-btn");
      var calcBtn = section.querySelector("#calc-btn");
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

      var fields = F.bind(form, meta.fields);

      function fmtPct(v) { return (v >= 99.9 ? v.toFixed(2) : v.toFixed(1)) + "%"; }
      function countUp(target) {
        var start = root.performance.now(), dur = 620;
        function tick(now) {
          var t = Math.min(1, (now - start) / dur);
          var eased = 1 - Math.pow(1 - t, 3);
          probEl.textContent = fmtPct(target * eased);
          if (t < 1) root.requestAnimationFrame(tick);
          else probEl.textContent = fmtPct(target);
        }
        root.requestAnimationFrame(tick);
      }

      function renderResult(res) {
        var bad = res.label === "malignant";
        var p = res.probability * 100;
        tagEl.textContent = bad ? "Malignant" : "Benign";
        labelEl.textContent = bad ? "احتمال خباثة مرتفع" : "احتمال خباثة منخفض";
        countUp(p);
        thresholdEl.textContent = "العتبة " + res.threshold;
        meterFill.style.width = Math.max(1.5, Math.min(100, p)) + "%";
        meterThreshold.style.insetInlineStart = "calc(" + res.threshold * 100 + "% - 1px)";
        noteEl.textContent = bad
          ? "الاحتمال طلع فوق العتبة " + res.threshold + "، فالموديل بيصنّف الورم على إنه خبيث. ده تقدير إحصائي من القياسات، والتشخيص الحقيقي بيفصل فيه فحص الأنسجة والدكتور."
          : "الاحتمال طلع تحت العتبة " + res.threshold + "، فالموديل بيصنّف الورم على إنه حميد. ده برضه مش بديل عن متابعة مع الدكتور.";

        resultCard.classList.remove("is-empty", "is-positive", "is-negative", "result-pop");
        resultCard.classList.add(bad ? "is-positive" : "is-negative");
        resultEmpty.hidden = true;
        resultBody.hidden = false;
        void resultCard.offsetWidth;
        resultCard.classList.add("result-pop");
      }

      var chat = root.ShifaChat.create({
        mount: section.querySelector("#chat-card"),
        explainer: EX,
        subtitle: "شرح مبني على نتيجة الموديل والقياسات اللي دخلتها"
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (calcBtn.classList.contains("is-loading")) return;
        if (!fields.validate()) return;
        var row = fields.collect();
        calcBtn.classList.add("is-loading");
        calcBtn.disabled = true;
        root.setTimeout(function () {
          var res = INF.predict(row, params);
          renderResult(res);
          chat.setContext(res, row);
          calcBtn.classList.remove("is-loading");
          calcBtn.disabled = false;
          if (root.innerWidth <= 1000) {
            resultCard.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, 180);
      });

      function resetAll() {
        fields.reset();
        resultCard.classList.remove("is-positive", "is-negative", "result-pop");
        resultCard.classList.add("is-empty");
        resultBody.hidden = true;
        resultEmpty.hidden = false;
        chat.reset();
      }

      resetBtn.addEventListener("click", resetAll);

      return {
        id: meta.id,
        predict: function (row) { return INF.predict(row, params); },
        fill: function (row) { fields.fill(row); },
        ask: chat.ask,
        messages: chat.messages,
        reset: resetAll
      };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
