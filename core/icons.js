/* أيقونات SVG مشتركة — كلها currentColor عشان تتلوّن من الستايل */
(function (root) {
  "use strict";

  var I = {
    "pulse-heart": '<svg viewBox="0 0 24 24"><path d="M12 20.5S3.8 15.4 3.8 9.6A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.2 3c0 5.8-8.2 10.9-8.2 10.9Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M6.6 11.6h2.6l1.2-2.3 1.7 4.6 1.4-2.3h2.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "heart-outline": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.8 15.4 3.8 9.6A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.2 3c0 5.8-8.2 10.9-8.2 10.9Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    "heart": '<svg viewBox="0 0 24 24"><path d="M12 20.5S3.8 15.4 3.8 9.6A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.2 3c0 5.8-8.2 10.9-8.2 10.9Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    "ribbon": '<svg viewBox="0 0 24 24"><path d="M12 3.6c-2.3 2.5-3.5 4.8-3.5 6.9 0 2.1 1.6 3.8 3.5 5.6 1.9-1.8 3.5-3.5 3.5-5.6 0-2.1-1.2-4.4-3.5-6.9Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9.3 15.1 5.9 20.6M14.7 15.1l3.4 5.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    "gauge": '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 12l3.2-2.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
    "skin": '<svg viewBox="0 0 24 24"><path d="M8.5 4h7l-.7 4.2c2 1 3.2 3 3.2 5.3 0 3.3-2.7 6-6 6s-6-2.7-6-6c0-2.3 1.2-4.3 3.2-5.3L8.5 4Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 14.5h1.6l.9-1.8 1.2 3 1-1.2H16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "xray": '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4 12h4l1.6-2.6L12 15l1.8-3H20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "pulse": '<svg viewBox="0 0 32 32"><path d="M5 17h5l2.6-5.4L16.2 22l3-5h7.4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "home": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    "warning": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.1" fill="currentColor"/><path d="M12 3.5 21 20H3L12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    "arrow-back": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "arrow": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "calc": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13h4l2-5 3.2 10L16 13h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "send": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4 3 11l7 2 2 7 8-16Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
  };

  root.ShifaIcons = {
    get: function (name) { return I[name] || ""; }
  };
})(typeof window !== "undefined" ? window : globalThis);
