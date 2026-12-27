/* Medora Care shop: motion. Added to the shop page by the server, whatever index.html is uploaded.
   It only animates what the page already does; it never changes the cart, the prices or the WhatsApp message.
   - Tapping a product's photo or name opens it in a sheet: the photo grows out of the card.
   - "Add" and "+" send a copy of the photo flying into the Order button, which bounces.
   - Products slide in when the list changes; a quantity that changes pops.
   - The order drawer opens with a spring; its rows stack in one by one and the total counts up.
   - "Send order on WhatsApp" becomes a slide to send. When the order goes to WhatsApp,
     a short celebration says it is ready there and links to My orders.
   Phones set to reduce motion get no animation (the slide to send still works).
   Screen readers keep the original "Send order on WhatsApp" link. */
(function () {
  if (window.__medoraMotion) return;
  window.__medoraMotion = true;
  var $ = function (id) { return document.getElementById(id); };
  var grid = $("g"), drawer = $("dr"), list = $("ci"), total = $("tt"), wa = $("wa"), cartBtn = $("cb"), count = $("cn");
  if (!grid || !drawer || !wa) return; // another shop version
  window.__medoraMotionOn = true; // My orders then leaves "saved" to the celebration below

  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  var calm = function () { return !!(still && still.matches) || typeof Element.prototype.animate !== "function"; };
  var ar = function () { return (document.documentElement.lang || "").slice(0, 2) === "ar"; };
  var rtl = function () { return document.documentElement.dir === "rtl" || ar(); };
  var T = {
    slide: ["Slide to send order", "اسحب لإرسال الطلب"],
    sending: ["Opening WhatsApp…", "جارٍ فتح واتساب…"],
    add: ["Add to order", "أضف إلى الطلب"],
    update: ["Update order", "تحديث الطلب"],
    remove: ["Remove from order", "إزالة من الطلب"],
    inOrder: ["In your order:", "في طلبك:"],
    close: ["Close", "إغلاق"],
    less: ["Remove one", "إزالة واحدة"],
    more: ["Add one", "إضافة واحدة"],
    readyT: ["Your order is ready in WhatsApp", "طلبك جاهز في واتساب"],
    readyP: ["Tap Send in WhatsApp to finish. We'll confirm availability and delivery with you by phone.", "اضغط «إرسال» في واتساب لإتمام الطلب. سنؤكد معك التوفر والتوصيل هاتفياً."],
    saved: ["Saved in My orders as {ref}.", "تم حفظه في «طلباتي» برقم {ref}."],
    follow: ["Follow my order", "تابع طلبي"],
    reopen: ["WhatsApp didn't open? Tap here", "لم يُفتح واتساب؟ اضغط هنا"],
    done: ["Done", "تم"],
  };
  var t = function (k) { return (T[k] || [k, k])[ar() ? 1 : 0]; };
  var SPRING = "cubic-bezier(.22,1.2,.36,1)", OUT = "cubic-bezier(.22,1,.36,1)";
  function anim(el, frames, o) {
    if (!el || calm()) return null;
    try { return el.animate(frames, o); } catch { return null; }
  }

  // ---- Styles ----
  var css = document.createElement("style");
  css.id = "medora-motion-css";
  css.textContent = [
    ".dr{transition:transform .42s " + OUT + "}.ov{transition:opacity .3s}",
    ".pc .th,.pc h3{cursor:pointer}.pc .th{overflow:hidden}.pc .th img{transition:transform .35s " + OUT + "}",
    "@media(hover:hover){.pc:hover .th img{transform:scale(1.05)}}",
    ".pc{transition:box-shadow .25s,transform .25s}.pc:active{transform:scale(.985)}",
    ".mm-fly{position:fixed;z-index:70;pointer-events:none;margin:0;border-radius:14px;object-fit:contain;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.18);display:grid;place-items:center;font-size:40px}",
    ".mm-sr{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;border:0!important}",
    /* Slide to send */
    ".mm-sw{position:relative;height:58px;border-radius:99px;background:color-mix(in srgb,#1fa855 14%,var(--card,#fff));border:1.5px solid color-mix(in srgb,#1fa855 45%,transparent);overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:pan-y;outline-offset:3px}",
    ".mm-sw .mm-fill{position:absolute;inset-block:0;inset-inline-start:0;width:58px;border-radius:99px;background:#1fa855}",
    ".mm-sw .mm-lb{position:absolute;inset:0;display:grid;place-items:center;padding-inline-start:52px;font-weight:600;font-size:15px;color:#13803f;pointer-events:none}",
    ".mm-sw .mm-lb span{background:linear-gradient(90deg,#13803f 0%,#13803f 40%,#7fd8a2 50%,#13803f 60%,#13803f 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:mm-shine 2.6s linear infinite}",
    "html[dir=rtl] .mm-sw .mm-lb span{animation-direction:reverse}",
    "@keyframes mm-shine{0%{background-position:100% 0}100%{background-position:-150% 0}}",
    ".mm-sw .mm-kn{position:absolute;top:4px;inset-inline-start:4px;width:50px;height:50px;border-radius:50%;background:#fff;color:#1fa855;display:grid;place-items:center;box-shadow:0 3px 10px rgba(0,0,0,.18);touch-action:none;cursor:grab}",
    ".mm-sw .mm-kn svg{width:24px;height:24px}html[dir=rtl] .mm-sw .mm-kn .mm-ar{transform:scaleX(-1)}",
    ".mm-sw.off{filter:grayscale(1);opacity:.45;pointer-events:none}",
    ".mm-sw.done .mm-fill{width:100%!important}.mm-sw.done .mm-lb{color:#fff;padding-inline-start:0}.mm-sw.done .mm-lb span{animation:none;background:none;color:#fff}",
    "@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .mm-sw .mm-lb{color:#7fe0a6}}:root[data-theme=dark] .mm-sw .mm-lb{color:#7fe0a6}",
    /* Product sheet */
    ".mm-ov{position:fixed;inset:0;z-index:60;background:rgba(6,28,31,.5);opacity:0;transition:opacity .3s}.mm-ov.open{opacity:1}",
    ".mm-sh{position:fixed;z-index:61;inset-inline:0;bottom:0;max-height:92vh;overflow-y:auto;background:var(--card,#fff);color:var(--tx,#12363b);border-radius:24px 24px 0 0;padding:0 0 calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 40px rgba(0,0,0,.2)}",
    "@media(min-width:700px){.mm-sh{inset-inline:auto;left:50%;bottom:auto;top:50%;width:440px;margin-left:-220px;transform:translateY(-50%);border-radius:24px;max-height:88vh}}",
    ".mm-sh .mm-hd{position:sticky;top:0;display:flex;justify-content:center;padding:10px 0 0;z-index:2}.mm-sh .mm-hd i{width:42px;height:5px;border-radius:9px;background:var(--bd,#dbe7e9)}",
    ".mm-sh .mm-x{position:absolute;top:12px;inset-inline-end:14px;z-index:3;border:0;background:var(--soft,#e4f3f5);color:var(--tx,#12363b);width:36px;height:36px;border-radius:50%;font-size:16px}",
    ".mm-sh .mm-im{height:min(46vh,300px);margin:8px 16px 0;border-radius:20px;display:grid;place-items:center;background:color-mix(in srgb,var(--c,#1b9aaa) 12%,#fff);font-size:96px;overflow:hidden}",
    ".mm-sh .mm-im.ph{background:#fff}.mm-sh .mm-im img{max-width:90%;max-height:92%;object-fit:contain}",
    ".mm-sh .mm-bd{padding:16px 20px 0;display:flex;flex-direction:column;gap:8px}.mm-sh h3{margin:0;font-size:20px;line-height:1.3}",
    ".mm-sh .mm-ds{margin:0;color:var(--mu,#5d7b80);font-size:14px}.mm-sh .mm-pr{font-size:15px}.mm-sh .mm-pr b{font-size:22px}",
    ".mm-sh .mm-in{color:var(--mu,#5d7b80);font-size:13px;margin:0}",
    ".mm-sh .mm-ft{display:flex;gap:12px;align-items:center;padding:16px 20px 0}",
    ".mm-sh .mm-st{display:flex;align-items:center;gap:4px;background:var(--soft,#e4f3f5);border-radius:99px;padding:4px}",
    ".mm-sh .mm-st button{width:40px;height:40px;border-radius:50%;border:0;background:var(--card,#fff);color:var(--tx,#12363b);font-size:20px;box-shadow:0 1px 3px rgba(0,0,0,.1)}",
    ".mm-sh .mm-st b{min-width:34px;text-align:center;font-size:17px;display:inline-block}",
    ".mm-sh .mm-go{flex:1;height:52px;border:0;border-radius:99px;background:var(--c,#1b9aaa);color:#fff;font:inherit;font-weight:600;font-size:16px;box-shadow:0 6px 18px color-mix(in srgb,var(--c,#1b9aaa) 40%,transparent)}",
    ".mm-sh .mm-go.rm{background:#c2473b;box-shadow:none}",
    /* Celebration */
    ".mm-ok{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:20px;background:rgba(6,28,31,.55)}",
    ".mm-ok .mm-cd{position:relative;width:min(360px,100%);background:var(--card,#fff);color:var(--tx,#12363b);border-radius:24px;padding:26px 22px 20px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.25)}",
    ".mm-ok svg.mm-ck{width:84px;height:84px;display:block;margin:0 auto 10px}",
    ".mm-ok .mm-ck circle{fill:none;stroke:#1fa855;stroke-width:5;stroke-dasharray:252;stroke-dashoffset:0}",
    ".mm-ok .mm-ck path{fill:none;stroke:#1fa855;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60;stroke-dashoffset:0}",
    ".mm-ok h3{margin:0 0 6px;font-size:19px}.mm-ok p{margin:0 0 8px;color:var(--mu,#5d7b80);font-size:14px}",
    ".mm-ok .mm-ref{display:inline-block;background:var(--soft,#e4f3f5);color:var(--prd,#0f5f66);border-radius:99px;padding:4px 12px;font-weight:600;font-size:13px;margin-bottom:12px}",
    ".mm-ok .mm-bt{display:flex;flex-direction:column;gap:8px;margin-top:6px}",
    ".mm-ok .mm-bt button{height:48px;border-radius:14px;border:0;font:inherit;font-weight:600;font-size:15px}",
    ".mm-ok .mm-f{background:var(--prd,#0f5f66);color:#fff}.mm-ok .mm-d{background:var(--soft,#e4f3f5);color:var(--tx,#12363b)}",
    ".mm-ok a.mm-re{display:block;margin-top:12px;font-size:13px;color:var(--mu,#5d7b80)}",
    ".mm-cf{position:fixed;z-index:81;width:9px;height:14px;border-radius:2px;pointer-events:none;top:0;left:0}",
  ].join("\n");
  document.head.appendChild(css);

  // ---- Helpers that read the shop's own cards ----
  function idOf(card) { var r = card && card.querySelector(".rf"); return r ? r.textContent.trim() : ""; }
  function qtyOf(card) { var s = card.querySelector(".st span"); return s ? +s.textContent || 0 : 0; }
  function rowId(row) { var s = row.querySelector(".mu"); return s ? s.textContent.split(" · ")[0].trim() : ""; }
  function inCart(id) { try { /* global cart */ return (cart && cart[id]) || 0; } catch { return 0; } }
  function change(id, d) { try { /* global ch */ ch(id, d); return true; } catch { return false; } }

  // A photo (or the product's emoji) flies from `from` into the Order button.
  function fly(from) {
    if (calm() || !from || !cartBtn) return;
    var a = from.getBoundingClientRect(), b = cartBtn.getBoundingClientRect();
    if (!a.width || !b.width) return;
    var img = from.tagName === "IMG" ? from : from.querySelector("img");
    var el;
    if (img) { el = document.createElement("img"); el.src = img.currentSrc || img.src; el.alt = ""; }
    else { el = document.createElement("div"); el.textContent = from.textContent.trim().slice(0, 4); }
    el.className = "mm-fly";
    var size = Math.min(a.width, a.height, 130);
    var x0 = a.left + a.width / 2 - size / 2, y0 = a.top + a.height / 2 - size / 2;
    el.style.cssText = "left:" + x0 + "px;top:" + y0 + "px;width:" + size + "px;height:" + size + "px";
    document.body.appendChild(el);
    var dx = b.left + b.width / 2 - (x0 + size / 2), dy = b.top + b.height / 2 - (y0 + size / 2);
    var lift = Math.min(-60, dy * 0.3 - 80);
    var f = el.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: "translate(" + dx * 0.45 + "px," + (dy * 0.45 + lift) + "px) scale(.6)", opacity: 1, offset: 0.45 },
      { transform: "translate(" + dx + "px," + dy + "px) scale(.12)", opacity: .4 },
    ], { duration: 620, easing: "cubic-bezier(.5,0,.3,1)" });
    f.onfinish = function () { el.remove(); bounce(); };
  }
  function bounce() {
    anim(cartBtn, [{ transform: "scale(1)" }, { transform: "scale(1.16)" }, { transform: "scale(.94)" }, { transform: "scale(1)" }], { duration: 480, easing: "ease-out" });
    anim(count, [{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 420, easing: SPRING });
  }
  function pop(el) { anim(el, [{ transform: "scale(1)" }, { transform: "scale(1.45)" }, { transform: "scale(1)" }], { duration: 360, easing: SPRING }); }

  // ---- Adding from the product grid ----
  var flewAt = 0;
  grid.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("button");
    var card = e.target.closest && e.target.closest(".pc");
    if (!card) return;
    if (btn && (btn.classList.contains("ad") || (btn.parentNode.classList.contains("st") && btn === btn.parentNode.lastElementChild))) {
      flewAt = Date.now();
      fly(card.querySelector(".th"));
      return;
    }
    if (!btn && (e.target.closest(".th") || e.target.closest("h3"))) openSheet(card);
  }, true);

  // Products slide in when the list changes; a quantity that changes pops.
  var lastIds = "", lastQty = {};
  function readGrid() {
    var cards = grid.querySelectorAll(".pc"), ids = [], q = {};
    for (var i = 0; i < cards.length; i++) { var id = idOf(cards[i]); ids.push(id); q[id] = qtyOf(cards[i]); }
    return { cards: cards, ids: ids.join("|"), q: q };
  }
  function onGrid() {
    var g = readGrid();
    if (g.ids !== lastIds) {
      var vh = window.innerHeight, n = 0;
      for (var i = 0; i < g.cards.length && n < 14; i++) {
        var r = g.cards[i].getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        anim(g.cards[i], [{ opacity: 0, transform: "translateY(18px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: n * 32, easing: OUT, fill: "backwards" });
        n++;
      }
    } else {
      for (var j = 0; j < g.cards.length; j++) {
        var id = idOf(g.cards[j]), before = lastQty[id] || 0, now = g.q[id];
        if (before === now) continue;
        var st = g.cards[j].querySelector(".st");
        if (st && !before) anim(st, [{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 340, easing: SPRING });
        else if (st) pop(st.querySelector("span"));
        else anim(g.cards[j].querySelector(".ad"), [{ transform: "scale(.7)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 300, easing: SPRING });
      }
    }
    lastIds = g.ids; lastQty = g.q;
  }
  new MutationObserver(onGrid).observe(grid, { childList: true });
  (function () { var g = readGrid(); lastIds = g.ids; lastQty = g.q; })();

  // The Order button bounces when the count goes up (also from the drawer and the sheet).
  var lastCount = +(count && count.textContent) || 0;
  if (count) new MutationObserver(function () {
    var n = +count.textContent || 0;
    if (n > lastCount && Date.now() - flewAt > 700) bounce();
    lastCount = n;
  }).observe(count, { childList: true, characterData: true, subtree: true });

  // ---- The order drawer ----
  var rowsQ = {};
  function readRows() {
    var rows = list ? list.querySelectorAll(".it") : [], q = {};
    for (var i = 0; i < rows.length; i++) { var s = rows[i].querySelector(".st span"); q[rowId(rows[i])] = s ? +s.textContent || 0 : 0; }
    return { rows: rows, q: q };
  }
  function stackIn() {
    var r = readRows();
    for (var i = 0; i < r.rows.length && i < 10; i++) {
      anim(r.rows[i], [{ opacity: 0, transform: "translateY(22px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 90 + i * 45, easing: OUT, fill: "backwards" });
    }
    anim(drawer.querySelector(".df"), [{ opacity: 0, transform: "translateY(30px)" }, { opacity: 1, transform: "none" }], { duration: 460, delay: 120, easing: OUT, fill: "backwards" });
    rowsQ = r.q;
  }
  var wasOpen = drawer.classList.contains("open");
  new MutationObserver(function () {
    var open = drawer.classList.contains("open");
    if (open && !wasOpen) stackIn();
    wasOpen = open;
  }).observe(drawer, { attributes: true, attributeFilter: ["class"] });
  if (list) new MutationObserver(function () {
    var r = readRows();
    if (drawer.classList.contains("open")) {
      for (var i = 0; i < r.rows.length; i++) {
        var id = rowId(r.rows[i]);
        if (!(id in rowsQ)) anim(r.rows[i], [{ opacity: 0, transform: "translateX(" + (rtl() ? -24 : 24) + "px)", background: "var(--soft,#e4f3f5)" }, { opacity: 1, transform: "none", background: "transparent" }], { duration: 520, easing: OUT });
        else if (rowsQ[id] !== r.q[id]) pop(r.rows[i].querySelector(".st span"));
      }
    }
    rowsQ = r.q;
  }).observe(list, { childList: true });

  // The last "−" on a drawer row: the row folds away first.
  if (list) list.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".st button");
    if (!btn || calm() || btn !== btn.parentNode.firstElementChild) return;
    var row = btn.closest(".it"), id = row && rowId(row);
    if (!id || inCart(id) !== 1) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var h = row.offsetHeight;
    var a = row.animate([{ opacity: 1, transform: "none", height: h + "px" }, { opacity: 0, transform: "translateX(" + (rtl() ? 40 : -40) + "px)", height: h + "px", offset: .6 }, { opacity: 0, height: "0px", paddingTop: 0, paddingBottom: 0 }], { duration: 360, easing: "ease-in", fill: "forwards" });
    a.onfinish = function () { change(id, -1); };
  }, true);

  // The total counts up to its new value.
  var lastTotal = null, tick = 0;
  function num(s) { var m = /-?\d[\d,]*(?:\.\d+)?/.exec(s || ""); return m ? { v: parseFloat(m[0].replace(/,/g, "")), d: (m[0].split(".")[1] || "").length, m: m[0] } : null; }
  if (total) new MutationObserver(function () {
    var span = total.lastElementChild, text = span ? span.textContent : "", now = num(text), was = lastTotal;
    lastTotal = now;
    if (!span || !now || !was || was.v === now.v || calm()) return;
    var id = ++tick, t0 = performance.now(), from = was.v, to = now.v;
    (function step(ts) {
      if (id !== tick || !span.isConnected) return;
      var k = Math.min(1, (ts - t0) / 420), e2 = 1 - Math.pow(1 - k, 3);
      span.textContent = text.replace(now.m, (from + (to - from) * e2).toFixed(now.d));
      if (k < 1) requestAnimationFrame(step); else span.textContent = text;
    })(t0);
    pop(span);
  }).observe(total, { childList: true });
  lastTotal = num(total && total.lastElementChild ? total.lastElementChild.textContent : "");

  // ---- Product sheet ----
  var sheet = null;
  function openSheet(card) {
    var id = idOf(card);
    if (!id || sheet) return;
    var th = card.querySelector(".th"), img = th && th.querySelector("img");
    var name = card.querySelector("h3"), ds = card.querySelector(".ds"), bgs = card.querySelector(".bgs");
    var ft = card.querySelector(".ft"), price = ft && ft.firstElementChild && !ft.firstElementChild.matches("button,.st") ? ft.firstElementChild : null;
    var have = inCart(id), qty = have || 1;
    var ov = document.createElement("div"); ov.className = "mm-ov";
    var sh = document.createElement("div"); sh.className = "mm-sh"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true");
    sh.dir = rtl() ? "rtl" : "ltr";
    sh.style.setProperty("--c", getComputedStyle(card).getPropertyValue("--c") || "#1b9aaa");
    sh.innerHTML = "<div class='mm-hd'><i></i></div><button class='mm-x' type='button'>✕</button><div class='mm-im'></div><div class='mm-bd'><div class='bgs'></div><h3></h3><p class='mm-ds'></p><div class='mm-pr'></div><p class='mm-in'></p></div>" +
      "<div class='mm-ft'><div class='mm-st'><button type='button' data-d='-1'>−</button><b aria-live='polite'></b><button type='button' data-d='1'>+</button></div><button class='mm-go' type='button'></button></div>";
    var box = sh.querySelector(".mm-im");
    if (img) { box.classList.add("ph"); var big = document.createElement("img"); big.src = img.currentSrc || img.src; big.alt = img.alt || ""; box.appendChild(big); }
    else box.textContent = th ? th.textContent.trim() : "";
    if (bgs) sh.querySelector(".bgs").innerHTML = bgs.innerHTML;
    sh.querySelector("h3").textContent = name ? name.textContent : id;
    if (ds) sh.querySelector(".mm-ds").textContent = ds.textContent; else sh.querySelector(".mm-ds").remove();
    if (price) sh.querySelector(".mm-pr").innerHTML = price.innerHTML; else sh.querySelector(".mm-pr").remove();
    var x = sh.querySelector(".mm-x"), go = sh.querySelector(".mm-go"), qb = sh.querySelector(".mm-st b"), btns = sh.querySelectorAll(".mm-st button");
    x.setAttribute("aria-label", t("close")); btns[0].setAttribute("aria-label", t("less")); btns[1].setAttribute("aria-label", t("more"));
    function paint() {
      qb.textContent = qty;
      btns[0].disabled = qty < (have ? 1 : 2);
      go.classList.toggle("rm", have > 0 && qty === 0);
      go.textContent = have ? (qty === 0 ? t("remove") : t("update")) : t("add");
      var inn = sh.querySelector(".mm-in"); if (inn) inn.textContent = have ? t("inOrder") + " " + have : "";
    }
    paint();
    btns[0].onclick = function () { qty = Math.max(have ? 0 : 1, qty - 1); paint(); pop(qb); };
    btns[1].onclick = function () { qty++; paint(); pop(qb); };
    function close(after) {
      if (!sheet) return;
      sheet = null;
      document.documentElement.style.overflow = "";
      ov.classList.remove("open");
      var desk = matchMedia("(min-width:700px)").matches;
      var a = anim(sh, desk ? [{ opacity: 1, transform: "translateY(-50%)" }, { opacity: 0, transform: "translateY(-46%) scale(.96)" }] : [{ transform: "none" }, { transform: "translateY(100%)" }], { duration: 240, easing: "ease-in", fill: "forwards" });
      var gone = function () { sh.remove(); ov.remove(); if (after) after(); };
      if (a) a.onfinish = gone; else gone();
    }
    go.onclick = function () {
      var d = qty - have;
      if (d > 0) fly(box);
      if (d) { flewAt = Date.now(); change(id, d); }
      close();
    };
    x.onclick = ov.onclick = function () { close(); };
    sh.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); close(); } });
    // Swipe the sheet down to close it.
    var sy = null;
    sh.addEventListener("touchstart", function (e) { sy = sh.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    sh.addEventListener("touchmove", function (e) { if (sy == null) return; var d = e.touches[0].clientY - sy; if (d > 0 && !matchMedia("(min-width:700px)").matches) sh.style.transform = "translateY(" + d + "px)"; }, { passive: true });
    sh.addEventListener("touchend", function (e) { if (sy == null) return; var d = e.changedTouches[0].clientY - sy; sy = null; if (d > 110) close(); else if (d > 0) { sh.style.transform = ""; anim(sh, [{ transform: "translateY(" + d + "px)" }, { transform: "none" }], { duration: 260, easing: OUT }); } });

    document.body.appendChild(ov); document.body.appendChild(sh);
    sheet = sh;
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(function () { ov.classList.add("open"); });
    var desk = matchMedia("(min-width:700px)").matches;
    anim(sh, desk ? [{ opacity: 0, transform: "translateY(-46%) scale(.94)" }, { opacity: 1, transform: "translateY(-50%)" }] : [{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 460, easing: OUT });
    // The photo grows out of the card into the sheet.
    if (th && !calm()) {
      var a = th.getBoundingClientRect(), b = box.getBoundingClientRect();
      if (a.width && b.width) {
        var cl = box.cloneNode(true); cl.classList.add("mm-fly");
        cl.style.cssText = "left:" + b.left + "px;top:" + b.top + "px;width:" + b.width + "px;height:" + b.height + "px;margin:0;box-shadow:none";
        document.body.appendChild(cl);
        box.style.visibility = "hidden";
        var fx = cl.animate([
          { transform: "translate(" + (a.left - b.left) + "px," + (a.top - b.top) + "px) scale(" + a.width / b.width + "," + a.height / b.height + ")", transformOrigin: "0 0", borderRadius: "16px" },
          { transform: "none", transformOrigin: "0 0", borderRadius: "20px" },
        ], { duration: 480, easing: OUT });
        fx.onfinish = fx.oncancel = function () { cl.remove(); box.style.visibility = ""; };
      }
    }
    setTimeout(function () { try { go.focus({ preventScroll: true }); } catch { /* old browser */ } }, 60);
  }

  // ---- Slide to send ----
  var ARROW = "<svg class='mm-ar' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12h13M13 6l6 6-6 6'/></svg>";
  var CHECK = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12.5l4.5 4.5L19 7.5'/></svg>";
  var sw = document.createElement("div");
  sw.className = "mm-sw";
  sw.setAttribute("role", "button");
  sw.tabIndex = 0;
  sw.innerHTML = "<div class='mm-fill'></div><div class='mm-lb'><span></span></div><div class='mm-kn'>" + ARROW + "</div>";
  wa.parentNode.insertBefore(sw, wa.nextSibling);
  // The original link stays for screen readers and for the shop's own scripts; it is just not drawn.
  wa.classList.add("mm-sr");
  wa.tabIndex = -1;
  var kn = sw.querySelector(".mm-kn"), fill = sw.querySelector(".mm-fill"), lb = sw.querySelector(".mm-lb span"), lbBox = sw.querySelector(".mm-lb");
  function label() { lb.textContent = sw.classList.contains("done") ? t("sending") : t("slide"); sw.setAttribute("aria-label", wa.textContent.trim() || t("slide")); }
  function syncOff() { sw.classList.toggle("off", wa.classList.contains("off")); sw.setAttribute("aria-disabled", wa.classList.contains("off") ? "true" : "false"); }
  label(); syncOff();
  new MutationObserver(syncOff).observe(wa, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(label).observe(wa, { childList: true, characterData: true, subtree: true });
  new MutationObserver(function () { label(); reset(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });

  var drag = null, curX = 0, KN = 50, PAD = 4;
  function travel() { return Math.max(1, sw.clientWidth - KN - PAD * 2); }
  function setX(x) {
    curX = x;
    kn.style.transform = "translateX(" + (rtl() ? -x : x) + "px)";
    fill.style.width = (KN + PAD + x) + "px";
    lbBox.style.opacity = String(Math.max(0, 1 - (x / travel()) * 1.4));
  }
  // The knob springs back to the start.
  function reset(animate) {
    var from = curX;
    drag = null;
    sw.classList.remove("done");
    kn.innerHTML = ARROW;
    label();
    if (!animate || !from || calm()) return setX(0);
    var t0 = performance.now();
    (function back(ts) {
      if (drag) return;
      var k = Math.min(1, (ts - t0) / 420), c = 1.6, e2 = 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
      setX(Math.max(0, from * (1 - e2)));
      if (k < 1) requestAnimationFrame(back); else setX(0);
    })(t0);
  }
  function send() {
    sw.classList.add("done");
    kn.innerHTML = CHECK;
    label();
    lbBox.style.opacity = "1";
    pop(kn);
    if (navigator.vibrate) try { navigator.vibrate(18); } catch { /* not allowed */ }
    wa.click(); // the shop's own link: My orders saves it and WhatsApp opens, exactly as a tap did
    // My orders asked for the customer's name and phone first (it stops the click there): the knob goes back.
    if (document.getElementById("mo-ask")) setTimeout(function () { reset(true); }, 250);
  }
  kn.addEventListener("pointerdown", function (e) {
    if (sw.classList.contains("off") || sw.classList.contains("done")) return;
    drag = { x0: e.clientX, x: 0, id: e.pointerId };
    try { kn.setPointerCapture(e.pointerId); } catch { /* old browser */ }
    kn.style.cursor = "grabbing";
    e.preventDefault();
  });
  kn.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = (e.clientX - drag.x0) * (rtl() ? -1 : 1);
    drag.x = Math.max(0, Math.min(travel(), dx));
    setX(drag.x);
  });
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    kn.style.cursor = "";
    if (drag.x >= travel() * 0.82) { setX(travel()); drag = null; send(); }
    else if (drag.x < 6) { drag = null; hint(); }
    else reset(true);
  }
  kn.addEventListener("pointerup", up);
  kn.addEventListener("pointercancel", function (e) { if (drag && e.pointerId === drag.id) reset(true); });
  // A tap instead of a slide: the knob shows the way.
  function hint() {
    if (calm()) return;
    var s = rtl() ? -1 : 1;
    anim(kn, [{ transform: "none" }, { transform: "translateX(" + s * 46 + "px)" }, { transform: "translateX(" + s * -4 + "px)" }, { transform: "none" }], { duration: 620, easing: "ease-out" });
  }
  sw.addEventListener("click", function (e) { if (e.target === sw || e.target.closest(".mm-lb")) hint(); });
  sw.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && !sw.classList.contains("off") && !sw.classList.contains("done")) {
      e.preventDefault(); setX(travel()); send();
    }
  });

  // ---- After the order goes to WhatsApp ----
  var lastRef = null, lastRefAt = 0;
  document.addEventListener("medora:order-sent", function (e) {
    var d = (e && e.detail) || {};
    lastRef = d.ref || null; lastRefAt = Date.now();
    if (d.viaForm) celebrate(lastRef, d.url); // sent from the "Follow your order" form
  });
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a || a !== wa) return;
    if (e.defaultPrevented) return setTimeout(function () { reset(true); }, 250);
    if (!/\?text=/.test(wa.href)) return reset(true);
    celebrate(Date.now() - lastRefAt < 3000 ? lastRef : null, wa.href);
  });

  function celebrate(ref, url) {
    if (document.querySelector(".mm-ok")) return;
    var o = document.createElement("div");
    o.className = "mm-ok"; o.dir = rtl() ? "rtl" : "ltr"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
    o.innerHTML = "<div class='mm-cd'><svg class='mm-ck' viewBox='0 0 90 90'><circle cx='45' cy='45' r='40'/><path d='M27 46l12 12 24-26'/></svg><h3></h3><p class='mm-p'></p><span class='mm-ref'></span>" +
      "<div class='mm-bt'><button type='button' class='mm-f'></button><button type='button' class='mm-d'></button></div><a class='mm-re' target='_blank' rel='noopener'></a></div>";
    o.querySelector("h3").textContent = t("readyT");
    o.querySelector(".mm-p").textContent = t("readyP");
    var rf = o.querySelector(".mm-ref"), f = o.querySelector(".mm-f"), dn = o.querySelector(".mm-d"), re = o.querySelector(".mm-re");
    if (ref) rf.textContent = t("saved").replace("{ref}", ref); else rf.remove();
    if (ref) f.textContent = t("follow"); else f.remove();
    dn.textContent = t("done");
    // The same message again (with its order number) if WhatsApp didn't open; it is not saved a second time.
    if (url && /^https:\/\/wa\.me\//.test(url)) { re.href = url; re.textContent = t("reopen"); } else re.remove();
    function shut() {
      var a = anim(o, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
      var gone = function () { o.remove(); reset(); };
      if (a) a.onfinish = gone; else gone();
    }
    dn.onclick = shut;
    o.addEventListener("click", function (e) { if (e.target === o) shut(); });
    if (f.isConnected) f.onclick = function () {
      shut();
      try { /* global openCart */ openCart(false); } catch { /* other shop version */ }
      if (location.hash === "#my-orders") { try { history.replaceState(null, "", location.pathname + location.search); } catch { /* old browser */ } }
      location.hash = "#my-orders";
    };
    document.body.appendChild(o);
    var cd = o.querySelector(".mm-cd");
    anim(o, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
    anim(cd, [{ transform: "translateY(30px) scale(.9)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, easing: SPRING });
    anim(o.querySelector(".mm-ck circle"), [{ strokeDashoffset: 252 }, { strokeDashoffset: 0 }], { duration: 520, easing: OUT, fill: "backwards" });
    anim(o.querySelector(".mm-ck path"), [{ strokeDashoffset: 60 }, { strokeDashoffset: 0 }], { duration: 360, delay: 380, easing: OUT, fill: "backwards" });
    confetti(cd);
    setTimeout(function () { try { dn.focus({ preventScroll: true }); } catch { /* old browser */ } }, 80);
  }
  function confetti(card) {
    if (calm()) return;
    var r = card.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + 50;
    var colors = ["#1b9aaa", "#0f5f66", "#ee6e5e", "#1fa855", "#f5b942"];
    for (var i = 0; i < 34; i++) {
      var p = document.createElement("i");
      p.className = "mm-cf";
      p.style.background = colors[i % colors.length];
      if (i % 3 === 0) p.style.borderRadius = "50%";
      document.body.appendChild(p);
      var ang = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 150;
      var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist * 0.8 - 60, rot = (Math.random() * 720 - 360) | 0;
      var a = p.animate([
        { transform: "translate(" + cx + "px," + cy + "px) rotate(0) scale(.4)", opacity: 1 },
        { transform: "translate(" + (cx + dx) + "px," + (cy + dy) + "px) rotate(" + rot / 2 + "deg) scale(1)", opacity: 1, offset: .55 },
        { transform: "translate(" + (cx + dx * 1.1) + "px," + (cy + dy + 220) + "px) rotate(" + rot + "deg) scale(.8)", opacity: 0 },
      ], { duration: 1300 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.4,1)", delay: Math.random() * 120 });
      a.onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }
})();
