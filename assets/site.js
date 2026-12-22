// Sound design: media-only, default OFF, user-activated only.
// No interface tick, no autoplay, no background music. The control is only
// rendered when the page actually contains <audio>/<video>; otherwise it
// would be decoration without a job. Volume slider appears only when on.
(function () {
  "use strict";
  var en = document.documentElement.lang.indexOf("en") === 0;
  var t = en
    ? { skip: "Skip to content", sound: "Sound", on: "On", off: "Off", vol: "Volume", label: "Media sound (off by default)" }
    : { skip: "跳到主要內容", sound: "聲音", on: "開", off: "關", vol: "音量", label: "媒體聲音（預設關閉）" };

  // Skip link for keyboard users
  var main = document.querySelector("main");
  if (main) {
    if (!main.id) main.id = "main";
    var skip = document.createElement("a");
    skip.className = "skip-link"; skip.href = "#" + main.id; skip.textContent = t.skip;
    document.body.insertBefore(skip, document.body.firstChild);
  }

  var enabled = false, volume = 0.5;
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
  function sync(){
    box.classList.toggle("is-off",!enabled);
    lab.hidden=!enabled; range.disabled=!enabled;
    btn.setAttribute("aria-pressed",String(enabled));
    btn.textContent=t.sound+" "+(enabled?t.on:t.off);
  }
  if(document.querySelector("audio,video")) document.body.appendChild(box);

  function applyMedia() {
    document.querySelectorAll("audio,video").forEach(function (m) {
      m.controls = true; m.volume = volume; m.muted = !enabled;
      m.removeAttribute("autoplay");
    });
  }
  btn.addEventListener("click", function () {
    enabled = !enabled;
    try { localStorage.setItem("site-sound", enabled ? "on" : "off"); } catch (e) {}
    applyMedia(); sync();
  });
  range.addEventListener("input", function () {
    volume = parseFloat(range.value);
    try { localStorage.setItem("site-volume", String(volume)); } catch (e) {}
    applyMedia();
  });
  sync(); applyMedia();
})();
