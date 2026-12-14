/* موديل COVID-19: StandardScaler + MLP(128) على 64×64 رمادي — حساب خالص في الجافاسكريبت */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.ShifaModelInference = root.ShifaModelInference || {}; root.ShifaModelInference["covid-xray"] = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function predict(input, P) {
    var n = input.length, h = P.hidden;
    var z = new Float64Array(n);
    for (var i = 0; i < n; i++) z[i] = (input[i] - P.mean[i]) / P.scale[i];

    var a1 = new Float64Array(h);
    for (var k = 0; k < h; k++) {
      var s = P.b1[k], off = k * n, W = P.W1;
      for (var j = 0; j < n; j++) s += W[off + j] * z[j];
      a1[k] = s > 0 ? s : 0;
    }
    var c = P.classes.length, out = new Float64Array(c);
    for (var m = 0; m < c; m++) {
      var t = P.b2[m], off2 = m * h;
      for (var k2 = 0; k2 < h; k2++) t += P.W2[off2 + k2] * a1[k2];
      out[m] = t;
    }
    var mx = -Infinity;
    for (var q = 0; q < c; q++) if (out[q] > mx) mx = out[q];
    var sum = 0;
    for (var q2 = 0; q2 < c; q2++) { out[q2] = Math.exp(out[q2] - mx); sum += out[q2]; }
    var probs = [];
    for (var q3 = 0; q3 < c; q3++) probs.push(out[q3] / sum);
    return probs;
  }

  return { predict: predict };
});
