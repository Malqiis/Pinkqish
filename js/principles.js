/* 12 principles infographic + bouncing ball lab */
(function () {
  "use strict";
  var P = [
    { e: "🏀", n: "Squash & Stretch", d: "Objects flatten when they hit something and elongate when they speed up. It gives weight and flexibility. Keep the volume the same: if it gets wider, it gets shorter.", ex: "A ball stretching as it falls, then flattening on impact.", tip: "Even a stiff object like a door can get a subtle stretch.", demo: "squash" },
    { e: "🏋️", n: "Anticipation", d: "A small movement in the opposite direction prepares the viewer for the main action. It tells the audience what's about to happen.", ex: "A character crouches before jumping.", tip: "The bigger the action, the bigger the wind-up.", demo: "antic" },
    { e: "🎬", n: "Staging", d: "Present each idea so it is unmistakably clear. Use silhouette, framing and contrast so the eye goes where you want.", ex: "A clear silhouette: you can tell what the pose is even if it's filled in black.", tip: "Only one important thing should happen at a time.", demo: "appeal" },
    { e: "✏️", n: "Straight Ahead & Pose to Pose", d: "Straight ahead means drawing frame 1, 2, 3 in order, which feels spontaneous. Pose to pose means planning key poses first, then filling in the gaps, which feels controlled.", ex: "Fire and smoke: straight ahead. Acting scene: pose to pose.", tip: "Many animators mix both.", demo: "time" },
    { e: "🎀", n: "Follow Through & Overlapping", d: "Loose parts, like hair, ears and capes, keep moving after the body stops, and they don't all move at the same time.", ex: "A ponytail swinging after the character halts.", tip: "Think of it as everything having a different weight.", demo: "follow" },
    { e: "🐢", n: "Slow In & Slow Out", d: "Movements start slowly, speed up in the middle and slow down at the end. Put more drawings near the start and end poses, fewer in the middle.", ex: "A pendulum slows at both ends of its swing.", tip: "Linear motion looks robotic. Add easing.", demo: "ease" },
    { e: "🌈", n: "Arcs", d: "Living things move in curved paths, not straight lines. Following an arc makes motion feel organic.", ex: "A head turning or an arm swinging traces a curve.", tip: "Draw the path of the arc lightly first.", demo: "arc" },
    { e: "🎧", n: "Secondary Action", d: "Small extra actions that support the main one and add personality, without stealing attention.", ex: "Whistling while walking.", tip: "If it distracts from the main action, remove it.", demo: "appeal" },
    { e: "⏱️", n: "Timing", d: "The number of frames an action takes controls its mood and weight. Fewer frames feel fast and light. More frames feel slow and heavy.", ex: "A slap takes 2 frames, a sigh takes 24.", tip: "Act it out with a stopwatch.", demo: "time" },
    { e: "💥", n: "Exaggeration", d: "Push poses, expressions and timing further than reality so they read clearly and feel fun. It's about clarity, not chaos.", ex: "Eyes popping out in surprise.", tip: "Push it until it's slightly too much, then back off a little.", demo: "exag" },
    { e: "📐", n: "Solid Drawing", d: "Draw forms with volume and weight in 3D space. Think about how shapes turn, even though the paper is flat.", ex: "A cube drawn from different angles still looks like the same cube.", tip: "Practice drawing simple boxes and spheres.", demo: "squash" },
    { e: "🌟", n: "Appeal", d: "Make characters and motion interesting to look at. Clear shapes, a likeable design and charisma all help.", ex: "Round, simple shapes read as friendly.", tip: "Appeal isn't just 'cute'. Villains need it too.", demo: "appeal" }
  ];

  var grid = document.getElementById("principleGrid");
  var detail = document.getElementById("principleDetail");
  if (grid && detail) {
    P.forEach(function (p, i) {
      var b = document.createElement("button");
      b.className = "p-tile"; b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", "false");
      b.setAttribute("aria-controls", "principleDetail");
      b.id = "ptab" + i;
      b.innerHTML = '<span class="no">' + (i + 1) + '</span><span class="em" aria-hidden="true">' + p.e + '</span><span>' + p.n + '</span>';
      b.addEventListener("click", function () { show(i, false); });
      b.addEventListener("keydown", function (ev) {
        var k = ev.key, n = i;
        if (k === "ArrowRight" || k === "ArrowDown") n = (i + 1) % P.length;
        else if (k === "ArrowLeft" || k === "ArrowUp") n = (i - 1 + P.length) % P.length;
        else return;
        ev.preventDefault(); show(n, true);
      });
      grid.appendChild(b);
    });
    detail.setAttribute("role", "tabpanel");

    function show(i, focus) {
      var p = P[i];
      grid.querySelectorAll(".p-tile").forEach(function (t, j) {
        t.setAttribute("aria-selected", String(j === i));
        t.tabIndex = j === i ? 0 : -1;
      });
      detail.setAttribute("aria-labelledby", "ptab" + i);
      detail.innerHTML =
        '<span class="big" aria-hidden="true">' + p.e + '</span>' +
        '<p class="num">Principle ' + (i + 1) + ' of 12</p>' +
        '<h3>' + p.n + '</h3>' +
        '<div class="demo" aria-hidden="true"><span class="dot ' + p.demo + '"></span></div>' +
        '<p>' + p.d + '</p>' +
        '<p class="example"><strong>Example:</strong> ' + p.ex + '</p>' +
        '<p class="trytip"><strong>Pro tip:</strong> ' + p.tip + '</p>';
      if (focus) grid.children[i].focus();
    }
    show(0, false);
  }

  /* ---------- bouncing ball lab ---------- */
  var cv = document.getElementById("ballCanvas");
  if (!cv) return;
  var ctx = cv.getContext("2d");
  var W = cv.width, H = cv.height, groundY = H - 50;
  var squashEl = document.getElementById("squash"), speedEl = document.getElementById("speed"), heightEl = document.getElementById("height");
  var oS = document.getElementById("outSquash"), oV = document.getElementById("outSpeed"), oH = document.getElementById("outHeight");
  var playBtn = document.getElementById("ballPlay"), resetBtn = document.getElementById("ballReset");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var playing = !reduce, phase = 0, last = 0;

  function ease() { return document.querySelector('input[name="ease"]:checked').value; }
  function labels() {
    oS.textContent = squashEl.value + "%";
    oV.textContent = (speedEl.value / 10).toFixed(1) + "×";
    oH.textContent = heightEl.value + "%";
  }
  [squashEl, speedEl, heightEl].forEach(function (el) { el.addEventListener("input", function () { labels(); if (!playing) draw(); }); });
  document.querySelectorAll('input[name="ease"]').forEach(function (r) { r.addEventListener("change", function () { if (!playing) draw(); }); });

  function setPlaying(v) {
    playing = v;
    playBtn.textContent = v ? "⏸ Pause" : "▶ Play";
    playBtn.setAttribute("aria-pressed", String(v));
    if (v) { last = 0; requestAnimationFrame(loop); }
  }
  playBtn.addEventListener("click", function () { setPlaying(!playing); });
  resetBtn.addEventListener("click", function () {
    squashEl.value = 60; speedEl.value = 10; heightEl.value = 70;
    document.querySelector('input[name="ease"][value="ease"]').checked = true;
    phase = 0; labels(); draw();
  });

  function loop(t) {
    if (!playing) return;
    if (last) phase = (phase + (t - last) / 1000 * (speedEl.value / 10) * 0.7) % 1;
    last = t; draw(); requestAnimationFrame(loop);
  }

  function draw() {
    var amt = squashEl.value / 100, r = 38;
    var maxH = (groundY - r - 20) * (heightEl.value / 100);
    var p = phase, h, v;
    if (ease() === "ease") { h = 4 * p * (1 - p); v = Math.abs(1 - 2 * p); }
    else { h = 1 - Math.abs(1 - 2 * p); v = 1; }
    var y = groundY - r - h * maxH;
    var nearGround = Math.max(0, 1 - Math.min(p, 1 - p) / 0.09);
    var stretch = amt * v * 0.35 * (1 - nearGround);
    var squash = amt * 0.55 * nearGround;
    var sx = 1 - stretch * 0.5 + squash, sy = 1 + stretch - squash;
    var cy = y + r * (1 - sy);       /* keep bottom touching ground */

    ctx.clearRect(0, 0, W, H);
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#fff7fb"); g.addColorStop(1, "#ffd9ea");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    /* ground */
    ctx.fillStyle = "#ff9fc9"; ctx.fillRect(0, groundY, W, H - groundY);
    ctx.fillStyle = "#ff6fb0"; ctx.fillRect(0, groundY, W, 6);
    /* shadow */
    var sh = 1 - h * 0.6;
    ctx.fillStyle = "rgba(74,22,53," + (0.22 * sh) + ")";
    ctx.beginPath(); ctx.ellipse(W / 2, groundY + 14, r * 1.3 * sh * (1 + squash), 8 * sh, 0, 0, Math.PI * 2); ctx.fill();
    /* ball */
    ctx.save(); ctx.translate(W / 2, cy); ctx.scale(sx, sy);
    var bg = ctx.createRadialGradient(-r * .35, -r * .35, 4, 0, 0, r * 1.1);
    bg.addColorStop(0, "#ffd3e8"); bg.addColorStop(.5, "#ff6fb0"); bg.addColorStop(1, "#c81e78");
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(-r * .35, -r * .38, r * .17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4a1635";
    ctx.beginPath(); ctx.arc(-r * .3, -r * .02, 4.5, 0, 7); ctx.arc(r * .3, -r * .02, 4.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "#4a1635"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, r * .2, r * .22, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
    /* frame readout */
    ctx.fillStyle = "#7a3c5d"; ctx.font = "700 14px Nunito, sans-serif";
    ctx.fillText("frame " + (Math.floor(phase * 24) + 1) + " / 24", 14, 24);
  }

  labels(); draw();
  if (playing) requestAnimationFrame(loop); else setPlaying(false);
})();
