/* ==========================================================================
   IYAHO NJ — navigation.js
   Sticky header, mobile menu, scroll progress, back-to-top,
   automatic current-page highlighting, footer year
   ========================================================================== */

export function initNavigation() {
  initStickyHeader();
  initMobileMenu();
  initScrollProgress();
  initToTop();
  initCurrentPage();
  initFooterYear();
}

/* ---------- Sticky header ---------- */
function initStickyHeader() {
  const header = document.querySelector("[data-header]");
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- Mobile menu ---------- */
function initMobileMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("mobile-menu");
  if (!toggle || !menu) return;

  let lastFocus = null;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      lastFocus = document.activeElement;
      menu.hidden = false;
      // next frame so the transition can play
      requestAnimationFrame(() => menu.classList.add("is-open"));
      document.body.classList.add("menu-locked");
      menu.focus({ preventScroll: true });
    } else {
      menu.classList.remove("is-open");
      document.body.classList.remove("menu-locked");
      window.setTimeout(() => { menu.hidden = true; }, 320);
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  // Reset if resized to desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1060 && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
    }
  });
}

/* ---------- Scroll progress ---------- */
function initScrollProgress() {
  const bar = document.querySelector("[data-scroll-progress]");
  if (!bar) return;

  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    bar.style.transform = `scaleX(${ratio})`;
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
}

/* ---------- Back to top ---------- */
function initToTop() {
  const btn = document.querySelector("[data-to-top]");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    btn.blur();
  });

  const onScroll = () => {
    btn.classList.toggle("is-visible", window.scrollY > 640);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- Current page highlight ---------- */
function initCurrentPage() {
  let file = location.pathname.split("/").pop() || "index.html";
  if (file === "" || file === "/") file = "index.html";

  document.querySelectorAll('a[href$="' + file + '"]').forEach((link) => {
    // Only highlight primary nav + mobile menu links
    if (link.closest(".site-nav, .mobile-menu")) {
      link.setAttribute("aria-current", "page");
    }
  });
}

/* ---------- Footer year ---------- */
function initFooterYear() {
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}
