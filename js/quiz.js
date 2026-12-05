/* 8-question quiz with instant feedback */
(function () {
  "use strict";
  var Q = [
    { q: "How many frames per second is standard for film animation?", o: ["12", "24", "60", "100"], a: 1, why: "Film is typically 24 fps. Many animators draw on twos (12 drawings per second)." },
    { q: "Which principle makes a bouncing ball look soft and flexible?", o: ["Staging", "Arcs", "Squash & Stretch", "Appeal"], a: 2, why: "Squash & Stretch gives objects weight and elasticity." },
    { q: "A character crouches before jumping. Which principle is this?", o: ["Anticipation", "Timing", "Exaggeration", "Solid Drawing"], a: 0, why: "Anticipation is the wind-up that prepares the audience for the main action." },
    { q: "Slow in & slow out means you should put more drawings…", o: ["In the middle of the action", "Near the start and end poses", "Only on the last frame", "Nowhere, keep spacing even"], a: 1, why: "More drawings near the extremes make motion ease in and out." },
    { q: "Which of these is a FREE 2D animation program?", o: ["Toon Boom Harmony", "Adobe Animate", "Krita", "Procreate Dreams"], a: 2, why: "Krita is free and open-source, with a built-in animation timeline." },
    { q: "In the pipeline, what comes right after the storyboard?", o: ["Colouring", "Animatic", "Export", "In-betweens"], a: 1, why: "The animatic times your storyboard to sound so you can fix pacing early." },
    { q: "Living things usually move along…", o: ["Straight lines", "Zig-zags", "Arcs", "Squares"], a: 2, why: "Natural motion follows curved paths called arcs." },
    { q: "What does the onion skin feature show you?", o: ["The final colours", "Faded neighbouring frames", "Audio waveform", "File size"], a: 1, why: "Onion skin displays previous or next frames as ghosts so you can place drawings accurately." }
  ];
  var i = 0, score = 0, answered = false;
  var body = document.getElementById("qBody"), fb = document.getElementById("qFeedback"), next = document.getElementById("qNext"),
      count = document.getElementById("qCount"), sc = document.getElementById("qScore"), prog = document.getElementById("qProgress"),
      quiz = document.getElementById("quiz"), result = document.getElementById("qResult");
  if (!body) return;

  function render() {
    answered = false; fb.textContent = ""; next.hidden = true;
    var q = Q[i];
    count.textContent = "Question " + (i + 1) + " of " + Q.length;
    sc.textContent = "Score: " + score;
    prog.setAttribute("aria-valuenow", String(i));
    prog.firstElementChild.style.width = (i / Q.length * 100) + "%";
    body.innerHTML = '<h3 class="q-text" id="qt" tabindex="-1">' + q.q + '</h3><div class="options" role="group" aria-labelledby="qt"></div>';
    var box = body.querySelector(".options");
    q.o.forEach(function (t, k) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "opt";
      b.innerHTML = '<span class="letter" aria-hidden="true">' + "ABCD"[k] + '</span><span>' + t + '</span>';
      b.addEventListener("click", function () { pick(k); });
      box.appendChild(b);
    });
    document.getElementById("qt").focus({ preventScroll: true });
  }
  function pick(k) {
    if (answered) return; answered = true;
    var q = Q[i], opts = body.querySelectorAll(".opt");
    opts.forEach(function (b, j) {
      b.disabled = true;
      if (j === q.a) { b.classList.add("correct"); b.insertAdjacentHTML("beforeend", '<span class="sr-only"> (correct answer)</span>'); }
      else if (j === k) { b.classList.add("wrong"); b.insertAdjacentHTML("beforeend", '<span class="sr-only"> (your answer, incorrect)</span>'); }
    });
    if (k === q.a) { score++; fb.innerHTML = "🎉 <strong>Correct!</strong> " + q.why; }
    else fb.innerHTML = "💭 <strong>Not quite.</strong> " + q.why;
    sc.textContent = "Score: " + score;
    next.textContent = i === Q.length - 1 ? "See my result →" : "Next question →";
    next.hidden = false; next.focus();
  }
  next.addEventListener("click", function () {
    i++; if (i < Q.length) render(); else finish();
  });
  function finish() {
    quiz.hidden = true; result.hidden = false;
    var pct = score / Q.length, emoji, msg;
    if (pct === 1) { emoji = "🏆"; msg = "Perfect score! You're ready to start animating."; }
    else if (pct >= 0.75) { emoji = "🌟"; msg = "Great job! Review the principles page for the ones you missed."; }
    else if (pct >= 0.5) { emoji = "🌸"; msg = "Good start! A quick revisit of the lessons will lock it in."; }
    else { emoji = "🌱"; msg = "Everyone starts somewhere. Go through the lessons and try again!"; }
    result.innerHTML = '<span class="big" aria-hidden="true">' + emoji + '</span><h2>Quiz complete!</h2><p class="score">' + score + ' / ' + Q.length +
      '</p><p>' + msg + '</p><div class="btn-row" style="justify-content:center"><button type="button" class="btn btn-primary" id="again">Try again ↺</button>' +
      '<a class="btn btn-ghost" href="principles.html">Review principles</a></div>';
    document.getElementById("again").addEventListener("click", function () {
      i = 0; score = 0; result.hidden = true; quiz.hidden = false; render();
    });
    result.setAttribute("tabindex", "-1"); result.focus();
  }
  render();
})();
