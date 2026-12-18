/* Fly Hawaii Hangar. An exhibit room that opens onto the real Fly Hawaii game.
   Every picture is a slot: drop a file into assets/ under the listed name and it
   replaces the painted stand-in. No code change. */
(function () {
  "use strict";

  // The game's live address. Change it here and every launch button follows.
  var GAME_URL = "https://flyhawaii.space";

  var BAYS = [
    { file: "bay-free-flight.jpg", tag: "Mission",
      n: "Free flight", d: "Cruise the Big Island from coast to summit.",
      need: "The ship cruising over the island, wide shot" },
    { file: "bay-time-trial.jpg", tag: "Mission",
      n: "Time trial", d: "Race the clock around the island.",
      need: "A time trial run, clock on screen" },
    { file: "bay-defend.jpg", tag: "Mission",
      n: "Defend the island", d: "Mantis on the way. Square up and shoot straight ahead.",
      need: "Defend mode, mantis in the windshield" }
  ];

  var WINDOWS = [
    { file: "window-kilauea.jpg", tag: "Live cams",
      n: "K\u012Blauea web cams", d: "USGS cameras on the summit and rift zones.",
      u: "https://www.usgs.gov/volcanoes/kilauea/web-cams",
      need: "View out the left window: the volcano glowing" },
    { file: "window-maunakea.jpg", tag: "Live cams",
      n: "Maunakea summit", d: "CFHT cloud cams at the top of the mountain.",
      u: "https://www.cfht.hawaii.edu/en/gallery/cloudcams/",
      need: "View out the right window: summit domes above the clouds" },
    { file: "window-park.jpg", tag: "Outbound",
      n: "Hawai\u02BBi Volcanoes National Park", d: "The park's own site. Trails, closures, what's erupting.",
      u: "https://www.nps.gov/havo",
      need: "View down through the floor: the crater from above" }
  ];

  function src(f) { return "/units/fly-hawaii-hangar/assets/" + f; }

  // A picture slot. Painted stand-in first; the real file covers it once it loads.
  function slot(el, file, need, eager) {
    el.classList.add("slot");
    var tag = document.createElement("span");
    tag.className = "slot__tag";
    tag.innerHTML = "<b>Art goes here</b><i>" + file + "</i><em>" + (need || "") + "</em>";
    el.appendChild(tag);
    var i = new Image();
    i.alt = need || ""; i.decoding = "async"; i.loading = eager ? "eager" : "lazy";
    i.onload = function () { el.appendChild(i); el.classList.add("slot--filled"); };
    i.src = src(file);
  }

  function boot() {
    document.querySelectorAll("[data-game]").forEach(function (a) {
      a.href = GAME_URL; a.target = "_blank"; a.rel = "noopener";
    });

    var ap = document.getElementById("approach");
    if (ap) slot(ap, "storefront.jpg", "Hangar doors from the mall hallway, the ship's dome showing inside", true);

    document.querySelectorAll("[data-shot]").forEach(function (el) {
      slot(el, el.getAttribute("data-shot"), el.getAttribute("data-need"));
    });

    var bays = document.getElementById("bays");
    if (bays) BAYS.forEach(function (b) {
      var a = document.createElement("a");
      a.className = "bay"; a.href = GAME_URL; a.target = "_blank"; a.rel = "noopener";
      var pic = document.createElement("div"); pic.className = "bay__shot";
      a.appendChild(pic);
      var body = document.createElement("div"); body.className = "bay__body";
      body.innerHTML = "<em>" + b.tag + "</em><b>" + b.n + "</b><span>" + b.d + "</span>";
      a.appendChild(body);
      bays.appendChild(a);
      slot(pic, b.file, b.need);
    });

    var row = document.getElementById("windows-row");
    if (row) WINDOWS.forEach(function (w) {
      var a = document.createElement("a");
      a.className = "window"; a.href = w.u; a.target = "_blank"; a.rel = "noopener";
      var pic = document.createElement("div"); pic.className = "window__shot";
      a.appendChild(pic);
      var body = document.createElement("div"); body.className = "bay__body";
      body.innerHTML = "<em>" + w.tag + "</em><b>" + w.n + "</b><span>" + w.d + "</span>";
      a.appendChild(body);
      row.appendChild(a);
      slot(pic, w.file, w.need);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
