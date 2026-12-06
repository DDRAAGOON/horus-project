/* Blog list page — mirrors src/routes/blog.index.tsx. Reads ?q=, ?category= and ?tag=. */
(function () {
  "use strict";

  var CAT_BASE = "rounded-full border px-4 py-2 text-sm font-medium transition-colors ";
  var CAT_ON = "border-primary bg-primary text-primary-foreground";
  var CAT_OFF = "border-border text-muted-foreground hover:border-hairline hover:text-foreground";

  var INPUT_BASE =
    "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm";

  function findCategoryBySlug(slug) {
    var list = Horus.data.blog_categories || [];
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return list[i];
    return null;
  }

  function usedCategories() {
    var posts = Horus.data.posts;
    return (Horus.data.blog_categories || []).filter(function (cat) {
      return posts.some(function (post) {
        return post.category_id === cat.id;
      });
    });
  }

  function filtered() {
    var q = (Horus.getQuery("q") || "").trim().toLowerCase();
    var categorySlug = Horus.getQuery("category") || "";
    var tag = Horus.getQuery("tag") || "";
    var category = categorySlug ? findCategoryBySlug(categorySlug) : null;
    return Horus.data.posts.filter(function (post) {
      if (category && post.category_id !== category.id) return false;
      if (tag && (post.tags || []).indexOf(tag) === -1) return false;
      if (!q) return true;
      return [post.title_en, post.title_ar, post.excerpt_en, post.excerpt_ar, (post.tags || []).join(" ")]
        .join(" ")
        .toLowerCase()
        .indexOf(q) !== -1;
    });
  }

  function resultsHTML() {
    var list = filtered();
    if (!list.length) return Horus.emptyState(Horus.t("blog.empty"));
    return (
      '<div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">' +
      list
        .map(function (post) {
          return Horus.postCard(post);
        })
        .join("") +
      "</div>"
    );
  }

  function tagChipHTML() {
    var tag = Horus.getQuery("tag") || "";
    if (!tag) return "";
    return (
      '<div class="mb-8"><button type="button" data-clear-tag class="inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-1.5 text-sm text-gold">' +
      "#" +
      Horus.esc(tag) +
      " " +
      Horus.icon("x", "h-3.5 w-3.5") +
      "</button></div>"
    );
  }

  window.HORUS_PAGE = function () {
    var t = Horus.t;
    var esc = Horus.esc;
    var icon = Horus.icon;
    var current = Horus.getQuery("category") || "";
    var q = Horus.getQuery("q") || "";

    var options = [{ value: "", label: t("blog.all") }].concat(
      usedCategories().map(function (cat) {
        return { value: cat.slug, label: Horus.pick(cat, "name") };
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
      Horus.pageHero({ eyebrow: t("blog.eyebrow"), title: t("blog.title"), subtitle: t("blog.subtitle") }) +
      '<section class="container-x py-16 md:py-24">' +
      '<div class="mb-12 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">' +
      '<div class="flex flex-wrap gap-2">' +
      buttons +
      "</div>" +
      '<div class="relative w-full md:w-80">' +
      icon("search", "pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground") +
      '<input id="blog-search" type="search" value="' +
      esc(q) +
      '" aria-label="' +
      esc(t("blog.search")) +
      '" placeholder="' +
      esc(t("blog.search")) +
      '" class="' +
      INPUT_BASE +
      ' h-11 ps-10" />' +
      "</div></div>" +
      '<div id="blog-tag">' +
      tagChipHTML() +
      "</div>" +
      '<div id="blog-results">' +
      resultsHTML() +
      "</div>" +
      "</section>"
    );
  };

  window.HORUS_AFTER = function () {
    document.querySelectorAll("[data-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-cat");
        Horus.setQuery({ category: value || null });
        syncCats();
        document.getElementById("blog-results").innerHTML = resultsHTML();
      });
    });
    var input = document.getElementById("blog-search");
    if (input) {
      input.addEventListener("input", function () {
        Horus.setQuery({ q: input.value || null });
        document.getElementById("blog-results").innerHTML = resultsHTML();
      });
    }
    bindTag();
  };

  function bindTag() {
    var clear = document.querySelector("[data-clear-tag]");
    if (!clear) return;
    clear.addEventListener("click", function () {
      Horus.setQuery({ tag: null });
      document.getElementById("blog-tag").innerHTML = tagChipHTML();
      document.getElementById("blog-results").innerHTML = resultsHTML();
      bindTag();
    });
  }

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
