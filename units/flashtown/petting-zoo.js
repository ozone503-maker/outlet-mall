/* FlashTown: the cat petting zoo.
   Reads cats.json, puts every cat on the floor, and lets shoppers pet them.
   Tap = a hello. Hold = petting: eyes close, purr meter fills, hearts float, purr sound.
   A cat's real art replaces the stand-in drawing as soon as its file exists
   (assets/cats/cat-NN.webp, and cat-NN-pet.webp for the petted pose). */
(function () {
  "use strict";

  var BASE = "/units/flashtown/";
  var list = document.querySelector("[data-cats]");
  var floor = document.querySelector("[data-floor]");
  if (!list) return;

  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CUSHIONS = ["#E86A8E", "#F2C230", "#5AA7E0", "#9B7BD6", "#E8893A", "#47B39A"];

  /* ---------- pets counter ---------- */
  var petsEl = document.querySelector("[data-pets]");
  var pets = 0;
  try { pets = parseInt(localStorage.getItem("ft-pets") || "0", 10) || 0; } catch (e) {}
  function addPet(n) {
    pets += n;
    if (petsEl) petsEl.textContent = pets.toLocaleString();
    try { localStorage.setItem("ft-pets", String(pets)); } catch (e) {}
  }
  addPet(0);

  /* ---------- purr sound (made in the browser, no audio file) ---------- */
  var soundBtn = document.querySelector("[data-sound]");
  var soundOn = true;
  try { soundOn = localStorage.getItem("ft-sound") !== "off"; } catch (e) {}
  function paintSound() {
    if (!soundBtn) return;
    soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundBtn.textContent = soundOn ? "Purr sound on" : "Purr sound off";
  }
  paintSound();
  if (soundBtn) soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    try { localStorage.setItem("ft-sound", soundOn ? "on" : "off"); } catch (e) {}
    paintSound();
    if (!soundOn) purr.stop();
  });

  var purr = (function () {
    var ctx, out, lfo, depth;
    function setup() {
      if (ctx) return true;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      var len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      var noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
      var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 320; lp.Q.value = 0.7;
      var body = ctx.createBiquadFilter(); body.type = "peaking"; body.frequency.value = 120; body.gain.value = 8;
      var am = ctx.createGain(); am.gain.value = 0.5;
      lfo = ctx.createOscillator(); lfo.type = "sine"; lfo.frequency.value = 25;
      depth = ctx.createGain(); depth.gain.value = 0.5;
      lfo.connect(depth); depth.connect(am.gain);
      out = ctx.createGain(); out.gain.value = 0;
      noise.connect(lp); lp.connect(body); body.connect(am); am.connect(out); out.connect(ctx.destination);
      noise.start(); lfo.start();
      return true;
    }
    return {
      start: function (rate) {
        if (!soundOn || !setup()) return;
        if (ctx.state === "suspended") ctx.resume();
        var t = ctx.currentTime;
        lfo.frequency.setTargetAtTime(rate || 25, t, 0.05);
        out.gain.cancelScheduledValues(t);
        out.gain.setTargetAtTime(0.5, t, 0.25);
      },
      stop: function () {
        if (!ctx) return;
        var t = ctx.currentTime;
        out.gain.cancelScheduledValues(t);
        out.gain.setTargetAtTime(0, t, 0.18);
      }
    };
  })();

  /* ---------- stand-in drawing ---------- */
  function standIn(c, i) {
    var L = c.look || {}, fur = L.fur || "#C9A27A", dark = L.dark || "#7A5A3A", eye = L.eye || "#9BCB4A";
    var chest = L.chest, id = "ftc" + i;
    var ink = "#2A2320";
    var pts = L.points ? dark : fur;
    var s = [];
    s.push('<svg viewBox="0 0 200 200" role="img" aria-hidden="true">');
    s.push('<defs><clipPath id="' + id + 'h"><circle cx="100" cy="80" r="44"/></clipPath><clipPath id="' + id + 'b"><ellipse cx="100" cy="142" rx="48" ry="46"/></clipPath></defs>');
    s.push('<path class="tail" d="M138 172 C176 176 188 142 172 116" fill="none" stroke="' + pts + '" stroke-width="15" stroke-linecap="round"/>');
    if (L.stripes) s.push('<path class="tail" d="M166 160 l10 -4 M178 138 l9 2" stroke="' + dark + '" stroke-width="5" stroke-linecap="round" fill="none"/>');
    s.push('<ellipse cx="100" cy="142" rx="48" ry="46" fill="' + fur + '"/>');
    s.push('<g clip-path="url(#' + id + 'b)">');
    if (L.patch) s.push('<ellipse cx="70" cy="130" rx="30" ry="26" fill="' + L.patch + '"/>');
    if (L.patch2) s.push('<ellipse cx="136" cy="160" rx="26" ry="22" fill="' + L.patch2 + '"/>');
    if (L.stripes) s.push('<path d="M54 128 q14 4 20 16 M146 128 q-14 4 -20 16 M58 156 q12 2 18 12 M142 156 q-12 2 -18 12" stroke="' + dark + '" stroke-width="6" stroke-linecap="round" fill="none"/>');
    if (chest) s.push('<ellipse cx="100" cy="150" rx="25" ry="34" fill="' + chest + '"/>');
    s.push('</g>');
    var paw = L.points ? dark : (chest || fur);
    s.push('<ellipse cx="82" cy="184" rx="14" ry="9" fill="' + paw + '"/><ellipse cx="118" cy="184" rx="14" ry="9" fill="' + paw + '"/>');
    s.push('<path d="M76 184v4M82 184v5M88 184v4M112 184v4M118 184v5M124 184v4" stroke="rgba(0,0,0,.18)" stroke-width="1.6" stroke-linecap="round"/>');
    s.push('<g class="ear-l"><path d="M62 56 L58 14 L94 42 Z" fill="' + pts + '"/><path d="M66 50 L64 26 L86 43 Z" fill="#F2A7B5"/></g>');
    s.push('<g><path d="M138 56 L142 14 L106 42 Z" fill="' + pts + '"/><path d="M134 50 L136 26 L114 43 Z" fill="#F2A7B5"/></g>');
    s.push('<circle cx="100" cy="80" r="44" fill="' + fur + '"/>');
    s.push('<g clip-path="url(#' + id + 'h)">');
    if (L.patch) s.push('<ellipse cx="74" cy="62" rx="26" ry="30" fill="' + L.patch + '"/>');
    if (L.patch2) s.push('<ellipse cx="132" cy="58" rx="22" ry="24" fill="' + L.patch2 + '"/>');
    if (L.points) s.push('<ellipse cx="100" cy="96" rx="30" ry="24" fill="' + dark + '" opacity=".85"/>');
    if (L.stripes) s.push('<path d="M100 38 v14 M88 40 l3 12 M112 40 l-3 12 M58 78 h12 M130 78 h12" stroke="' + dark + '" stroke-width="5" stroke-linecap="round" fill="none"/>');
    if (chest) s.push('<ellipse cx="100" cy="112" rx="22" ry="20" fill="' + chest + '"/><path d="M100 70 L88 112 H112 Z" fill="' + chest + '"/>');
    s.push('</g>');
    s.push('<g class="eye-o">' +
      '<ellipse cx="82" cy="78" rx="9" ry="11" fill="' + eye + '"/><ellipse cx="118" cy="78" rx="9" ry="11" fill="' + eye + '"/>' +
      '<ellipse cx="82" cy="79" rx="2.8" ry="8" fill="' + ink + '"/><ellipse cx="118" cy="79" rx="2.8" ry="8" fill="' + ink + '"/>' +
      '<circle cx="85" cy="74" r="2.4" fill="#fff"/><circle cx="121" cy="74" r="2.4" fill="#fff"/></g>');
    var lid = (fur === "#2B2622" || fur === "#26221F" || fur === "#3A2A22") ? "#F2C230" : ink;
    s.push('<g class="eye-c"><path d="M73 80 Q82 87 91 80 M109 80 Q118 87 127 80" stroke="' + lid + '" stroke-width="3.2" stroke-linecap="round" fill="none"/></g>');
    s.push('<circle class="blush" cx="70" cy="96" r="7" fill="#F27A9A"/><circle class="blush" cx="130" cy="96" r="7" fill="#F27A9A"/>');
    s.push('<path d="M95 92 h10 l-5 6 z" fill="#E8798E"/>');
    var mouth = (L.points || fur === "#2B2622" || fur === "#26221F" || fur === "#3A2A22") ? "#F2E6D8" : ink;
    s.push('<path d="M100 98 q-5 6 -10 3 M100 98 q5 6 10 3" stroke="' + mouth + '" stroke-width="2.2" stroke-linecap="round" fill="none"/>');
    var wh = (fur === "#F7F4EE" || fur === "#F7F2E8" || fur === "#F3DDB2" || fur === "#EADBC4") ? "rgba(42,35,32,.45)" : "rgba(255,255,255,.8)";
    s.push('<path d="M84 96 L58 92 M84 100 L58 102 M116 96 L142 92 M116 100 L142 102" stroke="' + wh + '" stroke-width="1.6" stroke-linecap="round"/>');
    s.push('</svg>');
    return s.join("");
  }

  /* ---------- one cat ---------- */
  var SAYS_TAP = ["Mrrp?", "Mew.", "Brrt!", "Head bonk", "Sniff sniff", "Tail up"];
  var SAYS_PET = ["Prrrrrr", "Prrrr prrrr", "Kneading the air", "Leans in", "Slow blink"];

  function makeCat(c, i) {
    var li = document.createElement("li");
    li.className = "ft-cat";
    li.style.setProperty("--cushion", CUSHIONS[i % CUSHIONS.length]);
    var name = (c.name || "").trim();
    var label = name || ("Cat " + (c.slot || i + 1));

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ft-cat__pet";
    btn.setAttribute("aria-label", "Pet " + label + ". Tap to say hi, hold to pet.");
    btn.innerHTML = standIn(c, i);

    var tag = document.createElement("span");
    tag.className = "ft-artslot";
    tag.textContent = "Stand-in";
    btn.append(tag);

    var bub = document.createElement("span");
    bub.className = "ft-bubble";
    bub.setAttribute("aria-live", "polite");

    var meter = document.createElement("div");
    meter.className = "ft-meter";
    meter.setAttribute("role", "meter");
    meter.setAttribute("aria-label", "Purr meter");
    meter.setAttribute("aria-valuemin", "0");
    meter.setAttribute("aria-valuemax", "100");
    var fill = document.createElement("i");
    meter.append(fill);

    var nm = document.createElement("p");
    nm.className = "ft-name" + (name ? "" : " ft-name--slot");
    nm.textContent = name || "Name goes here";
    var coat = document.createElement("p");
    coat.className = "ft-coat";
    coat.textContent = c.coat || "";

    li.append(btn, bub, meter, nm, coat);

    // Real art, when it lands, replaces the drawing.
    if (c.image) {
      var img = new Image();
      img.className = "idle";
      img.alt = "";
      img.decoding = "async";
      img.onload = function () {
        var svg = btn.querySelector("svg");
        if (svg) svg.replaceWith(img);
        tag.remove();
        if (c.image_pet) {
          var pet = new Image();
          pet.className = "pet";
          pet.alt = "";
          pet.decoding = "async";
          pet.onload = function () { btn.append(pet); li.classList.add("has-pet"); };
          pet.src = BASE + c.image_pet;
        }
      };
      img.src = BASE + c.image;
    }

    /* state */
    var love = 0, holding = false, tick = null, downAt = 0, lastXY = null, bubTimer = null, away = false, rate = 22 + (i % 6);
    var said40 = false, said75 = false;

    function say(text, ms) {
      bub.textContent = text;
      bub.classList.add("on");
      clearTimeout(bubTimer);
      bubTimer = setTimeout(function () { bub.classList.remove("on"); }, ms || 1300);
    }
    function setLove(v) {
      love = Math.max(0, Math.min(100, v));
      fill.style.width = love + "%";
      meter.setAttribute("aria-valuenow", String(Math.round(love)));
      if (love < 30) { said40 = false; }
      if (love < 60) { said75 = false; }
    }
    function heart(xy) {
      if (reduced) return;
      var h = document.createElement("span");
      h.className = "ft-heart";
      h.textContent = Math.random() < 0.2 ? "\u2728" : "\u2665";
      var r = btn.getBoundingClientRect();
      var x = xy ? xy[0] : r.left + r.width / 2, y = xy ? xy[1] : r.top + r.height * 0.4;
      h.style.left = x + "px";
      h.style.top = y + "px";
      h.style.setProperty("--dx", (Math.random() * 60 - 30).toFixed(0) + "px");
      document.body.append(h);
      setTimeout(function () { h.remove(); }, 1200);
    }
    function flick() {
      li.classList.add("is-flick");
      setTimeout(function () { li.classList.remove("is-flick"); }, 600);
    }

    function start(xy) {
      if (away || holding) return;
      holding = true;
      downAt = Date.now();
      lastXY = xy;
      var n = 0;
      tick = setInterval(function () {
        n++;
        var held = Date.now() - downAt;
        if (held < 260) return;              // still could be a tap
        if (n === 3 || !li.classList.contains("is-petting")) {
          li.classList.add("is-petting");
          purr.start(rate);
        }
        setLove(love + 2.4);
        if (n % 2 === 0) heart(lastXY);
        if (n % 7 === 0) addPet(1);
        if (love >= 40 && !said40) { said40 = true; say(SAYS_PET[(i + n) % SAYS_PET.length]); }
        if (love >= 100 && !said75) { said75 = true; rollOver(); }
        if (held > 9000 && Math.random() < 0.04) { walkOff(); }
      }, 130);
    }
    function end() {
      if (!holding) return;
      holding = false;
      clearInterval(tick);
      var held = Date.now() - downAt;
      li.classList.remove("is-petting");
      purr.stop();
      if (held < 260 && !away) {
        setLove(love + 7);
        addPet(1);
        heart(lastXY);
        flick();
        say(SAYS_TAP[Math.floor(Math.random() * SAYS_TAP.length)], 1000);
      }
    }
    function rollOver() {
      say("Rolls over. Belly!", 1700);
      li.classList.add("is-rolled");
      setTimeout(function () { li.classList.remove("is-rolled"); }, 1700);
      for (var k = 0; k < 5; k++) setTimeout(function () { heart(null); }, k * 120);
    }
    function walkOff() {
      if (away) return;
      say("Okay. That's enough.", 1200);
      end();
      away = true;
      setTimeout(function () {
        li.classList.add("is-away");
        setTimeout(function () {
          li.classList.remove("is-away");
          li.classList.add("is-back");
          setLove(30);
          setTimeout(function () { li.classList.remove("is-back"); away = false; say("...back.", 900); }, 800);
        }, 3200);
      }, 700);
    }

    btn.addEventListener("pointerdown", function (e) {
      if (e.button && e.button !== 0) return;
      try { btn.setPointerCapture(e.pointerId); } catch (x) {}
      start([e.clientX, e.clientY]);
    });
    btn.addEventListener("pointermove", function (e) { if (holding) lastXY = [e.clientX, e.clientY]; });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { btn.addEventListener(t, end); });
    btn.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    btn.addEventListener("keydown", function (e) {
      if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(null); }
    });
    btn.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") end(); });
    btn.addEventListener("blur", end);

    // Life between pets: blink now and then, the meter slowly settles.
    setInterval(function () {
      if (!holding && love > 0) setLove(love - 1.5);
    }, 1000);
    if (!reduced) {
      (function blink() {
        setTimeout(function () {
          if (!holding) { li.classList.add("is-blink"); setTimeout(function () { li.classList.remove("is-blink"); }, 160); }
          blink();
        }, 2500 + Math.random() * 5000);
      })();
    }
    return li;
  }

  function render(data) {
    var cats = (data && data.cats) || [];
    list.replaceChildren();
    cats.forEach(function (c, i) { list.append(makeCat(c, i)); });
  }

  // Room backdrop art, once it exists.
  if (floor) {
    var room = new Image();
    room.onload = function () { floor.style.setProperty("--room", "url('" + room.src + "')"); floor.classList.add("has-room"); };
    room.src = BASE + "assets/cat-room.jpg";
  }

  fetch(BASE + "cats.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(function (err) {
      console.error("[flashtown] cats.json didn't load", err);
      list.innerHTML = '<li class="bk-note">The cats are napping. Refresh and they\u2019ll come out.</li>';
    });
})();
