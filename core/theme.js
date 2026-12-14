/* الوضع الليلي — مشترك بين كل الصفحات */
(function (root) {
  "use strict";

  var KEY = "shifa-theme";
  var el = root.document.documentElement;

  function apply(t) {
    el.setAttribute("data-theme", t);
    try { localStorage.setItem(KEY, t); } catch (e) {}
  }

  function init(button) {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (!saved) {
      saved = root.matchMedia && root.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    apply(saved);
    if (button) {
      button.addEventListener("click", function () {
        apply(el.getAttribute("data-theme") === "dark" ? "light" : "dark");
      });
    }
  }

  root.ShifaTheme = { init: init, apply: apply, current: function () { return el.getAttribute("data-theme"); } };
})(typeof window !== "undefined" ? window : globalThis);
