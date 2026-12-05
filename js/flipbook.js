/* Onion-skin flipbook studio */
(function () {
  "use strict";
  var cv = document.getElementById("flipCanvas");
  if (!cv) return;
  var ctx = cv.getContext("2d");
  var W = cv.width, H = cv.height, MAX = 24;
  var frames = [], cur = 0, tool = "pen", color = "#4a1635", size = 6, drawing = false, last = null;
  var timer = null, playing = false;

  var strip = document.getElementById("frameStrip"), label = document.getElementById("frameLabel");
  var onion = document.getElementById("onion"), fpsEl = document.getElementById("fps"), fpsOut = document.getElementById("outFps");
  var brushEl = document.getElementById("brush"), brushOut = document.getElementById("outBrush"), playBtn = document.getElementById("playBtn");

  function newFrame() {
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    return c;
  }
  frames.push(newFrame());

  function render(forPlay) {
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
    /* faint guide */
    if (!forPlay) {
      ctx.strokeStyle = "#ffe3ef"; ctx.lineWidth = 1;
      for (var x = 40; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (var y = 40; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      if (onion.checked && cur > 0) {
        ctx.globalAlpha = 0.3; ctx.drawImage(frames[cur - 1], 0, 0); ctx.globalAlpha = 1;
      }
    }
    ctx.drawImage(frames[cur], 0, 0);
  }

  function thumbs() {
    strip.innerHTML = "";
    frames.forEach(function (f, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "thumb";
      b.setAttribute("aria-label", "Go to frame " + (i + 1));
      b.setAttribute("aria-current", String(i === cur));
      var t = document.createElement("canvas"); t.width = 148; t.height = 104;
      var tc = t.getContext("2d"); tc.fillStyle = "#fff"; tc.fillRect(0, 0, 148, 104); tc.drawImage(f, 0, 0, 148, 104);
      b.appendChild(t);
      var n = document.createElement("span"); n.className = "tn"; n.textContent = i + 1; b.appendChild(n);
      b.addEventListener("click", function () { stop(); go(i); });
      strip.appendChild(b);
    });
    label.textContent = "Frame " + (cur + 1) + " / " + frames.length;
  }
  function go(i) { cur = (i + frames.length) % frames.length; render(playing); thumbs(); }

  /* drawing */
  function pos(e) {
    var r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }
  function stroke(a, b) {
    var f = frames[cur].getContext("2d");
    f.lineCap = "round"; f.lineJoin = "round"; f.lineWidth = size;
    f.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
    f.strokeStyle = color;
    f.beginPath(); f.moveTo(a.x, a.y); f.lineTo(b.x + 0.01, b.y + 0.01); f.stroke();
    f.globalCompositeOperation = "source-over";
  }
  cv.addEventListener("pointerdown", function (e) {
    if (playing) stop();
    drawing = true; cv.setPointerCapture(e.pointerId);
    last = pos(e); stroke(last, last); render();
  });
  cv.addEventListener("pointermove", function (e) {
    if (!drawing) return;
    var p = pos(e); stroke(last, p); last = p; render();
  });
  function end() { if (drawing) { drawing = false; thumbs(); } }
  cv.addEventListener("pointerup", end);
  cv.addEventListener("pointercancel", end);

  /* tools */
  document.querySelectorAll(".tool").forEach(function (b) {
    b.addEventListener("click", function () {
      tool = b.dataset.tool;
      document.querySelectorAll(".tool").forEach(function (x) { var on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-pressed", String(on)); });
    });
  });
  document.querySelectorAll(".swatch").forEach(function (b) {
    b.addEventListener("click", function () {
      color = b.dataset.color; tool = "pen";
      document.querySelectorAll(".tool").forEach(function (x) { var on = x.dataset.tool === "pen"; x.classList.toggle("is-active", on); x.setAttribute("aria-pressed", String(on)); });
      document.querySelectorAll(".swatch").forEach(function (x) { var on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-pressed", String(on)); });
    });
  });
  brushEl.addEventListener("input", function () { size = +brushEl.value; brushOut.textContent = size; });
  onion.addEventListener("change", function () { render(playing); });

  /* frame actions */
  document.getElementById("addFrame").addEventListener("click", function () {
    stop(); if (frames.length >= MAX) { label.textContent = "Maximum " + MAX + " frames"; return; }
    frames.splice(cur + 1, 0, newFrame()); go(cur + 1);
  });
  document.getElementById("dupFrame").addEventListener("click", function () {
    stop(); if (frames.length >= MAX) return;
    var c = newFrame(); c.getContext("2d").drawImage(frames[cur], 0, 0);
    frames.splice(cur + 1, 0, c); go(cur + 1);
  });
  document.getElementById("clearFrame").addEventListener("click", function () {
    stop(); frames[cur].getContext("2d").clearRect(0, 0, W, H); render(); thumbs();
  });
  document.getElementById("delFrame").addEventListener("click", function () {
    stop();
    if (frames.length === 1) { frames[0].getContext("2d").clearRect(0, 0, W, H); render(); thumbs(); return; }
    frames.splice(cur, 1); go(Math.min(cur, frames.length - 1));
  });
  document.getElementById("prevFrame").addEventListener("click", function () { stop(); go(cur - 1); });
  document.getElementById("nextFrame").addEventListener("click", function () { stop(); go(cur + 1); });

  /* playback */
  function tick() {
    cur = (cur + 1) % frames.length; render(true);
    label.textContent = "▶ Frame " + (cur + 1) + " / " + frames.length;
    [].forEach.call(strip.children, function (t, i) { t.setAttribute("aria-current", String(i === cur)); });
  }
  function start() {
    if (frames.length < 2) { label.textContent = "Add at least 2 frames first!"; return; }
    playing = true; playBtn.textContent = "⏸ Stop"; render(true);
    timer = setInterval(tick, 1000 / +fpsEl.value);
  }
  function stop() {
    if (!playing) return;
    playing = false; clearInterval(timer); playBtn.textContent = "▶ Play"; render(); thumbs();
  }
  playBtn.addEventListener("click", function () { playing ? stop() : start(); });
  fpsEl.addEventListener("input", function () {
    fpsOut.textContent = fpsEl.value + " fps";
    if (playing) { clearInterval(timer); timer = setInterval(tick, 1000 / +fpsEl.value); }
  });

  document.getElementById("savePng").addEventListener("click", function () {
    var o = document.createElement("canvas"); o.width = W; o.height = H;
    var oc = o.getContext("2d"); oc.fillStyle = "#fff"; oc.fillRect(0, 0, W, H); oc.drawImage(frames[cur], 0, 0);
    var a = document.createElement("a"); a.download = "frame-" + (cur + 1) + ".png"; a.href = o.toDataURL("image/png"); a.click();
  });

  /* keyboard: [ and ] for prev/next frame when canvas focused area */
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input, textarea")) return;
    if (e.key === "[") { stop(); go(cur - 1); }
    if (e.key === "]") { stop(); go(cur + 1); }
  });

  render(); thumbs();
})();
