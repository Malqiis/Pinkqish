/* Software filter + "which tool should I start with" picker */
(function () {
  "use strict";
  var T = [
    { n: "Krita", i: "🎨", price: "free", lvl: "beginner", os: "Windows · macOS · Linux", d: "A full painting program with a friendly built-in frame-by-frame timeline. Perfect first pick.", url: "https://krita.org" },
    { n: "Pencil2D", i: "✏️", price: "free", lvl: "beginner", os: "Windows · macOS · Linux", d: "Tiny, simple and made for hand-drawn animation. Opens in seconds on old laptops.", url: "https://www.pencil2d.org" },
    { n: "OpenToonz", i: "🍩", price: "free", lvl: "pro", os: "Windows · macOS", d: "The open-source cousin of the software used by Studio Ghibli. Powerful but has a learning curve.", url: "https://opentoonz.github.io" },
    { n: "Synfig Studio", i: "🦴", price: "free", lvl: "intermediate", os: "Windows · macOS · Linux", d: "Vector and bone-based animation. Great for cut-out and tweening styles.", url: "https://www.synfig.org" },
    { n: "Blender (Grease Pencil)", i: "🧊", price: "free", lvl: "intermediate", os: "Windows · macOS · Linux", d: "Draw 2D lines in a 3D space. Brilliant for mixing 2D and 3D looks.", url: "https://www.blender.org" },
    { n: "Procreate Dreams", i: "🍎", price: "paid", lvl: "beginner", os: "iPad", d: "Draw and animate with Apple Pencil on a tablet-first timeline.", url: "https://procreate.com/dreams" },
    { n: "Adobe Animate", i: "🅰️", price: "paid", lvl: "intermediate", os: "Windows · macOS", d: "Industry standard for web, cartoon and interactive animation. Subscription based.", url: "https://www.adobe.com/products/animate.html" },
    { n: "Toon Boom Harmony", i: "🎬", price: "paid", lvl: "pro", os: "Windows · macOS", d: "Used by major TV studios. Deep rigging, effects and compositing tools.", url: "https://www.toonboom.com" },
    { n: "Clip Studio Paint EX", i: "🖋️", price: "paid", lvl: "beginner", os: "Windows · macOS · iPad", d: "Loved by manga and anime artists for amazing brushes and a good timeline.", url: "https://www.clipstudio.net" }
  ];
  var grid = document.getElementById("toolGrid"), count = document.getElementById("toolCount");
  var buttons = document.querySelectorAll(".chip[data-filter]");
  if (!grid) return;

  function render(filter) {
    var list = T.filter(function (t) {
      return filter === "all" || t.price === filter || (filter === "beginner" && t.lvl === "beginner");
    });
    grid.innerHTML = "";
    list.forEach(function (t, i) {
      var c = document.createElement("article");
      c.className = "card tool-card";
      c.style.animationDelay = i * 50 + "ms";
      c.innerHTML =
        '<h3><span class="logo" aria-hidden="true">' + t.i + '</span>' + t.n + '</h3>' +
        '<ul class="tags"><li class="tag ' + t.price + '">' + (t.price === "free" ? "Free" : "Paid") + '</li><li class="tag">' + t.lvl + '</li></ul>' +
        '<p>' + t.d + '</p>' +
        '<p class="meta"><strong>Works on:</strong> ' + t.os + '</p>' +
        '<a class="btn btn-ghost small" href="' + t.url + '" target="_blank" rel="noopener">Visit website<span class="sr-only"> for ' + t.n + ' (opens in new tab)</span> ↗</a>';
      grid.appendChild(c);
    });
    count.textContent = "Showing " + list.length + " of " + T.length + " programs";
  }
  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      buttons.forEach(function (x) { x.classList.remove("is-active"); x.setAttribute("aria-pressed", "false"); });
      b.classList.add("is-active"); b.setAttribute("aria-pressed", "true");
      render(b.dataset.filter);
    });
  });
  render("all");

  /* ---- picker ---- */
  var qEl = document.getElementById("pickerQ"), opts = document.getElementById("pickerOpts"),
      res = document.getElementById("pickerResult"), reset = document.getElementById("pickerReset");
  var steps = [
    { q: "What's your budget?", o: [["Free only 💸", "free"], ["I can pay 💳", "paid"]] },
    { q: "What do you have to draw with?", o: [["Computer + mouse 🖱️", "pc"], ["Drawing tablet / iPad ✍️", "tablet"]] }
  ];
  var ans = [], step = 0;
  var results = {
    "free-pc": "Start with <strong>Pencil2D</strong> (simplest) or <strong>Krita</strong> (prettier, more features).",
    "free-tablet": "Go with <strong>Krita</strong>. Its brushes feel great with a pen tablet, and it's free.",
    "paid-pc": "Try <strong>Adobe Animate</strong> or <strong>Clip Studio Paint EX</strong>. Both have free trials.",
    "paid-tablet": "<strong>Procreate Dreams</strong> on iPad is the smoothest pen-first experience."
  };
  function ask() {
    res.classList.remove("show"); res.innerHTML = ""; reset.hidden = true;
    var s = steps[step]; qEl.textContent = s.q; opts.innerHTML = "";
    s.o.forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "btn btn-ghost small"; b.textContent = o[0];
      b.addEventListener("click", function () {
        ans.push(o[1]); step++;
        if (step < steps.length) ask(); else done();
      });
      opts.appendChild(b);
    });
  }
  function done() {
    qEl.textContent = "Your match:"; opts.innerHTML = "";
    res.innerHTML = results[ans.join("-")] || "";
    res.classList.add("show"); reset.hidden = false;
  }
  reset.addEventListener("click", function () { ans = []; step = 0; ask(); });
  ask();
})();
