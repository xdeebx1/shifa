/*
 * KNN (k = 11، مسافة إقليدية موزونة) على بيانات WDBC — نفس الـ30 قياس ونفس الـ569 صف.
 * الحساب: (1) تعيير كل حقل بـ(المتوسط/الانحراف) بتاع داتا التدريب،
 *         (2) أقرب 11 جار، (3) تصويت موزون بالمسافة → احتمال الخباثة.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.ShifaModelInference = root.ShifaModelInference || {}; root.ShifaModelInference.breast = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function encode(input, P) {
    if (!P) throw new Error("مفيش باراميترز للموديل");
    var v = new Array(P.features.length);
    for (var i = 0; i < P.features.length; i++) {
      var n = Number(input[P.features[i]]);
      if (!isFinite(n)) throw new Error("قيمة غير صالحة للحقل " + P.features[i]);
      v[i] = n;
    }
    return v;
  }

  function probFromValues(values, P) {
    var K = P.knn, X = K.X, y = K.y, mean = K.mean, std = K.std, k = K.k || 5;
    var n = values.length, best = [];
    for (var i = 0; i < X.length; i++) {
      var row = X[i], s = 0;
      for (var j = 0; j < n; j++) {
        var dz = (values[j] - mean[j]) / (std[j] || 1) - row[j];
        s += dz * dz;
      }
      var dist = Math.sqrt(s);
      if (best.length < k || dist < best[best.length - 1][0]) {
        best.push([dist, y[i]]);
        best.sort(function (a, b) { return a[0] - b[0]; });
        if (best.length > k) best.pop();
      }
    }
    var w1 = 0, w0 = 0;
    for (var m = 0; m < best.length; m++) {
      var w = K.weights === "distance" ? 1 / (best[m][0] + 1e-9) : 1;
      if (best[m][1] === 1) w1 += w; else w0 += w;
    }
    return { p: w1 / (w1 + w0), z: values, near: best };
  }

  function decision(input, P) {
    var values = encode(input, P);
    var r = probFromValues(values, P);
    return { decision: r.p, z: r.z, values: values };
  }

  function predict(input, P) {
    var r = probFromValues(encode(input, P), P);
    return {
      label: r.p >= P.threshold ? "malignant" : "benign",
      probability: r.p,
      probabilityBenign: 1 - r.p,
      threshold: P.threshold,
      decision: r.p,
      z: r.z,
      values: r.z
    };
  }

  /* مساهمة كل قياس: انحراف القياس عن متوسط الجيران، مضروب في اتجاه الفرق بين الجيران الخبيثين والحميدين.
     القيمة الموجبة = القياس ده بيقرّب الحالة من الجيران الخبيثين، والسالبة = من الحميدين. */
  function contributions(values, P) {
    var K = P.knn, X = K.X, y = K.y, mean = K.mean, std = K.std, k = K.k || 5;
    var n = values.length, z = new Array(n);
    for (var i = 0; i < n; i++) z[i] = (values[i] - mean[i]) / (std[i] || 1);
    var best = [];
    for (var r = 0; r < X.length; r++) {
      var row = X[r], s = 0;
      for (var j = 0; j < n; j++) { var dz = z[j] - row[j]; s += dz * dz; }
      var dist = Math.sqrt(s);
      if (best.length < k || dist < best[best.length - 1][0]) {
        best.push([dist, y[r], row]);
        best.sort(function (a, b) { return a[0] - b[0]; });
        if (best.length > k) best.pop();
      }
    }
    var m1 = new Array(n), m0 = new Array(n), c1 = 0, c0 = 0;
    for (var t = 0; t < n; t++) { m1[t] = 0; m0[t] = 0; }
    for (var b = 0; b < best.length; b++) {
      var lbl = best[b][1], rr = best[b][2];
      if (lbl === 1) { c1++; for (var q = 0; q < n; q++) m1[q] += rr[q]; }
      else { c0++; for (var q2 = 0; q2 < n; q2++) m0[q2] += rr[q2]; }
    }
    var out = new Array(n);
    for (var f = 0; f < n; f++) {
      var a1 = c1 ? m1[f] / c1 : 0, a0 = c0 ? m0[f] / c0 : 0;
      var dir = a1 - a0, mid = (a1 + a0) / 2;
      out[f] = { feature: P.features[f], value: values[f], delta: (z[f] - mid) * dir };
    }
    return out;
  }

  return { predict: predict, decision: decision, encode: encode, contributions: contributions };
});
