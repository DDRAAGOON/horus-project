/* About page — mirrors src/routes/about.tsx. */
(function () {
  "use strict";

  window.HORUS_PAGE = function () {
    var t = Horus.t,
      pick = Horus.pick,
      esc = Horus.esc,
      icon = Horus.icon;
    var settings = Horus.data.settings;
    var services = Horus.data.services;
    var html = "";

    html += Horus.pageHero({
      eyebrow: t("about.eyebrow"),
      title: t("about.title"),
      subtitle: pick(settings, "tagline"),
    });

    /* Overview */
    html +=
      '<section class="container-x grid items-center gap-12 py-24 md:grid-cols-2 md:py-32">' +
      '<div class="overflow-hidden rounded-2xl border border-border shadow-elegant">' +
      '<img src="/static/assets/images/about-studio.jpg" alt="" loading="lazy" decoding="async" class="aspect-[4/3] h-full w-full object-cover" />' +
      "</div><div>" +
      '<p class="eyebrow mb-5">' +
      esc(t("about.overviewTitle")) +
      "</p>" +
      '<p class="text-2xl leading-relaxed text-foreground">' +
      esc(pick(settings, "description") || t("home.introBody")) +
      "</p>" +
      '<p class="mt-6 text-lg leading-relaxed text-muted-foreground">' +
      esc(t("home.introBody")) +
      "</p></div></section>";

    /* Vision / Mission */
    var cards = [
      { icon: "eye", title: t("about.vision"), body: pick(settings, "vision") || t("about.title") },
      { icon: "target", title: t("about.mission"), body: pick(settings, "mission") || t("home.introBody") },
    ];
    html +=
      '<section class="border-y border-border bg-surface py-24"><div class="container-x grid gap-6 md:grid-cols-2">' +
      cards
        .map(function (card) {
          return (
            '<div class="card-lux p-10">' +
            icon(card.icon, "h-7 w-7 text-gold") +
            '<h2 class="mt-6 text-2xl font-semibold text-foreground">' +
            esc(card.title) +
            "</h2>" +
            '<p class="mt-4 text-lg leading-relaxed text-muted-foreground">' +
            esc(card.body) +
            "</p></div>"
          );
        })
        .join("") +
      "</div></section>";

    /* Values */
    html +=
      '<section class="container-x py-24 md:py-32">' +
      Horus.sectionHeader({ eyebrow: t("about.valuesEyebrow"), title: t("about.valuesTitle") }) +
      '<div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">';
    for (var v = 1; v <= 4; v++) {
      html +=
        '<div class="border-t border-hairline pt-6">' +
        '<h3 class="text-xl font-semibold text-gold">' +
        esc(t("about.v" + v + ".title")) +
        "</h3>" +
        '<p class="mt-3 leading-relaxed text-muted-foreground">' +
        esc(t("about.v" + v + ".body")) +
        "</p></div>";
    }
    html += "</div></section>";

    /* Methodology */
    html +=
      '<section class="border-y border-border bg-surface py-24 md:py-32"><div class="container-x">' +
      Horus.sectionHeader({ eyebrow: t("about.methodEyebrow"), title: t("about.methodTitle") }) +
      '<ol class="grid gap-6 md:grid-cols-4">';
    for (var m = 1; m <= 4; m++) {
      html +=
        '<li class="card-lux p-7">' +
        '<span class="font-display text-4xl font-bold text-gold-gradient">0' +
        m +
        "</span>" +
        '<h3 class="mt-5 text-lg font-semibold text-foreground">' +
        esc(t("about.m" + m + ".title")) +
        "</h3>" +
        '<p class="mt-3 leading-relaxed text-muted-foreground">' +
        esc(t("about.m" + m + ".body")) +
        "</p></li>";
    }
    html += "</ol></div></section>";

    /* Capabilities */
    if (services.length) {
      html +=
        '<section class="container-x py-24 md:py-32">' +
        Horus.sectionHeader({ eyebrow: t("about.capEyebrow"), title: t("about.capTitle") }) +
        '<ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">' +
        services
          .map(function (service) {
            return (
              '<li class="flex items-center gap-4 rounded-xl border border-border p-5">' +
              icon(service.icon, "h-5 w-5 shrink-0 text-gold") +
              '<span class="font-medium text-foreground">' +
              esc(pick(service, "title")) +
              "</span></li>"
            );
          })
          .join("") +
        "</ul></section>";
    }

    html += Horus.ctaBand();
    return html;
  };

  Horus.init();
})();
