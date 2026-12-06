/* Portfolio list page — mirrors src/routes/portfolio.index.tsx. Reads ?q= and ?category=. */
(function () {
  "use strict";

  var CAT_BASE = "rounded-full border px-4 py-2 text-sm font-medium transition-colors ";
  var CAT_ON = "border-primary bg-primary text-primary-foreground";
  var CAT_OFF = "border-border text-muted-foreground hover:border-hairline hover:text-foreground";

  var INPUT_BASE =
    "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm";

  function categories(projects) {
    var seen = [];
    projects.forEach(function (project) {
      if (seen.indexOf(project.category) === -1) seen.push(project.category);
    });
    return seen;
  }

  function filtered() {
    var q = (Horus.getQuery("q") || "").trim().toLowerCase();
    var category = Horus.getQuery("category") || "";
    return Horus.data.projects.filter(function (project) {
      if (category && project.category !== category) return false;
      if (!q) return true;
      var hay = [
        project.title_en,
        project.title_ar,
        project.summary_en,
        project.summary_ar,
        project.client_name || "",
        (project.technologies || []).join(" "),
        Horus.pick(project, "title"),
      ]
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function resultsHTML() {
    var projects = Horus.data.projects;
    var list = filtered();
    if (list.length) {
      return (
        '<div class="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">' +
        list
          .map(function (project) {
            return Horus.projectCard(project);
          })
          .join("") +
        "</div>"
      );
    }
    return Horus.emptyState(projects.length ? Horus.t("portfolio.empty") : Horus.t("portfolio.emptyAll"));
  }

  window.HORUS_PAGE = function () {
    var t = Horus.t;
    var esc = Horus.esc;
    var icon = Horus.icon;
    var projects = Horus.data.projects;
    var current = Horus.getQuery("category") || "";
    var q = Horus.getQuery("q") || "";

    var options = [{ value: "", label: t("portfolio.all") }].concat(
      categories(projects).map(function (cat) {
        return { value: cat, label: Horus.catLabel(cat) };
      })
    );

    var buttons = options
      .map(function (opt) {
        var active = current === opt.value;
        return (
          '<button type="button" data-cat="' +
          esc(opt.value) +
          '" aria-pressed="' +
          (active ? "true" : "false") +
          '" class="' +
          CAT_BASE +
          (active ? CAT_ON : CAT_OFF) +
          '">' +
          esc(opt.label) +
          "</button>"
        );
      })
      .join("");

    return (
      Horus.pageHero({ eyebrow: t("portfolio.eyebrow"), title: t("portfolio.title"), subtitle: t("portfolio.subtitle") }) +
      '<section class="container-x py-16 md:py-24">' +
      '<div class="mb-12 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">' +
      '<div class="flex flex-wrap gap-2" role="group" aria-label="' +
      esc(t("portfolio.category")) +
      '">' +
      buttons +
      "</div>" +
      '<div class="relative w-full md:w-80">' +
      icon("search", "pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground") +
      '<input id="portfolio-search" type="search" value="' +
      esc(q) +
      '" aria-label="' +
      esc(t("portfolio.search")) +
      '" placeholder="' +
      esc(t("portfolio.search")) +
      '" class="' +
      INPUT_BASE +
      ' h-11 ps-10" />' +
      "</div></div>" +
      '<div id="portfolio-results">' +
      resultsHTML() +
      "</div>" +
      "</section>" +
      Horus.ctaBand()
    );
  };

  window.HORUS_AFTER = function () {
    document.querySelectorAll("[data-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-cat");
        Horus.setQuery({ category: value || null });
        syncCats();
        document.getElementById("portfolio-results").innerHTML = resultsHTML();
      });
    });
    var input = document.getElementById("portfolio-search");
    if (input) {
      input.addEventListener("input", function () {
        Horus.setQuery({ q: input.value || null });
        document.getElementById("portfolio-results").innerHTML = resultsHTML();
      });
    }
  };

  function syncCats() {
    var current = Horus.getQuery("category") || "";
    document.querySelectorAll("[data-cat]").forEach(function (btn) {
      var active = (btn.getAttribute("data-cat") || "") === current;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.className = CAT_BASE + (active ? CAT_ON : CAT_OFF);
    });
  }

  Horus.init();
})();
