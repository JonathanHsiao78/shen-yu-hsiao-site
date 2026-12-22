// Sound design: default OFF, user-activated only. No autoplay, no background music.
// Interface sound is a single restrained tick on primary actions (CTA / button),
// generated locally with WebAudio (no audio file, no tracking).
// The volume slider also governs any <audio>/<video> on the page.
(function () {
  "use strict";
  var en = document.documentElement.lang.indexOf("en") === 0;
  var t = en
    ? { skip: "Skip to content", sound: "Sound", on: "On", off: "Off", vol: "Volume", label: "Interface sound (off by default)" }
    : { skip: "跳到主要內容", sound: "聲音", on: "開", off: "關", vol: "音量", label: "介面音效（預設關閉）" };

  // Skip link for keyboard users
  var main = document.querySelector("main");
  if (main) {
    if (!main.id) main.id = "main";
    var skip = document.createElement("a");
    skip.className = "skip-link"; skip.href = "#" + main.id; skip.textContent = t.skip;
    document.body.insertBefore(skip, document.body.firstChild);
  }

  var enabled = false, volume = 0.5, ctx = null;
  try {
    enabled = localStorage.getItem("site-sound") === "on";
    var v = parseFloat(localStorage.getItem("site-volume"));
    if (!isNaN(v)) volume = Math.min(1, Math.max(0, v));
  } catch (e) {}

  var box = document.createElement("div");
  box.className = "sound-control"; box.setAttribute("role", "group"); box.setAttribute("aria-label", t.label);
  var btn = document.createElement("button");
  btn.type = "button"; btn.setAttribute("aria-pressed", String(enabled));
  btn.textContent = t.sound + " " + (enabled ? t.on : t.off);
  var lab = document.createElement("label");
  lab.textContent = t.vol;
  var range = document.createElement("input");
  range.type = "range"; range.min = "0"; range.max = "1"; range.step = "0.05"; range.value = String(volume);
  range.setAttribute("aria-label", t.vol);
  lab.appendChild(range); box.appendChild(btn); box.appendChild(lab);
  document.body.appendChild(box);

  function applyMedia() {
    document.querySelectorAll("audio,video").forEach(function (m) {
      m.controls = true; m.volume = volume; m.muted = !enabled;
      m.removeAttribute("autoplay");
    });
  }
  function tick() {
    if (!enabled || volume === 0) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      var o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
      o.type = "sine"; o.frequency.value = 660;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.06 * volume, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + 0.1);
    } catch (e) {}
  }
  btn.addEventListener("click", function () {
    enabled = !enabled;
    btn.setAttribute("aria-pressed", String(enabled));
    btn.textContent = t.sound + " " + (enabled ? t.on : t.off);
    try { localStorage.setItem("site-sound", enabled ? "on" : "off"); } catch (e) {}
    applyMedia(); tick();
  });
  range.addEventListener("input", function () {
    volume = parseFloat(range.value);
    try { localStorage.setItem("site-volume", String(volume)); } catch (e) {}
    applyMedia();
  });
  // Restrained: only primary actions, never hover, never every link.
  document.addEventListener("click", function (e) {
    if (e.target.closest(".cta,button:not(.sound-control button)")) tick();
  });
  applyMedia();
})();
