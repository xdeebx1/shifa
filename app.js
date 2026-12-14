/* تشغيل شفا: يقرا registry.js، يحمّل ملفات الموديلات، يبني الكروت والتنقل، ويبدأ التوجيه */
(function (root) {
  "use strict";

  var doc = root.document;
  var reg = root.SHIFA_REGISTRY || { models: [] };

  function loadScript(src) {
    return new Promise(function (resolve) {
      var s = doc.createElement("script");
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { root.console.warn("تعذّر تحميل", src); resolve(); };
      doc.head.appendChild(s);
    });
  }

  function loadCss(href) {
    return new Promise(function (resolve) {
      var l = doc.createElement("link");
      l.rel = "stylesheet";
      l.href = href;
      l.onload = function () { resolve(); };
      l.onerror = function () { root.console.warn("تعذّر تحميل", href); resolve(); };
      doc.head.appendChild(l);
    });
  }

  function chain(list, fn) {
    return (list || []).reduce(function (p, item) {
      return p.then(function () { return fn(item); });
    }, Promise.resolve());
  }

  function icon(name) {
    return (root.ShifaIcons && root.ShifaIcons.get(name)) || "";
  }

  /* ---------- كروت التخصصات ---------- */
  function cardHtml(m) {
    var top =
      '<div class="spec-top">' +
        '<span class="spec-icon ' + m.tile + '" aria-hidden="true">' + icon(m.icon) + "</span>" +
        '<span class="status-badge ' + (m.status === "live" ? "live" : "soon") + '">' +
          (m.status === "live" ? "متاح دلوقتي" : "قريبًا") +
        "</span>" +
      "</div>";

    if (m.status === "live") {
      var stats = (m.cards || []).map(function (c) {
        return '<div class="mini-stat"><strong>' + c.value + "</strong><span>" + c.label + "</span></div>";
      }).join("");
      return (
        '<a class="spec-card is-live" href="#/' + m.route + '">' +
          '<div class="spec-main">' + top +
            "<h3>" + m.specialty + "</h3>" +
            "<p>" + m.short + "</p>" +
            '<span class="spec-cta">افتح الأداة' + icon("arrow") + "</span>" +
          "</div>" +
          '<div class="spec-side">' + stats + "</div>" +
        "</a>"
      );
    }

    return (
      '<div class="spec-card is-soon" aria-disabled="true">' + top +
        "<h3>" + m.specialty + "</h3>" +
        "<p>" + m.short + "</p>" +
        '<span class="spec-cta muted">تحت التنفيذ</span>' +
      "</div>"
    );
  }

  /* ---------- التنقل ---------- */
  function buildNav(all) {
    var live = all.filter(function (m) { return !(m.meta && m.meta.nav === false); });
    var main = doc.getElementById("main-nav");
    if (main) {
      main.innerHTML =
        '<a href="#/" data-nav="home">الرئيسية</a>' +
        live.map(function (m) {
          return '<a href="#/' + m.route + '" data-nav="' + m.route + '">' + m.navLabel + "</a>";
        }).join("") +
        '<a href="#/chat" data-nav="chat">الشات</a>' +
        '<a href="#/warnings" data-nav="warnings">التحذيرات والتنبيهات</a>';
    }
    var bottom = doc.getElementById("bottom-nav");
    if (bottom) {
      bottom.innerHTML =
        '<a href="#/" data-nav="home">' + icon("home") + "الرئيسية</a>" +
        live.map(function (m) {
          return '<a href="#/' + m.route + '" data-nav="' + m.route + '">' + icon(m.navIcon || m.icon) + m.navLabel + "</a>";
        }).join("") +
        '<a href="#/chat" data-nav="chat">' + icon("send") + "الشات</a>" +
        '<a href="#/warnings" data-nav="warnings">' + icon("warning") + "التحذيرات</a>";
    }
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    root.ShifaTheme.init(doc.getElementById("theme-toggle"));

    var models = (reg.models || []).slice().sort(function (a, b) {
      return (a.order || 99) - (b.order || 99);
    });
    var live = models.filter(function (m) { return m.status === "live"; });

    var soon = models.filter(function (m) { return m.status !== "live"; });

    var stEl = doc.getElementById("stat-tools"), smEl = doc.getElementById("stat-models");
    if (stEl) stEl.textContent = live.length;
    if (smEl) smEl.textContent = live.length;

    var liveGrid = doc.getElementById("spec-grid-live") || doc.getElementById("spec-grid");
    if (liveGrid) liveGrid.innerHTML = live.map(cardHtml).join("");
    var soonGrid = doc.getElementById("spec-grid-soon");
    if (soonGrid) soonGrid.innerHTML = soon.map(cardHtml).join("");
    buildNav(live);

    chain(live, function (m) {
      return chain(m.styles, loadCss).then(function () { return chain(m.assets, loadScript); });
    }).then(function () {
      var chatSection = doc.getElementById("route-chat");
      if (chatSection && root.ShifaPages && root.ShifaPages.chat) root.ShifaPages.chat.mount(chatSection, {});

      var routes = {
        home: { section: doc.getElementById("route-home"), title: "Shifa — منصة تقييم صحي بالذكاء الاصطناعي" },
        chat: { section: chatSection, title: "Shifa — اسأل شفا" },
        warnings: { section: doc.getElementById("route-warnings"), title: "Shifa — التحذيرات والتنبيهات" }
      };
      var host = doc.getElementById("model-routes");
      var instances = {};

      live.forEach(function (m) {
        var page = (root.ShifaModelPages || {})[m.id];
        var params = (root.ShifaModelParams || {})[m.id];
        if (!page) { root.console.warn("مفيش صفحة للموديل", m.id); return; }

        var section = doc.createElement("section");
        section.className = "route";
        section.id = "route-" + m.route;
        section.hidden = true;
        host.appendChild(section);

        instances[m.id] = page.mount(section, { meta: m.meta, params: params });
        if (m.meta && m.meta.experimental) {
          var banner = doc.createElement("div");
          banner.className = "exp-banner";
          banner.setAttribute("role", "note");
          banner.innerHTML = '<b>أداة تجريبية</b> — الموديل ده لسه ما عدّاش البار الخارجي (٨٥٪ استرجاع و٨٥٪ تخصيص على داتا من مصدر مختلف). النتيجة تقدير بحثي، مش تشخيص ولا بديل عن رأي طبيب.';
          section.insertBefore(banner, section.firstChild);
        }
        routes[m.route] = { section: section, title: (m.page && m.page.title) || "Shifa — " + m.name };
      });

      soon.forEach(function (m) {
        var section = doc.createElement("section");
        section.className = "route";
        section.id = "route-" + m.route;
        section.hidden = true;
        section.innerHTML =
          '<div class="page-head"><a class="back-link" href="#/">' + icon("arrow-back") + 'رجوع للرئيسية</a>' +
          '<p class="eyebrow">قريبًا</p><h1>' + m.name + "</h1>" +
          '<p class="page-lead">' + (m.soonNote || "الأداة تحت التطوير ومش متاحة للاستخدام دلوقتي.") + "</p></div>";
        host.appendChild(section);
        routes[m.route] = { section: section, title: "Shifa — " + m.name };
      });

      root.ShifaRouter.register(routes);
      root.ShifaRouter.start();

      root.__shifaModels = instances;

      var first = instances[live[0] && live[0].id];
      if (first) {
        root.__shifa = {
          predict: first.predict,
          fill: first.fill,
          ask: first.ask,
          messages: first.messages,
          reset: first.reset,
          route: root.ShifaRouter.current,
          setTheme: root.ShifaTheme.apply
        };
      }
      doc.documentElement.classList.add("is-ready");
    });
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof window !== "undefined" ? window : globalThis);
