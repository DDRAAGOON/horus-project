/* Project detail page — mirrors src/routes/portfolio.$slug.tsx. Reads ?slug=. */
(function () {
  "use strict";

  function findProject(slug) {
    var list = Horus.data.projects;
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return list[i];
    return null;
  }

  window.HORUS_PAGE = function () {
    var t = Horus.t,
      pick = Horus.pick,
      pickList = Horus.pickList,
      esc = Horus.esc,
      icon = Horus.icon;
    var project = findProject(Horus.getQuery("slug"));

    if (!project) {
      return Horus.notFoundBlock(t("portfolio.notFound"), "portfolio.html", t("portfolio.back"));
    }

    var features = pickList(project, "features");
    var images = project.project_images || [];
    var technologies = project.technologies || [];
    var facts = [];
    if (project.client_name) facts.push({ label: t("portfolio.client"), value: project.client_name });
    facts.push({ label: t("portfolio.category"), value: Horus.catLabel(project.category) });
    if (project.completion_date) facts.push({ label: t("portfolio.completed"), value: Horus.fmtDate(project.completion_date) });

    var html = "";

    /* Hero */
    html +=
      '<section class="border-b border-border pb-16 pt-36 md:pt-44"><div class="container-x">' +
      '<a href="portfolio.html" class="flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-gold">' +
      icon("arrow-left", "h-4 w-4 rtl:-scale-x-100") +
      esc(t("portfolio.back")) +
      "</a>" +
      '<p class="eyebrow mb-5 mt-10">' +
      esc(Horus.catLabel(project.category)) +
      "</p>" +
      '<h1 class="max-w-4xl text-4xl font-semibold leading-tight text-foreground md:text-6xl">' +
      esc(pick(project, "title")) +
      "</h1>" +
      '<p class="mt-6 max-w-2xl text-xl leading-relaxed text-muted-foreground">' +
      esc(pick(project, "summary")) +
      "</p>" +
      (project.external_url
        ? Horus.btnLink(
            esc(project.external_url),
            esc(t("portfolio.visit")) + icon("arrow-up-right", "rtl:-scale-x-100"),
            { variant: "hero", size: "lg", className: "mt-10", attrs: ' target="_blank" rel="noopener noreferrer"' }
          )
        : "") +
      "</div></section>";

    /* Cover image */
    if (project.cover_image_url) {
      html +=
        '<div class="container-x -mb-4 pt-12">' +
        '<img src="' +
        esc(project.cover_image_url) +
        '" alt="' +
        esc(pick(project, "title")) +
        '" class="aspect-[16/9] w-full rounded-2xl border border-border object-cover shadow-elegant" />' +
        "</div>";
    }

    /* Description + facts */
    html +=
      '<section class="container-x grid gap-16 py-20 md:grid-cols-12">' +
      '<div class="md:col-span-7">' +
      '<p class="whitespace-pre-line text-lg leading-relaxed text-muted-foreground">' +
      esc(pick(project, "description")) +
      "</p>";
    if (features.length > 0) {
      html +=
        '<h2 class="mt-12 text-2xl font-semibold text-foreground">' +
        esc(t("portfolio.features")) +
        "</h2>" +
        '<ul class="mt-6 grid gap-4 sm:grid-cols-2">' +
        features
          .map(function (feature) {
            return (
              '<li class="flex items-start gap-3 text-muted-foreground">' +
              icon("check", "mt-1 h-4 w-4 shrink-0 text-gold") +
              " " +
              esc(feature) +
              "</li>"
            );
          })
          .join("") +
        "</ul>";
    }
    html += "</div>";

    html += '<aside class="md:col-span-4 md:col-start-9"><dl class="card-lux divide-y divide-border">';
    facts.forEach(function (fact) {
      html +=
        '<div class="p-6"><dt class="text-xs font-semibold uppercase tracking-widest text-gold">' +
        esc(fact.label) +
        '</dt><dd class="mt-2 text-foreground">' +
        esc(fact.value) +
        "</dd></div>";
    });
    if (technologies.length > 0) {
      html +=
        '<div class="p-6"><dt class="text-xs font-semibold uppercase tracking-widest text-gold">' +
        esc(t("portfolio.technologies")) +
        '</dt><dd class="mt-3 flex flex-wrap gap-2" dir="ltr">' +
        technologies
          .map(function (tech) {
            return '<span class="rounded-full border border-border px-3 py-1 text-sm text-foreground">' + esc(tech) + "</span>";
          })
          .join("") +
        "</dd></div>";
    }
    html += "</dl></aside></section>";

    /* Gallery */
    if (images.length > 0) {
      html +=
        '<section class="container-x pb-12">' +
        '<h2 class="mb-8 text-2xl font-semibold text-foreground">' +
        esc(t("portfolio.gallery")) +
        "</h2>" +
        '<div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">' +
        images
          .map(function (image) {
            return (
              '<button type="button" data-lightbox="' +
              esc(image.url) +
              '" class="group overflow-hidden rounded-xl border border-border">' +
              '<img src="' +
              esc(image.url) +
              '" alt="' +
              esc(image.alt || pick(project, "title")) +
              '" loading="lazy" decoding="async" class="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" />' +
              "</button>"
            );
          })
          .join("") +
        "</div></section>";
    }

    html += Horus.ctaBand();
    return html;
  };

  window.HORUS_AFTER = function () {
    document.querySelectorAll("[data-lightbox]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var url = btn.getAttribute("data-lightbox");
        Horus.openDialog(
          '<img src="' + Horus.esc(url) + '" alt="" class="max-h-[80vh] w-full rounded-lg object-contain" />',
          "max-w-5xl border-border bg-background p-2"
        );
      });
    });
  };

  Horus.init();
})();
