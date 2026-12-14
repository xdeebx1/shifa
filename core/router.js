/* توجيه بالـhash — كل صفحة <section class="route"> والتبديل بينهم هنا */
(function (root) {
  "use strict";

  var routes = {};
  var listeners = [];
  var started = false;

  function current() {
    var h = (root.location.hash || "").replace(/^#\/?/, "").split("?")[0];
    if (routes[h]) return h;
    return routes.home ? "home" : Object.keys(routes)[0];
  }

  function render(scroll) {
    var name = current();
    var def = routes[name];
    if (!def) return;

    Object.keys(routes).forEach(function (k) {
      var s = routes[k].section;
      if (s) s.hidden = k !== name;
    });

    root.document.title = def.title;
    var links = root.document.querySelectorAll("[data-nav]");
    Array.prototype.forEach.call(links, function (a) {
      a.classList.toggle("active", a.dataset.nav === name);
    });

    if (def.section) {
      def.section.classList.remove("route-in");
      void def.section.offsetWidth;
      def.section.classList.add("route-in");
    }
    if (scroll) root.scrollTo({ top: 0, behavior: "auto" });

    listeners.forEach(function (fn) { fn(name, def); });
  }

  function register(defs) { routes = defs; }

  function start() {
    if (started) return;
    started = true;
    root.addEventListener("hashchange", function () { render(true); });
    render(false);
  }

  function go(name) {
    root.location.hash = name === "home" ? "#/" : "#/" + name;
  }

  root.ShifaRouter = {
    register: register,
    start: start,
    render: render,
    current: current,
    go: go,
    onChange: function (fn) { listeners.push(fn); }
  };
})(typeof window !== "undefined" ? window : globalThis);
