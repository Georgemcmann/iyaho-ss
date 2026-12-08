/* ==========================================================================
   IYAHO NJ — main.js
   Entry point: wires up navigation, animations, forms, and the
   page-specific behaviours (county filtering, gallery lightbox).
   ========================================================================== */

import { initNavigation } from "./navigation.js";
import { initAnimations } from "./animations.js";
import { initForms } from "./forms.js";
import { initCountyFilter } from "./counties.js";
import { initLightbox } from "./lightbox.js";

function init() {
  initNavigation();
  initAnimations();
  initForms();
  initCountyFilter();
  initLightbox();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
