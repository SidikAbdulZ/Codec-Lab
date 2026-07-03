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

  // Theme toggle (light/dark) - persisted in localStorage
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
    const icon = theme === 'light' ? '🌙' : '☀️';
    const text = theme === 'light' ? 'Dark mode' : 'Light mode';
    const iconEl = themeToggle?.querySelector('.theme-icon');
    const textEl = themeToggle?.querySelector('.theme-text');
    if (iconEl) iconEl.textContent = icon;
    if (textEl) textEl.textContent = text;
  }

  const savedTheme = localStorage.getItem('theme');
  applyTheme(savedTheme || 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme');
      const next = current === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', next);
      applyTheme(next);
    });
  }
})();

