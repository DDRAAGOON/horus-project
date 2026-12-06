/* Service detail page — mirrors src/routes/services.$slug.tsx. Reads ?slug=. */
(function () {
  "use strict";

  function findService(slug) {
    var list = Horus.data.services;
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return list[i];
    return null;
  }

  window.HORUS_PAGE = function () {
    var t = Horus.t,
      pick = Horus.pick,
      pickList = Horus.pickList,
      esc = Horus.esc,
      icon = Horus.icon;
    var slug = Horus.getQuery("slug");
    var service = findService(slug);

    if (!service) {
      return Horus.notFoundBlock(t("services.notFound"), "services.html", t("nav.services"));
    }

    var features = pickList(service, "features");
    var others = Horus.data.services
      .filter(function (item) {
        return item.slug !== slug;
      })
      .slice(0, 3);
    var html = "";

    /* Hero */
    html +=
      '<section class="relative overflow-hidden border-b border-border bg-veil pb-20 pt-36 md:pt-44">' +
      '<div class="pointer-events-none absolute inset-0 bg-grid opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"></div>' +
      '<div class="container-x relative grid gap-12 md:grid-cols-12">' +
      '<div class="md:col-span-7">' +
      '<a href="services.html" class="eyebrow mb-6">' +
      esc(t("nav.services")) +
      "</a>" +
      '<span class="mb-6 flex h-14 w-14 items-center justify-center rounded-xl border border-hairline text-gold">' +
      icon(service.icon, "h-6 w-6") +
      "</span>" +
      '<h1 class="text-4xl font-semibold leading-tight text-foreground md:text-6xl">' +
      esc(pick(service, "title")) +
      "</h1>" +
      '<p class="mt-6 max-w-2xl text-xl leading-relaxed text-muted-foreground">' +
      esc(pick(service, "summary")) +
      "</p>" +
      Horus.btnLink(
        "contact.html?type=project&service=" + encodeURIComponent(service.slug),
        esc(t("services.inquire")) + icon("arrow-up-right", "rtl:-scale-x-100"),
        { variant: "hero", size: "lg", className: "mt-10" }
      ) +
      "</div>" +
      (service.image_url
        ? '<div class="md:col-span-5"><img src="' +
          esc(service.image_url) +
          '" alt="' +
          esc(pick(service, "title")) +
          '" class="aspect-[4/3] w-full rounded-2xl border border-border object-cover shadow-elegant" /></div>'
        : "") +
      "</div></section>";

    /* Description + features */
    html +=
      '<section class="container-x grid gap-16 py-20 md:grid-cols-12 md:py-28">' +
      '<div class="md:col-span-7"><p class="whitespace-pre-line text-lg leading-relaxed text-muted-foreground">' +
      esc(pick(service, "description")) +
      "</p></div>";
    if (features.length > 0) {
      html +=
        '<div class="md:col-span-5"><div class="card-lux p-8">' +
        '<h2 class="text-lg font-semibold text-foreground">' +
        esc(t("services.features")) +
        "</h2>" +
        '<ul class="mt-6 space-y-4">' +
        features
          .map(function (feature) {
            return (
              '<li class="flex items-start gap-3 text-muted-foreground">' +
              icon("check", "mt-1 h-4 w-4 shrink-0 text-gold") +
              "<span>" +
              esc(feature) +
              "</span></li>"
            );
          })
          .join("") +
        "</ul>" +
        Horus.btnLink(
          "contact.html?type=project&service=" + encodeURIComponent(service.slug),
          esc(t("services.inquire")),
          { className: "mt-8 w-full" }
        ) +
        "</div></div>";
    }
    html += "</section>";

    /* Other services */
    if (others.length > 0) {
      html +=
        '<section class="border-t border-border bg-surface py-20"><div class="container-x">' +
        '<h2 class="mb-10 text-2xl font-semibold text-foreground">' +
        esc(t("services.other")) +
        "</h2>" +
        '<div class="grid gap-5 md:grid-cols-3">' +
        others
          .map(function (item) {
            return Horus.serviceCard(item);
          })
          .join("") +
        "</div></div></section>";
    }

    return html;
  };

  Horus.init();
})();
