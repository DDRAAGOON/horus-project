/* Blog post page — mirrors src/routes/blog.$slug.tsx. Reads ?slug=. */
(function () {
  "use strict";

  function findPost(slug) {
    var list = Horus.data.posts;
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return list[i];
    return null;
  }

  function findCategory(id) {
    var list = Horus.data.blog_categories || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  window.HORUS_PAGE = function () {
    var t = Horus.t,
      pick = Horus.pick,
      esc = Horus.esc,
      icon = Horus.icon;
    var post = findPost(Horus.getQuery("slug"));

    if (!post) {
      return Horus.notFoundBlock(t("blog.notFound"), "blog.html", t("blog.back"));
    }

    var content = Horus.sanitizeHTML(pick(post, "content"));
    var category = findCategory(post.category_id);
    var tags = post.tags || [];
    var related = Horus.data.posts
      .filter(function (item) {
        return item.slug !== post.slug;
      })
      .slice(0, 3);

    var html = "";

    html +=
      '<article><header class="border-b border-border bg-veil pb-14 pt-36 md:pt-44">' +
      '<div class="container-x max-w-4xl">' +
      '<a href="blog.html" class="flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-gold">' +
      icon("arrow-left", "h-4 w-4 rtl:-scale-x-100") +
      esc(t("blog.back")) +
      "</a>" +
      '<div class="mt-10 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">' +
      (category
        ? '<a href="blog.html?category=' +
          encodeURIComponent(category.slug) +
          '" class="font-semibold uppercase tracking-widest text-gold">' +
          esc(pick(category, "name")) +
          "</a>"
        : "") +
      (category ? '<span aria-hidden="true">·</span>' : "") +
      '<time datetime="' +
      esc(post.published_at || "") +
      '">' +
      esc(Horus.fmtDate(post.published_at)) +
      "</time>" +
      '<span aria-hidden="true">·</span>' +
      "<span>" +
      Horus.readMinutes(content) +
      " " +
      esc(t("blog.minRead")) +
      "</span></div>" +
      '<h1 class="mt-5 text-4xl font-semibold leading-tight text-foreground md:text-5xl">' +
      esc(pick(post, "title")) +
      "</h1>" +
      '<p class="mt-6 text-xl leading-relaxed text-muted-foreground">' +
      esc(pick(post, "excerpt")) +
      "</p>" +
      (post.author_name ? '<p class="mt-6 text-sm text-foreground">' + esc(post.author_name) + "</p>" : "") +
      "</div></header>";

    if (post.cover_image_url) {
      html +=
        '<div class="container-x max-w-5xl pt-12">' +
        '<img src="' +
        esc(post.cover_image_url) +
        '" alt="" class="aspect-[16/9] w-full rounded-2xl border border-border object-cover" />' +
        "</div>";
    }

    html +=
      '<div class="container-x max-w-3xl py-16">' +
      '<div class="prose-horus">' +
      content +
      "</div>";
    if (tags.length > 0) {
      html +=
        '<div class="mt-12 border-t border-border pt-8">' +
        '<h2 class="mb-4 text-sm font-semibold uppercase tracking-widest text-gold">' +
        esc(t("blog.tags")) +
        "</h2>" +
        '<ul class="flex flex-wrap gap-2">' +
        tags
          .map(function (tag) {
            return (
              '<li><a href="blog.html?tag=' +
              encodeURIComponent(tag) +
              '" class="inline-block rounded-full border border-border px-3 py-1 text-sm text-muted-foreground hover:border-hairline hover:text-gold">#' +
              esc(tag) +
              "</a></li>"
            );
          })
          .join("") +
        "</ul></div>";
    }
    html += "</div></article>";

    if (related.length > 0) {
      html +=
        '<section class="border-t border-border bg-surface py-20"><div class="container-x">' +
        '<h2 class="mb-10 text-2xl font-semibold text-foreground">' +
        esc(t("blog.related")) +
        "</h2>" +
        '<div class="grid gap-6 md:grid-cols-3">' +
        related
          .map(function (item) {
            return Horus.postCard(item);
          })
          .join("") +
        "</div></div></section>";
    }

    html += Horus.ctaBand();
    return html;
  };

  Horus.init();
})();
