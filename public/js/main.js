/* ============================================================
   main.js
   App bootstrap: tab navigation + the decorative bitstream marquee.
   Loaded last; individual tab modules (image-codec.js, audio-codec.js,
   video-codec.js) wire up their own DOM listeners independently.
============================================================ */

(function () {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".tabpage").forEach(p => p.style.display = "none");
      document.getElementById("tab-" + btn.dataset.tab).style.display = "block";
    });
  });

  initBitstreamMarquee();
})();
