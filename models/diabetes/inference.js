/*
 * Bernoulli Naive Bayes — نفس حساب scikit-learn بالظبط، من غير أي مكتبات.
 * الباراميترز مستخرجة من model.joblib (pipeline: OrdinalEncoder + BernoulliNB).
 *
 * الترتيب بعد الترميز (زي ColumnTransformer): [Gender, Polyuria, ..., Obesity, Age]
 * وبعدين binarize(0.0): أي قيمة > 0 تبقى 1، وغير كده 0 (العمر كمان بيتبوّل كده،
 * لأن sklearn بتعمل binarize لكل الأعمدة قبل BernoulliNB).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ShifaInference = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /** يحوّل بيانات المريض (نصوص زي الداتا) لمتجه أرقام بترتيب الموديل. */
  function encode(input, P) {
    if (!P) throw new Error("مفيش باراميترز للموديل");
    var cats = P.categories;

    var g = cats.Gender.indexOf(String(input.Gender));
    if (g < 0) throw new Error("قيمة الجنس غير معروفة: " + input.Gender);

    var v = [g];
    for (var i = 0; i < P.symptom_features.length; i++) {
      var f = P.symptom_features[i];
      var val = String(input[f]);
      var idx = cats.symptoms[i].indexOf(val);
      if (idx < 0) throw new Error("قيمة غير معروفة للحقل " + f + ": " + val);
      v.push(idx);
    }
    var age = Number(input.Age);
    if (!isFinite(age)) throw new Error("العمر لازم يكون رقم");
    v.push(age);
    return v;
  }

  /** نفس BernoulliNB.predict_proba ثم العتبة 0.101. */
  function predict(input, P) {
    if (!P) throw new Error("مفيش باراميترز للموديل");
    var v = encode(input, P);
    var n = v.length;

    // binarize = 0.0  →  X > 0 ? 1 : 0
    var x = new Array(n);
    for (var j = 0; j < n; j++) x[j] = v[j] > P.binarize ? 1 : 0;

    var jll = [0, 0];
    for (var k = 0; k < 2; k++) {
      var s = P.class_log_prior[k];
      var flp = P.feature_log_prob[k];
      for (var i = 0; i < n; i++) {
        s += x[i] === 1 ? flp[i] : Math.log1p(-Math.exp(flp[i]));
      }
      jll[k] = s;
    }

    // softmax على اللوج-لايكليهود
    var m = Math.max(jll[0], jll[1]);
    var e0 = Math.exp(jll[0] - m);
    var e1 = Math.exp(jll[1] - m);
    var pPositive = e1 / (e0 + e1);
    var pNegative = e0 / (e0 + e1);

    var label = pPositive >= P.threshold ? "Positive" : "Negative";
    return {
      label: label,
      probability: pPositive,          // احتمال Positive (0..1)
      probabilityNegative: pNegative,
      threshold: P.threshold,
      logOdds: jll[1] - jll[0],
      encoded: v,
      binarized: x
    };
  }

  return { predict: predict, encode: encode };
});
