/* صفحة موديل صور مشتركة: رفع صورة → معاينة → تحليل في المتصفح → نتيجة باحتمالات الفئات */
(function (root) {
  "use strict";

  var ACCEPT = ["image/jpeg", "image/png", "image/webp"];
  var MAX_BYTES = 15 * 1024 * 1024;

  function pct(x) { var v = x * 100; return (v >= 99.9 ? v.toFixed(1) : v >= 10 ? v.toFixed(1) : v.toFixed(1)) + "%"; }

  function template(meta) {
    var x = meta.xray;
    return (
      '<div class="page-head">' +
        '<a class="back-link" href="#/">' + root.ShifaIcons.get("arrow-back") + "كل التخصصات</a>\n      " +
        '<p class="eyebrow">' + meta.eyebrow + "</p>" +
        "<h1>" + (meta.pageTitle || meta.name) + "</h1>" +
        '<p class="page-lead">' + meta.lead + "</p>" +
      "</div>" +

      '<div class="layout">' +
        '<div class="card form-card upload-card">' +
          '<div class="card-head">' +
            "<div><h2>الصورة</h2>" +
            '<p class="card-sub">' + x.classes.length + " فئات · الحساب على جهازك</p></div>" +
            '<button type="button" class="ghost-btn" id="reset-btn">إعادة تعيين</button>' +
          "</div>" +
          '<label class="dropzone" id="dropzone" tabindex="0">' +
            '<input type="file" id="file-input" accept="image/jpeg,image/png,image/webp" hidden>' +
            '<span class="dz-icon" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="6" y="10" width="36" height="28" rx="5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M6 30l9-8 7 6 5-4 15 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="33" cy="19" r="3.2" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></span>' +
            '<span class="dz-title">اسحب الصورة هنا أو اضغط للاختيار</span>' +
            '<span class="dz-sub">JPG · PNG · WEBP — لحد ١٥ ميجا</span>' +
          "</label>" +
          '<div class="preview" id="preview" hidden>' +
            '<img id="preview-img" alt="معاينة الصورة المرفوعة">' +
            '<div class="preview-meta"><span id="preview-name"></span><button type="button" class="ghost-btn" id="change-btn">تغيير الصورة</button></div>' +
          "</div>" +
          '<p class="field-error" id="upload-error" hidden></p>' +
          '<div class="progress" id="progress" hidden>' +
            '<div class="progress-bar"><i id="progress-fill"></i></div>' +
            '<span id="progress-text"></span>' +
          "</div>" +
          '<div class="form-actions">' +
            '<button type="button" class="primary-btn" id="analyze-btn" disabled>' +
              '<span class="btn-spinner" aria-hidden="true"></span>' +
              root.ShifaIcons.get("calc") +
              '<span class="btn-label">حلّل الصورة</span>' +
            "</button>" +
            '<p class="form-hint">الصورة مش بتطلع من جهازك — التحليل كله في المتصفح.</p>' +
          "</div>" +
        "</div>" +

        '<aside class="side">' +
          '<div class="card result-card is-empty" id="result-card" aria-live="polite">' +
            '<div class="result-empty" id="result-empty">' +
              '<div class="empty-icon" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 5"/><rect x="15" y="17" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15 27l5-4 4 3 3-2 6 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></div>' +
              '<p class="empty-title">النتيجة هتظهر هنا</p>' +
              '<p class="empty-sub">ارفع صورة واضغط «حلّل الصورة».</p>' +
            "</div>" +
            '<div class="result-body" id="result-body" hidden>' +
              '<div class="result-top">' +
                '<span class="result-tag" id="result-tag">' + (x.classes[0].en || x.classes[0].key) + "</span>" +
                '<span class="result-threshold">أعلى احتمال</span>' +
              "</div>" +
              '<p class="result-label" id="result-label"></p>' +
              '<div class="prob-row"><span class="prob-value" id="prob-value">0.0%</span><span class="prob-caption">ثقة الموديل في الفئة الأعلى</span></div>' +
              '<div class="class-list" id="class-list"></div>' +
              '<p class="result-note" id="result-note"></p>' +
            "</div>" +
          "</div>" +

          '<div class="card info-card">' +
            "<h3>عن النموذج</h3>" +
            '<ul class="info-list">' +
              "<li><span>الخوارزمية</span><strong>" + meta.model.algorithm + "</strong></li>" +
              "<li><span>الداتا</span><strong>" + meta.model.dataset + "</strong></li>" +
              "<li><span>الفئات</span><strong>" + x.classes.length + "</strong></li>" +
              "<li><span>الدقة المسجلة</span><strong>" + meta.model.accuracyTest + "</strong></li>" +
            "</ul>" +
            '<p class="info-foot">' + (x.limits || "") + "</p>" +
          "</div>" +
        "</aside>" +
      "</div>" +

      '<p class="mini-note">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.1" fill="currentColor"/><path d="M12 3.5 21 20H3L12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' +
        "<span>مشروع تعليمي، مش تشخيص طبي. <a href=\"#/warnings\">التحذيرات والتنبيهات</a></span>" +
      "</p>"
    );
  }

  var page = {
    mount: function (section, ctx) {
      var meta = ctx.meta;
      var x = meta.xray;
      var doc = root.document;
      section.innerHTML = template(meta);

      var dropzone = section.querySelector("#dropzone");
      var fileInput = section.querySelector("#file-input");
      var preview = section.querySelector("#preview");
      var previewImg = section.querySelector("#preview-img");
      var previewName = section.querySelector("#preview-name");
      var changeBtn = section.querySelector("#change-btn");
      var resetBtn = section.querySelector("#reset-btn");
      var analyzeBtn = section.querySelector("#analyze-btn");
      var errorEl = section.querySelector("#upload-error");
      var progress = section.querySelector("#progress");
      var progressFill = section.querySelector("#progress-fill");
      var progressText = section.querySelector("#progress-text");
      var resultCard = section.querySelector("#result-card");
      var resultEmpty = section.querySelector("#result-empty");
      var resultBody = section.querySelector("#result-body");
      var tagEl = section.querySelector("#result-tag");
      var labelEl = section.querySelector("#result-label");
      var probEl = section.querySelector("#prob-value");
      var listEl = section.querySelector("#class-list");
      var noteEl = section.querySelector("#result-note");

      var file = null;
      var objectUrl = null;
      var busy = false;

      function showError(msg) {
        errorEl.textContent = msg;
        errorEl.hidden = false;
      }
      function clearError() { errorEl.hidden = true; }

      function setProgress(text, ratio) {
        progress.hidden = false;
        progressText.textContent = text;
        progressFill.style.width = Math.max(2, Math.min(100, ratio * 100)) + "%";
      }
      function hideProgress() { progress.hidden = true; progressFill.style.width = "0%"; }

      function pick(f) {
        clearError();
        if (!f) return;
        if (ACCEPT.indexOf(f.type) < 0) { showError("الملف لازم يكون صورة JPG أو PNG أو WEBP."); return; }
        if (f.size > MAX_BYTES) { showError("حجم الصورة أكبر من ١٥ ميجا."); return; }
        file = f;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = URL.createObjectURL(f);
        previewImg.src = objectUrl;
        previewName.textContent = f.name || "صورة مرفوعة";
        preview.hidden = false;
        dropzone.hidden = true;
        analyzeBtn.disabled = false;
        resultCard.classList.add("is-empty");
        resultBody.hidden = true;
        resultEmpty.hidden = false;
      }

      function resetAll() {
        file = null;
        if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
        previewImg.removeAttribute("src");
        preview.hidden = true;
        dropzone.hidden = false;
        fileInput.value = "";
        analyzeBtn.disabled = true;
        analyzeBtn.classList.remove("is-loading");
        clearError();
        hideProgress();
        resultCard.classList.remove("is-positive", "is-negative", "result-pop");
        resultCard.classList.add("is-empty");
        resultBody.hidden = true;
        resultEmpty.hidden = false;
        busy = false;
      }

      function renderResult(list) {
        var top = list[0];
        var bad = x.positiveKeys ? x.positiveKeys.indexOf(top.key) >= 0 : true;
        tagEl.textContent = top.en || top.key;
        labelEl.textContent = top.label;
        probEl.textContent = pct(top.score);
        listEl.innerHTML = list.map(function (c) {
          return '<div class="class-row">' +
            '<div class="class-head"><span>' + c.label + '</span><b>' + pct(c.score) + "</b></div>" +
            '<div class="class-bar"><i style="width:' + Math.max(1, c.score * 100) + '%"></i></div>' +
          "</div>";
        }).join("");
        noteEl.textContent = bad
          ? "الفئة الأعلى هي «" + top.label + "» بنسبة " + pct(top.score) + ". ده تصنيف إحصائي لموديل مدرَّب على مجموعة صور محدودة، ومش تشخيص — قراءة الأشعة أو الجلد بترجع لطبيب متخصص."
          : "الفئة الأعلى هي «" + top.label + "» بنسبة " + pct(top.score) + ". ده تصنيف إحصائي من الموديل، ومش معناه إن مفيش مشكلة — التشخيص بيفضل للطبيب.";

        resultCard.classList.remove("is-empty", "is-positive", "is-negative", "result-pop");
        resultCard.classList.add(bad ? "is-positive" : "is-negative");
        resultEmpty.hidden = true;
        resultBody.hidden = false;
        void resultCard.offsetWidth;
        resultCard.classList.add("result-pop");
      }

      function analyze() {
        if (!file || busy) return;
        clearError();
        busy = true;
        analyzeBtn.classList.add("is-loading");
        analyzeBtn.disabled = true;
        setProgress("بيجهّز الصورة…", 0.05);

        root.ShifaXray.prepare(file, meta).then(function (prepared) {
          setProgress("بيحمّل محرك التحليل… (أول مرة بس)", 0.12);
          return root.ShifaXray.loadModel(meta, function (r) {
            setProgress("بيحمّل الموديل… " + Math.round(r * 100) + "%", 0.15 + r * 0.75);
          }).then(function (model) {
            setProgress("بيحلّل الصورة…", 0.95);
            return new Promise(function (resolve) { root.setTimeout(resolve, 30); })
              .then(function () { return model.run(prepared.input, prepared.shape); });
          });
        }).then(function (list) {
          setProgress("خلص", 1);
          renderResult(list);
          root.setTimeout(hideProgress, 500);
        }).catch(function (err) {
          hideProgress();
          showError(String((err && err.message) || err));
        }).then(function () {
          busy = false;
          analyzeBtn.classList.remove("is-loading");
          analyzeBtn.disabled = !file;
        });
      }

      dropzone.addEventListener("click", function () { fileInput.click(); });
      dropzone.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); }
      });
      fileInput.addEventListener("change", function () { pick(fileInput.files && fileInput.files[0]); });
      ["dragenter", "dragover"].forEach(function (ev) {
        dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.add("is-over"); });
      });
      ["dragleave", "drop"].forEach(function (ev) {
        dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.remove("is-over"); });
      });
      dropzone.addEventListener("drop", function (e) {
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        pick(f);
      });
      changeBtn.addEventListener("click", function () { fileInput.click(); });
      analyzeBtn.addEventListener("click", analyze);
      resetBtn.addEventListener("click", resetAll);

      return {
        id: meta.id,
        predict: function () { throw new Error("موديل الصور بياخد ملف صورة، استخدم analyze"); },
        fill: function () { return false; },
        ask: function () { return false; },
        messages: function () { return []; },
        reset: resetAll,
        pickFile: pick,
        analyze: analyze,
        classes: function () { return x.classes.map(function (c) { return c.key; }); }
      };
    }
  };

  root.ShifaImagePage = { page: page };
})(typeof window !== "undefined" ? window : globalThis);
