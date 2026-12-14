/* شات «اسأل شفا» — واجهة مشتركة؛ المحتوى نفسه بيجي من مفسّر الموديل */
(function (root) {
  "use strict";

  var ICONS = root.ShifaIcons;

  var WELCOME =
    "<p>أهلًا بيك. املأ بيانات الحالة واضغط <strong>«احسب النتيجة»</strong>، وبعدها أقدر أشرحلك النتيجة، وأقولك إيه أهم الأعراض اللي أثرت فيها.</p>" +
    '<span class="msg-note">الشرح ده مبني على قوالب جاهزة من نتيجة الموديل، مش نموذج لغوي ولا مساعد طبي.</span>';

  function create(opts) {
    var host = opts.mount;
    var explainer = opts.explainer;
    var ctx = { result: null, input: null, factors: null };

    host.innerHTML =
      '<div class="chat-head">' +
        '<span class="chat-avatar" aria-hidden="true">' + ICONS.get("pulse") + "</span>" +
        '<div class="chat-title"><strong>' + (opts.title || "اسأل شفا") + "</strong><small>" + (opts.subtitle || "") + "</small></div>" +
        '<span class="chat-badge">' + (opts.badge || "مش مساعد طبي") + "</span>" +
      "</div>" +
      '<div class="chat-log" id="chat-log" aria-live="polite"></div>' +
      '<div class="chat-chips" id="chat-chips"></div>' +
      '<form class="chat-input" id="chat-form" autocomplete="off">' +
        '<input id="chat-text" type="text" placeholder="اكتب سؤالك عن النتيجة..." aria-label="سؤالك">' +
        '<button type="submit" class="chat-send" id="chat-send">إرسال' + ICONS.get("send") + "</button>" +
      "</form>";

    var log = host.querySelector("#chat-log");
    var chips = host.querySelector("#chat-chips");
    var form = host.querySelector("#chat-form");
    var text = host.querySelector("#chat-text");
    var send = host.querySelector("#chat-send");

    function scrollDown() {
      log.scrollTo({ top: log.scrollHeight, behavior: "smooth" });
    }

    function addMsg(role, html) {
      var el = root.document.createElement("div");
      el.className = "msg " + role;
      if (role === "user") el.textContent = html;
      else el.innerHTML = html;
      log.appendChild(el);
      scrollDown();
      return el;
    }

    function typing() {
      var el = root.document.createElement("div");
      el.className = "msg assistant";
      el.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
      log.appendChild(el);
      scrollDown();
      return el;
    }

    function reply(html, delay) {
      send.disabled = true;
      var t = typing();
      root.setTimeout(function () {
        t.remove();
        addMsg("assistant", html);
        send.disabled = false;
      }, delay || 420);
    }

    function renderChips() {
      chips.innerHTML = "";
      explainer.suggestions(ctx).forEach(function (q, i) {
        var b = root.document.createElement("button");
        b.type = "button";
        b.className = "chip";
        b.style.animationDelay = Math.min(i * 35, 280) + "ms";
        b.textContent = q;
        b.addEventListener("click", function () { ask(q); });
        chips.appendChild(b);
      });
    }

    function ask(q) {
      if (!q) return;
      addMsg("user", q);
      reply(explainer.answer(q, ctx));
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = text.value.trim();
      if (!v) return;
      text.value = "";
      ask(v);
    });

    function reset() {
      log.innerHTML = "";
      ctx.result = null;
      ctx.input = null;
      ctx.factors = null;
      addMsg("assistant", WELCOME);
      renderChips();
    }

    function setContext(result, input) {
      ctx.result = result;
      ctx.input = input;
      ctx.factors = explainer.factorList(result);
      log.innerHTML = "";
      addMsg("assistant", explainer.intro(ctx));
      renderChips();
    }

    reset();

    return {
      ask: ask,
      reset: reset,
      setContext: setContext,
      messages: function () {
        return Array.prototype.map.call(log.children, function (m) {
          return { role: m.className.replace("msg ", ""), text: m.textContent.trim() };
        });
      }
    };
  }

  root.ShifaChat = { create: create };
})(typeof window !== "undefined" ? window : globalThis);
