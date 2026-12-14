/*
 * شرح نتيجة موديل سرطان الثدي بالعربي — قوالب من أرقام الموديل، مش LLM.
 * المساهمة هنا حقيقية: الفرق في قرار الموديل لما القياس يتحط على متوسط الداتا.
 */
(function (root) {
  "use strict";

  function create(meta, params) {
    var LABELS = {};
    var NOTES = {};
    meta.fields.forEach(function (f) {
      LABELS[f.key] = [f.label, f.en || f.key];
      if (f.note || f.hint) NOTES[f.key] = f.note || f.hint;
    });

    var INF = root.ShifaModelInference.breast;
    var acc = meta.accuracy;
    var STATS = {
      threshold: acc.threshold,
      test: acc.test,
      testCount: acc.testCount,
      marginTest: acc.marginTest,
      marginCount: acc.marginCount,
      cv: acc.cv,
      inSample: acc.inSample,
      inSampleCount: acc.inSampleCount,
      rows: acc.rows,
      malignant: acc.malignant,
      benign: acc.benign
    };

    function pct(x) { var v = x * 100; return (v >= 99.9 ? v.toFixed(2) : v.toFixed(1)) + "%"; }
    function signed(x) { return (x >= 0 ? "+" : "") + x.toFixed(2); }
    function arName(key) { return (LABELS[key] && LABELS[key][0]) || key; }

    function factorList(result) {
      var items = INF.contributions(result.values, params).map(function (c) {
        return { feature: c.feature, name: arName(c.feature), value: c.value, delta: c.delta };
      });
      return { prior: params.threshold, items: items };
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
      var bad = r.label === "malignant";
      var f = ctx.factors;
      var pos = topPositive(f, 3);
      var neg = topNegative(f, 3);

      var html = "<p>احتمال إن الورم خبيث طلع <strong>" + pct(r.probability) + "</strong>، والتصنيف <strong>" +
        (bad ? "خبيث (Malignant)" : "حميد (Benign)") + "</strong> لأن الاحتمال " +
        (bad ? "فوق" : "تحت") + " العتبة " + r.threshold + ".</p>";

      if (pos.length) {
        html += "<p>أكتر قياسات دفعت ناحية الخباثة:</p><ul>" +
          pos.map(function (x) { return "<li>" + x.name + " (" + signed(x.delta) + ")</li>"; }).join("") + "</ul>";
      }
      if (neg.length) {
        html += "<p>وقياسات دفعت ناحية الحميد:</p><ul>" +
          neg.map(function (x) { return "<li>" + x.name + " (" + signed(x.delta) + ")</li>"; }).join("") + "</ul>";
      }
      html += '<span class="msg-note">ده شرح لطريقة حساب الموديل، مش تشخيص طبي. التشخيص بيتحدد بعينة الخزعة وفحص الدكتور.</span>';
      return html;
    }

    function why(ctx) {
      var f = ctx.factors, r = ctx.result;
      var pos = topPositive(f, 4), neg = topNegative(f, 4);
      var html = "<p>الموديل SVM مش بيوزن كل حقل لوحده. هو بيقيس مدى تشابه الحالة مع ٥٢ حالة مرجعية (support vectors) " +
        "اتحفظت من التدريب، وبيجمع التشابهات دي بأوزان موجبة وسالبة في رقم واحد (قرار الموديل = <strong>" + r.decision.toFixed(3) + "</strong>)، " +
        "وبعدها معايرة بلَت بتحوّل الرقم ده لاحتمال.</p>";
      if (pos.length) html += "<p><strong>أقوى القياسات ناحية الخباثة:</strong></p>" + factorRows(pos);
      if (neg.length) html += "<p><strong>أقوى القياسات ناحية الحميد:</strong></p>" + factorRows(neg);
      html += "<p>الرقم جنب كل قياس = الفرق في قرار الموديل لو القياس ده اتحط على متوسط الداتا. القيمة الكبيرة معناها تأثير أقوى، مش نسبة مئوية.</p>";
      return html;
    }

    function factorsOnly(ctx) {
      var f = ctx.factors;
      var pos = topPositive(f, 5), neg = topNegative(f, 5);
      var html = "<p>أهم القياسات في القرار ده:</p>";
      html += pos.length ? "<p><strong>ناحية الخباثة:</strong></p>" + factorRows(pos) : "";
      html += neg.length ? "<p><strong>ناحية الحميد:</strong></p>" + factorRows(neg) : "";
      return html;
    }

    function fieldsMeaning() {
      var html = "<p>الـ٣٠ رقم في الفورم عبارة عن ١٠ قياسات لنواة الخلية، وكل قياس بيتكرر ٣ مرات:</p><ul>" +
        "<li><strong>متوسط:</strong> متوسط القياس في الصورة.</li>" +
        "<li><strong>خطأ:</strong> مقدار التذبذب في القياس (standard error).</li>" +
        "<li><strong>أسوأ قيمة:</strong> أكبر قيمة ظهرت للقياس.</li></ul>" +
        "<p>القياسات العشرة: نصف القطر، تباين النسيج، المحيط، المساحة، النعومة، التماسك، التقعّر، نقاط التقعّر، التماثل، والبُعد الكسري. " +
        "الأرقام دي بتتطلع من تحليل صورة الخزعة، ومش حاجة المريض يقدر يقدّرها بنفسه.</p>";
      return html;
    }

    function threshold(ctx) {
      var r = ctx.result;
      return "<p>العتبة <strong>0.5</strong> على الاحتمال بعد المعايرة: فوقها يقول «خبيث»، وتحتها «حميد».</p>" +
        "<p>على داتا الاختبار، القرار ده طابق <strong>" + STATS.test + "</strong> (" + STATS.testCount + ") من ١١٤ حالة. " +
        "أما نقطة قرار SVM الخام (قبل المعايرة) فطابقت " + STATS.marginTest + " (" + STATS.marginCount + ")؛ الفرق حالتين على الحدود بالظبط.</p>" +
        "<p>نتيجتك: احتمال خباثة <strong>" + pct(r.probability) + "</strong>، " +
        (r.probability >= r.threshold ? "فوق العتبة" : "تحت العتبة") + ".</p>";
    }

    function accuracy() {
      return "<p>أرقام الموديل:</p><ul>" +
        "<li>داتا اختبار مستقلة (١١٤ حالة)، عتبة 0.5 على الاحتمال المعاير: <strong>" + STATS.test + "</strong> (" + STATS.testCount + ").</li>" +
        "<li>نفس الداتا على قرار SVM الخام: <strong>" + STATS.marginTest + "</strong> (" + STATS.marginCount + ").</li>" +
        "<li>تحقق متقاطع ٥ أضعاف: <strong>" + STATS.cv + "</strong>.</li>" +
        "<li>على صفوف التدريب: <strong>" + STATS.inSample + "</strong> (" + STATS.inSampleCount + ") — متضخم لأنه شاف الداتا.</li>" +
        "</ul><p>الرقم ده أعلى من موديلات تانية هنا لأن الداتا أكبر (٥٦٩ صف) وقياساتها أرقام متصلة، مش إجابات نعم/لا.</p>";
    }

    function data() {
      return "<p>الداتا هي <strong>Wisconsin Diagnostic Breast Cancer (WDBC)</strong>، وهي موجودة جوه scikit-learn:</p><ul>" +
        "<li><strong>" + STATS.rows + " صف</strong>: " + STATS.malignant + " حالة خبيثة و" + STATS.benign + " حميدة.</li>" +
        "<li>٣٠ حقل، كلهم أرقام من تحليل صورة لعينة خزعة بإبرة رفيعة (FNA) لكتلة في الثدي.</li>" +
        "<li>مفيش عمر ولا تاريخ عائلي ولا أي بيانات شخصية — القياسات بس.</li>" +
        "<li>الداتا أمريكية (University of Wisconsin)، فمش لازم تمثّل سكان مصر.</li></ul>" +
        "<p>معناها: الأداة دي بتشتغل على قياسات معملية، ومينفعش تستخدمها من غير تقرير تحليل حقيقي.</p>";
    }

    function whatToDo() {
      return "<p>لو في كتلة في الثدي أو نتيجة تحليل مقلقة:</p><ul>" +
        "<li>كشف عند دكتور جراحة أورام أو جراحة عامة متخصص في الثدي.</li>" +
        "<li>متابعة بالماموجرام أو السونار حسب سنك وحالتك.</li>" +
        "<li>الخزعة وفحص الأنسجة هي اللي بتحدد التشخيص، مش أي موديل.</li></ul>" +
        "<p>الأداة دي بتوريك إزاي الموديل بيحسب، مش بتقولك عندك سرطان ولا لأ.</p>";
    }

    function howItWorks() {
      return "<p>الموديل SVM بنواة RBF:</p><ul>" +
        "<li>كل القياسات بتتعاير (طرح المتوسط والقسمة على الانحراف) عشان المساحة والتماثل يبقوا على نفس المقياس.</li>" +
        "<li>الموديل بيحتفظ بـ٥٢ حالة مرجعية من التدريب (support vectors).</li>" +
        "<li>لكل حالة جديدة بيقيس التشابه (دالة أسية للمسافة) مع الـ٥٢ حالة، ويجمعهم بأوزان.</li>" +
        "<li>الناتج بيتحوّل لاحتمال بمعايرة بلَت، وبعدها يقارن بـ0.5.</li></ul>" +
        "<p>الحساب كله في الجافاسكريبت، ومطابق لـscikit-learn على الـ٥٦٩ صف.</p>";
    }

    function privacy() {
      return "<p>كل الحساب بيتم جوه المتصفح. القياسات اللي بتكتبها مش بتتبعت لأي سيرفر، ومفيش حفظ ولا تتبّع.</p>" +
        "<p>الطلب الوحيد اللي بيخرج من الصفحة هو تحميل خط من Google Fonts.</p>";
    }

    function fallback() {
      return "<p>مش متأكد إني فهمت السؤال. أقدر أشرح:</p><ul>" +
        "<li>ليه النتيجة طلعت كده وأهم القياسات.</li>" +
        "<li>معنى العتبة " + STATS.threshold + ".</li>" +
        "<li>القياسات الـ٣٠ معناها إيه.</li>" +
        "<li>الدقة وحدود الداتا.</li>" +
        "<li>إيه الخطوة الصح لو في كتلة أو تحليل مقلق.</li></ul>";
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
      if (has(/داتا|بيانات الموديل|مصدر|اتدرب|تدريب|wdbc|wisconsin|uci/)) return data();
      if (has(/اعمل|خطوه|دكتور|علاج|اكشف|كشف|انصح|نصيحه|ماموجرام|خزعه/)) return whatToDo();
      if (has(/ازاي بيحسب|ازاي بيشتغل|طريقه الحساب|خوارزميه|svm|rbf|دعم/)) return howItWorks();
      if (has(/حقول|قياسات|معني الحقول|30|٣٠/)) return fieldsMeaning();
      if (has(/عامل|اهم|اثر|اثرت|ساهم|قياس/)) return ctx.result ? factorsOnly(ctx) : fallback();
      if (has(/ليه|ليش|سبب|تفسير|اشرح|معني|معناها|ازاي طلعت|نتيجتي|النتيجه/)) {
        return ctx.result ? why(ctx) : fallback();
      }
      return fallback();
    }

    function suggestions(ctx) {
      if (!ctx.result) {
        return ["إزاي بيشتغل الموديل؟", "الدقة كام؟", "إيه حدود الداتا؟", "القياسات الـ٣٠ معناها إيه؟"];
      }
      return [
        "ليه النتيجة دي؟",
        "إيه أهم القياسات اللي أثرت؟",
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
  root.ShifaModelExplain.breast = { create: create };
})(typeof window !== "undefined" ? window : globalThis);
