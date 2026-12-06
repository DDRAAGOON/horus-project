/* Home page — mirrors src/routes/index.tsx. */
(function () {
  "use strict";

  window.HORUS_PAGE = function () {
    var t = Horus.t,
      pick = Horus.pick,
      esc = Horus.esc,
      icon = Horus.icon;
    var settings = Horus.data.settings;
    var services = Horus.data.services;
    var projects = Horus.data.projects;
    var posts = Horus.data.posts;
    var testimonials = Horus.data.testimonials;

    var featured = projects.filter(function (p) {
      return p.is_featured;
    });
    var showcase = (featured.length ? featured : projects).slice(0, 4);
    var tech = settings.technologies || [];
    var html = "";

    /* Hero */
    html +=
      '<section class="relative flex min-h-[100svh] items-center overflow-hidden">' +
      '<img src="/static/assets/images/hero-horus.jpg" alt="" aria-hidden="true" fetchpriority="high" class="absolute inset-0 h-full w-full object-cover object-[70%_center] opacity-90 animate-fade-in rtl:-scale-x-100 max-md:opacity-40" />' +
      '<div class="absolute inset-0 bg-linear-to-r rtl:bg-linear-to-l from-background via-background/80 to-transparent"></div>' +
      '<div class="absolute inset-x-0 bottom-0 h-40 bg-fade-bottom"></div>' +
      '<div class="pointer-events-none absolute inset-0 bg-grid opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]"></div>' +
      '<div class="container-x relative pb-20 pt-32"><div class="max-w-3xl">' +
      '<p class="eyebrow mb-6 animate-fade-up">' +
      esc(t("hero.eyebrow")) +
      "</p>" +
      '<h1 class="animate-fade-up text-5xl font-semibold leading-[1.02] text-foreground [animation-delay:80ms] sm:text-6xl lg:text-[5.5rem]">' +
      esc(t("hero.title1")) +
      ' <span class="block text-gold-gradient">' +
      esc(t("hero.title2")) +
      "</span></h1>" +
      '<p class="mt-8 max-w-xl animate-fade-up text-lg leading-relaxed text-muted-foreground [animation-delay:160ms] md:text-xl">' +
      esc(pick(settings, "description") || t("home.introBody")) +
      "</p>" +
      '<div class="mt-10 flex flex-wrap gap-3 animate-fade-up [animation-delay:240ms]">' +
      Horus.btnLink("contact.html?type=project", esc(t("hero.cta")) + icon("arrow-up-right", "rtl:-scale-x-100"), {
        variant: "hero",
        size: "lg",
      }) +
      Horus.btnLink("services.html", esc(t("hero.secondary")), { variant: "outline", size: "lg" }) +
      "</div></div></div></section>";

    /* Intro */
    html +=
      '<section class="container-x grid gap-12 py-24 md:grid-cols-12 md:py-32">' +
      '<div class="md:col-span-5">' +
      '<p class="eyebrow mb-5">' +
      esc(t("home.introEyebrow")) +
      "</p>" +
      '<h2 class="text-3xl font-semibold leading-tight text-foreground md:text-4xl">' +
      esc(t("home.introTitle")) +
      "</h2></div>" +
      '<div class="md:col-span-6 md:col-start-7">' +
      '<p class="text-lg leading-relaxed text-muted-foreground">' +
      esc(t("home.introBody")) +
      "</p>" +
      (pick(settings, "mission")
        ? '<p class="mt-5 text-lg leading-relaxed text-muted-foreground">' +
          esc(pick(settings, "mission")) +
          "</p>"
        : "") +
      Horus.btnLink("about.html", esc(t("home.introCta")) + icon("arrow-up-right", "rtl:-scale-x-100"), {
        variant: "link",
        className: "mt-6 px-0 text-base",
      }) +
      "</div></section>";

    /* Services */
    html +=
      '<section class="border-y border-border bg-surface py-24 md:py-32"><div class="container-x">' +
      Horus.sectionHeader({
        eyebrow: t("home.servicesEyebrow"),
        title: t("home.servicesTitle"),
        action: Horus.btnLink("services.html", esc(t("home.servicesAll")), { variant: "gold" }),
      }) +
      '<div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">' +
      (services.length
        ? services
            .map(function (service, index) {
              return Horus.serviceCard(service, index);
            })
            .join("")
        : Horus.emptyState(t("services.empty"))) +
      "</div></div></section>";

    /* Featured projects */
    html +=
      '<section class="container-x py-24 md:py-32">' +
      Horus.sectionHeader({
        eyebrow: t("home.projectsEyebrow"),
        title: t("home.projectsTitle"),
        action: showcase.length ? Horus.btnLink("portfolio.html", esc(t("home.projectsAll")), { variant: "gold" }) : "",
      }) +
      (showcase.length
        ? '<div class="grid gap-x-8 gap-y-14 md:grid-cols-2">' +
          showcase
            .map(function (project) {
              return Horus.projectCard(project);
            })
            .join("") +
          "</div>"
        : Horus.emptyState(t("home.projectsEmpty"))) +
      "</section>";

    /* Why HORUS */
    html +=
      '<section class="relative overflow-hidden border-y border-border bg-surface py-24 md:py-32">' +
      '<div class="pointer-events-none absolute inset-0 bg-veil"></div>' +
      '<div class="container-x relative">' +
      Horus.sectionHeader({ eyebrow: t("home.whyEyebrow"), title: t("home.whyTitle"), align: "center" }) +
      '<div class="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">';
    for (var n = 1; n <= 6; n++) {
      html +=
        '<div class="bg-surface p-8 transition-colors hover:bg-surface-raised">' +
        '<span class="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-gold">' +
        icon("check", "h-4 w-4") +
        "</span>" +
        '<h3 class="mt-6 text-lg font-semibold text-foreground">' +
        esc(t("why." + n + ".title")) +
        "</h3>" +
        '<p class="mt-3 leading-relaxed text-muted-foreground">' +
        esc(t("why." + n + ".body")) +
        "</p></div>";
    }
    html += "</div></div></section>";

    /* Technologies */
    if (tech.length > 0) {
      html +=
        '<section class="container-x py-24 md:py-32">' +
        Horus.sectionHeader({ eyebrow: t("home.techEyebrow"), title: t("home.techTitle"), align: "center" }) +
        '<ul class="mx-auto flex max-w-4xl flex-wrap justify-center gap-3" dir="ltr">' +
        tech
          .map(function (item) {
            return (
              '<li class="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-hairline hover:text-gold">' +
              esc(item) +
              "</li>"
            );
          })
          .join("") +
        "</ul></section>";
    }

    /* Testimonials */
    if (testimonials.length > 0) {
      html +=
        '<section class="border-y border-border bg-surface py-24 md:py-32"><div class="container-x">' +
        Horus.sectionHeader({ eyebrow: t("home.testimonialsEyebrow"), title: t("home.testimonialsTitle"), align: "center" }) +
        '<div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">' +
        testimonials
          .map(function (item) {
            var avatar = item.avatar_url
              ? '<img src="' + esc(item.avatar_url) + '" alt="" loading="lazy" class="h-11 w-11 rounded-full object-cover" />'
              : '<span class="flex h-11 w-11 items-center justify-center rounded-full bg-accent font-display text-gold">' +
                esc(String(item.author_name || "?").charAt(0)) +
                "</span>";
            var role = [pick(item, "author_role"), item.company].filter(Boolean).join(" · ");
            return (
              '<figure class="card-lux flex flex-col p-8">' +
              icon("quote", "h-7 w-7 text-gold") +
              '<blockquote class="mt-5 flex-1 text-lg leading-relaxed text-foreground">' +
              esc(pick(item, "quote")) +
              "</blockquote>" +
              '<figcaption class="mt-8 flex items-center gap-4">' +
              avatar +
              '<div><p class="font-semibold text-foreground">' +
              esc(item.author_name) +
              '</p><p class="text-sm text-muted-foreground">' +
              esc(role) +
              "</p></div></figcaption></figure>"
            );
          })
          .join("") +
        "</div></div></section>";
    }

    /* Insights */
    if (posts.length > 0) {
      html +=
        '<section class="container-x py-24 md:py-32">' +
        Horus.sectionHeader({
          eyebrow: t("home.insightsEyebrow"),
          title: t("home.insightsTitle"),
          action: Horus.btnLink("blog.html", esc(t("nav.blog")), { variant: "gold" }),
        }) +
        '<div class="grid gap-6 md:grid-cols-3">' +
        posts
          .slice(0, 3)
          .map(function (post) {
            return Horus.postCard(post);
          })
          .join("") +
        "</div></section>";
    }

    html += Horus.ctaBand();
    return html;
  };

  Horus.init();
})();
