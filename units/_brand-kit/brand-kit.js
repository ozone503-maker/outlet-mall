/* The Fruity Puppy wing: shared behaviour for brand stores and merch stores.
   - A photo that can't load turns into a painted card naming the photo.
   - The hero video fades in over its poster once it can play; if it can't,
     the poster (or the painting) stays.
   - Sections ease in as you scroll. */
(function () {
  "use strict";

  function fileName(src) {
    try { return decodeURIComponent(new URL(src, location.href).pathname.split("/").pop()); }
    catch (e) { return src; }
  }

  function paint(img) {
    if (img.dataset.painted) return;
    img.dataset.painted = "1";
    var ph = document.createElement("div");
    ph.className = "ph";
    ph.setAttribute("role", "img");
    ph.setAttribute("aria-label", img.alt || "Photo coming");
    var b = document.createElement("b");
    b.textContent = img.dataset.label || img.alt || "Photo goes here";
    var s = document.createElement("small");
    s.textContent = fileName(img.currentSrc || img.src);
    ph.append(b, s);
    img.replaceWith(ph);
  }
  window.bkPaint = paint;

  function watchImages(root) {
    (root || document).querySelectorAll("img[data-fallback]").forEach(function (img) {
      var fix = img.dataset.fallback === "hide" ? function () { img.remove(); } : function () { paint(img); };
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) fix();
      else img.addEventListener("error", fix, { once: true });
    });
  }
  window.bkWatchImages = watchImages;

  function hero() {
    var v = document.querySelector(".bk-hero__media video");
    if (!v) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { v.remove(); return; }
    v.addEventListener("playing", function () { v.classList.add("on"); }, { once: true });
    v.addEventListener("error", function () { v.remove(); }, { once: true });
    var src = v.querySelector("source");
    if (src) src.addEventListener("error", function () { v.remove(); }, { once: true });
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }

  function reveal() {
    var els = document.querySelectorAll(".bk-sec:not([data-live]),.bk-two");
    if (!("IntersectionObserver" in window) || !els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.06 });
    els.forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }
  window.bkReveal = reveal;

  function boot() { watchImages(); hero(); reveal(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
