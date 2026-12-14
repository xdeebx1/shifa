/* موديل السل: StandardScaler + MLP(512,256) على 128×128 رمادي، أوزان int8 — حساب خالص في الجافاسكريبت */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.ShifaModelInference = root.ShifaModelInference || {}; root.ShifaModelInference["tb-xray"] = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function fromBase64(b64) {
    var bin = (typeof atob === "function") ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
    var u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Int8Array(u.buffer);
  }

  var cache = {};
  function unpack(P) {
    if (!P.quantized) return P;
    if (cache.W1 && cache.id === P.W1b64.length) return cache;
    cache = { id: P.W1b64.length, W1: fromBase64(P.W1b64), W2: fromBase64(P.W2b64) };
    return cache;
  }

  function predict(input, P) {
    var n = input.length, h1 = P.hidden, h2 = P.hidden2;
    var z = new Float64Array(n);
    for (var i = 0; i < n; i++) z[i] = (input[i] - P.mean[i]) / P.scale[i];

    var w = unpack(P), Q1 = w.W1, Q2 = w.W2;
    var a1 = new Float64Array(h1);
    for (var k = 0; k < h1; k++) {
      var s = 0, off = k;
      for (var j = 0; j < n; j++, off += h1) s += Q1[off] * z[j];
      s = s * P.s1[k] + P.b1[k];
      a1[k] = s > 0 ? s : 0;
    }
    var a2 = new Float64Array(h2);
    for (var m = 0; m < h2; m++) {
      var t = 0, off2 = m;
      for (var k2 = 0; k2 < h1; k2++, off2 += h2) t += Q2[off2] * a1[k2];
      t = t * P.s2[m] + P.b2[m];
      a2[m] = t > 0 ? t : 0;
    }
    var c = P.classes.length, out = new Float64Array(c);
    for (var o = 0; o < c; o++) {
      var v = P.b3[o], off3 = o;
      for (var m2 = 0; m2 < h2; m2++, off3 += c) v += P.W3[off3] * a2[m2];
      out[o] = v;
    }
    var mx = -Infinity;
    for (var q1 = 0; q1 < c; q1++) if (out[q1] > mx) mx = out[q1];
    var sum = 0;
    for (var q2 = 0; q2 < c; q2++) { out[q2] = Math.exp(out[q2] - mx); sum += out[q2]; }
    var probs = [];
    for (var q3 = 0; q3 < c; q3++) probs.push(out[q3] / sum);
    return probs;
  }

  return { predict: predict };
});
