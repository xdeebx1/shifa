/* صفحة «اسأل شفا» — شات حقيقي متدفق مع Gemini عن طريق /api/chat (المفتاح على السيرفر) */
(function (root) {
  "use strict";

  var SUGGESTIONS = [
    "إيه الفرق بين البرد والإنفلونزا؟",
    "إمتى أقلق من الصداع؟",
    "اشرحلي تحليل السكر الصائم",
    "نصايح عامة لضغط الدم",
    "إيه أعراض نقص فيتامين د؟",
    "إزاي أقلل الكافيين من غير صداع؟"
  ];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /** يحوّل نص الرد (ماركداون بسيط) لـHTML آمن */
  function render(text) {
    var html = esc(text)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
    var blocks = html.split(/\n{2,}/).map(function (block) {
      var head = block.match(/^\s*#{1,6}\s+([\s\S]+)$/);
      if (head) return "<p><strong>" + head[1].replace(/\n/g, " ") + "</strong></p>";
      var lines = block.split("\n").filter(function (l) { return l.trim(); });
      if (!lines.length) return "";
      var allList = lines.every(function (l) { return /^\s*(?:[-*•]|\d+[.)])\s+/.test(l); });
      if (allList) {
        var ordered = /^\s*\d+[.)]\s+/.test(lines[0]);
        return "<" + (ordered ? "ol" : "ul") + ">" + lines.map(function (l) {
          return "<li>" + l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "") + "</li>";
        }).join("") + "</" + (ordered ? "ol" : "ul") + ">";
      }
      return "<p>" + lines.join("<br>") + "</p>";
    });
    return blocks.join("");
  }

  function mount(section, ctx) {
    var doc = root.document;
    section.innerHTML =
      '<div class="page-head">' +
        '<a class="back-link" href="#/">' + root.ShifaIcons.get("arrow-back") + "كل التخصصات</a>\n      " +
        '<p class="eyebrow">Gemini · المفتاح على السيرفر</p>' +
        "<h1>اسأل شفا</h1>" +
        '<p class="page-lead">شات للمعلومات الصحية العامة. الردود بتتولد من Gemini على سيرفرنا، ومفتاحه مش بيوصل للمتصفح، ومفيش أي بيانات من الفورم بتتبعت مع سؤالك.</p>' +
      "</div>" +
      '<section class="card chat-card live-chat" id="live-chat-card">' +
        '<div class="chat-head">' +
          '<span class="chat-avatar" aria-hidden="true">' + root.ShifaIcons.get("pulse") + "</span>" +
          '<div class="chat-title"><strong>اسأل شفا</strong><small>معلومات صحية عامة · مش تشخيص</small></div>' +
          '<span class="chat-badge">Gemini</span>' +
        "</div>" +
        '<div class="chat-log" id="live-log" aria-live="polite"></div>' +
        '<div class="chat-chips" id="live-chips"></div>' +
        '<form class="chat-input" id="live-form" autocomplete="off">' +
          '<input id="live-text" type="text" placeholder="اكتب سؤالك الصحي..." aria-label="سؤالك" maxlength="3000">' +
          '<button type="submit" class="chat-send" id="live-send">إرسال' + root.ShifaIcons.get("send") + "</button>" +
        "</form>" +
      "</section>" +
      '<p class="mini-note">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.1" fill="currentColor"/><path d="M12 3.5 21 20H3L12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' +
        "<span>المساعد ده معلومات عامة ومش بديل عن الدكتور. <a href=\"#/warnings\">التحذيرات والتنبيهات</a></span>" +
      "</p>";

    var log = section.querySelector("#live-log");
    var chips = section.querySelector("#live-chips");
    var form = section.querySelector("#live-form");
    var input = section.querySelector("#live-text");
    var sendBtn = section.querySelector("#live-send");
    var history = [];
    var busy = false;

    function scrollDown() { log.scrollTo({ top: log.scrollHeight, behavior: "smooth" }); }

    function add(role, html) {
      var el = doc.createElement("div");
      el.className = "msg " + role;
      if (role === "user") el.textContent = html;
      else el.innerHTML = html;
      log.appendChild(el);
      scrollDown();
      return el;
    }

    function welcome() {
      add("assistant",
        "<p>أهلًا بيك في شفا. اسألني عن أي حاجة صحية عامة، أو عن معنى تحليل، أو عن أعراض مقلقة ومتى تحتاج دكتور.</p>" +
        '<span class="msg-note">مش بديل عن الكشف، ومش بوصف علاج.</span>');
    }

    function renderChips() {
      chips.innerHTML = "";
      SUGGESTIONS.forEach(function (q, i) {
        var b = doc.createElement("button");
        b.type = "button";
        b.className = "chip";
        b.style.animationDelay = Math.min(i * 35, 280) + "ms";
        b.textContent = q;
        b.addEventListener("click", function () { send(q); });
        chips.appendChild(b);
      });
    }

    function fail(el, msg) {
      el.innerHTML = '<p class="chat-error">' + esc(msg) + "</p>";
    }

    function send(text) {
      var q = String(text || "").trim();
      if (!q || busy) return;
      busy = true;
      sendBtn.disabled = true;
      input.value = "";
      add("user", q);

      var bubble = add("assistant", '<span class="typing"><i></i><i></i><i></i></span>');
      var answer = "";
      var started = false;

      fetch("api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          tool: "health-chat",
          language: "ar",
          message: q,
          history: history.slice(-12)
        })
      }).then(function (res) {
        if (!res.ok) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            throw new Error(data.error || "تعذر الاتصال بالمساعد.");
          });
        }
        if (!res.body) throw new Error("المتصفح لا يدعم الرد المتدفق.");
        var reader = res.body.getReader();
        var decoder = new TextDecoder();
        var buffer = "";
        function pump() {
          return reader.read().then(function (step) {
            if (step.done) return;
            buffer += decoder.decode(step.value, { stream: true });
            var blocks = buffer.split(/\r?\n\r?\n/);
            buffer = blocks.pop() || "";
            blocks.forEach(function (block) {
              var isError = /^event:\s*error/m.test(block);
              var dataLine = block.split(/\r?\n/).filter(function (l) { return l.startsWith("data:"); })
                .map(function (l) { return l.slice(5).trim(); }).join("");
              if (!dataLine || dataLine === "[DONE]") return;
              var parsed;
              try { parsed = JSON.parse(dataLine); } catch (e) { return; }
              if (isError) throw new Error(parsed.message || "تعذر إكمال الرد.");
              if (parsed.text) {
                if (!started) { bubble.innerHTML = ""; started = true; }
                answer += parsed.text;
                bubble.innerHTML = render(answer);
                scrollDown();
              }
            });
            return pump();
          });
        }
        return pump();
      }).then(function () {
        if (!started) fail(bubble, "مفيش رد وصل. جرّب تاني.");
        else {
          history.push({ role: "user", text: q });
          history.push({ role: "assistant", text: answer });
        }
      }).catch(function (err) {
        fail(bubble, String((err && err.message) || err));
      }).then(function () {
        busy = false;
        sendBtn.disabled = false;
        input.focus();
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      send(input.value);
    });

    welcome();
    renderChips();

    return {
      ask: send,
      reset: function () { log.innerHTML = ""; history = []; welcome(); },
      messages: function () {
        return Array.prototype.map.call(log.children, function (m) {
          return { role: m.className.replace("msg ", ""), text: m.textContent.trim() };
        });
      }
    };
  }

  root.ShifaPages = root.ShifaPages || {};
  root.ShifaPages.chat = { mount: mount };
})(typeof window !== "undefined" ? window : globalThis);
