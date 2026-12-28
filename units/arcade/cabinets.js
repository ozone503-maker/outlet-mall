/* The Arcade: modern cabinets and the slot machine wall.
   Everything on the floor is drawn from the two lists below, so adding a
   game later is one short entry. The games are not copied into the mall.
   Each cabinet loads its game from the game's own live address, and only
   after someone taps the screen, so the arcade's videos keep their
   bandwidth until then.

   Entry fields:
     id      short name, used for the cabinet's element id
     name    title on the marquee
     url     the live game address
     art     attract picture shown on the screen before play
     blurb   one or two lines under the cabinet
     accent  the cabinet's glow colour
     embed   true if the game may run inside the cabinet screen
     soon    true for an empty bay waiting for the next game */
(function () {
  "use strict";

  var MODERN = [
    { id: "monkey-jockey", name: "Monkey Jockey", url: "https://monkeyjockey.space/",
      art: "/units/arcade/assets/cabinets/monkey-jockey.jpg",
      blurb: "Digital rescue dog racing on a volcano. Pick a rescue dog and a rider and race 900 m down the lava trail.",
      accent: "#FF7A1A", embed: true },
    { id: "fish-hawaii", name: "Fish Hawai\u02BBi", url: "https://www.fishhawaii.space/",
      art: "/units/arcade/assets/cabinets/fish-hawaii.jpg",
      blurb: "Fish the real cliffs of Hawai\u02BBi Island. Cast from the ledge at Ka Lae, set the hook and fight the fish in.",
      accent: "#1EC8FF", embed: true },
    { id: "fly-hawaii", name: "Fly Hawai\u02BBi", url: "https://www.flyhawaii.space/",
      art: "/units/arcade/assets/cabinets/fly-hawaii.jpg",
      blurb: "Fly a saucer over the real Big Island and make deliveries for local businesses.",
      accent: "#3DDCFF", embed: true },
    { soon: true, accent: "#B57BFF" },
    { soon: true, accent: "#C8FF3D" }
  ];

  var SLOTS = [
    { id: "kudoken-reels", name: "Kudoken Reels", url: "https://reel-engine-rho.vercel.app/spin_to_win/",
      art: "/units/arcade/assets/cabinets/kudoken-reels.jpg",
      blurb: "Fruity Puppy spin to win. Every spin is free.",
      accent: "#FF4FB8", embed: true },
    { id: "kudoken-shinobi", name: "Kudoken Shinobi", url: "https://reel-engine-rho.vercel.app/spin_to_win/?theme=shinobi",
      art: "/units/arcade/assets/cabinets/kudoken-shinobi.jpg",
      blurb: "The shinobi reels, with Ipo as the wild card.",
      accent: "#35B6FF", embed: true },
    { soon: true, accent: "#FFC94A" },
    { soon: true, accent: "#FFC94A" }
  ];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  /* Quiet the room while a game is running, the same way the old reels
     cabinet did. The arcade's sound button still brings the room back. */
  function quietRoom() {
    ["tone", "game"].forEach(function (id) {
      var a = document.getElementById(id);
      if (a) { a.volume = 0; a.pause(); }
    });
  }

  function fullLink(c, cls) {
    var a = el("a", cls, "Play full screen");
    a.href = c.url; a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", "Play " + c.name + " full screen");
    return a;
  }

  function cabinet(c, kind) {
    var slot = kind === "slot";
    var cab = el("article", "mcab " + (slot ? "mcab--slot" : "mcab--modern") + (c.soon ? " mcab--soon" : ""));
    cab.style.setProperty("--accent", c.accent || "#22D3EE");
    if (c.id) cab.id = "cab-" + c.id;

    var info = el("div", "mcab__info");
    var marquee = el("div", "mcab__marquee");
    marquee.appendChild(el("span", "mcab__name", c.soon ? "Coming soon" : c.name));
    cab.appendChild(marquee);

    var bezel = el("div", "mcab__bezel");
    var screen = el("div", "mcab__screen");
    bezel.appendChild(screen);
    cab.appendChild(bezel);

    if (c.soon) {
      var dark = el("div", "mcab__dark");
      dark.appendChild(el("span", "mcab__darklamp"));
      dark.appendChild(el("span", "mcab__darktext", "Next " + (slot ? "slot" : "cabinet") + " arriving soon"));
      screen.appendChild(dark);
    } else {
      var face = el(c.embed ? "button" : "a", "mcab__face");
      if (c.embed) {
        face.type = "button";
        face.setAttribute("aria-label", "Play " + c.name + " here in the cabinet");
      } else {
        face.href = c.url; face.target = "_blank"; face.rel = "noopener";
        face.setAttribute("aria-label", "Play " + c.name + " full screen");
      }
      var img = el("img", "mcab__art");
      img.src = c.art; img.alt = c.name + " title screen";
      img.loading = "lazy"; img.decoding = "async";
      face.appendChild(img);
      face.appendChild(el("span", "mcab__go", c.embed ? "Tap to play" : "Play full screen"));
      screen.appendChild(face);

      if (c.embed) face.addEventListener("click", function () {
        if (screen.querySelector("iframe")) return;
        var f = document.createElement("iframe");
        f.src = c.url;
        f.title = c.name;
        f.allow = "autoplay; fullscreen; gamepad";
        f.setAttribute("allowfullscreen", "");
        screen.appendChild(f);
        screen.classList.add("is-on");
        cab.classList.add("is-playing");
        quietRoom();

        // Phones: a button to turn the cabinet screen into a wide view.
        if (!slot) {
          var wide = el("button", "mcab__wide", "Play wide");
          wide.type = "button";
          var close = el("button", "mcab__close", "\u00d7");
          close.type = "button";
          close.setAttribute("aria-label", "Leave wide view");
          cab.appendChild(close);
          info.insertBefore(wide, info.querySelector(".mcab__full"));
          wide.addEventListener("click", function () {
            cab.classList.add("is-wide");
            document.body.classList.add("cab-wide-open");
          });
          close.addEventListener("click", function () {
            cab.classList.remove("is-wide");
            document.body.classList.remove("cab-wide-open");
          });
        }
      });
    }

    var deck = el("div", "mcab__deck");
    deck.setAttribute("aria-hidden", "true");
    if (slot) {
      deck.appendChild(el("span", "mcab__slotbtn"));
      deck.appendChild(el("span", "mcab__tray"));
    } else {
      deck.appendChild(el("span", "mcab__stick"));
      var btns = el("span", "mcab__btns");
      for (var i = 0; i < 4; i++) btns.appendChild(el("i"));
      deck.appendChild(btns);
    }
    cab.appendChild(deck);
    cab.appendChild(el("div", "mcab__base"));

    if (!c.soon) {
      if (c.blurb) info.appendChild(el("p", "mcab__blurb", c.blurb));
      info.appendChild(fullLink(c, "mcab__full"));
    }
    cab.appendChild(info);
    return cab;
  }

  function fill(hostId, list, kind) {
    var host = document.getElementById(hostId);
    if (!host) return;
    list.forEach(function (c) { host.appendChild(cabinet(c, kind)); });
  }

  function boot() {
    fill("modern-cabs", MODERN, "modern");
    fill("slot-wall", SLOTS, "slot");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
