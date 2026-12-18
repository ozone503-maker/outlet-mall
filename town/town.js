/* Town rooms: picture slots. Each room shows his town-map building as a stand-in.
   Drop a photo into units/<room>/assets/ under the listed name and it covers the
   stand-in. No code change. */
(function () {
  "use strict";
  function boot() {
    document.querySelectorAll("[data-shot]").forEach(function (el) {
      var i = new Image();
      i.className = "slot__real"; i.alt = el.getAttribute("data-need") || ""; i.decoding = "async";
      i.onload = function () { el.appendChild(i); el.classList.add("slot--filled"); };
      i.src = el.getAttribute("data-shot");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
