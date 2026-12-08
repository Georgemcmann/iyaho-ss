/* ==========================================================================
   IYAHO NJ — config.js
   Central site + form configuration.
   ------------------------------------------------------------------
   EVERY value marked [CONFIRM] must be filled in by the organisation
   before launch. See README.md → "Form configuration".
   ========================================================================== */

export const SITE = {
  name: "Iyaho Social Services of New Jersey",
  shortName: "Iyaho NJ",
  tagline: "Creating connections. Supporting brighter futures.",
  url: "https://iyahonj.org",
};

/**
 * FORM PROVIDER
 * -------------
 * Provider: FormSpree (formspree.io) — chosen as the default because it
 * supports plain FormData submissions from static sites, includes
 * spam filtering and works without a backend.
 *
 * HOW TO CONFIGURE (see README.md for the full walkthrough):
 *   1. Create a free FormSpree account and one form per enquiry type.
 *   2. Copy each form endpoint (https://formspree.io/f/XXXXXXXX).
 *   3. Paste the endpoints below, replacing the YOUR_XXXX placeholders.
 *   4. In FormSpree settings, set the notification email to the
 *      authorised Iyaho mailbox. [CONFIRM: authorised destination email]
 *
 * Until an endpoint is configured, forms will show an honest
 * "not yet configured" message — they never fake a successful submission.
 */
export const FORM_CONFIG = {
  provider: "formspree",

  endpoints: {
    // [CONFIRM] General enquiries (contact.html)
    contact: "https://formspree.io/f/YOUR_CONTACT_FORM_ID",
    // [CONFIRM] Service / intake enquiries (apply.html)
    intake: "https://formspree.io/f/YOUR_INTAKE_FORM_ID",
    // [CONFIRM] Careers applications (careers.html)
    careers: "https://formspree.io/f/YOUR_CAREERS_FORM_ID",
    // [CONFIRM] Get-involved enquiries (get-involved.html)
    involve: "https://formspree.io/f/YOUR_INVOLVEMENT_FORM_ID",
  },

  /* Resume upload settings (careers.html). */
  uploads: {
    /* How resumes reach the organisation:
       - "attachment" : file is attached to the provider submission
                        (FormSpree file uploads are available on paid
                        plans — verify limits before launch).
       - "link"       : applicant pastes a secure link to their resume
                        (Google Drive / Dropbox) — works on every plan.
       - "email"      : upload is disabled; applicants are asked to email
                        the resume to the address below. */
    mode: "attachment", // [CONFIRM] switch to "link" or "email" if the provider plan does not allow attachments

    maxSizeMb: 5,
    allowedExtensions: ["pdf", "doc", "docx"],
    allowedMime: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    /* [CONFIRM] Careers email used when mode = "email". Never invented —
       must be provided by the organisation. */
    careersEmail: "",
  },

  /* Lightweight spam protection, always on. */
  spam: {
    honeypot: true,
    minSecondsBeforeSubmit: 3,
  },

  /* reCAPTCHA v2/v3 (optional). Leave enabled: false unless the
     organisation registers a site key. [CONFIRM] */
  captcha: {
    enabled: false,
    siteKey: "", // [CONFIRM]
  },
};
