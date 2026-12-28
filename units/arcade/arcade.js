/* The Arcade: keeps the room videos (the entrance, the claw machine and the
   claw close-up) playing while they are on screen. The videos are written
   straight into index.html, muted, looping and inline, so they can start on
   their own on phones and computers. This script only nudges them along. */
(function () {
  "use strict";

  var videos = Array.prototype.slice.call(document.querySelectorAll(".mov video"));

  function show(v) {
    if (v.readyState >= 2) v.classList.add("on");
  }

  function play(v) {
    v.muted = true;
    v.defaultMuted = true;
    var p = v.play();
    if (p && p.then) p.then(function () { v.classList.add("on"); }).catch(function () {});
    else v.classList.add("on");
  }

  videos.forEach(function (v) {
    ["loadeddata", "canplay", "playing"].forEach(function (ev) {
      v.addEventListener(ev, function () { show(v); });
    });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) play(v);
          else v.pause();
        });
      }, { threshold: 0.15 }).observe(v);
    } else {
      play(v);
    }
  });

  /* If a phone held autoplay back, the first touch or click starts any
     visible video that is still paused. */
  function nudge() {
    videos.forEach(function (v) {
      var r = v.getBoundingClientRect();
      if (v.paused && r.bottom > 0 && r.top < window.innerHeight) play(v);
    });
  }
  ["touchstart", "click"].forEach(function (ev) {
    window.addEventListener(ev, nudge, { passive: true });
  });

  /* panels drift a little as you scroll */
  (function () {
    if (window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));
    if (!panels.length) return;
    var ticking = false;
    function drift() {
      var vh = window.innerHeight;
      panels.forEach(function (p) {
        var r = p.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var mid = (r.top + r.height / 2 - vh / 2) / vh;
        var m = p.querySelector(".mov");
        if (m) m.style.transform = "scale(1.06) translateY(" + (mid * -18).toFixed(1) + "px)";
      });
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true; requestAnimationFrame(drift);
    }, { passive: true });
    drift();
  })();
})();
