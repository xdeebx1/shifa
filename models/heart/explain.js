/*
 * شرح نتيجة موديل القلب بالعربي — قوالب جاهزة مبنية على أرقام الموديل.
 * مفيش أي نموذج لغوي ولا API: كل الردود بتتكوّن هنا في المتصفح.
 * التفكيك هنا حقيقي: مساهمة كل حقل = coef * z، ومجموعها + intercept = logit بالظبط.
 */
(function (root) {
  "use strict";

  function create(meta, params) {
    var LABELS = {};
    var NOTES = {};
    var ORDER = [];
    meta.fields.forEach(function (f) {
      LABELS[f.key] = [f.label, f.en || f.key];
      if (f.note || f.hint) NOTES[f.key] = f.note || f.hint;
      ORDER.push(f.key);
    });

    var acc = meta.accuracy;
    var STATS = {
      threshold: acc.threshold,
      test: acc.test,
      testCount: acc.testCount,
      cv: acc.cv,
      inSample: acc.inSample,
      inSampleCount: acc.inSampleCount,
      rows: acc.rows,
      rawRows: acc.rawRows,
      positives: acc.positives,
      negatives: acc.negatives
    };

    function pct(x) { var v = x * 100; return (v >= 99.9 ? v.toFixed(2) : v.toFixed(1)) + "%"; }
    function signed(x) { return (x >= 0 ? "+" : "") + x.toFixed(2); }
    function arName(key) { return (LABELS[key] && LABELS[key][0]) || key; }

    function factorList(result) {
      var items = params.features.map(function (key, i) {
        return {
          feature: key,
          name: arName(key),
          value: result.values[i],
          delta: params.coef[i] * result.z[i],
          coefficient: params.coef[i]
        };
      });
      return { prior: params.intercept, items: items };
    }

    function topPositive(f, n) {
      return f.items.filter(function (x) { return x.delta > 0; })
        .sort(function (a, b) { return b.delta - a.delta; }).slice(0, n || 3);
    }
    function topNegative(f, n) {
      return f.items.filter(function (x) { return x.delta < 0; })
        .sort(function (a, b) { return a.delta - b.delta; }).slice(0, n || 3);
    }
    function factorRows(list) {
      return list.map(function (x) {
        return '<div class="factor"><span>' + x.name + "</span><span>" + signed(x.delta) + "</span></div>";
      }).join("");
    }

    /* ---------------- الردود ---------------- */

    function intro(ctx) {
      var r = ctx.result;
      var positive = r.label === "positive";
      var f = ctx.factors;
      var pos = topPositive(f, 3);
      var neg = topNegative(f, 3);

      var html = "<p>احتمال وجود ضيق أكبر من ٥٠٪ في الشرايين التاجية طلع <strong>" + pct(r.probability) +
        "</strong>، والتصنيف <strong>" + (positive ? "خطر مرتفع" : "خطر منخفض") + "</strong> لأن الاحتمال " +
        (positive ? "فوق" : "تحت") + " العتبة " + r.threshold + ".</p>";

      if (pos.length) {
        html += "<p>أكتر حاجات دفعت النتيجة ناحية الخطر:</p><ul>" +
          pos.map(function (x) { return "<li>" + x.name + " (" + signed(x.delta) + ")</li>"; }).join("") + "</ul>";
      }
      if (neg.length) {
        html += "<p>وحاجات دفعت النتيجة ناحية الأمان:</p><ul>" +
          neg.map(function (x) { return "<li>" + x.name + " (" + signed(x.delta) + ")</li>"; }).join("") + "</ul>";
      }
      html += '<span class="msg-note">ده شرح لطريقة حساب الموديل، مش تشخيص طبي.</span>';
      return html;
    }

    function why(ctx) {
      var f = ctx.factors, r = ctx.result;
      var pos = topPositive(f, 4), neg = topNegative(f, 4);
      var html = "<p>الموديل بيحسب مجموع: كل حقل له وزن (coefficient) من التدريب، والوزن بيتضرب في قيمة الحقل بعد معايرتها. " +
        "مجموع الحدود دي + الثابت <strong>" + signed(params.intercept) + "</strong> = <strong>" + signed(r.logit) + "</strong>، " +
        "وبعدها دالة لوجستية بتحوّل الرقم ده لاحتمال بين 0 و1.</p>";
      if (pos.length) html += "<p><strong>أقوى العوامل ناحية الخطر:</strong></p>" + factorRows(pos);
      if (neg.length) html += "<p><strong>أقوى العوامل ناحية الأمان:</strong></p>" + factorRows(neg);
      html += "<p>الأرقام بالـlog-odds: كل ما الرقم يبعد عن الصفر، أثره أكبر في القرار.</p>";
      return html;
    }

    function factorsOnly(ctx) {
      var f = ctx.factors;
      var pos = topPositive(f, 5), neg = topNegative(f, 5);
      var html = "<p>أهم الحقول في الحساب، مرتبة بأثرها:</p>";
      html += pos.length ? "<p><strong>ناحية الخطر:</strong></p>" + factorRows(pos) : "";
      html += neg.length ? "<p><strong>ناحية الأمان:</strong></p>" + factorRows(neg) : "";
      html += "<p>القيمة اللي بتظهر جنب كل حقل هي أثره على الـlogit، مش تغيير في نسبة مئوية.</p>";
      return html;
    }

    function fieldsMeaning(ctx) {
      var html = "<p>الحقول اللي دخلت الحساب معناها إيه:</p><ul>";
      ORDER.forEach(function (key) {
        var note = NOTES[key];
        if (!note) return;
        html += "<li><strong>" + arName(key) + ":</strong> " + note + "</li>";
      });
      html += "</ul><p>الباقي أرقام مباشرة من التحاليل ورسم القلب.</p>";
      return html;
    }

    function threshold(ctx) {
      var r = ctx.result;
      return "<p>العتبة هنا <strong>0.5</strong>، يعني الموديل بيقول «خطر مرتفع» لما الاحتمال يعدّي النص. " +
        "دي العتبة الافتراضية للموديل، ومش متظبّطة على حساسية أعلى زي موديل السكري.</p>" +
        "<p>نتيجتك: احتمال <strong>" + pct(r.probability) + "</strong>، " +
        (r.probability >= r.threshold ? "فوق العتبة" : "تحت العتبة") + "، فالتصنيف " +
        (r.label === "positive" ? "خطر مرتفع" : "خطر منخفض") + ".</p>" +
        "<p>على داتا الاختبار، العتبة دي بتصنّف <strong>" + STATS.test + "</strong> صح (" + STATS.testCount + ") من أصل ٦٠ حالة.</p>";
    }

    function accuracy() {
      return "<p>أرقام الموديل:</p><ul>" +
        "<li>داتا اختبار مستقلة (٦٠ حالة): <strong>" + STATS.test + "</strong> (" + STATS.testCount + ").</li>" +
        "<li>متوسط التحقق المتقاطع ٥ أضعاف على داتا التدريب: <strong>" + STATS.cv + "</strong>.</li>" +
        "<li>على صفوف التدريب نفسها: <strong>" + STATS.inSample + "</strong> (" + STATS.inSampleCount + ") — رقم متضخم شوية لأنه شاف الداتا.</li>" +
        "</ul><p>الفرق بين الرقمين صغير هنا لأن الموديل منظّم (regularization) فمش بيحفظ الداتا بالقلب.</p>";
    }

    function data() {
      return "<p>الداتا هي <strong>Cleveland Heart Disease</strong> من UCI:</p><ul>" +
        "<li>" + STATS.rawRows + " صف في الأصل، وفيهم ٦ صفوف ناقصة القيم اتشالوا، فبقوا <strong>" + STATS.rows + " صف</strong>.</li>" +
        "<li>" + STATS.positives + " حالة فيها ضيق أكبر من ٥٠٪، و" + STATS.negatives + " حالة من غير ضيق.</li>" +
        "<li>١٣ حقل: العمر، الجنس، نوع ألم الصدر، الضغط، الكوليسترول، سكر صائم، رسم القلب، أقصى معدل ضربات، ألم مع المجهود، انخفاض ST، ميل ST، عدد الأوعية، وفحص التروية.</li>" +
        "<li>الداتا اتجمعت في مستشفى كليفلاند بين ١٩٨١ و١٩٨٨، فمش لازم تمثّل سكان مصر ولا الطب الحالي.</li></ul>" +
        "<p>حجم صغير (٢٩٧ صف) ومصدر واحد، وده من أهم أسباب إن الأداة تعليمية.</p>";
    }

    function whatToDo() {
      return "<p>لو عندك ألم صدر، خصوصًا مع المجهود، أو ضيق نفس، أو أي عرض مقلق:</p><ul>" +
        "<li>كشف عند دكتور قلب، ومتستناش.</li>" +
        "<li>رسم قلب (ECG) وتحليل دهون وسكر صائم.</li>" +
        "<li>لو الألم شديد أو مستمر، ده طوارئ مش صفحة ويب.</li></ul>" +
        "<p>الأداة دي بتوريك إزاي الموديل بيحسب، مش بتقولك عندك مرض في القلب ولا لأ.</p>";
    }

    function howItWorks() {
      return "<p>الموديل Logistic Regression:</p><ul>" +
        "<li>كل حقل بيتعاير أول حاجة: (القيمة − المتوسط) ÷ الانحراف، عشان الضغط والكوليسترول ما يغلبوش الحساب.</li>" +
        "<li>كل حقل له وزن اتعلمه من الداتا، والوزن ده بيتضرب في القيمة المعايرة.</li>" +
        "<li>مجموع الحدود + ثابت، وبعدها دالة لوجستية بتحوّل الناتج لاحتمال.</li>" +
        "<li>الاحتمال يقارن بـ0.5 ويطلع التصنيف.</li></ul>" +
        "<p>الأوزان نفسها اللي في ملف الباراميترز، والحساب في الجافاسكريبت مطابق لـscikit-learn على كل صفوف الداتا.</p>";
    }

    function privacy() {
      return "<p>كل الحساب بيتم جوه المتصفح. اللي بتكتبه في الفورم مش بيتبعت لأي سيرفر، ومفيش حفظ ولا تتبّع.</p>" +
        "<p>الطلب الوحيد اللي بيخرج من الصفحة هو تحميل خط من Google Fonts.</p>";
    }

    function fallback() {
      return "<p>مش متأكد إني فهمت السؤال. أقدر أشرح:</p><ul>" +
        "<li>ليه النتيجة طلعت كده وأهم العوامل.</li>" +
        "<li>معنى العتبة " + STATS.threshold + ".</li>" +
        "<li>الحقول اللي دخلت الحساب.</li>" +
        "<li>الدقة وحدود الداتا.</li>" +
        "<li>إيه الخطوة الصح لو عندك أعراض.</li></ul>";
    }

    function norm(t) {
      return String(t || "")
        .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
        .replace(/[أإآ]/g, "ا")
        .replace(/ى/g, "ي")
        .replace(/ة/g, "ه")
        .toLowerCase();
    }

    function answer(text, ctx) {
      var t = norm(text);
      var has = function (re) { return re.test(t); };

      if (has(/شكرا|تسلم|مشكور|thanks/)) return "<p>العفو. لو حبيت تسأل عن أي حاجة في النتيجة أنا موجود.</p>";
      if (has(/سلام|مرحب|اهلا|هاي|hello|hi\b/)) return "<p>أهلًا بيك. اسألني عن النتيجة أو عن طريقة حساب الموديل.</p>";
      if (has(/خصوصي|بياناتي|سيرفر|بتبعت|بتتخزن|privacy/)) return privacy();
      if (has(/عتب|حد القرار|0\.5/)) return threshold(ctx);
      if (has(/دق|accuracy|نسبه الصح|صح كام/)) return accuracy();
      if (has(/داتا|بيانات الموديل|مصدر|اتدرب|تدريب|كليفلاند|cleveland|uci/)) return data();
      if (has(/اعمل|خطوه|دكتور|علاج|اكشف|كشف|انصح|نصيحه/)) return whatToDo();
      if (has(/ازاي بيحسب|ازاي بيشتغل|طريقه الحساب|خوارزميه|لوجستيك|logistic/)) return howItWorks();
      if (has(/حقول|معني الحقول|البيانات اللي|كل حقل/)) return fieldsMeaning(ctx);
      if (has(/عامل|عوامل|اهم|اثر|اثرت|ساهم/)) return ctx.result ? factorsOnly(ctx) : fallback();
      if (has(/ليه|ليش|سبب|تفسير|اشرح|معني|معناها|ازاي طلعت|نتيجتي|النتيجه/)) {
        return ctx.result ? why(ctx) : fallback();
      }
      return fallback();
    }

    function suggestions(ctx) {
      if (!ctx.result) {
        return ["إزاي بيشتغل الموديل؟", "الدقة كام؟", "إيه حدود الداتا؟", "إيه معنى العتبة 0.5؟"];
      }
      return [
        "ليه النتيجة دي؟",
        "إيه أهم العوامل اللي أثرت؟",
        "إيه معنى العتبة 0.5؟",
        "أعمل إيه بعد كده؟",
        "الدقة كام؟",
        "إيه حدود الداتا؟"
      ];
    }

    return {
      labels: LABELS,
      stats: STATS,
      factorList: factorList,
      topPositive: topPositive,
      topNegative: topNegative,
      intro: intro,
      answer: answer,
      suggestions: suggestions,
      arName: arName
    };
  }

  root.ShifaModelExplain = root.ShifaModelExplain || {};
  root.ShifaModelExplain.heart = { create: create };
})(typeof window !== "undefined" ? window : globalThis);
