/* تنفيذ TreeEnsembleClassifier (ONNX) في الجافاسكريبت — نفس منطق onnxruntime بالظبط */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.ShifaModelInference = root.ShifaModelInference || {}; root.ShifaModelInference.trees = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var LEAF = 6;

  function walk(tree, x) {
    var n = 0;
    for (var guard = 0; guard < 10000; guard++) {
      var node = tree[n];
      if (node[1] === LEAF) return [node[5], node[6]];
      var v = x[node[0]];
      var next;
      if (v !== v) {                       // NaN → مسار القيمة الناقصة
        next = node[7] === 1 ? node[3] : node[4];
      } else {
        var go;
        switch (node[1]) {
          case 0: go = v <= node[2]; break;
          case 1: go = v < node[2]; break;
          case 2: go = v >= node[2]; break;
          case 3: go = v > node[2]; break;
          case 4: go = v === node[2]; break;
          case 5: go = v !== node[2]; break;
          default: go = true;
        }
        next = go ? node[3] : node[4];
      }
      n = next;
    }
    throw new Error("شجرة غير صالحة");
  }

  /** بيرجّع احتمال الفئة 1 (positive) — مطابق لـonnxruntime: sigmoid(s0 - s1) */
  /** موديل خطي (Logistic) على حقول مشتقة — زي eGFR — مع احتمال مباشر */
  function linearProbability(values, L) {
    var sc = values[L.scIdx], age = values[L.ageIdx], bu = values[L.buIdx];
    var k = 0.8, a = -0.241;
    var r1 = Math.min(sc / k, 1), r2 = Math.max(sc / k, 1);
    var egfr = 142 * Math.pow(r1, a) * Math.pow(r2, -1.2) * Math.pow(0.9938, age);
    var z = L.intercept + L.coef[0] * egfr + L.coef[1] * bu;
    return 1 / (1 + Math.exp(-z));
  }

  function predictProbability(values, P) {
    if (P && P.linear) return linearProbability(values, P.linear);
    var s0 = 0, s1 = 0;
    for (var t = 0; t < P.trees.length; t++) {
      var w = walk(P.trees[t], values);
      s0 += w[0]; s1 += w[1];
    }
    var z = s0 - s1;
    if (P.base_values && P.base_values.length === 2) z += P.base_values[0] - P.base_values[1];
    return 1 / (1 + Math.exp(-z));
  }

  return { predictProbability: predictProbability };
});
