/* KIDS_FULL_VIEWPORT_V1506: the layout viewport stays independent of zoom, keyboard and transient fold visual-viewport measurements. CSS owns full dynamic height; these values are layout-only fallbacks. */
(() => {
  "use strict";
  if (window.__kidsViewportFit) return;
  window.__kidsViewportFit = { version: 3 };
  const root = document.documentElement;
  let scheduled = false;
  let settleTimers = [];
  let last = "";
  function size() {
    const width = root.clientWidth || window.innerWidth || 0;
    const height = root.clientHeight || window.innerHeight || 0;
    return { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) };
  }
  function syncViewport() {
    scheduled = false;
    const { width, height } = size();
    const key = width + "x" + height;
    if (key === last) return;
    last = key;
    root.style.setProperty("--kids-viewport-height", height + "px");
    root.style.setProperty("--kids-viewport-width", width + "px");
    root.dataset.viewportOrientation = width > height ? "landscape" : "portrait";
  }
  function schedule() { if (scheduled) return; scheduled = true; requestAnimationFrame(syncViewport); }
  function settle() {
    settleTimers.forEach(clearTimeout);
    settleTimers = [0, 80, 200, 400, 700, 1100].map((ms) => setTimeout(syncViewport, ms));
  }
  syncViewport();
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("orientationchange", settle, { passive: true });
  window.addEventListener("pageshow", settle, { passive: true });
  try { screen.orientation && screen.orientation.addEventListener("change", settle); } catch (_) {}
  try {
    const mq = window.matchMedia("(orientation: portrait)");
    mq.addEventListener ? mq.addEventListener("change", settle) : mq.addListener(settle);
  } catch (_) {}
  window.visualViewport?.addEventListener("resize", schedule, { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) settle(); });
  if (typeof ResizeObserver === "function") {
    try { new ResizeObserver(schedule).observe(root); } catch (_) {}
  }
})();
