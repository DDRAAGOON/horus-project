/* Services list page — mirrors src/routes/services.index.tsx. */
(function () {
  "use strict";

  window.HORUS_PAGE = function () {
    var t = Horus.t;
    var services = Horus.data.services;

    return (
      Horus.pageHero({ eyebrow: t("services.eyebrow"), title: t("services.title"), subtitle: t("services.subtitle") }) +
      '<section class="container-x py-20 md:py-28">' +
      '<div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">' +
      (services.length
        ? services
            .map(function (service, index) {
              return Horus.serviceCard(service, index);
            })
            .join("")
        : Horus.emptyState(t("services.empty"))) +
      "</div></section>" +
      Horus.ctaBand()
    );
  };

  Horus.init();
})();
