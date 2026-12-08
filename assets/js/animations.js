/* ==========================================================================
   IYAHO NJ — animations.js
   Preloader ("The Iyaho Growing Circle"), scroll reveals, headline
   word-rise, stat counters, scroll hint
   ========================================================================== */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initAnimations() {
  initPreloader();
  initReveals();
  initHeadlineWords();
  initCounters();
}

/* ---------- Preloader: The Iyaho Growing Circle ----------
   Shown once per browser session, only while the page is actually
   loading, and never for more than ~2.2s. Session storage keeps it
   from reappearing during normal navigation. */
function initPreloader() {
  const pre = document.querySelector("[data-preloader]");
  if (!pre) return;

  if (reducedMotion || sessionStorage.getItem("iyaho-loaded")) {
    pre.hidden = true;
    return;
  }

  const finish = () => {
    if (pre.classList.contains("is-done")) return;
    pre.classList.add("is-done");
    sessionStorage.setItem("iyaho-loaded", "1");
    window.setTimeout(() => { pre.hidden = true; }, 560);
  };

  // Hide when the page is ready…
  if (document.readyState === "complete") {
    window.setTimeout(finish, 420);
  } else {
    window.addEventListener("load", () => window.setTimeout(finish, 320));
  }
  // …or after a safe timeout, whichever comes first.
  window.setTimeout(finish, 2200);
}

/* ---------- Scroll reveals ---------- */
function initReveals() {
  const targets = document.querySelectorAll(".reveal, [data-stagger]");
  if (!targets.length) return;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach((t) => t.classList.add("is-revealed"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
  );

  targets.forEach((t) => io.observe(t));
}

/* ---------- Headline word-by-word rise ---------- */
function initHeadlineWords() {
  if (reducedMotion) return;
  document.querySelectorAll("[data-word-rise]").forEach((el) => {
    const text = el.textContent;
    el.setAttribute("aria-label", text.trim());
    el.textContent = "";
    const words = text.trim().split(/\s+/);
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "word-rise";
      span.style.animationDelay = `${i * 70}ms`;
      span.setAttribute("aria-hidden", "true");
      span.textContent = word;
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });
}

/* ---------- Stat counters ---------- */
function initCounters() {
  const counters = document.querySelectorAll("[data-count-to]");
  if (!counters.length) return;

  const reduced = reducedMotion || !("IntersectionObserver" in window);
  const animate = (el) => {
    const target = parseInt(el.getAttribute("data-count-to"), 10);
    if (isNaN(target)) return;
    if (reduced) { el.textContent = target; return; }
    const dur = 1300;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (reduced) {
    counters.forEach((el) => { el.textContent = el.getAttribute("data-count-to"); });
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((el) => io.observe(el));
}
