/*
 * شرح النتيجة بالعربي — قوالب جاهزة مبنية على نتيجة الموديل والأعراض.
 * مفيش أي نموذج لغوي ولا API: كل الردود بتتكوّن هنا في المتصفح من أرقام الموديل.
 * المفسّر بيتبني من meta.json + model_params.json بتاع الموديل.
 */
(function (root) {
  "use strict";

  function create(meta, params) {
    var LABELS = {};
    var NOTES = {};
    var ORDER = [];
    meta.fields.forEach(function (f) {
      LABELS[f.key] = [f.label, f.en || f.key];
      if (f.note) NOTES[f.key] = f.note;
      if (f.type === "boolean") ORDER.push(f.key);
    });

    var acc = meta.accuracy;
    var STATS = {
      threshold: acc.threshold,
      rows: acc.rows,
      rawRows: acc.rawRows,
      extAUC: acc.externalAUC,
      extRecall: acc.externalRecall,
      extSpec: acc.externalSpec,
      extTrain: acc.externalTrain,
      extTest: acc.externalTest,
      note: acc.note
    };

    function pct(x) { var v = x * 100; return (v >= 99.9 ? v.toFixed(2) : v.toFixed(1)) + "%"; }
    function signed(x) { return (x >= 0 ? "+" : "") + x.toFixed(2); }
    function arName(f) { return (LABELS[f] && LABELS[f][0]) || f; }

    /** تفكيك الـlog-odds: مساهمة كل حقل في الفرق بين التصنيفين. */
    function factorList(result) {
      var names = ["Gender"].concat(ORDER).concat(["Age"]);
      var lp0 = params.feature_log_prob[0];
      var lp1 = params.feature_log_prob[1];
      var items = [];
      for (var i = 0; i < names.length; i++) {
        var on = result.binarized[i] === 1;
        var a = on ? lp1[i] : Math.log1p(-Math.exp(lp1[i]));
        var b = on ? lp0[i] : Math.log1p(-Math.exp(lp0[i]));
        items.push({ feature: names[i], name: arName(names[i]), delta: a - b, on: on });
      }
      return { prior: params.class_log_prior[1] - params.class_log_prior[0], items: items };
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
    function selectedSymptoms(ctx) {
      return ORDER.filter(function (f) { return ctx.input[f] === "Yes"; });
    }

    /* ---------------- الردود ---------------- */

    function intro(ctx) {
      var r = ctx.result;
      var positive = r.label === "Positive";
      var f = ctx.factors;
      var pos = topPositive(f, 3);
      var neg = topNegative(f, 3);
      var html = "<p>احتمال الإصابة بالسكري طلع <strong>" + pct(r.probability) + "</strong>، والتصنيف <strong>" +
        (positive ? "إيجابي (Positive)" : "سلبي (Negative)") + "</strong> لأن الاحتمال " +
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
      var html = "<p>الحساب بسيط: الموديل بياخد احتمال كل تصنيف من الداتا، وبيزوّد أو بيقلل حسب كل عرض. مجموع الفروق هنا <strong>" +
        signed(r.logOdds) + "</strong> لصالح " + (r.logOdds >= 0 ? "الإيجابي" : "السلبي") + ".</p>";
      if (pos.length) html += "<p><strong>أقوى العوامل ناحية الخطر:</strong></p>" + factorRows(pos);
      if (neg.length) html += "<p><strong>أقوى العوامل ناحية الأمان:</strong></p>" + factorRows(neg);
      html += "<p>الأرقام دي بالـlog-odds: كل ما الرقم يبعد عن الصفر، أثره أكبر في القرار.</p>";
      html += '<span class="msg-note">ملحوظة: العمر بيدخل الموديل كـ«أكبر من صفر أو لأ»، فمفيش فرق بين ٣٠ و٦٠ سنة في الحساب.</span>';
      return html;
    }

    function symptomMeaning(ctx) {
      var sel = selectedSymptoms(ctx);
      if (!sel.length) {
        return "<p>انت مختارتش أي عرض بـ«نعم»، وده اللي خلّى الاحتمال منخفض.</p>" +
          "<p>لو فيه عرض عندك، فعّله في الفورم واضغط «احسب النتيجة» تاني، وأنا أشرحلك أثره.</p>";
      }
      var html = "<p>الأعراض اللي اخترتها، ومعنى كل واحد بشكل عام:</p><ul>" +
        sel.map(function (f) {
          return "<li><strong>" + arName(f) + ":</strong> " + (NOTES[f] || "من الأعراض المسجلة في داتا الموديل.") + "</li>";
        }).join("") + "</ul>";
      html += '<span class="msg-note">دي معلومات عامة عن الأعراض، مش تفسير لحالتك انت.</span>';
      return html;
    }

    function threshold(ctx) {
      var r = ctx.result;
      return "<p>العتبة <strong>" + STATS.threshold + "</strong> هي الحد اللي فوقه الموديل بيقول «احتمال مرتفع». عادةً العتبة بتكون 0.5، لكن هنا اختاروها أقل بكتير عشان الحساسية.</p>" +
        "<p>معناها: الموديل بيفضّل ينبّهك حتى لو الاحتمال لسه منخفض، عشان مايفوّتش حالة مصابة. التكلفة إنه بيزوّد الإنذارات الكاذبة: على داتا الاختبار، من ١٦ حالة سليمة اتصنّف ٥ منهم غلط على إنهم خطر.</p>" +
        "<p>نتيجتك دلوقتي: احتمال <strong>" + pct(r.probability) + "</strong> " +
        (r.probability >= r.threshold ? "فوق العتبة" : "تحت العتبة") + "، فالتصنيف " +
        (r.label === "Positive" ? "إيجابي" : "سلبي") + ".</p>";
    }

    function accuracy() {
      return "<p>الأداة دي مؤشر خطر، مش تشخيص، والأرقام بتقول ليه:</p><ul>" +
        "<li>الموديل الشغّال هنا (Bernoulli Naive Bayes على UCI 529، " + STATS.rows + " صف) <strong>مالوش أي اختبار على كوهورت خارجي</strong>، فمفيش رقم دقة خارجي ينكتب عليه.</li>" +
        "<li>جرّبنا نسخة بديلة من نوع تاني: تدريب على " + STATS.extTrain + " واختبار خارجي على " + STATS.extTest + ".</li>" +
        "<li>نتيجة النسخة البديلة: AUC <strong>" + STATS.extAUC + "</strong>، واسترجاع <strong>" + STATS.extRecall + "</strong> عند تخصيص " + STATS.extSpec + " — يعني فشلت في البار (85% استرجاع و85% تخصيص).</li>" +
        "</ul><p>" + STATS.note + "</p>";
    }

    function data() {
      return "<p>الموديل اتدرب على داتا <strong>UCI 529 (Early Stage Diabetes Risk Prediction)</strong>:</p><ul>" +
        "<li>" + STATS.rawRows + " صف في الأصل، وبعد حذف المكرر بقوا <strong>" + STATS.rows + " صف</strong>.</li>" +
        "<li>الداتا استبيان أعراض (نعم/لا) + العمر والجنس، مفيش تحاليل معملية زي سكر صائم أو HbA1c.</li>" +
        "<li>متجمعة من مستشفى تعليمي في بنجلاديش (سيلهيت)، فمش لازم تمثّل مصر أو أي مكان تاني.</li>" +
        "<li>مفيش وزن أو طول أو BMI حقيقي، ولا تاريخ عائلي.</li></ul>" +
        "<p>كل ده جزء من أسباب إن الأداة تعليمية، ومش بديل عن الكشف.</p>";
    }

    function whatToDo() {
      return "<p>لو عندك أعراض فعلية، الطريق الصح:</p><ul>" +
        "<li>كشف عند دكتور باطنة أو غدد صماء.</li>" +
        "<li>تحليل سكر صائم وHbA1c، وده اللي بيفرّق فعلًا مش الاستبيان.</li>" +
        "<li>متاخدش أي قرار دوائي أو غذائي بناءً على نتيجة الصفحة دي.</li></ul>" +
        "<p>الأداة دي بتوريك إزاي الموديل بيحسب، مش بتقولك عندك سكري أو لأ.</p>";
    }

    function age() {
      return "<p>في الموديل ده العمر بيدخل بعد تجهيز (binarize): أي عمر أكبر من صفر بيتحوّل لـ1. يعني ٣٠ سنة و٦٠ سنة بيدّوا نفس النتيجة بالظبط.</p>" +
        "<p>ده أثر تقني من طريقة تجهيز البايبلاين، ومش قصدهم إن العمر ملوش قيمة. الأداة هنا بتعرض الموديل زي ما هو متدرب، وبنقول الحد ده بصراحة.</p>";
    }

    function privacy() {
      return "<p>كل الحساب بيتم جوه المتصفح. الإجابات اللي بتكتبها في الفورم مش بتتبعت لأي سيرفر، ومفيش حفظ ولا تتبّع.</p>" +
        "<p>الطلب الوحيد اللي بيخرج من الصفحة هو تحميل خط من Google Fonts.</p>";
    }

    function howItWorks() {
      return "<p>الموديل Bernoulli Naive Bayes:</p><ul>" +
        "<li>كل حقل بيتحوّل لرقم (الجنس: أنثى 0 / ذكر 1، وكل عرض: لا 0 / نعم 1).</li>" +
        "<li>لكل تصنيف، الموديل عنده احتمال مبدئي (class prior) واحتمال لكل حاجة (feature log prob).</li>" +
        "<li>بيجمع اللوج-احتمالات للحقول اللي عندك، ويحوّلها لاحتمال نهائي بين 0 و1.</li>" +
        "<li>بعدين بيقارن الاحتمال بالعتبة " + STATS.threshold + " ويطلع التصنيف.</li></ul>" +
        "<p>الباراميترز دي نفسها اللي في model.joblib بعد ما اتصدّرت لـ JSON، والحساب في الجافاسكريبت مطابق للبايثون على ٢٥١ صف.</p>";
    }

    function fallback() {
      return "<p>مش متأكد إني فهمت السؤال. أنا بشرح الحاجات دي:</p><ul>" +
        "<li>ليه النتيجة طلعت كده وأهم العوامل.</li>" +
        "<li>معنى العتبة " + STATS.threshold + ".</li>" +
        "<li>الأعراض اللي اخترتها معناها إيه.</li>" +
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
      if (has(/عمر|سن\b/)) return age(ctx);
      if (has(/عتب|حد القرار|0\.101|101/)) return threshold(ctx);
      if (has(/دق|accuracy|نسبه الصح|صح كام/)) return accuracy();
      if (has(/داتا|بيانات الموديل|مصدر|اتدرب|تدريب|بنغلاديش|uci/)) return data();
      if (has(/اعمل|خطوه|دكتور|علاج|اكشف|كشف|انصح|نصيحه/)) return whatToDo();
      if (has(/ازاي بيحسب|ازاي بيشتغل|طريقه الحساب|خوارزميه|naive|bernoulli/)) return howItWorks();
      if (has(/اعراض|عرض/)) return symptomMeaning(ctx);
      if (has(/ليه|ليش|سبب|تفسير|اشرح|معني|معناها|ازاي طلعت|نتيجتي|النتيجه/)) {
        return ctx.result ? why(ctx) : fallback();
      }
      return fallback();
    }

    function suggestions(ctx) {
      if (!ctx.result) {
        return ["إزاي بيشتغل الموديل؟", "الدقة كام؟", "إيه حدود الداتا؟", "إيه معنى العتبة " + STATS.threshold + "؟"];
      }
      return [
        "ليه النتيجة دي؟",
        "إيه أهم الأعراض اللي أثرت؟",
        "الأعراض اللي عندي معناها إيه؟",
        "إيه معنى العتبة " + STATS.threshold + "؟",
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

  root.ShifaExplain = { create: create };
})(typeof window !== "undefined" ? window : globalThis);
