/* ==========================================================================
   IYAHO NJ — counties.js
   County search + service filtering on counties.html
   ========================================================================== */

export function initCountyFilter() {
  const search = document.querySelector("[data-county-search]");
  const chips = document.querySelectorAll("[data-county-filter]");
  const cards = document.querySelectorAll("[data-county-card]");
  const meta = document.querySelector("[data-county-meta]");
  const empty = document.querySelector("[data-county-empty]");
  if (!cards.length) return;

  const activeService = () => {
    const pressed = document.querySelector('[data-county-filter][aria-pressed="true"]');
    return pressed ? pressed.getAttribute("data-county-filter") : "all";
  };

  const apply = () => {
    const query = (search && search.value ? search.value : "").trim().toLowerCase();
    const service = activeService();
    let shown = 0;

    cards.forEach((card) => {
      const name = (card.getAttribute("data-county-name") || "").toLowerCase();
      const services = (card.getAttribute("data-county-services") || "").toLowerCase();
      const matchQuery = !query || name.includes(query) || services.includes(query);
      const matchService = service === "all" || services.includes(service);
      const show = matchQuery && matchService;
      card.hidden = !show;
      if (show) shown += 1;
    });

    if (meta) {
      meta.textContent = `Showing ${shown} of ${cards.length} counties`;
    }
    if (empty) {
      empty.hidden = shown !== 0;
    }
  };

  if (search) {
    search.addEventListener("input", apply);
    search.addEventListener("change", apply);
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const current = chip.getAttribute("aria-pressed") === "true";
      chips.forEach((c) => c.setAttribute("aria-pressed", "false"));
      chip.setAttribute("aria-pressed", current ? "false" : "true");
      apply();
    });
  });

  apply();
}
