/* Kudoken Reels cabinet in the Arcade.
   Plays the live Fruity Puppy reel game (repo ozone503-maker/reel-engine)
   right here on the arcade floor, inside a cabinet frame.

   The game itself is not copied into the mall. It loads from its own live
   build, so every change shipped to reel-engine shows up here with no mall
   change. Change GAME_URL and the cabinet and the full-screen link follow. */
(function () {
  "use strict";

  var GAME_URL = "https://reel-engine-rho.vercel.app/spin_to_win/";

  // Cabinet face art, straight from the game's own build.
  var FACE = ["kdu", "jar", "ipo"];

  function boot() {
    var cab  = document.getElementById("reels-screen");
    var face = document.getElementById("reels-face");
    var full = document.getElementById("reels-full");
    if (!cab || !face) return;

    if (full) { full.href = GAME_URL; full.target = "_blank"; full.rel = "noopener"; }

    var row = document.getElementById("reels-row");
    if (row) FACE.forEach(function (id) {
      var i = new Image();
      i.alt = ""; i.decoding = "async"; i.loading = "lazy";
      i.onerror = function () { i.remove(); };
      i.src = GAME_URL + "assets/symbols-white/" + id + ".jpg";
      row.appendChild(i);
    });

    // Load the game only when someone steps up and plays, so the arcade's
    // own videos keep their bandwidth until then.
    function play() {
      if (cab.querySelector("iframe")) return;
      var f = document.createElement("iframe");
      f.src = GAME_URL;
      f.title = "Kudoken Reels";
      f.allow = "autoplay; fullscreen";
      f.setAttribute("allowfullscreen", "");
      cab.appendChild(f);
      cab.classList.add("is-on");

      // The game brings its own music; quiet the room so they don't fight.
      // The arcade's sound button still brings the room back.
      ["tone", "game"].forEach(function (id) {
        var a = document.getElementById(id);
        if (a) { a.volume = 0; a.pause(); }
      });
    }

    face.addEventListener("click", play);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
