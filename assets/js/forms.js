/* ==========================================================================
   IYAHO NJ — forms.js
   Accessible form validation + real submissions through the configured
   provider (see config.js). No fake success messages: a success state is
   shown ONLY after the provider responds successfully.
   ========================================================================== */

import { FORM_CONFIG } from "./config.js";

export function initForms() {
  document.querySelectorAll("form[data-form]").forEach((form) => {
    const type = form.getAttribute("data-form");
    const endpoint = FORM_CONFIG.endpoints[type];

    // Record the time the form became interactive (min-time protection)
    form.dataset.openTime = String(Date.now());

    initHoneypot(form);
    initUpload(form);
    wireValidation(form);
    wireSubmit(form, type, endpoint);
  });
}

/* ================= Honeypot ================= */
function initHoneypot(form) {
  if (!FORM_CONFIG.spam.honeypot) return;
  if (!form.querySelector(".hp-field")) {
    const wrap = document.createElement("div");
    wrap.className = "hp-field";
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML =
      '<label>Leave this field empty <input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label>';
    form.appendChild(wrap);
  }
}

/* ================= Upload handling ================= */
function initUpload(form) {
  const drop = form.querySelector("[data-file-drop]");
  if (!drop) return;

  const input = drop.querySelector('input[type="file"]');
  const selected = form.querySelector("[data-file-selected]");
  const nameEl = form.querySelector("[data-file-name]");
  const sizeEl = form.querySelector("[data-file-size]");
  const removeBtn = form.querySelector("[data-file-remove]");
  const linkField = form.querySelector("[data-resume-link-field]");
  const emailNotice = form.querySelector("[data-resume-email-notice]");
  const maxBytes = FORM_CONFIG.uploads.maxSizeMb * 1024 * 1024;
  const exts = FORM_CONFIG.uploads.allowedExtensions;
  const mimes = FORM_CONFIG.uploads.allowedMime;

  const mode = FORM_CONFIG.uploads.mode;

  // Configure the UI according to the configured upload mode
  if (mode === "link" && linkField) {
    linkField.hidden = false;
    drop.closest(".field").hidden = true;
  } else if (mode === "email" && emailNotice) {
    emailNotice.hidden = false;
    drop.closest(".field").hidden = true;
    const addr = FORM_CONFIG.uploads.careersEmail;
    if (addr) {
      const slot = emailNotice.querySelector("[data-careers-email]");
      if (slot) slot.textContent = addr;
    }
  }

  const fmtSize = (bytes) =>
    bytes > 1024 * 1024 ? (bytes / 1024 / 1024).toFixed(1) + " MB" : Math.round(bytes / 1024) + " KB";

  const validateFile = (file) => {
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!exts.includes(ext)) {
      return `“${ext || "unknown"}” files are not accepted. Please use ${exts.join(", ").toUpperCase()}.`;
    }
    if (file.size > maxBytes) {
      return `This file is ${fmtSize(file.size)}. The maximum size is ${FORM_CONFIG.uploads.maxSizeMb} MB.`;
    }
    if (file.type && !mimes.includes(file.type)) {
      return "This file type could not be verified. Please use a PDF, DOC or DOCX document.";
    }
    return null;
  };

  const showFile = (file) => {
    const error = validateFile(file);
    if (error) {
      setFileStatus(error, true);
      clearFile();
      return false;
    }
    nameEl.textContent = file.name;
    sizeEl.textContent = fmtSize(file.size);
    selected.classList.add("is-visible");
    setFileStatus("", false);
    return true;
  };

  const clearFile = () => {
    input.value = "";
    selected.classList.remove("is-visible");
  };

  const setFileStatus = (msg, isError) => {
    const status = selected.querySelector(".file-status");
    if (!status) return;
    status.textContent = msg;
    status.classList.toggle("is-error", !!isError);
    status.style.display = msg ? "block" : "none";
    if (isError) status.setAttribute("role", "alert");
    else status.removeAttribute("role");
  };

  if (input) {
    input.addEventListener("change", () => {
      if (input.files.length) showFile(input.files[0]);
    });
  }

  ["dragenter", "dragover"].forEach((ev) =>
    drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-dragover"); })
  );
  ["dragleave", "drop"].forEach((ev) =>
    drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("is-dragover"); })
  );
  drop.addEventListener("drop", (e) => {
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) {
      try {
        const dt = new DataTransfer();
        dt.items.add(file);
        input.files = dt.files;
      } catch { /* browsers without DataTransfer — validation still runs on submit */ }
      showFile(file);
    }
  });

  if (removeBtn) removeBtn.addEventListener("click", clearFile);
}

/* ================= Validation ================= */
function wireValidation(form) {
  const validateField = (field) => {
    const input = field.querySelector("input:not([type='file']), select, textarea");
    if (!input) return true;

    const errorEl = field.querySelector(".field-error");
    let msg = "";

    const value = (input.value || "").trim();
    const required = input.hasAttribute("required") || input.getAttribute("data-required") === "true";
    const isEmail = input.type === "email" || input.dataset.validate === "email";
    const isPhone = input.type === "tel" || input.dataset.validate === "tel";
    const isUrl = input.type === "url" || input.dataset.validate === "url";

    if (input.type === "checkbox") {
      if (input.required && !input.checked) msg = "Please tick this box to continue.";
    } else if (required && !value) {
      msg = input.dataset.requiredMessage || "This field is required.";
    } else if (value && isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      msg = "Please enter a valid email address, like name@example.com.";
    } else if (value && isPhone) {
      const digits = value.replace(/[^\d+]/g, "");
      if (digits.replace(/\D/g, "").length < 7) msg = "Please enter a valid phone number.";
    } else if (value && isUrl && !/^https?:\/\/.+\..+/.test(value)) {
      msg = "Please enter a full link starting with http:// or https://";
    } else if (input.maxLength > 0 && value.length > input.maxLength) {
      msg = `Please keep this under ${input.maxLength} characters.`;
    }

    field.classList.toggle("has-error", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (errorEl) {
      errorEl.textContent = msg;
      if (msg) input.setAttribute("aria-describedby", errorEl.id || "");
    }
    return !msg;
  };

  form.querySelectorAll(".field").forEach((field) => {
    const input = field.querySelector("input, select, textarea");
    if (!input) return;
    input.addEventListener("blur", () => validateField(field));
    input.addEventListener("input", () => {
      if (field.classList.contains("has-error")) validateField(field);
    });
    input.addEventListener("change", () => {
      if (field.classList.contains("has-error") || input.type === "checkbox") validateField(field);
    });
  });

  form._validateAll = () => {
    let firstBad = null;
    form.querySelectorAll(".field").forEach((field) => {
      if (!validateField(field) && !firstBad) firstBad = field.querySelector("input, select, textarea");
    });
    if (firstBad) firstBad.focus({ preventScroll: false });
    return !firstBad;
  };
}

/* ================= Submit ================= */
function wireSubmit(form, type, endpoint) {
  const statusBox = form.querySelector("[data-form-status]") || createStatusBox(form);
  const statusMsg = statusBox.querySelector(".status-msg");
  const submitBtn = form.querySelector('[type="submit"]');

  const setStatus = (kind, html) => {
    statusBox.className = "form-status is-visible " + (kind ? "is-" + kind : "");
    statusMsg.innerHTML = html;
    statusBox.setAttribute("data-kind", kind || "");
  };

  const hideStatus = () => {
    statusBox.classList.remove("is-visible");
    statusMsg.innerHTML = "";
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideStatus();

    // 1. Client-side validation
    if (typeof form._validateAll === "function" && !form._validateAll()) {
      setStatus("error", "Please check the highlighted fields and try again.");
      return;
    }

    // 2. Honeypot — silently drop bot submissions
    const hp = form.querySelector('input[name="_gotcha"]');
    if (hp && hp.value) return;

    // 3. Minimum-time-before-submit protection
    const elapsed = (Date.now() - Number(form.dataset.openTime || 0)) / 1000;
    if (FORM_CONFIG.spam.minSecondsBeforeSubmit && elapsed < FORM_CONFIG.spam.minSecondsBeforeSubmit) {
      setStatus("error", "It looks like this form was filled in very quickly. Please review your answers and submit again.");
      return;
    }

    // 4. Endpoint must be configured — never fake a success
    if (!endpoint || /YOUR_/.test(endpoint)) {
      setStatus("error", configNeededMessage());
      console.warn(`[Iyaho NJ] The "${type}" form endpoint is not configured in assets/js/config.js.`);
      return;
    }

    // 5. Build payload
    const data = new FormData(form);
    data.set("_source", "iyahonj-website");
    data.set("_formType", type);

    // 6. Loading state + duplicate-submission prevention
    const originalLabel = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");
    submitBtn.setAttribute("aria-busy", "true");

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        form.reset();
        form.querySelectorAll(".field.has-error").forEach((f) => f.classList.remove("has-error"));
        const sel = form.querySelector("[data-file-selected]");
        if (sel) sel.classList.remove("is-visible");
        form.dataset.openTime = String(Date.now());
        setStatus("success", successMessage(type));
        statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        const detail = await res.json().catch(() => null);
        const msg = detail && detail.errors && detail.errors[0] && detail.errors[0].message
          ? detail.errors[0].message
          : `The submission was not accepted by the server (error ${res.status}). Your answers are still here — please try again, or contact us by phone.`;
        setStatus("error", msg);
      }
    } catch (err) {
      setStatus(
        "error",
        "We could not reach the submission service. Please check your internet connection and try again — your answers have been kept. You can also contact us by phone."
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove("is-loading");
      submitBtn.removeAttribute("aria-busy");
      submitBtn.innerHTML = originalLabel;
    }
  });
}

function createStatusBox(form) {
  const box = document.createElement("div");
  box.className = "form-status";
  box.setAttribute("aria-live", "polite");
  box.innerHTML = `
    <svg class="icon status-icon" aria-hidden="true"><use href="assets/icons/icons.svg#i-check"></use></svg>
    <div><span class="status-msg"></span></div>`;
  form.prepend(box);
  return box;
}

function successMessage(type) {
  const map = {
    contact: "Thank you — your enquiry has been sent. Our team will get back to you as soon as possible, usually within two business days.",
    intake: "Thank you — your service enquiry has been received. A member of our team will contact you to talk through the next steps. Please have any questions ready; we will explain the secure process for sharing formal documentation.",
    careers: "Thank you — your application has been received. If your background matches an open role, our team will contact you to discuss the next steps.",
    involve: "Thank you — your message has been received. Someone from our team will be in touch to talk about how we might work together.",
  };
  return map[type] || "Thank you — your message has been sent successfully.";
}

function configNeededMessage() {
  return "This form is not yet connected to its submission service. " +
    "The website administrator needs to add the form endpoint in <code>assets/js/config.js</code> " +
    "(see the README, section “Form configuration”). In the meantime, please contact us by phone.";
}
