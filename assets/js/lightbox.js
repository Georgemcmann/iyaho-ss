/* ==========================================================================
   IYAHO NJ — lightbox.js
   Accessible image lightbox for gallery.html (dialog-style, keyboard
   friendly: Enter/Space to open, Escape to close, focus is managed).
   ========================================================================== */

export function initLightbox() {
  const gallery = document.querySelector("[data-gallery]");
  const box = document.querySelector("[data-lightbox]");
  if (!gallery || !box) return;

  const img = box.querySelector("img");
  const caption = box.querySelector("figcaption");
  const closeBtn = box.querySelector("[data-lightbox-close]");
  let lastFocus = null;

  const open = (item) => {
    const source = item.querySelector("img");
    if (!source) return;
    lastFocus = document.activeElement;
    img.src = source.currentSrc || source.src;
    img.alt = source.alt || "";
    caption.textContent = item.getAttribute("data-caption") || source.alt || "";
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add("is-open"));
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  };

  const close = () => {
    box.classList.remove("is-open");
    document.body.style.overflow = "";
    window.setTimeout(() => { box.hidden = true; }, 300);
    if (lastFocus) lastFocus.focus();
  };

  gallery.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => open(item));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(item);
      }
    });
  });

  closeBtn.addEventListener("click", close);
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !box.hidden) close();
  });
}
