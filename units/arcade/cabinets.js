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
     art     picture shown on the screen before play (the game's logo)
     blurb   one or two lines under the cabinet
     accent  the cabinet's glow colour
     embed   true if the game may run inside the cabinet screen
     soon    true for a game that is not finished, or an empty bay
     logo    true when art is the game's own logo (shown whole, not cropped)
     fill    true when a logo has its own full background and may fill the screen */
(function () {
  "use strict";

  var LOGO = "/units/arcade/assets/logos/";

  var MODERN = [
    { id: "monkey-jockey", name: "Monkey Jockey", url: "https://monkeyjockey.space/",
      art: LOGO + "monkey-jockey.webp", logo: true,
      blurb: "Digital rescue dog racing on a volcano. Pick a rescue dog and a rider and race 900 m down the lava trail.",
      accent: "#FF7A1A", embed: true },
    { id: "fish-hawaii", name: "Fish Hawai\u02BBi", url: "https://www.fishhawaii.space/",
      art: LOGO + "fish-hawaii.webp", logo: true,
      blurb: "Fish the real cliffs of Hawai\u02BBi Island. Cast from the ledge at Ka Lae, set the hook and fight the fish in.",
      accent: "#1EC8FF", embed: true },
    { id: "fly-hawaii", name: "Fly Hawai\u02BBi", url: "https://www.flyhawaii.space/",
      art: LOGO + "fly-hawaii.webp", logo: true, fill: true,
      blurb: "Fly a saucer over the real Big Island and make deliveries for local businesses.",
      accent: "#3DDCFF", embed: true },
    { id: "cliff-jumpah", name: "Big Ass Cliff Jumpah", url: "https://www.jumphawaii.space/",
      art: LOGO + "big-ass-cliff-jumpah.webp", logo: true, fill: true,
      blurb: "Cliff jumping on the Big Island. Run, leap, flip and stick the landing.",
      accent: "#5BE37A", embed: true },
    { id: "night-driver", name: "Night Driver", url: "https://ozone503-maker.github.io/night-driver/",
      art: LOGO + "night-driver.webp",
      blurb: "Rebella Night Driver. Drive smooth through rain-slick Neon Bay in a black Escalade.",
      accent: "#FFB020", embed: true },
    { id: "jungle-runnahs", name: "Jungle Runnahs", art: LOGO + "jungle-runnahs.webp", logo: true,
      accent: "#7CDB3A", soon: true },
    { id: "ipos-big-trip", name: "Ipo's Big Trip", art: LOGO + "ipos-big-trip.webp", logo: true,
      accent: "#FF6FD8", soon: true },
    { id: "moon-tea-drip-drop", name: "Moon Tea Drip Drop", art: LOGO + "moon-tea-drip-drop.webp", logo: true,
      accent: "#4F8DFF", soon: true },
    { id: "fruity-puppy-racing", name: "Fruity Puppy Racing", art: LOGO + "fruity-puppy-racing.webp", logo: true,
      accent: "#FF4FA3", soon: true },
    { id: "kudoken-contraption", name: "Kudoken Contraption", art: LOGO + "kudoken-contraption.webp", logo: true,
      accent: "#3D8BFF", soon: true },
    { id: "brobots-vs-humans-vs-aliens", name: "Brobots vs Humans vs Aliens", art: LOGO + "brobots-vs-humans-vs-aliens.webp", logo: true,
      accent: "#FFD23D", soon: true }
  ];

  var SLOTS = [
    { id: "kudoken-reels", name: "Kudoken Reels", url: "https://reel-engine-rho.vercel.app/spin_to_win/",
      art: LOGO + "kudoken-reels.webp", logo: true,
      blurb: "Fruity Puppy spin to win. Every spin is free.",
      accent: "#FF4FB8", embed: true },
    { id: "kudoken-shinobi", name: "Kudoken Shinobi", url: "https://reel-engine-rho.vercel.app/spin_to_win/?theme=shinobi",
      art: LOGO + "kudoken-shinobi.webp", logo: true,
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

  function fullLink(c, cls) {
    var a = el("a", cls, "Play full screen");
    a.href = c.url; a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", "Play " + c.name + " full screen");
    return a;
  }

  function cabinet(c, kind) {
    var slot = kind === "slot";
    var logoSoon = c.soon && !!c.art;
    var cab = el("article", "mcab " + (slot ? "mcab--slot" : "mcab--modern") +
      (c.soon && !logoSoon ? " mcab--soon" : "") + (logoSoon ? " mcab--logo-soon" : ""));
    cab.style.setProperty("--accent", c.accent || "#22D3EE");
    if (c.id) cab.id = "cab-" + c.id;

    var info = el("div", "mcab__info");
    var marquee = el("div", "mcab__marquee");
    marquee.appendChild(el("span", "mcab__name", c.soon && !logoSoon ? "Coming soon" : c.name));
    cab.appendChild(marquee);

    var bezel = el("div", "mcab__bezel");
    var screen = el("div", "mcab__screen");
    bezel.appendChild(screen);
    cab.appendChild(bezel);

    if (c.soon && !logoSoon) {
      var dark = el("div", "mcab__dark");
      dark.appendChild(el("span", "mcab__darklamp"));
      dark.appendChild(el("span", "mcab__darktext", "Next " + (slot ? "slot" : "cabinet") + " arriving soon"));
      screen.appendChild(dark);
    } else if (logoSoon) {
      /* an unfinished game: its real logo, dimmed, with a bold Coming soon badge */
      var plate = el("div", "mcab__plate");
      var limg = el("img", "mcab__art mcab__art--logo");
      limg.src = c.art; limg.alt = c.name + " logo";
      limg.loading = "lazy"; limg.decoding = "async";
      plate.appendChild(limg);
      plate.appendChild(el("span", "mcab__soon", "Coming soon"));
      screen.appendChild(plate);
    } else {
      var face = el(c.embed ? "button" : "a", "mcab__face" + (c.logo ? " mcab__face--logo" : ""));
      if (c.embed) {
        face.type = "button";
        face.setAttribute("aria-label", "Play " + c.name + " here in the cabinet");
      } else {
        face.href = c.url; face.target = "_blank"; face.rel = "noopener";
        face.setAttribute("aria-label", "Play " + c.name + " full screen");
      }
      var img = el("img", "mcab__art" + (c.logo ? " mcab__art--logo" : "") + (c.fill ? " mcab__art--fill" : ""));
      img.src = c.art; img.alt = c.name + (c.logo ? " logo" : " title screen");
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
