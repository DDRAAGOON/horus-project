/*
 * site.js — shared shell for the static HORUS site.
 *
 * This is a plain-JavaScript port of the React components under
 * 22/src/components/site/* and 22/src/routes/*. The markup and the Tailwind
 * class names are identical, so the design is unchanged.
 *
 * It provides:
 *   - Header + footer rendering (mirrors SiteHeader / SiteFooter)
 *   - Shared components (cards, section header, page hero, CTA band, ...)
 *   - Language + RTL handling (mirrors useI18n / lang.ts)
 *   - Overlays: mobile navigation and shared dialogs
 *
 * Each page only defines window.HORUS_PAGE (returns the <main> markup) and
 * optionally window.HORUS_AFTER (binds page interactions), then calls
 * Horus.init().
 */
(function (global) {
  "use strict";

  var I = global.HorusI18n;
  var DATA = global.HORUS_DATA;
  var ICONS = global.HORUS_ICONS;

  var state = { lang: "en", page: "", user: null };

  /* ------------------------------------------------------------------ */
  /* Language helpers                                                    */
  /* ------------------------------------------------------------------ */

  function lang() {
    return state.lang;
  }
  function dir() {
    return state.lang === "ar" ? "rtl" : "ltr";
  }
  function t(key) {
    return I.translate(state.lang, key);
  }
  function pick(row, field) {
    return I.pickLocalized(row, field, state.lang);
  }
  function pickList(row, field) {
    return I.pickLocalizedList(row, field, state.lang);
  }
  function catLabel(cat) {
    return I.categoryLabel(state.lang, cat);
  }
  function fmtDate(iso) {
    return I.formatDate(state.lang, iso);
  }
  function user() {
    return state.user;
  }
  function readMinutes(html) {
    return I.readingMinutes(html);
  }

  /* ------------------------------------------------------------------ */
  /* Generic helpers                                                     */
  /* ------------------------------------------------------------------ */

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getQuery(name) {
    try {
      return new URL(global.location.href).searchParams.get(name);
    } catch (e) {
      return null;
    }
  }

  function setQuery(patch) {
    try {
      var url = new URL(global.location.href);
      Object.keys(patch).forEach(function (key) {
        var value = patch[key];
        if (value == null || value === "") url.searchParams.delete(key);
        else url.searchParams.set(key, value);
      });
      history.replaceState(null, "", url.toString());
    } catch (e) {
      /* ignore */
    }
  }

  /* ------------------------------------------------------------------ */
  /* Icons (extracted lucide geometry)                                   */
  /* ------------------------------------------------------------------ */

  function svgChild(node) {
    var tag = node[0];
    var props = node[1] || {};
    var out = "<" + tag;
    Object.keys(props).forEach(function (key) {
      if (key === "key") return;
      out += " " + key + '="' + props[key] + '"';
    });
    return out + " />";
  }

  /* Mirrors ServiceIcon.tsx: "code" is rendered with the Code2 glyph. */
  var ICON_ALIAS = { code: "code-2" };

  function icon(name, cls) {
    var node = ICONS[ICON_ALIAS[name] || name];
    if (!node) return "";
    var children = "";
    for (var i = 0; i < node.length; i++) children += svgChild(node[i]);
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' +
      (cls ? ' class="' + cls + '"' : "") +
      ' aria-hidden="true">' +
      children +
      "</svg>"
    );
  }

  /** Geometric Eye-of-Horus brand mark (mirrors HorusMark.tsx). */
  function mark(cls) {
    return (
      '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true" class="h-8 w-8 text-gold ' +
      (cls || "") +
      '">' +
      '<circle cx="24" cy="24" r="22.5" stroke="currentColor" stroke-opacity="0.35" />' +
      '<path d="M7 22c5.5-6 11.2-9 17-9s11.5 3 17 9c-5.5 5.4-11.2 8-17 8s-11.5-2.6-17-8Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />' +
      '<circle cx="24" cy="21.5" r="4.6" stroke="currentColor" stroke-width="1.6" />' +
      '<circle cx="24" cy="21.5" r="1.6" fill="currentColor" />' +
      '<path d="M20 30l-2.6 8M27 30c1.2 3.2 3.4 5 6 5 1.7 0 2.8-1 2.8-2.4 0-1.3-1-2.1-2.2-2.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />' +
      "</svg>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Buttons (mirrors ui/button.tsx variants & sizes)                    */
  /* ------------------------------------------------------------------ */

  var BTN_BASE =
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold cursor-pointer transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";

  var BTN_VARIANTS = {
    default: "bg-primary text-primary-foreground shadow hover:bg-gold-soft",
    hero: "bg-primary text-primary-foreground shadow-gold hover:bg-gold-soft hover:-translate-y-0.5",
    gold: "border border-hairline bg-transparent text-gold hover:bg-primary hover:text-primary-foreground",
    destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
    outline: "border border-input bg-transparent hover:border-hairline hover:bg-accent hover:text-accent-foreground",
    secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
    ghost: "hover:bg-accent hover:text-accent-foreground",
    link: "text-primary underline-offset-4 hover:underline",
  };

  var BTN_SIZES = {
    default: "h-9 px-4 py-2",
    sm: "h-8 rounded-md px-3 text-xs",
    lg: "h-12 rounded-md px-7 text-[0.95rem]",
    icon: "h-9 w-9",
  };

  function btnClass(variant, size, extra) {
    return [BTN_BASE, BTN_VARIANTS[variant || "default"], BTN_SIZES[size || "default"], extra || ""]
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function btnLink(href, content, opts) {
    opts = opts || {};
    return (
      '<a href="' +
      href +
      '" class="' +
      btnClass(opts.variant, opts.size, opts.className) +
      '"' +
      (opts.attrs || "") +
      ">" +
      content +
      "</a>"
    );
  }

  function btn(content, opts) {
    opts = opts || {};
    return (
      '<button type="' +
      (opts.type || "button") +
      '" class="' +
      btnClass(opts.variant, opts.size, opts.className) +
      '"' +
      (opts.attrs || "") +
      ">" +
      content +
      "</button>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Header / footer                                                     */
  /* ------------------------------------------------------------------ */

  var NAV = [
    { to: "index.html", key: "nav.home", match: ["home"] },
    { to: "about.html", key: "nav.about", match: ["about"] },
    { to: "services.html", key: "nav.services", match: ["services", "service"] },
    { to: "portfolio.html", key: "nav.portfolio", match: ["portfolio", "project"] },
    { to: "blog.html", key: "nav.blog", match: ["blog", "post"] },
    { to: "contact.html", key: "nav.contact", match: ["contact"] },
  ];

  function navActive(item) {
    return item.match.indexOf(state.page) !== -1;
  }

  function brandName() {
    return pick(DATA.settings, "company_name") || "HORUS";
  }

  function brandHTML() {
    var name = brandName();
    return (
      '<a href="index.html" class="group flex items-center gap-3" aria-label="' +
      esc(name) +
      '">' +
      mark("transition-transform duration-500 group-hover:rotate-12") +
      '<span class="font-display text-lg font-bold tracking-[0.28em] text-foreground rtl:tracking-normal">' +
      esc(name) +
      "</span></a>"
    );
  }

  function langSwitcherHTML(extra) {
    var next = state.lang === "en" ? "ar" : "en";
    return (
      '<button type="button" data-action="toggle-lang" aria-label="' +
      esc(t("lang.label")) +
      '" lang="' +
      next +
      '" class="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-foreground transition-colors hover:border-hairline hover:text-gold ' +
      (extra || "") +
      '">' +
      icon("languages", "h-4 w-4") +
      esc(t("lang.switch")) +
      "</button>"
    );
  }

  function signInHTML(extra) {
    if (state.user && state.user.authenticated) {
      var label = state.user.is_staff
        ? t("account.dashboard")
        : t("account.signedInAs") + " " + (state.user.name || state.user.email);
      var identity = state.user.picture
        ? '<img src="' + esc(state.user.picture) + '" alt="" referrerpolicy="no-referrer" class="h-5 w-5 rounded-full object-cover" />'
        : icon("user-round", "h-4 w-4");
      var csrfMatch = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
      var csrfToken = csrfMatch ? decodeURIComponent(csrfMatch[1]) : "";
      return (
        '<div class="flex items-center gap-2 ' + (extra || "") + '">' +
        btnLink(
          state.user.is_staff ? "/admin/" : "/account/",
          identity + esc(label),
          { variant: "outline", size: "sm", className: "gap-2" }
        ) +
        '<form method="post" action="/account/logout/" class="inline-flex">' +
        '<input type="hidden" name="csrfmiddlewaretoken" value="' + esc(csrfToken) + '" />' +
        '<button type="submit" class="' + btnClass("ghost", "sm") + '">' +
        icon("log-out", "rtl:-scale-x-100") + esc(t("account.signOut")) +
        "</button></form></div>"
      );
    }
    var currentPath = global.location.pathname + global.location.search;
    return btnLink(
      "/account/login/?next=" + encodeURIComponent(currentPath),
      icon("log-in", "rtl:-scale-x-100") + esc(t("account.signIn")),
      { variant: "outline", size: "sm", className: extra || "" }
    );
  }

  function navLinkClass(mobile, active) {
    if (mobile) {
      return (
        "rounded-md px-3 py-3 font-display text-xl transition-colors hover:bg-accent " +
        (active ? "text-gold" : "text-foreground")
      );
    }
    return (
      "relative rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-foreground " +
      (active ? "text-gold" : "text-muted-foreground")
    );
  }

  function headerHTML() {
    var nav = NAV.map(function (item) {
      return (
        '<a href="' +
        item.to +
        '" class="' +
        navLinkClass(false, navActive(item)) +
        '">' +
        esc(t(item.key)) +
        "</a>"
      );
    }).join("");

    return (
      '<header id="site-header" class="fixed inset-x-0 top-0 z-50 transition-all duration-500 bg-transparent">' +
      '<a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">' +
      esc(t("nav.skip")) +
      "</a>" +
      '<div class="container-x flex h-18 items-center justify-between gap-6 py-4">' +
      brandHTML() +
      '<nav aria-label="Main" class="hidden items-center gap-1 lg:flex">' +
      nav +
      "</nav>" +
      '<div class="flex items-center gap-2">' +
      langSwitcherHTML("hidden sm:inline-flex") +
      signInHTML("") +
      btnLink("contact.html?type=project", esc(t("nav.startProject")) + icon("arrow-up-right", "rtl:-scale-x-100"), {
        size: "sm",
        className: "hidden xl:inline-flex",
      }) +
      btn(icon("menu"), {
        variant: "outline",
        size: "icon",
        className: "lg:hidden",
        attrs: ' data-action="open-menu" aria-label="' + esc(t("nav.menu")) + '"',
      }) +
      "</div></div></header>"
    );
  }

  var SOCIAL_KEYS = ["linkedin", "x", "facebook", "instagram", "github", "youtube"];
  var SOCIAL_LABELS = {
    linkedin: "LinkedIn",
    x: "X",
    facebook: "Facebook",
    instagram: "Instagram",
    github: "GitHub",
    youtube: "YouTube",
  };
  var SOCIAL_ICONS = {
    linkedin: "linkedin",
    x: "twitter",
    facebook: "facebook",
    instagram: "instagram",
    github: "github",
    youtube: "youtube",
  };

  function socialEntries(social) {
    if (!social || typeof social !== "object") return [];
    return Object.keys(social)
      .filter(function (key) {
        return SOCIAL_KEYS.indexOf(key) !== -1 && typeof social[key] === "string" && /^https?:\/\//.test(social[key]);
      })
      .map(function (key) {
        return { key: key, url: social[key] };
      });
  }

  function socialLinksHTML(social, extra) {
    var entries = socialEntries(social);
    if (!entries.length) return "";
    return (
      '<ul class="flex flex-wrap gap-2 ' +
      (extra || "") +
      '">' +
      entries
        .map(function (entry) {
          return (
            '<li><a href="' +
            esc(entry.url) +
            '" target="_blank" rel="noopener noreferrer" aria-label="' +
            SOCIAL_LABELS[entry.key] +
            '" class="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-hairline hover:text-gold">' +
            icon(SOCIAL_ICONS[entry.key], "h-4 w-4") +
            "</a></li>"
          );
        })
        .join("") +
      "</ul>"
    );
  }

  function footerHeading(label) {
    return '<h2 class="mb-4 text-sm font-semibold uppercase tracking-widest text-gold">' + esc(label) + "</h2>";
  }

  function footerHTML() {
    var settings = DATA.settings;
    var year = new Date().getFullYear();
    var address = pick(settings, "address");

    var explore = [
      ["about.html", "nav.about"],
      ["services.html", "nav.services"],
      ["portfolio.html", "nav.portfolio"],
      ["blog.html", "nav.blog"],
      ["contact.html", "nav.contact"],
    ];

    var exploreList = explore
      .map(function (pair) {
        return (
          '<li><a href="' +
          pair[0] +
          '" class="text-muted-foreground transition-colors hover:text-foreground">' +
          esc(t(pair[1])) +
          "</a></li>"
        );
      })
      .join("");

    var serviceList = DATA.services
      .slice(0, 6)
      .map(function (service) {
        return (
          '<li><a href="service.html?slug=' +
          encodeURIComponent(service.slug) +
          '" class="text-muted-foreground transition-colors hover:text-foreground">' +
          esc(pick(service, "title")) +
          "</a></li>"
        );
      })
      .join("");

    var contactList = "";
    if (settings.email) {
      contactList +=
        '<li class="flex items-start gap-3">' +
        icon("mail", "mt-0.5 h-4 w-4 text-gold") +
        '<a href="mailto:' +
        esc(settings.email) +
        '" class="hover:text-foreground">' +
        esc(settings.email) +
        "</a></li>";
    }
    if (settings.phone) {
      contactList +=
        '<li class="flex items-start gap-3">' +
        icon("phone", "mt-0.5 h-4 w-4 text-gold") +
        '<a href="tel:' +
        esc(String(settings.phone).replace(/\s/g, "")) +
        '" dir="ltr" class="hover:text-foreground">' +
        esc(settings.phone) +
        "</a></li>";
    }
    if (address) {
      contactList +=
        '<li class="flex items-start gap-3">' +
        icon("map-pin", "mt-0.5 h-4 w-4 text-gold") +
        "<span>" +
        esc(address) +
        "</span></li>";
    }

    return (
      '<footer class="relative border-t border-border bg-surface">' +
      '<div class="container-x grid gap-12 py-16 md:grid-cols-12">' +
      '<div class="md:col-span-4">' +
      brandHTML() +
      '<p class="mt-5 max-w-sm leading-relaxed text-muted-foreground">' +
      esc(pick(settings, "description") || t("home.introBody")) +
      "</p>" +
      socialLinksHTML(settings.social, "mt-6") +
      "</div>" +
      '<div class="md:col-span-2">' +
      footerHeading(t("footer.explore")) +
      '<ul class="space-y-3 text-sm">' +
      exploreList +
      "</ul></div>" +
      '<div class="md:col-span-3">' +
      footerHeading(t("footer.services")) +
      '<ul class="space-y-3 text-sm">' +
      serviceList +
      "</ul></div>" +
      '<div class="md:col-span-3">' +
      footerHeading(t("footer.contact")) +
      '<ul class="space-y-4 text-sm text-muted-foreground">' +
      contactList +
      "</ul></div>" +
      "</div>" +
      '<div class="border-t border-border">' +
      '<div class="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted-foreground sm:flex-row">' +
      "<p>© " +
      year +
      " " +
      esc(brandName()) +
      ". " +
      esc(t("footer.rights")) +
      "</p>" +
      (state.user && state.user.is_staff
        ? '<a href="/admin/" class="hover:text-gold">' + esc(t("footer.admin")) + "</a>"
        : "") +
      "</div></div></footer>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Shared page components                                              */
  /* ------------------------------------------------------------------ */

  function serviceCard(service, index) {
    var iconBlock =
      '<span class="mb-8 flex items-center justify-between">' +
      '<span class="flex h-12 w-12 items-center justify-center rounded-lg border border-hairline text-gold transition-colors group-hover:bg-primary group-hover:text-primary-foreground">' +
      icon(service.icon, "h-5 w-5") +
      "</span>" +
      (index != null
        ? '<span class="font-display text-sm text-muted-foreground">' +
          String(index + 1).padStart(2, "0") +
          "</span>"
        : "") +
      "</span>";

    return (
      '<a href="service.html?slug=' +
      encodeURIComponent(service.slug) +
      '" class="card-lux group flex h-full flex-col p-7 hover:-translate-y-1">' +
      iconBlock +
      '<h3 class="text-xl font-semibold text-foreground">' +
      esc(pick(service, "title")) +
      "</h3>" +
      '<p class="mt-3 flex-1 leading-relaxed text-muted-foreground">' +
      esc(pick(service, "summary")) +
      "</p>" +
      '<span class="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gold">' +
      esc(t("services.learnMore")) +
      icon("arrow-up-right", "h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100") +
      "</span></a>"
    );
  }

  function projectCard(project) {
    var media = project.cover_image_url
      ? '<img src="' +
        esc(project.cover_image_url) +
        '" alt="' +
        esc(pick(project, "title")) +
        '" loading="lazy" decoding="async" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />'
      : '<div class="flex h-full w-full items-center justify-center bg-grid text-muted-foreground">' +
        icon("image", "h-10 w-10") +
        "</div>";

    return (
      '<a href="project.html?slug=' +
      encodeURIComponent(project.slug) +
      '" class="group block">' +
      '<div class="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface">' +
      media +
      '<div class="absolute inset-x-0 bottom-0 h-1/2 bg-fade-bottom opacity-80"></div>' +
      (project.is_featured
        ? '<span class="absolute start-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">' +
          esc(t("portfolio.featured")) +
          "</span>"
        : "") +
      "</div>" +
      '<div class="mt-5 flex items-start justify-between gap-4"><div>' +
      '<p class="text-xs font-semibold uppercase tracking-widest text-gold">' +
      esc(catLabel(project.category)) +
      "</p>" +
      '<h3 class="mt-2 text-xl font-semibold text-foreground transition-colors group-hover:text-gold-soft">' +
      esc(pick(project, "title")) +
      "</h3>" +
      '<p class="mt-2 line-clamp-2 text-muted-foreground">' +
      esc(pick(project, "summary")) +
      "</p></div>" +
      icon("arrow-up-right", "mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-colors group-hover:text-gold rtl:-scale-x-100") +
      "</div></a>"
    );
  }

  function postCard(post) {
    var category = findPostCategory(post.category_id);
    var media = post.cover_image_url
      ? '<img src="' +
        esc(post.cover_image_url) +
        '" alt="" loading="lazy" decoding="async" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />'
      : '<div class="relative flex h-full w-full items-center justify-center bg-veil">' +
        '<div class="absolute inset-0 bg-grid opacity-70"></div>' +
        '<span class="relative font-display text-5xl font-bold text-gold-gradient opacity-70">H</span>' +
        "</div>";

    return (
      '<a href="post.html?slug=' +
      encodeURIComponent(post.slug) +
      '" class="card-lux group flex h-full flex-col overflow-hidden">' +
      '<div class="aspect-[16/9] overflow-hidden border-b border-border bg-surface">' +
      media +
      "</div>" +
      '<div class="flex flex-1 flex-col p-6">' +
      '<div class="flex items-center gap-3 text-xs text-muted-foreground">' +
      (category
        ? '<span class="font-semibold uppercase tracking-widest text-gold">' + esc(pick(category, "name")) + "</span>"
        : "") +
      "<span>" +
      esc(fmtDate(post.published_at)) +
      "</span></div>" +
      '<h3 class="mt-3 text-lg font-semibold leading-snug text-foreground group-hover:text-gold-soft">' +
      esc(pick(post, "title")) +
      "</h3>" +
      '<p class="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">' +
      esc(pick(post, "excerpt")) +
      "</p></div></a>"
    );
  }

  function findPostCategory(id) {
    var list = DATA.blog_categories || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function sectionHeader(opts) {
    opts = opts || {};
    var center = opts.align === "center";
    var wrapper =
      "mb-12 flex flex-col gap-6 md:mb-16 " +
      (center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between") +
      " " +
      (opts.className || "");
    return (
      '<div class="' +
      wrapper.replace(/\s+/g, " ").trim() +
      '">' +
      '<div class="' +
      (center ? "max-w-2xl mx-auto" : "max-w-2xl") +
      '">' +
      (opts.eyebrow ? '<p class="eyebrow mb-4">' + esc(opts.eyebrow) + "</p>" : "") +
      '<h2 class="text-3xl font-semibold leading-tight text-foreground md:text-[2.6rem]">' +
      esc(opts.title) +
      "</h2>" +
      (opts.subtitle ? '<p class="mt-4 text-lg leading-relaxed text-muted-foreground">' + esc(opts.subtitle) + "</p>" : "") +
      "</div>" +
      (opts.action || "") +
      "</div>"
    );
  }

  function pageHero(opts) {
    return (
      '<section class="relative overflow-hidden border-b border-border bg-veil pb-16 pt-36 md:pb-24 md:pt-44">' +
      '<div class="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"></div>' +
      '<div class="container-x relative">' +
      '<p class="eyebrow mb-5 animate-fade-up">' +
      esc(opts.eyebrow) +
      "</p>" +
      '<h1 class="max-w-4xl animate-fade-up text-4xl font-semibold leading-[1.1] text-foreground [animation-delay:80ms] md:text-6xl">' +
      esc(opts.title) +
      "</h1>" +
      (opts.subtitle
        ? '<p class="mt-6 max-w-2xl animate-fade-up text-lg leading-relaxed text-muted-foreground [animation-delay:160ms]">' +
          esc(opts.subtitle) +
          "</p>"
        : "") +
      (opts.children || "") +
      "</div></section>"
    );
  }

  function emptyState(message, iconHTML) {
    return (
      '<div class="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border px-6 py-16 text-center">' +
      (iconHTML || "") +
      '<p class="max-w-md text-muted-foreground">' +
      esc(message) +
      "</p></div>"
    );
  }

  function ctaBand() {
    return (
      '<section class="container-x py-24">' +
      '<div class="relative overflow-hidden rounded-3xl border border-hairline bg-surface px-6 py-16 text-center md:px-16 md:py-24">' +
      '<div class="pointer-events-none absolute inset-0 bg-veil"></div>' +
      '<div class="pointer-events-none absolute -top-40 start-1/2 h-80 w-80 -translate-x-1/2 rounded-full border border-hairline opacity-40 animate-slow-spin"></div>' +
      '<div class="relative">' +
      '<p class="eyebrow mb-5 justify-center">' +
      esc(t("cta.eyebrow")) +
      "</p>" +
      '<h2 class="mx-auto max-w-2xl text-3xl font-semibold text-foreground md:text-5xl">' +
      esc(t("cta.title")) +
      "</h2>" +
      '<p class="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">' +
      esc(t("cta.body")) +
      "</p>" +
      '<div class="mt-10 flex flex-wrap items-center justify-center gap-3">' +
      btnLink("contact.html?type=project", esc(t("cta.primary")) + icon("arrow-up-right", "rtl:-scale-x-100"), {
        variant: "hero",
        size: "lg",
      }) +
      btnLink("contact.html", esc(t("cta.secondary")), { variant: "outline", size: "lg" }) +
      "</div></div></div></section>"
    );
  }

  function notFoundBlock(title, backHref, backLabel) {
    return (
      '<div class="container-x py-48 text-center">' +
      '<h1 class="text-3xl font-semibold text-foreground">' +
      esc(title) +
      "</h1>" +
      btnLink(backHref, esc(backLabel), { className: "mt-8" }) +
      "</div>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Overlays — mobile sheet + welcome dialog                            */
  /* ------------------------------------------------------------------ */

  var OVERLAY_OVERLAY =
    "fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0";

  var OVERLAY_CLOSE =
    "absolute end-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";

  function removeOverlays() {
    var nodes = document.querySelectorAll("[data-overlay]");
    for (var i = 0; i < nodes.length; i++) {
      (function (node) {
        var els = node.querySelectorAll("[data-el]");
        for (var j = 0; j < els.length; j++) els[j].setAttribute("data-state", "closed");
        global.setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 300);
      })(nodes[i]);
    }
    document.body.style.overflow = "";
  }

  function closeOverlays() {
    var welcome = document.querySelector('[data-overlay][data-welcome="1"]');
    if (welcome) dismissWelcome();
    removeOverlays();
  }

  function dismissWelcome() {
    try {
      global.sessionStorage.setItem("horus_welcome_dismissed", "1");
    } catch (e) {
      global.console.warn("Could not save the welcome dialog preference.", e);
    }
  }

  function showWelcome() {
    if (!state.user || state.user.authenticated) return;
    try {
      if (global.sessionStorage.getItem("horus_welcome_dismissed") === "1") return;
    } catch (e) {
      global.console.warn("Could not read the welcome dialog preference.", e);
    }
    var next = global.location.pathname + global.location.search;
    var loginHref = "/account/login/?next=" + encodeURIComponent(next);
    var registerHref = "/account/register/?next=" + encodeURIComponent(next);
    var clientMeta = document.querySelector('meta[name="google-client-id"]');
    var nonceMeta = document.querySelector('meta[name="google-login-nonce"]');
    var googleClientId = clientMeta ? clientMeta.content : "";
    var googleNonce = nonceMeta ? nonceMeta.content : "";
    var googleSection = googleClientId && googleNonce
      ? '<div class="mt-6 flex flex-col gap-3"><div class="flex justify-center" data-google-button></div>' +
        '<p data-google-error class="hidden rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive" role="alert"></p>' +
        '<div class="flex items-center gap-3 text-xs text-muted-foreground"><span class="h-px flex-1 bg-border"></span>' +
        esc(t("auth.or")) + '<span class="h-px flex-1 bg-border"></span></div></div>'
      : "";
    mountOverlay(
      '<div data-el="overlay" data-state="open" class="' + OVERLAY_OVERLAY + '"></div>' +
      '<section data-el="panel" data-state="open" role="dialog" aria-modal="true" aria-labelledby="welcome-title" class="fixed left-[50%] top-[50%] z-50 w-[calc(100%-2rem)] max-w-md translate-x-[-50%] translate-y-[-50%] rounded-xl border border-hairline bg-background p-8 shadow-elegant">' +
      '<div class="flex flex-col items-center text-center">' +
      mark("h-12 w-12") +
      '<h2 id="welcome-title" class="mt-5 font-display text-2xl font-semibold text-foreground">' + esc(t("welcome.title")) + "</h2>" +
      '<p class="mt-3 text-sm leading-relaxed text-muted-foreground">' + esc(t("welcome.body")) + "</p></div>" +
      googleSection +
      '<div class="' + (googleSection ? "mt-3 " : "mt-6 ") + 'flex flex-col gap-3">' +
      btnLink(loginHref, esc(t("account.signIn")), { className: "w-full", attrs: ' data-action="close-overlay"' }) +
      btnLink(registerHref, esc(t("auth.title.signup")), { variant: "outline", className: "w-full", attrs: ' data-action="close-overlay"' }) +
      '<button type="button" data-action="welcome-dismiss" class="mt-1 text-sm text-muted-foreground underline-offset-4 hover:text-gold hover:underline">' + esc(t("welcome.skip")) + "</button>" +
      "</div></section>",
      true
    );
    if (googleSection && global.HorusGoogleSignIn) {
      global.HorusGoogleSignIn.renderButton(document.querySelector('[data-overlay][data-welcome="1"] [data-google-button]'), {
        clientId: googleClientId,
        nonce: googleNonce,
        onCredential: function (credential) {
          global.HorusGoogleSignIn.signIn(credential, next).then(function (result) {
            global.location.assign(result.redirect_url || "/");
          }).catch(showGoogleError);
        },
        onError: showGoogleError,
      });
    }

    function showGoogleError(error) {
      var errorElement = document.querySelector('[data-overlay][data-welcome="1"] [data-google-error]');
      if (!errorElement) return;
      var code = typeof error === "string" ? error : error && error.code;
      var key = {
        google_unavailable: "auth.googleUnavailable",
        google_not_configured: "auth.googleUnavailable",
        google_session_expired: "auth.googleReload",
        invalid_google_credential: "auth.googleFailed",
        google_account_mismatch: "auth.googleAccountMismatch",
        email_exists: "auth.emailExists",
        inactive_account: "auth.googleFailed",
      }[code] || "auth.requestFailed";
      errorElement.textContent = t(key);
      errorElement.classList.remove("hidden");
    }
  }

  function mountOverlay(html, isWelcome) {
    removeOverlays();
    var wrapper = document.createElement("div");
    wrapper.setAttribute("data-overlay", "1");
    if (isWelcome) wrapper.setAttribute("data-welcome", "1");
    wrapper.innerHTML = html;
    document.body.appendChild(wrapper);
    document.body.style.overflow = "hidden";
  }

  function openSheet() {
    var side = dir() === "rtl" ? "left" : "right";
    var sideClass =
      side === "right"
        ? "inset-y-0 right-0 h-full border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right"
        : "inset-y-0 left-0 h-full border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left";

    var nav = NAV.map(function (item) {
      return (
        '<a href="' +
        item.to +
        '" data-action="close-overlay" class="' +
        navLinkClass(true, navActive(item)) +
        '">' +
        esc(t(item.key)) +
        "</a>"
      );
    }).join("");

    mountOverlay(
      '<div data-el="overlay" data-state="open" class="' +
        OVERLAY_OVERLAY +
        '"></div>' +
        '<div data-el="panel" data-state="open" role="dialog" aria-modal="true" class="fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out w-[85vw] max-w-sm border-border ' +
        sideClass +
        '">' +
        '<button type="button" data-action="close-overlay" class="' +
        OVERLAY_CLOSE +
        '">' +
        icon("x", "h-4 w-4") +
        '<span class="sr-only">Close</span></button>' +
        '<div class="flex flex-col space-y-2 text-center sm:text-start pe-8">' +
        '<h2 class="text-lg font-semibold text-foreground text-start">' +
        '<span class="font-display tracking-[0.25em]">' +
        esc(brandName()) +
        "</span></h2></div>" +
        '<nav aria-label="Mobile" class="mt-6 flex flex-col gap-1 px-4">' +
        nav +
        "</nav>" +
        '<div class="mt-6 flex flex-col gap-3 px-7">' +
        langSwitcherHTML("w-full justify-center") +
        signInHTML("") +
        btnLink("contact.html?type=project", esc(t("nav.startProject")), { attrs: ' data-action="close-overlay"' }) +
        "</div></div>",
      false
    );
  }

  /** Generic centered dialog (mirrors ui/dialog.tsx). */
  function openDialog(contentHTML, contentClass) {
    mountOverlay(
      '<div data-el="overlay" data-state="open" class="' +
        OVERLAY_OVERLAY +
        '"></div>' +
        '<div data-el="panel" data-state="open" role="dialog" aria-modal="true" class="fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg ' +
        (contentClass || "") +
        '">' +
        '<button type="button" data-action="close-overlay" class="' +
        OVERLAY_CLOSE.replace("end-4", "right-4") +
        '">' +
        icon("x", "h-4 w-4") +
        '<span class="sr-only">Close</span></button>' +
        contentHTML +
        "</div>",
      false
    );
  }

  /* ------------------------------------------------------------------ */
  /* Render pipeline                                                     */
  /* ------------------------------------------------------------------ */

  function updateHeaderScroll() {
    var el = document.getElementById("site-header");
    if (!el) return;
    var on = global.scrollY > 12;
    el.classList.toggle("border-b", on);
    el.classList.toggle("border-border", on);
    el.classList.toggle("bg-background/85", on);
    el.classList.toggle("backdrop-blur-xl", on);
    el.classList.toggle("bg-transparent", !on);
  }

  function render() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = dir();

    var header = document.getElementById("site-header-slot");
    if (header) header.innerHTML = headerHTML();

    var footer = document.getElementById("site-footer-slot");
    if (footer) footer.innerHTML = footerHTML();

    var main = document.getElementById("main");
    if (main) main.innerHTML = typeof global.HORUS_PAGE === "function" ? global.HORUS_PAGE() : "";

    updateHeaderScroll();
    if (typeof global.HORUS_AFTER === "function") global.HORUS_AFTER();
  }

  async function fetchJSON(path) {
    var response = await global.fetch(path, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      throw new Error("Request to " + path + " failed with status " + response.status);
    }
    return response.json();
  }

  async function fetchCollection(path) {
    var rows = [];
    var next = path;
    while (next) {
      var payload = await fetchJSON(next);
      if (Array.isArray(payload)) {
        rows = rows.concat(payload);
        next = null;
      } else if (payload && Array.isArray(payload.results)) {
        rows = rows.concat(payload.results);
        next = payload.next;
        if (next) {
          var nextURL = new URL(next, global.location.href);
          if (nextURL.origin !== global.location.origin) {
            throw new Error("The API returned a pagination link for another origin.");
          }
          next = nextURL.pathname + nextURL.search;
        }
      } else {
        throw new Error("The API returned an invalid collection for " + path + ".");
      }
    }
    return rows;
  }

  async function loadPublicData() {
    var results = await Promise.all([
      fetchCollection("/api/v1/settings/"),
      fetchCollection("/api/v1/services/"),
      fetchCollection("/api/v1/projects/"),
      fetchCollection("/api/v1/blog/categories/"),
      fetchCollection("/api/v1/blog/posts/"),
      fetchCollection("/api/v1/testimonials/"),
    ]);
    var settings = results[0][0];
    if (!settings) throw new Error("The site settings record is missing.");

    DATA.settings = settings;
    DATA.services = results[1];
    DATA.projects = results[2].map(function (project) {
      project.project_images = (project.images || []).map(function (image) {
        return {
          id: image.id,
          alt: image.alt,
          sort_order: image.sort_order,
          url: image.image_url,
        };
      });
      return project;
    });
    DATA.blog_categories = results[3];
    DATA.posts = results[4].map(function (post) {
      post.category_id = post.category;
      return post;
    });
    DATA.testimonials = results[5];
  }

  async function loadCurrentUser() {
    var user = await fetchJSON("/api/v1/auth/session/");
    if (!user || typeof user.authenticated !== "boolean") {
      throw new Error("The session endpoint returned an invalid user response.");
    }
    state.user = user;
  }

  function showLoadError(error) {
    global.console.error("Could not load HORUS website content.", error);
    var main = document.getElementById("main");
    if (!main) return;
    main.innerHTML =
      '<section class="container-x flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">' +
      '<p class="eyebrow mb-5">HORUS</p>' +
      '<h1 class="text-3xl font-semibold text-foreground">Website content could not be loaded</h1>' +
      '<p class="mt-4 max-w-xl leading-relaxed text-muted-foreground">تَعذّر تحميل محتوى الموقع. تأكد من تشغيل الخادم ثم أعد تحميل الصفحة.</p>' +
      '<button type="button" class="mt-8 rounded-md border border-border px-5 py-3 text-foreground hover:border-hairline" onclick="window.location.reload()">Try again · إعادة المحاولة</button>' +
      "</section>";
  }

  function setLang(next) {
    if (!I.isLang(next) || next === state.lang) return;
    state.lang = next;
    I.writeStoredLang(next);
    closeOverlays();
    render();
  }

  function onDocumentClick(event) {
    var target = event.target;
    var actionEl = target && target.closest ? target.closest("[data-action]") : null;
    if (!actionEl) {
      if (target && target.getAttribute && target.getAttribute("data-el") === "overlay") closeOverlays();
      return;
    }
    var action = actionEl.getAttribute("data-action");
    if (action === "toggle-lang") setLang(state.lang === "en" ? "ar" : "en");
    else if (action === "open-menu") openSheet();
    else if (action === "welcome-dismiss") {
      dismissWelcome();
      removeOverlays();
    }
    else if (action === "close-overlay") closeOverlays();
  }

  function onKeyDown(event) {
    if (event.key === "Escape") closeOverlays();
  }

  function init() {
    state.page = document.body.getAttribute("data-page") || "";

    global.addEventListener("scroll", updateHeaderScroll, { passive: true });
    document.addEventListener("click", onDocumentClick);
    document.addEventListener("keydown", onKeyDown);

    var main = document.getElementById("main");
    if (main) {
      main.innerHTML =
        '<section class="container-x flex min-h-[60vh] items-center justify-center py-24 text-center">' +
        '<p class="text-muted-foreground">Loading HORUS… جارٍ تحميل الموقع…</p></section>';
    }
    Promise.all([loadPublicData(), loadCurrentUser()])
      .then(function () {
        var stored = I.readStoredLang();
        var fallback = I.isLang(DATA.settings.default_language) ? DATA.settings.default_language : "en";
        state.lang = stored || fallback;
        render();
        showWelcome();
      })
      .catch(showLoadError);
  }

  function sanitizeHTML(html) {
    var allowedTags = new Set([
      "A", "B", "BLOCKQUOTE", "BR", "CODE", "EM", "H2", "H3",
      "LI", "OL", "P", "PRE", "STRONG", "UL",
    ]);
    var template = document.createElement("template");
    template.innerHTML = String(html == null ? "" : html);

    function clean(parent) {
      Array.from(parent.children).forEach(function (element) {
        if (!allowedTags.has(element.tagName)) {
          if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "SVG", "MATH"].indexOf(element.tagName) !== -1) {
            element.remove();
          } else {
            clean(element);
            element.replaceWith.apply(element, Array.from(element.childNodes));
          }
          return;
        }

        Array.from(element.attributes).forEach(function (attribute) {
          if (element.tagName !== "A" || attribute.name !== "href") {
            element.removeAttribute(attribute.name);
          }
        });
        if (element.tagName === "A" && element.hasAttribute("href")) {
          try {
            var url = new URL(element.getAttribute("href"), global.location.origin);
            if (["http:", "https:", "mailto:"].indexOf(url.protocol) === -1) {
              element.removeAttribute("href");
            }
          } catch (error) {
            element.removeAttribute("href");
          }
        }
        clean(element);
      });
    }

    clean(template.content);
    return template.innerHTML;
  }

  /* ------------------------------------------------------------------ */
  /* Public API                                                          */
  /* ------------------------------------------------------------------ */

  global.Horus = {
    init: init,
    render: render,
    setLang: setLang,
    // i18n
    lang: lang,
    dir: dir,
    user: user,
    t: t,
    pick: pick,
    pickList: pickList,
    catLabel: catLabel,
    fmtDate: fmtDate,
    readMinutes: readMinutes,
    // helpers
    esc: esc,
    sanitizeHTML: sanitizeHTML,
    icon: icon,
    mark: mark,
    btn: btn,
    btnLink: btnLink,
    btnClass: btnClass,
    getQuery: getQuery,
    setQuery: setQuery,
    data: DATA,
    // components
    brandHTML: brandHTML,
    socialLinksHTML: socialLinksHTML,
    serviceCard: serviceCard,
    projectCard: projectCard,
    postCard: postCard,
    sectionHeader: sectionHeader,
    pageHero: pageHero,
    emptyState: emptyState,
    ctaBand: ctaBand,
    notFoundBlock: notFoundBlock,
    // overlays
    openDialog: openDialog,
    closeOverlays: closeOverlays,
  };
})(window);
