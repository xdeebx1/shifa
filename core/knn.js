/* تنفيذ KNN (مسافة إقليدية على حقول مُعيّرة + تصويت موزون) في الجافاسكريبت */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.ShifaModelInference = root.ShifaModelInference || {}; root.ShifaModelInference.knn = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  function predictProbability(values, P) {
    var K = P.k || 5, X = P.X, y = P.y, mean = P.mean, std = P.std;
    var n = X.length, d = mean.length;
    var best = [];
    for (var i = 0; i < n; i++) {
      var s = 0, row = X[i];
      for (var j = 0; j < d; j++) {
        var z = (values[j] - mean[j]) / (std[j] || 1);
        var dz = z - row[j];
        s += dz * dz;
      }
      var dist = Math.sqrt(s);
      if (best.length < K || dist < best[best.length - 1][0]) {
        best.push([dist, y[i]]);
        best.sort(function (a, b) { return a[0] - b[0]; });
        if (best.length > K) best.pop();
      }
    }
    var w1 = 0, w0 = 0;
    for (var m = 0; m < best.length; m++) {
      var w = P.weights === "distance" ? 1 / (best[m][0] + 1e-9) : 1;
      if (best[m][1] === 1) w1 += w; else w0 += w;
    }
    return w1 / (w1 + w0);
  }
  return { predictProbability: predictProbability };
});
