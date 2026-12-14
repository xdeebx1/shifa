/*
 * محرك تحليل الصور في شفا — ONNX Runtime Web (wasm) + نفس خطوات التجهيز اللي في دكتور ميديكس.
 * كل الحساب على جهاز المستخدم: الصورة بتتقري في canvas، والموديل بيشتغل في wasm محلي.
 *
 * التجهيز (نفس imageClassifier بتاع ميديكس بالحرف):
 *  1) الصورة تتقري كـ RGB.
 *  2) أقصر ضلع يتصغّر لـ256 بفلتر مثلث anti-alias (مش أقرب جار).
 *  3) قصّ مركزي 224×224.
 *  4) /255 ثم (x - mean) / std بمتوسط وانحراف ImageNet.
 *  5) الترتيب NCHW [1,3,224,224].
 */
(function (root) {
  "use strict";

  var INPUT = 224;
  var RESIZE = 256;
  var MEAN = [0.485, 0.456, 0.406];
  var STD = [0.229, 0.224, 0.225];
  var MAX_PIXELS = 25e6;
  var ORT_URL = "assets/ort.min.js";

  var ortPromise = null;

  function loadOrt() {
    if (ortPromise) return ortPromise;
    ortPromise = new Promise(function (resolve, reject) {
      if (root.ort && root.ort.InferenceSession) { resolve(root.ort); return; }
      var s = root.document.createElement("script");
      s.src = new URL(ORT_URL, root.document.baseURI).href;
      s.onload = function () {
        if (!root.ort || !root.ort.InferenceSession) { reject(new Error("تعذر تحميل محرك التحليل.")); return; }
        root.ort.env.wasm.numThreads = 1;
        root.ort.env.wasm.wasmPaths = new URL("assets/", root.document.baseURI).href;
        resolve(root.ort);
      };
      s.onerror = function () { reject(new Error("تعذر تحميل محرك التحليل (ملف ort.min.js).")); };
      root.document.head.appendChild(s);
    });
    return ortPromise;
  }

  /* ---------- فلتر التصغير (triangle / anti-alias) ---------- */
  function kernel(x) {
    var t = Math.abs(x), n = -0.5;
    if (t <= 1) return (1.5 * t - 2.5) * t * t + 1;
    if (t < 2) return ((n * t - 5 * n) * t + 8 * n) * t - 4 * n;
    return 0;
  }

  function axisWeights(srcLen, dstLen) {
    var scale = srcLen / dstLen;
    var radius = Math.max(1, scale);
    var support = 2 * radius;
    var out = new Array(dstLen);
    for (var i = 0; i < dstLen; i++) {
      var center = (i + 0.5) * scale;
      var start = Math.max(0, Math.floor(center - support));
      var end = Math.min(srcLen, Math.ceil(center + support));
      var list = [], total = 0;
      for (var j = start; j < end; j++) {
        var w = kernel((j + 0.5 - center) / radius);
        list.push({ index: j, weight: w });
        total += w;
      }
      out[i] = list.map(function (it) { return { index: it.index, weight: it.weight / total }; });
    }
    return out;
  }

  function resizeRgba(data, sw, sh, dw, dh) {
    var tmp = new Float32Array(dw * sh * 3);
    var wx = axisWeights(sw, dw);
    for (var y = 0; y < sh; y++) {
      for (var x = 0; x < dw; x++) {
        var o = (y * dw + x) * 3;
        var w = wx[x];
        for (var k = 0; k < w.length; k++) {
          var src = (y * sw + w[k].index) * 4;
          tmp[o] += data[src] * w[k].weight;
          tmp[o + 1] += data[src + 1] * w[k].weight;
          tmp[o + 2] += data[src + 2] * w[k].weight;
        }
      }
    }
    var out = new Uint8ClampedArray(dw * dh * 4);
    var wy = axisWeights(sh, dh);
    for (var yy = 0; yy < dh; yy++) {
      for (var xx = 0; xx < dw; xx++) {
        var o2 = (yy * dw + xx) * 4;
        var w2 = wy[yy];
        var r = 0, g = 0, b = 0;
        for (var k2 = 0; k2 < w2.length; k2++) {
          var s2 = (w2[k2].index * dw + xx) * 3;
          r += tmp[s2] * w2[k2].weight;
          g += tmp[s2 + 1] * w2[k2].weight;
          b += tmp[s2 + 2] * w2[k2].weight;
        }
        out[o2] = r; out[o2 + 1] = g; out[o2 + 2] = b; out[o2 + 3] = 255;
      }
    }
    return out;
  }

  /** يحوّل RGBA خام لمصفوفة NCHW معايرة (3×224×224). */
  function toTensorInput(rgba, w, h) {
    if (w < 1 || h < 1 || rgba.length !== w * h * 4) throw new Error("تعذر قراءة أبعاد الصورة.");
    var scale = RESIZE / Math.min(w, h);
    var rw = Math.round(w * scale);
    var rh = Math.round(h * scale);
    var resized = resizeRgba(rgba, w, h, rw, rh);
    var offX = Math.floor((rw - INPUT) / 2);
    var offY = Math.floor((rh - INPUT) / 2);
    var out = new Float32Array(3 * INPUT * INPUT);
    for (var y = 0; y < INPUT; y++) {
      for (var x = 0; x < INPUT; x++) {
        var src = ((offY + y) * rw + offX + x) * 4;
        var dst = y * INPUT + x;
        for (var c = 0; c < 3; c++) {
          out[c * INPUT * INPUT + dst] = resized[src + c] / 255 / STD[c] - MEAN[c] / STD[c];
        }
      }
    }
    return out;
  }

  /** أوزان تصغير مطابقة لـPIL (BILINEAR): مثلث بنصف قطر = نسبة التصغير. */
  function pilWeights(srcLen, dstLen) {
    var scale = srcLen / dstLen;
    var support = Math.max(scale, 1);
    var out = new Array(dstLen);
    for (var i = 0; i < dstLen; i++) {
      var center = (i + 0.5) * scale;
      var lo = Math.max(0, Math.floor(center - support - 0.5) + 1);
      var hi = Math.min(srcLen, Math.ceil(center + support - 0.5));
      var list = [], total = 0;
      for (var j = lo; j < hi; j++) {
        var t = Math.abs((j + 0.5 - center) / scale);
        if (t >= 1) continue;
        var w = 1 - t;
        list.push({ index: j, weight: w });
        total += w;
      }
      out[i] = total > 0 && list.every(function (it) { return it.index >= 0 && it.index < srcLen; }) ? list.map(function (it) { return { index: it.index, weight: it.weight / total }; })
                         : [{ index: Math.min(srcLen - 1, Math.floor(center)), weight: 1 }];
    }
    return out;
  }

  /** يحوّل RGBA لصورة رمادية بحجم size×size بنفس خطوات PIL: L ثم resize. */
  function toGrayInput(rgba, w, h, size) {
    var gray = new Float32Array(w * h);
    for (var i = 0, p = 0; i < rgba.length; i += 4, p++) {
      gray[p] = Math.round((rgba[i] * 299 + rgba[i + 1] * 587 + rgba[i + 2] * 114) / 1000) / 255;
    }
    var wx = pilWeights(w, size), wy = pilWeights(h, size);
    var tmp = new Float32Array(size * h);
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < size; x++) {
        var acc = 0, wl = wx[x];
        for (var k = 0; k < wl.length; k++) acc += gray[y * w + wl[k].index] * wl[k].weight;
        tmp[y * size + x] = acc;
      }
    }
    var out = new Float32Array(size * size);
    for (var yy = 0; yy < size; yy++) {
      var w2 = wy[yy];
      for (var xx = 0; xx < size; xx++) {
        var a2 = 0;
        for (var k2 = 0; k2 < w2.length; k2++) a2 += tmp[w2[k2].index * size + xx] * w2[k2].weight;
        out[yy * size + xx] = a2;
      }
    }
    return out;
  }

  /** يقرا ملف صورة ويحوّله لمصفوفة الدخل. */
  function prepare(file, meta) {
    return createImageBitmap(file, { imageOrientation: "none" }).then(function (bmp) {
      try {
        if (bmp.width * bmp.height > MAX_PIXELS) {
          throw new Error("أبعاد الصورة كبيرة جدًا للتحليل الآمن على هذا الجهاز.");
        }
        var canvas = root.document.createElement("canvas");
        canvas.width = bmp.width;
        canvas.height = bmp.height;
        var ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) throw new Error("تعذر تجهيز الصورة للتحليل.");
        ctx.drawImage(bmp, 0, 0);
        var data = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
        var x = (meta && meta.xray) || {};
        var input = (x.channels === 1 || x.crop === false)
          ? toGrayInput(data, bmp.width, bmp.height, x.input || INPUT)
          : toTensorInput(data, bmp.width, bmp.height);
        return { input: input, width: bmp.width, height: bmp.height, shape: (x.channels === 1) ? [1, (x.input || INPUT) * (x.input || INPUT)] : [1, 3, INPUT, INPUT] };
      } finally {
        bmp.close();
      }
    });
  }

  function softmax(logits) {
    var max = Math.max.apply(null, logits);
    var exps = Array.prototype.map.call(logits, function (v) { return Math.exp(v - max); });
    var sum = exps.reduce(function (a, b) { return a + b; }, 0);
    return exps.map(function (v) { return v / sum; });
  }

  /** يحمّل الموديل مع نسبة تقدم، ويرجّع الدالة اللي بتحسب. */
  function loadModel(meta, onProgress) {
    var x = meta.xray;
    var cache = loadModel.cache || (loadModel.cache = {});
    if (cache[meta.id]) return Promise.resolve(cache[meta.id]);

    // موديل بأوزان JSON: الحساب خالص في الجافاسكريبت، من غير onnxruntime
    if (x.runtime === "json") {
      var loadJs = function (src) {
        return new Promise(function (resolve, reject) {
          var el = root.document.createElement("script");
          el.src = new URL(src, root.document.baseURI).href;
          el.onload = function () { resolve(); };
          el.onerror = function () { reject(new Error("تعذر تحميل أوزان الموديل.")); };
          root.document.head.appendChild(el);
        });
      };
      var p2 = loadJs(x.params).then(function () {
        if (onProgress) onProgress(1);
        var inf = (root.ShifaModelInference || {})[meta.id];
        var params = (root.ShifaModelParams || {})[meta.id];
        if (!inf || !params) throw new Error("ملفات الموديل مش مكتملة.");
        return {
          inputShape: [1, x.input * x.input],
          run: function (input) {
            var probs = inf.predict(input, params);
            return x.classes.map(function (c, i) {
              return { key: c.key, label: c.label, en: c.en || c.key, score: probs[i] };
            }).sort(function (a, b) { return b.score - a.score; });
          }
        };
      });
      cache[meta.id] = p2;
      return p2;
    }

    var promise = loadOrt().then(function (ort) {
      return fetch(x.file).then(function (res) {
        if (!res.ok) throw new Error("تعذر تحميل ملف الموديل (" + res.status + ").");
        var total = Number(res.headers.get("content-length")) || 0;
        if (!res.body || !total) {
          return res.arrayBuffer();
        }
        var reader = res.body.getReader();
        var chunks = [];
        var received = 0;
        function pump() {
          return reader.read().then(function (step) {
            if (step.done) {
              var all = new Uint8Array(received);
              var at = 0;
              chunks.forEach(function (c) { all.set(c, at); at += c.length; });
              return all.buffer;
            }
            chunks.push(step.value);
            received += step.value.length;
            if (onProgress) onProgress(received / total);
            return pump();
          });
        }
        return pump();
      }).then(function (buf) {
        if (onProgress) onProgress(1);
        return ort.InferenceSession.create(new Uint8Array(buf), { executionProviders: ["wasm"] }).then(function (session) {
          var handler = {
            session: session,
            tensor: ort.Tensor,
            inputName: session.inputNames[0],
            inputShape: (x.channels === 1) ? [1, (x.input || INPUT) * (x.input || INPUT)] : [1, 3, INPUT, INPUT],
            outputName: session.outputNames.length > 1 ? session.outputNames[1] : session.outputNames[0],
            run: function (input, shape) {
              var t = new ort.Tensor("float32", input, shape || [1, 3, INPUT, INPUT]);
              var feeds = {};
              feeds[handler.inputName] = t;
              return session.run(feeds).then(function (out) {
                var data = out[handler.outputName].data;
                if (!(data instanceof Float32Array) || data.length !== x.classes.length) {
                  throw new Error("صيغة نتيجة الموديل مش متوافقة مع أسماء الفئات.");
                }
                var probs = softmax(Array.prototype.slice.call(data));
                return x.classes.map(function (c, i) {
                  return { key: c.key, label: c.label, en: c.en || c.key, score: probs[i] };
                }).sort(function (a, b) { return b.score - a.score; });
              });
            }
          };
          cache[meta.id] = handler;
          return handler;
        });
      });
    });

    cache[meta.id] = promise;
    return promise;
  }

  root.ShifaXray = {
    prepare: prepare,
    loadModel: loadModel,
    toTensorInput: toTensorInput,
    softmax: softmax,
    INPUT: INPUT
  };
})(typeof window !== "undefined" ? window : globalThis);
