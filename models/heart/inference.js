/*
 * Logistic Regression — نفس حساب scikit-learn بالظبط، من غير أي مكتبات.
 * الباراميترز من dev/train_heart.py (Pipeline: StandardScaler + LogisticRegression, C=0.01).
 *
 *   z[i]   = (x[i] - mean[i]) / scale[i]
 *   logit  = intercept + Σ coef[i] * z[i]
 *   p      = 1 / (1 + exp(-logit))      → احتمال وجود ضيق ≥ 50%
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ShifaModelInference = root.ShifaModelInference || {};
    root.ShifaModelInference.heart = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /** ياخد بيانات الحالة ويحوّلها لمتجه أرقام بترتيب الموديل. */
  function encode(input, P) {
    if (!P) throw new Error("مفيش باراميترز للموديل");
    var v = new Array(P.features.length);
    for (var i = 0; i < P.features.length; i++) {
      var key = P.features[i];
      var n = Number(input[key]);
      if (!isFinite(n)) throw new Error("قيمة غير صالحة للحقل " + key);
      v[i] = n;
    }
    return v;
  }

  /** التحويل + الجمع: بيرجّع الـlogit والمتجه المعياري. */
  function decision(input, P) {
    var x = encode(input, P);
    var n = x.length;
    var z = new Array(n);
    var logit = P.intercept;
    for (var i = 0; i < n; i++) {
      z[i] = (x[i] - P.scaler.mean[i]) / P.scaler.scale[i];
      logit += P.coef[i] * z[i];
    }
    return { logit: logit, z: z, x: x };
  }

  function predict(input, P) {
    var d = decision(input, P);
    var p = 1 / (1 + Math.exp(-d.logit));
    return {
      label: p >= P.threshold ? "positive" : "negative",
      probability: p,                 // احتمال وجود ضيق ≥ 50%
      probabilityNegative: 1 - p,
      threshold: P.threshold,
      logit: d.logit,
      z: d.z,
      values: d.x
    };
  }

  /** مساهمة كل حقل في الـlogit: coef[i] * z[i]، ومجموعها + intercept = logit. */
  function contributions(result, P) {
    return P.features.map(function (key, i) {
      return {
        feature: key,
        value: result.values[i],
        contribution: P.coef[i] * result.z[i]
      };
    });
  }

  return { predict: predict, decision: decision, encode: encode, contributions: contributions };
});
