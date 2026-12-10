/* Resolve the actual visible WebView viewport after rotation, fold changes, or browser chrome resize.
   v2 (rotation fix 2026-12-10): measure the LAYOUT viewport (innerWidth/innerHeight), never the zoomed
   visual viewport. During a rotation iOS/Android briefly report a scaled visualViewport (or a pinch zoom
   is active); writing those values into --kids-viewport-* shrank the whole app and pushed the dock into
   the middle (looked like a second header / a bar on the right). Also re-measure until the size is
   stable after an orientation or fold change, because the final size often arrives after the last event. */
(() => {
  "use strict";
  if (window.__kidsViewportFit) return;
  window.__kidsViewportFit = { version: 2 };
  const root = document.documentElement;
  let scheduled = false;
  let settleTimers = [];
  let last = "";
  function size() {
    const vv = window.visualViewport;
    let width = window.innerWidth || root.clientWidth || 0;
    let height = window.innerHeight || root.clientHeight || 0;
    // Only trust the visual viewport when it is not zoomed (scale 1), e.g. Android browser chrome.
    if (vv && Math.abs((vv.scale || 1) - 1) < 0.01 && vv.width > 0 && vv.height > 0) {
      if (Math.abs(vv.width - width) <= 2) width = vv.width;
      if (vv.height < height && height - vv.height < 160) height = vv.height;
    }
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
