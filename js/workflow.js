/* Pipeline tabs + image slider */
(function () {
  "use strict";
  var S = [
    { e: "💡", n: "Idea & Script", t: "1–3 days", d: "Decide what happens and why. Keep your first project tiny, like a 5-second bounce or a blink.", l: ["Write one sentence describing the action", "Pick a clear emotion (happy? sneaky? sleepy?)", "Collect references: videos, photos, other animations"] },
    { e: "🗒️", n: "Storyboard", t: "1–2 days", d: "Thumbnail drawings that show the key moments, like a comic strip of your animation.", l: ["Draw rough boxes: beginning, middle, end", "Show camera angle and character pose", "Add notes for timing and sound"] },
    { e: "🎧", n: "Animatic", t: "½ day", d: "Storyboard panels timed to the soundtrack. Fix timing here, when changes are cheap.", l: ["Place panels on a timeline", "Hold each image for the right number of frames", "Cut anything that drags"] },
    { e: "🔑", n: "Keyframes", t: "2–4 days", d: "Draw the most important poses first, the extremes of each action.", l: ["Start with the first and last pose", "Add the 'breakdown' pose between them", "Check the arc of motion"] },
    { e: "🌀", n: "In-betweens", t: "3–7 days", d: "Fill the gaps between keys. This is where the motion becomes smooth.", l: ["Follow your arcs", "Use onion skin to compare neighbouring frames", "Add extra drawings near start and end for slow in/out"] },
    { e: "🖍️", n: "Clean-up & Colour", t: "3–6 days", d: "Trace clean final lines and fill with flat colour, then add shading and highlights.", l: ["Keep line thickness consistent", "Use a limited palette", "Colour on a separate layer"] },
    { e: "🎞️", n: "Compose & Export", t: "1–2 days", d: "Combine backgrounds, characters, effects and sound, then export your final file.", l: ["Add background and music", "Check the timing one last time", "Export MP4 for sharing or GIF for loops"] }
  ];
  var tabs = document.getElementById("pipeTabs"), panel = document.getElementById("pipePanel");
  if (tabs && panel) {
    S.forEach(function (s, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pipe-tab"; b.id = "pt" + i;
      b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "pipePanel");
      b.innerHTML = '<span class="n">' + (i + 1) + '</span>' + s.n;
      b.addEventListener("click", function () { show(i); });
      b.addEventListener("keydown", function (e) {
        var n = i;
        if (e.key === "ArrowRight") n = (i + 1) % S.length;
        else if (e.key === "ArrowLeft") n = (i - 1 + S.length) % S.length;
        else return;
        e.preventDefault(); show(n); tabs.children[n].focus();
      });
      tabs.appendChild(b);
    });
    function show(i) {
      var s = S[i];
      [].forEach.call(tabs.children, function (t, j) {
        t.setAttribute("aria-selected", String(i === j)); t.tabIndex = i === j ? 0 : -1;
      });
      panel.setAttribute("aria-labelledby", "pt" + i);
      panel.style.animation = "none"; void panel.offsetWidth; panel.style.animation = "";
      panel.innerHTML = '<div class="big" aria-hidden="true">' + s.e + '</div><div><h3>' + (i + 1) + '. ' + s.n +
        '</h3><p><span class="time">⏳ ' + s.t + ' for a short film</span></p><p>' + s.d + '</p><ul>' +
        s.l.map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ul></div>';
    }
    show(0);
  }

  /* slider */
  var sl = document.getElementById("slider");
  if (sl) {
    var slides = sl.querySelectorAll(".slide"), dots = sl.querySelector(".dots"), cur = 0;
    slides.forEach(function (_, i) {
      var d = document.createElement("button");
      d.type = "button"; d.setAttribute("aria-label", "Go to slide " + (i + 1));
      d.addEventListener("click", function () { go(i); });
      dots.appendChild(d);
    });
    function go(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, j) {
        s.hidden = j !== cur; s.classList.toggle("is-active", j === cur);
      });
      [].forEach.call(dots.children, function (d, j) { d.setAttribute("aria-current", String(j === cur)); });
    }
    sl.querySelector(".prev").addEventListener("click", function () { go(cur - 1); });
    sl.querySelector(".next").addEventListener("click", function () { go(cur + 1); });
    sl.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") go(cur - 1);
      if (e.key === "ArrowRight") go(cur + 1);
    });
    /* swipe */
    var x0 = null;
    sl.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    sl.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    go(0);
  }
})();
