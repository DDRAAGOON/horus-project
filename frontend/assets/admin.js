(function () {
  "use strict";

  var page = document.getElementById("ha-page");
  var overlayRoot = document.getElementById("ha-overlay-root");
  var toastNode = document.getElementById("ha-toast");
  var isSuperuser = document.body.dataset.adminIsSuperuser === "true";
  var currentUserId = Number(document.body.dataset.adminUserId || 0);
  var currentPath = window.location.pathname.replace(/\/+$/, "") || "/admin";
  var section = currentPath.replace(/^\/admin\/?/, "").split("/")[0] || "dashboard";
  var toastTimer;
  var inquiryFilter = "all";
  var mediaFilter = "all";
  var mediaSearch = "";
  var editorLanguage = "en";
  var mediaPickerCallback = null;
  var mediaPickerItems = [];
  var formGallery = [];
  var originalGallery = [];
  var languages = {
    en: {
      dashboard: "Dashboard",
      projects: "Projects",
      services: "Services",
      blog: "Blog posts",
      categories: "Blog categories",
      inquiries: "Inquiries",
      testimonials: "Testimonials",
      media: "Media library",
      settings: "Website settings",
      users: "Admin users",
      website: "View website",
      signout: "Sign out",
      language: "文&nbsp; العربية",
    },
    ar: {
      dashboard: "لوحة التحكم",
      projects: "المشروعات",
      services: "الخدمات",
      blog: "مقالات المدونة",
      categories: "تصنيفات المدونة",
      inquiries: "الاستفسارات",
      testimonials: "آراء العملاء",
      media: "مكتبة الوسائط",
      settings: "إعدادات الموقع",
      users: "مستخدمو الإدارة",
      website: "عرض الموقع",
      signout: "تسجيل الخروج",
      language: "文&nbsp; English",
    },
  };
  var uiLanguage = localStorage.getItem("horus-admin-language") === "ar" ? "ar" : "en";
  var labels = {
    dashboard: ["Dashboard", "لوحة التحكم"],
    projects: ["Projects", "المشروعات"],
    services: ["Services", "الخدمات"],
    blog: ["Blog posts", "مقالات المدونة"],
    categories: ["Blog categories", "تصنيفات المدونة"],
    inquiries: ["Inquiries", "الاستفسارات"],
    testimonials: ["Testimonials", "آراء العملاء"],
    media: ["Media library", "مكتبة الوسائط"],
    settings: ["Website settings", "إعدادات الموقع"],
    users: ["Admin users", "مستخدمو الإدارة"],
    website: ["View website", "عرض الموقع"],
    signout: ["Sign out", "تسجيل الخروج"],
  };

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[char];
    });
  }

  function csrfToken() {
    var match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : "";
  }

  function errorMessage(data, fallback) {
    if (!data) return fallback || "The request could not be completed.";
    if (typeof data.detail === "string") return data.detail;
    var first = Object.keys(data).map(function (key) {
      var value = data[key];
      return Array.isArray(value) ? value[0] : value;
    }).find(function (value) { return typeof value === "string"; });
    return first || fallback || "The request could not be completed.";
  }

  async function api(path, options) {
    options = options || {};
    var headers = Object.assign({ Accept: "application/json" }, options.headers || {});
    var hasBody = Object.prototype.hasOwnProperty.call(options, "body");
    if (hasBody && !(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(options.body);
    }
    if (options.method && options.method !== "GET") headers["X-CSRFToken"] = csrfToken();
    var response = await fetch(path.indexOf("/api/") === 0 ? path : "/api/v1/" + path.replace(/^\/+/, ""), {
      credentials: "same-origin",
      method: options.method || "GET",
      headers: headers,
      body: options.body,
    });
    var payload = null;
    if (response.status !== 204) {
      var raw = await response.text();
      try {
        payload = raw ? JSON.parse(raw) : null;
      } catch (_) {
        payload = { detail: raw || response.statusText };
      }
    }
    if (response.status === 401) {
      window.location.assign("/account/login/?next=" + encodeURIComponent(window.location.pathname + window.location.search));
      throw new Error("Your session has expired. Sign in again.");
    }
    if (!response.ok) {
      var error = new Error(errorMessage(payload));
      error.status = response.status;
      error.payload = payload;
      throw error;
    }
    return payload;
  }

  async function all(path) {
    var rows = [];
    var next = path;
    while (next) {
      var result = await api(next);
      if (Array.isArray(result)) return result;
      rows = rows.concat(result && Array.isArray(result.results) ? result.results : []);
      next = result && result.next
        ? new URL(result.next, window.location.origin).pathname + new URL(result.next, window.location.origin).search
        : null;
    }
    return rows;
  }

  function toast(message, isError) {
    window.clearTimeout(toastTimer);
    toastNode.textContent = message;
    toastNode.classList.toggle("is-error", Boolean(isError));
    toastNode.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      toastNode.classList.remove("is-visible");
    }, 3200);
  }

  function icon(name) {
    var paths = {
      plus: '<path d="M12 5v14M5 12h14"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
      briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/>',
      layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
      article: '<path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
      inbox: '<path d="M4 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><path d="M2 13h5l2 3h6l2-3h5M7 7V5h10v2"/>',
      files: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
      edit: '<path d="m16 4 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"/>',
      trash: '<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/>',
      save: '<path d="M5 3h12l4 4v14H3V3h2Zm1 0v6h11V3M7 21v-8h10v8"/>',
      upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
      eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
      copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
      shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
      user: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8v6M17 11h6"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
      arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
      code: '<path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-11-2 14"/>',
      phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
      brain: '<path d="M12 18V5a3 3 0 0 0-6 0 3 3 0 0 0-2 5 3 3 0 0 0 1 5 3 3 0 0 0 4 4M12 18V5a3 3 0 0 1 6 0 3 3 0 0 1 2 5 3 3 0 0 1-1 5 3 3 0 0 1-4 4M8 9h4m4 4h-4"/>',
      pen: '<path d="m12 19 7-7 3 3-7 7-3-3ZM18 13l-3-3M3 21h6M5 18l9-9 3 3-9 9H5v-3Z"/>',
      quote: '<path d="M4 5h7v7H6v2h5v5H3v-9a5 5 0 0 1 1-5ZM15 5h7v7h-5v2h5v5h-8v-9a5 5 0 0 1 1-5Z"/>',
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || paths.image) + "</svg>";
  }

  function button(label, action, kind, extra) {
    return '<button type="button" class="ha-btn ' + (kind || "") + '" data-action="' + esc(action) + '" ' + (extra || "") + ">" + label + "</button>";
  }

  function iconButton(name, action, extra, danger, label) {
    return '<button type="button" class="ha-icon-btn ' + (danger ? "is-danger" : "") + '" data-action="' + esc(action) + '" aria-label="' + esc(label || action) + '" ' + (extra || "") + ">" + icon(name) + "</button>";
  }

  function pageHead(title, description, actions) {
    return '<div class="ha-page-head"><div><h1>' + title + '</h1><p>' + description + '</p></div><div class="ha-head-actions">' + (actions || "") + "</div></div>";
  }

  function emptyState(message) {
    return '<div class="ha-empty">' + esc(message) + "</div>";
  }

  function formatDate(value) {
    if (!value) return "—";
    var date = new Date(value);
    return Number.isNaN(date.getTime()) ? esc(value) : new Intl.DateTimeFormat(uiLanguage === "ar" ? "ar-EG" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(date);
  }

  function relativeDate(value) {
    if (!value) return "";
    var days = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 86400000));
    if (days === 0) return "today";
    if (days === 1) return "1 day ago";
    return days + " days ago";
  }

  function rows(data, renderRow, message) {
    if (!data.length) return emptyState(message);
    return '<div class="ha-list">' + data.map(renderRow).join("") + "</div>";
  }

  function searchBox(placeholder) {
    return '<label class="ha-search">' + icon("search") + '<input class="ha-input" type="search" data-list-search placeholder="' + esc(placeholder) + '" autocomplete="off"></label>';
  }

  function applyLanguage() {
    var lang = languages[uiLanguage];
    document.documentElement.lang = uiLanguage;
    document.documentElement.dir = uiLanguage === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-nav]").forEach(function (node) {
      var key = node.dataset.nav;
      if (lang[key]) node.querySelector("span").textContent = lang[key];
    });
    document.querySelectorAll("[data-label]").forEach(function (node) {
      var key = node.dataset.label === "View website" ? "website" : node.dataset.label === "Sign out" ? "signout" : "";
      if (key) node.textContent = lang[key];
    });
    document.getElementById("ha-language").innerHTML = lang.language;
    document.querySelectorAll("[data-superuser-only]").forEach(function (node) {
      node.hidden = !isSuperuser;
    });
    document.querySelectorAll("[data-nav]").forEach(function (node) {
      node.classList.toggle("is-active", node.dataset.nav === section);
    });
  }

  async function renderDashboard() {
    var results = await Promise.all([
      all("projects/"),
      all("services/"),
      all("blog/posts/"),
      all("inquiries/"),
      all("testimonials/"),
      all("media/"),
    ]);
    var projects = results[0], services = results[1], posts = results[2];
    var inquiries = results[3], testimonials = results[4], media = results[5];
    var publishedProjects = projects.filter(function (item) { return item.is_published; }).length;
    var publishedPosts = posts.filter(function (item) { return item.is_published; }).length;
    var newInquiries = inquiries.filter(function (item) { return item.status === "new"; }).length;
    var activeInquiries = inquiries.filter(function (item) { return item.status === "in_progress"; }).length;
    var completedInquiries = inquiries.filter(function (item) { return item.status === "completed"; }).length;
    var stats = [
      ["Projects", projects.length, publishedProjects + " published", "briefcase"],
      ["Services", services.length, services.filter(function (item) { return item.is_visible; }).length + " visible", "layers"],
      ["Articles", posts.length, publishedPosts + " published", "article"],
      ["Inquiries", inquiries.length, newInquiries + " new", "inbox"],
    ];
    var activity = [];
    inquiries.forEach(function (item) {
      activity.push({ kind: "New inquiry", title: item.name + " — " + item.subject, date: item.created_at });
    });
    posts.forEach(function (item) {
      activity.push({ kind: item.is_published ? "Article published" : "Article updated", title: item.title_en, date: item.updated_at || item.created_at });
    });
    services.forEach(function (item) {
      activity.push({ kind: "Service updated", title: item.title_en, date: item.updated_at });
    });
    activity.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    activity = activity.slice(0, 9);
    var totalInquiries = Math.max(1, inquiries.length);

    page.innerHTML = pageHead("Dashboard", "An overview of your website content and inquiries.", button(icon("plus") + " New article", "navigate", "ha-btn", 'data-href="/admin/blog/new"') + button(icon("plus") + " New project", "navigate", "ha-btn ha-btn-primary", 'data-href="/admin/projects/new"'))
      + '<div class="ha-stats">' + stats.map(function (item) {
        return '<div class="ha-stat"><div class="ha-stat-top"><span>' + esc(item[0]) + "</span>" + icon(item[3]) + '</div><strong>' + item[1] + "</strong><small>" + esc(item[2]) + "</small></div>";
      }).join("") + '</div><div class="ha-dashboard-grid"><section class="ha-card"><h2>Recent activity</h2><div class="ha-activity-list">'
      + (activity.length ? activity.map(function (item) {
        return '<div class="ha-activity-row"><div><small>' + esc(item.kind) + '</small><p>' + esc(item.title) + '</p></div><time>' + esc(relativeDate(item.date)) + "</time></div>";
      }).join("") : '<div class="ha-muted-note">No recent activity.</div>')
      + '</div></section><section class="ha-card"><h2>Website statistics</h2>'
      + progressRow("New inquiries", newInquiries, Math.round(newInquiries / totalInquiries * 100))
      + progressRow("In progress", activeInquiries, Math.round(activeInquiries / totalInquiries * 100))
      + progressRow("Completed", completedInquiries, Math.round(completedInquiries / totalInquiries * 100))
      + '<div class="ha-stat-pair"><div><span>Testimonials</span><strong>' + testimonials.length + '</strong></div><div><span>Media files</span><strong>' + media.length + "</strong></div></div></section></div>";
  }

  function progressRow(label, value, percent) {
    return '<div class="ha-progress-row"><div class="ha-progress-label"><span>' + esc(label) + "</span><span>" + value + '</span></div><div class="ha-progress-track"><span style="width:' + percent + '%"></span></div></div>';
  }

  async function renderProjects() {
    var projects = await all("projects/");
    page.innerHTML = pageHead("Projects", "Manage your portfolio. Only published projects are visible on the website.", button(icon("plus") + " New project", "navigate", "ha-btn ha-btn-primary", 'data-href="/admin/projects/new"'))
      + searchBox("Search projects...")
      + rows(projects, function (item) {
        return '<div class="ha-list-row ha-searchable" data-search="' + esc([item.title_en, item.title_ar, item.slug, item.category].join(" ").toLowerCase()) + '"><div class="ha-list-main"><div class="ha-list-title">' + esc(item.title_en) + '</div><div class="ha-list-sub">' + esc(item.category) + " · " + (item.is_published ? "Published" : "Draft") + (item.completion_date ? " · " + esc(formatDate(item.completion_date)) : "") + '</div></div><div class="ha-row-actions">' + toggleButton("projects", item.slug, "is_published", item.is_published, "Published") + iconButton("edit", "navigate", 'data-href="/admin/projects/edit/' + encodeURIComponent(item.slug) + '"', false, "Edit project") + iconButton("trash", "delete", 'data-endpoint="projects/' + esc(encodeURIComponent(item.slug)) + '/" data-confirm="Delete this project?"', true, "Delete project") + "</div></div>";
      }, "No projects yet. Create your first project to showcase it on the website.");
  }

  async function renderServices() {
    var services = await all("services/");
    page.innerHTML = pageHead("Services", "Each service gets its own page on the website. Hidden services are not shown publicly.", button(icon("plus") + " New service", "navigate", "ha-btn ha-btn-primary", 'data-href="/admin/services/new"'))
      + rows(services, function (item, index) {
        return '<div class="ha-list-row ha-service-row ha-searchable" data-search="' + esc([item.title_en, item.title_ar, item.slug].join(" ").toLowerCase()) + '"><div class="ha-list-main"><span class="ha-service-icon">' + icon(serviceIcon(item.icon)) + '</span><span class="ha-list-title">' + esc(item.title_en) + '</span></div><span class="ha-service-ar" dir="rtl">' + esc(item.title_ar) + '</span><span class="ha-order">#' + (index + 1) + '</span><div class="ha-row-actions">' + toggleButton("services", item.slug, "is_visible", item.is_visible, "Visible") + iconButton("edit", "navigate", 'data-href="/admin/services/edit/' + encodeURIComponent(item.slug) + '"', false, "Edit service") + iconButton("trash", "delete", 'data-endpoint="services/' + esc(encodeURIComponent(item.slug)) + '/" data-confirm="Delete this service?"', true, "Delete service") + "</div></div>";
      }, "No services yet. Add a service to show it on the website.");
  }

  function serviceIcon(name) {
    var known = ["globe", "briefcase", "phone", "code", "brain", "pen", "layers"];
    return known.indexOf(name) >= 0 ? name : "code";
  }

  function toggleButton(resource, id, field, checked, label) {
    return '<button type="button" class="ha-switch" role="switch" aria-label="' + esc(label) + '" aria-checked="' + Boolean(checked) + '" data-action="toggle" data-endpoint="' + esc(resource) + "/" + esc(encodeURIComponent(id)) + '/" data-field="' + esc(field) + '" data-value="' + Boolean(checked) + '"></button>';
  }

  async function renderBlog() {
    var posts = await all("blog/posts/");
    var actions = button("Categories", "navigate", "ha-btn", 'data-href="/admin/categories"')
      + button(icon("plus") + " New article", "navigate", "ha-btn ha-btn-primary", 'data-href="/admin/blog/new"');
    page.innerHTML = pageHead("Blog posts", "Write and publish articles in English and Arabic.", actions)
      + searchBox("Search articles...")
      + rows(posts, function (item) {
        var category = item.category_detail && item.category_detail.name_en ? item.category_detail.name_en : "Uncategorized";
        return '<div class="ha-list-row ha-searchable" data-search="' + esc([item.title_en, item.title_ar, item.slug, category].join(" ").toLowerCase()) + '"><div class="ha-list-main"><div class="ha-list-title">' + esc(item.title_en) + '</div><div class="ha-list-sub">' + esc(category) + " · " + (item.is_published ? "Published " + esc(formatDate(item.published_at)) : "Draft") + '</div></div><div class="ha-row-actions">' + toggleButton("blog/posts", item.slug, "is_published", item.is_published, "Published") + iconButton("edit", "navigate", 'data-href="/admin/blog/edit/' + encodeURIComponent(item.slug) + '"', false, "Edit article") + iconButton("trash", "delete", 'data-endpoint="blog/posts/' + esc(encodeURIComponent(item.slug)) + '/" data-confirm="Delete this article?"', true, "Delete article") + "</div></div>";
      }, "No articles yet. Create your first blog post.");
  }

  async function renderCategories() {
    var categories = await all("blog/categories/");
    var addForm = '<form class="ha-card ha-fields" data-category-create><label class="ha-field"><span class="ha-field-label">Name (English)</span><input class="ha-input" name="name_en" required maxlength="80"></label><label class="ha-field"><span class="ha-field-label">Name (Arabic)</span><input class="ha-input" name="name_ar" dir="rtl" maxlength="80"></label><div class="ha-field" style="align-self:end">' + button(icon("plus") + " Add", "submit-category", "ha-btn ha-btn-primary", 'type="submit"') + "</div></form>";
    page.innerHTML = pageHead("Blog categories", "Organise articles into topics.")
      + addForm
      + '<div class="ha-list" style="margin-top:24px">' + (categories.length ? categories.map(function (item) {
        return '<form class="ha-inline-edit-row" data-category-row data-slug="' + esc(item.slug) + '"><input class="ha-input" name="name_en" aria-label="Category English name" value="' + esc(item.name_en) + '" required><input class="ha-input" name="name_ar" aria-label="Category Arabic name" dir="rtl" value="' + esc(item.name_ar) + '"><input class="ha-input" name="slug" aria-label="Category URL slug" value="' + esc(item.slug) + '" required><button class="ha-icon-btn" type="submit" aria-label="Save category">' + icon("save") + '</button><button class="ha-icon-btn is-danger" type="button" data-action="delete" data-endpoint="blog/categories/' + esc(encodeURIComponent(item.slug)) + '/" data-confirm="Delete this category? Articles will remain uncategorized.">' + icon("trash") + "</button></form>";
      }).join("") : emptyState("No categories yet. Add your first category to organize articles.")) + "</div>";
  }

  async function renderInquiries() {
    var inquiries = await all("inquiries/");
    var filters = [
      ["all", "All", inquiries.length],
      ["new", "New", inquiries.filter(function (item) { return item.status === "new"; }).length],
      ["in_progress", "In progress", inquiries.filter(function (item) { return item.status === "in_progress"; }).length],
      ["completed", "Completed", inquiries.filter(function (item) { return item.status === "completed"; }).length],
    ];
    var shown = inquiryFilter === "all" ? inquiries : inquiries.filter(function (item) { return item.status === inquiryFilter; });
    page.innerHTML = pageHead("Inquiries", "Messages and project requests submitted from the website.")
      + '<div class="ha-filter-tabs">' + filters.map(function (item) {
        return '<button type="button" class="ha-filter ' + (inquiryFilter === item[0] ? "is-active" : "") + '" data-action="inquiry-filter" data-filter="' + item[0] + '">' + item[1] + " (" + item[2] + ")</button>";
      }).join("") + "</div>"
      + rows(shown, function (item) {
        return '<button type="button" class="ha-list-row ha-inquiry-row" data-action="open-inquiry" data-id="' + item.id + '"><div class="ha-list-main"><div class="ha-inquiry-line"><span class="ha-dot" style="' + (item.status === "new" ? "" : "background:#586171") + '"></span><strong>' + esc(item.name) + '</strong><small>' + esc(item.email) + '</small><span class="ha-kind">' + esc(item.kind) + '</span></div><div class="ha-list-sub">' + esc(item.subject) + (item.message ? " · " + esc(item.message.slice(0, 90)) : "") + '</div></div><span class="ha-list-sub">' + esc(formatDate(item.created_at)) + "</span></button>";
      }, "No inquiries in this view.");
  }

  async function renderTestimonials() {
    var items = await all("testimonials/");
    page.innerHTML = pageHead("Testimonials", "Add only genuine feedback from real clients. The section is hidden on the website until one is published.", button(icon("plus") + " New testimonial", "new-testimonial", "ha-btn ha-btn-primary"))
      + rows(items, function (item) {
        return '<div class="ha-list-row"><div class="ha-list-main"><div class="ha-list-title">' + esc(item.author_name) + (item.company ? " · " + esc(item.company) : "") + '</div><div class="ha-list-sub">' + esc(item.author_role_en || "Client") + " · " + (item.is_published ? "Published" : "Draft") + '</div><div class="ha-list-sub">' + esc(item.quote_en || item.quote_ar || "") + '</div></div><div class="ha-row-actions">' + toggleButton("testimonials", item.id, "is_published", item.is_published, "Published") + iconButton("edit", "edit-testimonial", 'data-id="' + item.id + '"', false, "Edit testimonial") + iconButton("trash", "delete", 'data-endpoint="testimonials/' + item.id + '/" data-confirm="Delete this testimonial?"', true, "Delete testimonial") + "</div></div>";
      }, "No testimonials yet. Add only feedback you have permission to publish.");
  }

  async function renderMedia() {
    var media = await all("media/");
    var filtered = media.filter(function (item) {
      var matchesFolder = mediaFilter === "all" || item.folder === mediaFilter;
      var haystack = [item.name, item.alt, item.folder].join(" ").toLowerCase();
      return matchesFolder && (!mediaSearch || haystack.indexOf(mediaSearch.toLowerCase()) >= 0);
    });
    var folders = Array.from(new Set(media.map(function (item) { return item.folder; }).filter(Boolean))).sort();
    var filterButtons = [["all", "All files"]].concat(folders.map(function (folder) { return [folder, folder]; }));
    page.innerHTML = pageHead("Media library", "Upload, organise and reuse images and files across the website.")
      + '<section class="ha-upload-zone" id="ha-upload-zone"><div><span>' + icon("upload") + '</span><p>Drag &amp; drop files here, or choose them. Images are stored in the media library. Max 20 MB.</p><div class="ha-inline-actions" style="justify-content:center;margin-top:14px"><input class="ha-input" id="ha-upload-folder" value="general" aria-label="Upload folder" style="width:150px"><label class="ha-btn ha-btn-primary" for="ha-upload-files">' + icon("upload") + ' Choose files</label><input class="ha-hidden-input" id="ha-upload-files" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/x-icon,application/pdf"></div></div></section>'
      + '<div class="ha-media-toolbar"><div class="ha-filter-tabs">' + filterButtons.map(function (item) {
        return '<button type="button" class="ha-filter ' + (mediaFilter === item[0] ? "is-active" : "") + '" data-action="media-filter" data-filter="' + esc(item[0]) + '">' + esc(item[1]) + "</button>";
      }).join("") + '</div><label class="ha-search">' + icon("search") + '<input class="ha-input" type="search" id="ha-media-search" placeholder="Search files..." value="' + esc(mediaSearch) + '"></label></div>'
      + (filtered.length ? '<div class="ha-cards">' + filtered.map(function (item) {
        var url = mediaUrl(item.file);
        var isImage = (item.mime_type || "").indexOf("image/") === 0;
        return '<article class="ha-media-card" data-media-id="' + item.id + '">' + (isImage && url ? '<img src="' + esc(url) + '" alt="' + esc(item.alt || item.name) + '">' : '<div class="ha-media-thumb-empty">' + icon("files") + "</div>") + '<div class="ha-media-info"><strong title="' + esc(item.name) + '">' + esc(item.name) + '</strong><small>' + esc(item.folder || "general") + " · " + esc(formatBytes(item.size_bytes)) + '</small><input class="ha-input" data-media-alt="' + item.id + '" aria-label="Alt text" placeholder="Alt text" value="' + esc(item.alt) + '"><div class="ha-inline-actions">' + iconButton("copy", "copy-media", 'data-url="' + esc(url) + '"', false, "Copy link") + iconButton("save", "save-media-alt", 'data-id="' + item.id + '"', false, "Save alt text") + iconButton("trash", "delete", 'data-endpoint="media/' + item.id + '/" data-confirm="Delete this file? References to it on pages will remain unchanged."', true, "Delete file") + "</div></div></article>";
      }).join("") + "</div>" : emptyState(media.length ? "No files match this filter." : "No files yet. Upload images and documents to reuse them across the website."));
    wireMediaUpload();
  }

  function mediaUrl(file) {
    if (!file) return "";
    try {
      return new URL(file, window.location.origin).href;
    } catch (_) {
      return "";
    }
  }

  function formatBytes(size) {
    var value = Number(size) || 0;
    if (value < 1024) return value + " B";
    if (value < 1024 * 1024) return Math.round(value / 1024) + " KB";
    return (value / (1024 * 1024)).toFixed(1) + " MB";
  }

  function wireMediaUpload() {
    var input = document.getElementById("ha-upload-files");
    var zone = document.getElementById("ha-upload-zone");
    if (!input || !zone) return;
    input.addEventListener("change", function () {
      uploadFiles(input.files);
      input.value = "";
    });
    ["dragenter", "dragover"].forEach(function (eventName) {
      zone.addEventListener(eventName, function (event) {
        event.preventDefault();
        zone.classList.add("is-dragging");
      });
    });
    ["dragleave", "drop"].forEach(function (eventName) {
      zone.addEventListener(eventName, function (event) {
        event.preventDefault();
        zone.classList.remove("is-dragging");
        if (eventName === "drop") uploadFiles(event.dataTransfer.files);
      });
    });
  }

  async function uploadFiles(files) {
    if (!files || !files.length) return;
    var folder = document.getElementById("ha-upload-folder").value.trim() || "general";
    for (var i = 0; i < files.length; i += 1) {
      if (files[i].size > 20 * 1024 * 1024) {
        toast(files[i].name + " is larger than 20 MB.", true);
        continue;
      }
      var form = new FormData();
      form.append("file", files[i]);
      form.append("name", files[i].name);
      form.append("folder", folder);
      try {
        await api("media/", { method: "POST", body: form });
        toast("File uploaded.");
      } catch (error) {
        toast(error.message, true);
      }
    }
    await renderMedia();
  }

  async function renderSettings() {
    if (!isSuperuser) {
      page.innerHTML = pageHead("Website settings", "Company information, contact details, social links, SEO and language.")
        + '<div class="ha-error-panel">Only administrators can change website settings.</div>';
      return;
    }
    var settings = await all("settings/");
    var item = settings[0];
    if (!item) {
      page.innerHTML = pageHead("Website settings", "Company information, contact details, social links, SEO and language.")
        + '<div class="ha-error-panel">Site settings are not initialized. The existing site settings record could not be found.</div>';
      return;
    }
    var social = item.social || {};
    var technologies = Array.isArray(item.technologies) ? item.technologies : [];
    page.innerHTML = pageHead("Website settings", "Company information, contact details, social links, SEO and language.", button(icon("save") + " Save settings", "save-settings", "ha-btn ha-btn-primary", 'form="ha-settings-form"'))
      + '<form id="ha-settings-form" data-settings-form><section class="ha-card ha-settings-section"><h2>Company</h2><div class="ha-settings-grid">'
      + bilingualField("Company name", "company_name_en", item.company_name_en, "company_name_ar", item.company_name_ar, "text", true)
      + bilingualField("Tagline", "tagline_en", item.tagline_en, "tagline_ar", item.tagline_ar)
      + bilingualField("Description", "description_en", item.description_en, "description_ar", item.description_ar, "textarea")
      + bilingualField("Vision", "vision_en", item.vision_en, "vision_ar", item.vision_ar, "textarea")
      + bilingualField("Mission", "mission_en", item.mission_en, "mission_ar", item.mission_ar, "textarea")
      + '<div class="ha-field ha-span-2"><label>Technologies &amp; tools (home page)</label>' + tagInput("technologies", technologies) + "</div></div></section>"
      + '<section class="ha-card ha-settings-section"><h2>Contact</h2><div class="ha-settings-grid">'
      + plainField("Email", "email", item.email, "email")
      + plainField("Phone", "phone", item.phone)
      + plainField("WhatsApp", "whatsapp", item.whatsapp)
      + bilingualField("Address", "address_en", item.address_en, "address_ar", item.address_ar, "textarea")
      + "</div></section>"
      + '<section class="ha-card ha-settings-section"><h2>Social links</h2><div class="ha-settings-grid">'
      + ["linkedin", "github", "facebook", "instagram", "x", "youtube"].map(function (key) { return plainField(titleCase(key), "social_" + key, social[key] || "", "url"); }).join("")
      + "</div></section>"
      + '<section class="ha-card ha-settings-section"><h2>Brand assets</h2><div class="ha-settings-grid">'
      + plainField("Logo URL", "logo_url", item.logo_url, "url")
      + plainField("Favicon URL", "favicon_url", item.favicon_url, "url")
      + plainField("Social sharing image URL", "og_image_url", item.og_image_url, "url")
      + "</div></section>"
      + '<section class="ha-card ha-settings-section"><h2>SEO</h2><div class="ha-settings-grid">'
      + bilingualField("SEO title", "seo_title_en", item.seo_title_en, "seo_title_ar", item.seo_title_ar)
      + bilingualField("SEO description", "seo_description_en", item.seo_description_en, "seo_description_ar", item.seo_description_ar, "textarea")
      + '<label class="ha-field"><span class="ha-field-label">Default language</span><select class="ha-select" name="default_language"><option value="en"' + (item.default_language === "en" ? " selected" : "") + '>English</option><option value="ar"' + (item.default_language === "ar" ? " selected" : "") + '>العربية</option></select></label>'
      + "</div></section><div class=\"ha-actions-sticky\">" + button(icon("save") + " Save settings", "save-settings", "ha-btn ha-btn-primary", 'form="ha-settings-form"') + "</div></form>";
  }

  function titleCase(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  function plainField(label, name, value, type, required) {
    return '<label class="ha-field"><span class="ha-field-label">' + esc(label) + "</span><input class=\"ha-input\" name=\"" + esc(name) + "\" type=\"" + (type || "text") + '" value="' + esc(value) + '"' + (required ? " required" : "") + "></label>";
  }

  function bilingualField(label, enName, enValue, arName, arValue, type, required) {
    var control = function (name, value, lang) {
      return '<span class="ha-lang-field">' + (type === "textarea"
        ? '<textarea class="ha-textarea" name="' + esc(name) + '" ' + (lang === "ar" ? 'dir="rtl" ' : "") + (required && lang === "en" ? "required" : "") + ">" + esc(value) + "</textarea>"
        : '<input class="ha-input" name="' + esc(name) + '" value="' + esc(value) + '" ' + (lang === "ar" ? 'dir="rtl" ' : "") + (required && lang === "en" ? "required" : "") + ">")
        + '<small class="ha-lang-tag">' + lang.toUpperCase() + "</small></span>";
    };
    return '<div class="ha-field ha-span-2"><span class="ha-field-label">' + esc(label) + (required ? ' <b style="color:var(--ha-gold)">*</b>' : "") + '</span><div class="ha-bilingual">' + control(enName, enValue, "en") + control(arName, arValue, "ar") + "</div></div>";
  }

  function tagInput(name, items) {
    return '<div class="ha-tag-input" data-tag-list="' + esc(name) + '">' + items.map(function (item) {
      return '<span class="ha-tag">' + esc(item) + '<button type="button" data-action="remove-tag" aria-label="Remove ' + esc(item) + '">×</button></span>';
    }).join("") + '<input type="text" placeholder="Type and press Enter"></div>';
  }

  async function renderUsers() {
    if (!isSuperuser) {
      page.innerHTML = pageHead("Admin users", "Control who can manage the website.")
        + '<div class="ha-error-panel">Only administrators can manage team access.</div>';
      return;
    }
    var users = await all("/api/v1/admin/users/");
    page.innerHTML = pageHead("Admin users", "Control who can manage the website. New team members first create an account, then an administrator grants access here.")
      + '<div class="ha-role-cards"><div class="ha-feature-card">' + icon("shield") + '<div><strong>Administrator</strong><p>Full access, including website settings and user management.</p></div></div><div class="ha-feature-card">' + icon("user") + '<div><strong>Editor</strong><p>Manages projects, services, blog, testimonials, media and inquiries.</p></div></div></div>'
      + rows(users, function (user) {
        var selectedAdmin = user.role === "administrator";
        return '<div class="ha-list-row ha-user-row"><div class="ha-list-main"><div class="ha-list-title">' + esc(user.name) + (user.is_current ? ' <span style="color:var(--ha-gold)">(you)</span>' : "") + '</div><div class="ha-list-sub">' + esc(user.email) + '</div></div><select class="ha-select" aria-label="Role for ' + esc(user.name) + '" data-action="user-role" data-id="' + user.id + '" data-role="' + esc(user.role) + '"' + (user.is_current ? " disabled" : "") + '><option value="administrator"' + (selectedAdmin ? " selected" : "") + '>Administrator</option><option value="editor"' + (user.role === "editor" ? " selected" : "") + '>Editor</option><option value="customer"' + (user.role === "customer" ? " selected" : "") + '>No access</option></select></div>';
      }, "No administrator accounts were found.")
      + '<p class="ha-muted-note">You can’t change your own role, so the site always keeps at least one administrator.</p>';
  }

  async function render() {
    applyLanguage();
    try {
      if (section === "dashboard") return await renderDashboard();
      if (section === "projects" && currentPath === "/admin/projects") return await renderProjects();
      if (section === "services" && currentPath === "/admin/services") return await renderServices();
      if (section === "blog" && currentPath === "/admin/blog") return await renderBlog();
      if (section === "categories") return await renderCategories();
      if (section === "inquiries") return await renderInquiries();
      if (section === "testimonials") return await renderTestimonials();
      if (section === "media") return await renderMedia();
      if (section === "settings") return await renderSettings();
      if (section === "users") return await renderUsers();
      if (section === "projects") return await renderProjectForm();
      if (section === "services") return await renderServiceForm();
      if (section === "blog") return await renderPostForm();
      page.innerHTML = pageHead("Dashboard", "An overview of your website content and inquiries.");
    } catch (error) {
      if (error.status === 401) return;
      page.innerHTML = pageHead("Could not load this page", "")
        + '<div class="ha-error-panel">' + esc(error.message) + "</div>";
      if (error.status === 403) toast("Your account does not have permission to view this section.", true);
    }
  }

  function inputField(label, name, value, type, options) {
    options = options || {};
    var control;
    if (type === "textarea") {
      control = '<textarea class="ha-textarea" name="' + esc(name) + '" ' + (options.dir ? 'dir="' + options.dir + '" ' : "") + (options.required ? "required " : "") + (options.rows ? 'rows="' + options.rows + '" ' : "") + ">" + esc(value) + "</textarea>";
    } else {
      control = '<input class="ha-input" name="' + esc(name) + '" type="' + esc(type || "text") + '" value="' + esc(value) + '" ' + (options.dir ? 'dir="' + options.dir + '" ' : "") + (options.required ? "required " : "") + (options.maxlength ? 'maxlength="' + options.maxlength + '" ' : "") + ">";
    }
    return '<label class="ha-field"><span class="ha-field-label">' + esc(label) + (options.required ? ' <b style="color:var(--ha-gold)">*</b>' : "") + "</span>" + control + (options.hint ? '<small class="ha-hint">' + esc(options.hint) + "</small>" : "") + "</label>";
  }

  function dualFields(label, enName, enValue, arName, arValue, type, required) {
    function one(name, value, lang) {
      var control = type === "textarea"
        ? '<textarea class="ha-textarea" name="' + esc(name) + '" ' + (lang === "ar" ? 'dir="rtl" ' : "") + (lang === "en" && required ? "required " : "") + ">" + esc(value) + "</textarea>"
        : '<input class="ha-input" name="' + esc(name) + '" value="' + esc(value) + '" ' + (lang === "ar" ? 'dir="rtl" ' : "") + (lang === "en" && required ? "required " : "") + ">";
      return '<span class="ha-lang-field">' + control + '<small class="ha-lang-tag">' + lang.toUpperCase() + "</small></span>";
    }
    return '<div class="ha-field ha-span-2"><span class="ha-field-label">' + esc(label) + (required ? ' <b style="color:var(--ha-gold)">*</b>' : "") + '</span><div class="ha-bilingual">' + one(enName, enValue, "en") + one(arName, arValue, "ar") + "</div></div>";
  }

  function checkCard(title, hint, name, checked) {
    return '<div class="ha-card" style="padding:17px"><div class="ha-checkbox-row"><div><strong>' + esc(title) + "</strong><small>" + esc(hint) + '</small></div><button type="button" class="ha-switch" role="switch" aria-label="' + esc(title) + '" aria-checked="' + Boolean(checked) + '" data-form-switch="' + esc(name) + '"></button><input type="hidden" name="' + esc(name) + '" value="' + Boolean(checked) + '"></div></div>';
  }

  function slugify(value) {
    return String(value || "").toLowerCase().trim()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function routeRecordSlug() {
    var parts = currentPath.split("/");
    return parts[3] === "edit" ? decodeURIComponent(parts[4] || "") : "";
  }

  function routeIsNew() {
    return currentPath.split("/")[3] === "new";
  }

  function formPageHead(title, listHref, formId) {
    return '<a class="ha-back-link" href="' + listHref + '">' + icon("arrow") + '<span>All ' + esc(section === "blog" ? "articles" : section) + "</span></a>"
      + pageHead(title, "", '<button type="button" class="ha-btn ha-btn-primary" data-action="submit-form" data-form="' + formId + '">' + icon("save") + " Save</button>");
  }

  async function renderProjectForm() {
    var slug = routeRecordSlug();
    var isNew = routeIsNew();
    var item = isNew ? {
      title_en: "", title_ar: "", slug: "", summary_en: "", summary_ar: "",
      description_en: "", description_ar: "", category: "web", technologies: [],
      features_en: [], features_ar: [], client_name: "", completion_date: "",
      external_url: "", cover_image_url: "", is_published: false, is_featured: false, sort_order: 0,
    } : await api("projects/" + encodeURIComponent(slug) + "/");
    var categories = [
      ["web", "Websites"], ["mobile", "Mobile apps"], ["software", "Software"], ["ai", "AI"], ["other", "Other"],
    ];
    formGallery = (item.images || []).map(function (image) {
      return { id: image.id, image_url: image.image_url, alt: image.alt || "" };
    });
    originalGallery = formGallery.slice();
    page.innerHTML = formPageHead(isNew ? "New project" : "Edit project", "/admin/projects", "ha-project-form")
      + '<form id="ha-project-form" data-entity-form="project" data-id="' + (item.id || "") + '" data-slug="' + esc(item.slug || "") + '" data-published-at="' + esc(item.published_at || "") + '"><div class="ha-form-layout"><div class="ha-form-stack"><section class="ha-card"><div class="ha-fields">'
      + dualFields("Title", "title_en", item.title_en, "title_ar", item.title_ar, "text", true)
      + inputField("URL slug", "slug", item.slug, "text", { required: true, hint: "/portfolio/your-project" }).replace('class="ha-field"', 'class="ha-field ha-span-2"')
      + dualFields("Short summary", "summary_en", item.summary_en, "summary_ar", item.summary_ar, "textarea")
      + dualFields("Description", "description_en", item.description_en, "description_ar", item.description_ar, "textarea")
      + '<div class="ha-field"><label class="ha-field-label">Key features (English)</label><textarea class="ha-textarea" name="features_en" placeholder="One per line">' + esc((item.features_en || []).join("\n")) + '</textarea><small class="ha-hint">One per line</small></div><div class="ha-field"><label class="ha-field-label">Key features (Arabic)</label><textarea class="ha-textarea" name="features_ar" dir="rtl" placeholder="سطر لكل ميزة">' + esc((item.features_ar || []).join("\n")) + '</textarea><small class="ha-hint" dir="rtl">سطر لكل ميزة</small></div></div></section>'
      + '<section class="ha-card"><div class="ha-card-head"><div><h2>Gallery</h2><p class="ha-card-subtitle">Upload or choose multiple images. The first image is used as cover if none is set.</p></div>' + button(icon("plus") + " Add images", "add-gallery-images", "ha-btn", "") + '</div><div class="ha-gallery-grid" id="ha-project-gallery">' + galleryMarkup() + "</div></section></div>"
      + '<aside class="ha-form-side">' + checkCard("Published", "Visible on the website", "is_published", item.is_published)
      + checkCard("Featured", "Shown on the home page", "is_featured", item.is_featured)
      + '<section class="ha-card ha-form-stack"><div class="ha-field"><span class="ha-field-label">Cover image</span>' + coverPreview(item.cover_image_url, "ha-cover-preview")
      + '<div class="ha-inline-actions"><button type="button" class="ha-btn" data-action="choose-cover">Choose image</button><button type="button" class="ha-btn" data-action="clear-cover">Clear</button></div><input class="ha-input" name="cover_image_url" value="' + esc(item.cover_image_url) + '" placeholder="https://"></div>'
      + '<label class="ha-field"><span class="ha-field-label">Category</span><select class="ha-select" name="category">' + categories.map(function (option) { return '<option value="' + option[0] + '"' + (item.category === option[0] ? " selected" : "") + ">" + option[1] + "</option>"; }).join("") + "</select></label>"
      + '<div class="ha-field"><span class="ha-field-label">Technologies</span>' + tagInput("technologies", item.technologies || []) + "</div>"
      + inputField("Client name", "client_name", item.client_name, "text", { hint: "Leave empty if confidential" })
      + inputField("Completion date", "completion_date", item.completion_date || "", "date")
      + inputField("External URL", "external_url", item.external_url, "url", { hint: "https://" })
      + inputField("Sort order", "sort_order", item.sort_order || 0, "number", { hint: "Lower numbers appear first" }) + "</section></aside></div></form>";
    wireFormSlug("ha-project-form", "title_en", "slug");
  }

  function coverPreview(url, className) {
    return '<div class="' + className + '" data-cover-preview>' + (url ? '<img src="' + esc(url) + '" alt="Cover image preview">' : icon("image") + "<span>No image</span>") + "</div>";
  }

  function galleryMarkup() {
    if (!formGallery.length) return '<div class="ha-empty" style="grid-column:1/-1">No gallery images yet.</div>';
    return formGallery.map(function (image, index) {
      return '<div class="ha-gallery-item"><img src="' + esc(image.image_url) + '" alt="' + esc(image.alt || "") + '"><button type="button" class="ha-icon-btn is-danger" data-action="remove-gallery-image" data-index="' + index + '" aria-label="Remove image">' + icon("trash") + "</button></div>";
    }).join("");
  }

  function wireFormSlug(formId, sourceName, slugName) {
    var form = document.getElementById(formId);
    if (!form || !routeIsNew()) return;
    var source = form.elements.namedItem(sourceName);
    var slug = form.elements.namedItem(slugName);
    if (source && slug) source.addEventListener("input", function () {
      if (!slug.dataset.touched) slug.value = slugify(source.value);
    });
    if (slug) slug.addEventListener("input", function () { slug.dataset.touched = "true"; });
  }

  async function renderServiceForm() {
    var slug = routeRecordSlug();
    var isNew = routeIsNew();
    var item = isNew ? {
      title_en: "", title_ar: "", slug: "", icon: "code", image_url: "",
      summary_en: "", summary_ar: "", description_en: "", description_ar: "",
      features_en: [], features_ar: [], is_visible: true, sort_order: 0,
    } : await api("services/" + encodeURIComponent(slug) + "/");
    page.innerHTML = formPageHead(isNew ? "New service" : "Edit service", "/admin/services", "ha-service-form")
      + '<form id="ha-service-form" data-entity-form="service" data-id="' + (item.id || "") + '" data-slug="' + esc(item.slug || "") + '"><div class="ha-form-layout"><div class="ha-form-stack"><section class="ha-card"><div class="ha-fields">'
      + dualFields("Title", "title_en", item.title_en, "title_ar", item.title_ar, "text", true)
      + inputField("URL slug", "slug", item.slug, "text", { required: true }).replace('class="ha-field"', 'class="ha-field ha-span-2"')
      + dualFields("Short summary", "summary_en", item.summary_en, "summary_ar", item.summary_ar, "textarea")
      + dualFields("Description", "description_en", item.description_en, "description_ar", item.description_ar, "textarea")
      + '<div class="ha-field"><span class="ha-field-label">Features (English)</span><textarea class="ha-textarea" name="features_en" placeholder="One per line">' + esc((item.features_en || []).join("\n")) + '</textarea></div><div class="ha-field"><span class="ha-field-label">Features (Arabic)</span><textarea class="ha-textarea" name="features_ar" dir="rtl" placeholder="سطر لكل ميزة">' + esc((item.features_ar || []).join("\n")) + "</textarea></div></div></section></div>"
      + '<aside class="ha-form-side">' + checkCard("Visible", "Shown on the website", "is_visible", item.is_visible)
      + '<section class="ha-card ha-form-stack"><div class="ha-field"><span class="ha-field-label">Service image</span>' + coverPreview(item.image_url, "ha-cover-preview")
      + '<div class="ha-inline-actions"><button type="button" class="ha-btn" data-action="choose-service-image">Choose image</button><button type="button" class="ha-btn" data-action="clear-service-image">Clear</button></div><input class="ha-input" name="image_url" value="' + esc(item.image_url) + '" placeholder="https://"></div>'
      + '<label class="ha-field"><span class="ha-field-label">Icon</span><select class="ha-select" name="icon">' + [["globe","Website"],["briefcase","Applications"],["phone","Mobile"],["code","Software"],["brain","AI"],["pen","UI/UX"],["layers","Database"]].map(function (option) { return '<option value="' + option[0] + '"' + (item.icon === option[0] ? " selected" : "") + ">" + option[1] + "</option>"; }).join("") + "</select></label>"
      + inputField("Sort order", "sort_order", item.sort_order || 0, "number", { hint: "Lower numbers appear first" }) + "</section></aside></div></form>";
    wireFormSlug("ha-service-form", "title_en", "slug");
  }

  async function renderPostForm() {
    var slug = routeRecordSlug();
    var isNew = routeIsNew();
    var values = await Promise.all([
      isNew ? Promise.resolve({
        title_en: "", title_ar: "", slug: "", excerpt_en: "", excerpt_ar: "",
        content_en: "", content_ar: "", cover_image_url: "", category: null,
        tags: [], seo_title_en: "", seo_title_ar: "", seo_description_en: "",
        seo_description_ar: "", author_name: document.body.dataset.adminName,
        is_published: false, published_at: "",
      }) : api("blog/posts/" + encodeURIComponent(slug) + "/"),
      all("blog/categories/"),
    ]);
    var item = values[0];
    var categories = values[1];
    editorLanguage = "en";
    page.innerHTML = formPageHead(isNew ? "New article" : "Edit article", "/admin/blog", "ha-post-form")
      + '<form id="ha-post-form" data-entity-form="post" data-id="' + (item.id || "") + '" data-slug="' + esc(item.slug || "") + '"><div class="ha-form-layout"><div class="ha-form-stack"><section class="ha-card"><div class="ha-fields">'
      + dualFields("Title", "title_en", item.title_en, "title_ar", item.title_ar, "text", true)
      + inputField("URL slug", "slug", item.slug, "text", { required: true, hint: "/blog/your-article" }).replace('class="ha-field"', 'class="ha-field ha-span-2"')
      + dualFields("Excerpt", "excerpt_en", item.excerpt_en, "excerpt_ar", item.excerpt_ar, "textarea")
      + "</div></section>"
      + '<section class="ha-card"><div class="ha-editor-section-head"><h2>Content</h2><div class="ha-filter-tabs" style="margin:0"><button type="button" class="ha-filter is-active" data-action="editor-language" data-lang="en">English</button><button type="button" class="ha-filter" data-action="editor-language" data-lang="ar">العربية</button></div></div>'
      + '<div class="ha-editor-wrap"><div class="ha-toolbar"><button type="button" data-command="formatBlock" data-value="H2">H2</button><button type="button" data-command="formatBlock" data-value="H3">H3</button><button type="button" data-command="bold" aria-label="Bold"><b>B</b></button><button type="button" data-command="italic" aria-label="Italic"><i>I</i></button><button type="button" data-command="strikeThrough" aria-label="Strikethrough">S</button><button type="button" data-command="insertUnorderedList" aria-label="Bulleted list">☷</button><button type="button" data-command="insertOrderedList" aria-label="Numbered list">1.</button><button type="button" data-command="formatBlock" data-value="BLOCKQUOTE" aria-label="Quote">”</button><button type="button" data-command="createLink" aria-label="Link">↗</button><button type="button" data-command="undo" aria-label="Undo">↶</button><button type="button" data-command="redo" aria-label="Redo">↷</button></div>'
      + '<div class="ha-editor" contenteditable="true" data-editor="en" data-placeholder="Write your article..." aria-label="Article content in English">' + sanitizeRichHtml(item.content_en) + '</div><div class="ha-editor" contenteditable="true" data-editor="ar" dir="rtl" data-placeholder="اكتب محتوى المقال..." aria-label="محتوى المقال بالعربية" hidden>' + sanitizeRichHtml(item.content_ar) + "</div></div></section>"
      + '<section class="ha-card"><h2>Search engine settings</h2><div class="ha-fields" style="margin-top:18px">'
      + dualFields("SEO title", "seo_title_en", item.seo_title_en, "seo_title_ar", item.seo_title_ar, "text")
      + dualFields("SEO description", "seo_description_en", item.seo_description_en, "seo_description_ar", item.seo_description_ar, "textarea")
      + "</div></section></div><aside class=\"ha-form-side\">"
      + '<section class="ha-card ha-form-stack">' + checkCard("Published", "Visible on the website", "is_published", item.is_published)
      + inputField("Publish date", "published_at", toDateTimeLocal(item.published_at), "datetime-local")
      + "</section><section class=\"ha-card ha-form-stack\"><div class=\"ha-field\"><span class=\"ha-field-label\">Cover image</span>" + coverPreview(item.cover_image_url, "ha-cover-preview")
      + '<div class="ha-inline-actions"><button type="button" class="ha-btn" data-action="choose-post-cover">Choose image</button><button type="button" class="ha-btn" data-action="clear-post-cover">Clear</button></div><input class="ha-input" name="cover_image_url" value="' + esc(item.cover_image_url) + '" placeholder="https://"></div>'
      + '<label class="ha-field"><span class="ha-field-label">Category</span><select class="ha-select" name="category"><option value="">Uncategorized</option>' + categories.map(function (category) {
        return '<option value="' + category.id + '"' + (Number(item.category) === category.id ? " selected" : "") + ">" + esc(category.name_en) + "</option>";
      }).join("") + "</select></label>"
      + '<div class="ha-field"><span class="ha-field-label">Tags</span>' + tagInput("tags", item.tags || []) + "</div>"
      + inputField("Author name", "author_name", item.author_name || "") + "</section></aside></div></form>";
    wireFormSlug("ha-post-form", "title_en", "slug");
  }

  function toDateTimeLocal(value) {
    if (!value) return "";
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  function sanitizeRichHtml(html) {
    if (!html) return "";
    var parsed = new DOMParser().parseFromString(String(html), "text/html");
    parsed.querySelectorAll("script,style,iframe,object,embed,form").forEach(function (node) { node.remove(); });
    parsed.body.querySelectorAll("*").forEach(function (node) {
      Array.from(node.attributes).forEach(function (attribute) {
        if (/^on/i.test(attribute.name) || (/^(href|src)$/i.test(attribute.name) && /^\s*javascript:/i.test(attribute.value))) {
          node.removeAttribute(attribute.name);
        }
      });
    });
    return parsed.body.innerHTML;
  }

  async function openTestimonialForm(id) {
    var item = id ? await api("testimonials/" + id + "/") : {
      author_name: "", company: "", author_role_en: "", author_role_ar: "",
      quote_en: "", quote_ar: "", avatar_url: "", is_published: false, sort_order: 0,
    };
    overlayRoot.innerHTML = '<div class="ha-modal-backdrop" data-action="close-overlay"><section class="ha-modal" role="dialog" aria-modal="true" aria-labelledby="ha-testimonial-title" data-modal-content><div class="ha-modal-head"><h2 id="ha-testimonial-title">' + (id ? "Edit testimonial" : "New testimonial") + '</h2><button type="button" class="ha-close" data-action="close-overlay" aria-label="Close">×</button></div><form data-testimonial-form data-id="' + (id || "") + '"><div class="ha-fields ha-modal-body">'
      + inputField("Author name", "author_name", item.author_name, "text", { required: true, maxlength: 120 })
      + inputField("Company", "company", item.company, "text", { maxlength: 160 })
      + dualFields("Role / title", "author_role_en", item.author_role_en, "author_role_ar", item.author_role_ar)
      + dualFields("Quote", "quote_en", item.quote_en, "quote_ar", item.quote_ar, "textarea")
      + inputField("Photo URL (optional)", "avatar_url", item.avatar_url, "url")
      + '<div class="ha-field"><span class="ha-field-label">Published</span>' + checkCard("Published", "Show this testimonial on the website", "is_published", item.is_published) + "</div>"
      + inputField("Sort order", "sort_order", item.sort_order || 0, "number")
      + '</div><div class="ha-modal-foot"><button type="button" class="ha-btn" data-action="close-overlay">Cancel</button><button type="submit" class="ha-btn ha-btn-primary">Save</button></div></form></section></div>';
  }

  async function openMediaPicker(callback) {
    mediaPickerCallback = callback;
    mediaPickerItems = await all("media/");
    overlayRoot.innerHTML = '<div class="ha-modal-backdrop" data-action="close-overlay"><section class="ha-modal" style="width:min(900px,100%)" role="dialog" aria-modal="true" aria-labelledby="ha-media-picker-title" data-modal-content><div class="ha-modal-head"><div><h2 id="ha-media-picker-title">Choose an image</h2><p class="ha-card-subtitle">Select an image already stored in the media library.</p></div><button type="button" class="ha-close" data-action="close-overlay" aria-label="Close">×</button></div><div class="ha-modal-body">' + (mediaPickerItems.length
      ? '<div class="ha-cards">' + mediaPickerItems.filter(function (item) { return (item.mime_type || "").indexOf("image/") === 0; }).map(function (item) {
        return '<button type="button" class="ha-media-card ha-media-pick" data-action="select-media" data-id="' + item.id + '"><img src="' + esc(mediaUrl(item.file)) + '" alt="' + esc(item.alt || item.name) + '"><div class="ha-media-info"><strong>' + esc(item.name) + '</strong><small>' + esc(item.folder || "general") + "</small></div></button>";
      }).join("") + "</div>"
      : emptyState("The media library is empty. Upload an image first, then choose it here.")) + "</div></section></div>";
  }

  function setCoverValue(name, url) {
    var input = document.querySelector('[name="' + name + '"]');
    if (!input) return;
    input.value = url || "";
    var preview = input.closest(".ha-field").querySelector("[data-cover-preview]");
    if (preview) preview.innerHTML = url ? '<img src="' + esc(url) + '" alt="Cover image preview">' : icon("image") + "<span>No image</span>";
  }

  function refreshGallery() {
    var gallery = document.getElementById("ha-project-gallery");
    if (gallery) gallery.innerHTML = galleryMarkup();
  }

  function closeOverlay() {
    overlayRoot.innerHTML = "";
    mediaPickerCallback = null;
  }

  function confirmDelete(endpoint, message, afterDelete) {
    overlayRoot.innerHTML = '<div class="ha-modal-backdrop" data-action="close-overlay"><section class="ha-modal" style="max-width:440px" role="alertdialog" aria-modal="true" aria-labelledby="ha-delete-title" data-modal-content><div class="ha-modal-head"><h2 id="ha-delete-title">Delete this item?</h2><button type="button" class="ha-close" data-action="close-overlay" aria-label="Close">×</button></div><div class="ha-modal-body"><p class="ha-card-subtitle">' + esc(message || "This action cannot be undone.") + '</p><label class="ha-field" style="margin-top:18px"><span class="ha-field-label">Type DELETE to confirm</span><input class="ha-input" id="ha-delete-confirm" autocomplete="off"></label></div><div class="ha-modal-foot"><button type="button" class="ha-btn" data-action="close-overlay">Cancel</button><button type="button" class="ha-btn ha-btn-danger" data-action="confirm-delete" data-endpoint="' + esc(endpoint) + '" disabled>Delete permanently</button></div></section></div>';
    var input = document.getElementById("ha-delete-confirm");
    var confirm = overlayRoot.querySelector('[data-action="confirm-delete"]');
    input.focus();
    input.addEventListener("input", function () { confirm.disabled = input.value.trim() !== "DELETE" && input.value.trim() !== "حذف"; });
    if (afterDelete) confirm.dataset.afterDelete = afterDelete;
  }

  async function performDelete(endpoint, afterDelete) {
    try {
      await api(endpoint, { method: "DELETE" });
      closeOverlay();
      toast("Item deleted.");
      if (afterDelete === "inquiry") {
        await render();
      } else {
        await render();
      }
    } catch (error) {
      toast(error.message, true);
    }
  }

  async function handleClick(event) {
    var target = event.target.closest("[data-action], [data-form-switch], [data-command]");
    if (!target) return;
    if (target.matches("[data-command]")) {
      event.preventDefault();
      if (target.dataset.command === "createLink") {
        var href = window.prompt("Enter the link URL");
        if (!href) return;
        document.execCommand("createLink", false, href);
      } else {
        document.execCommand(target.dataset.command, false, target.dataset.value || null);
      }
      return;
    }
    if (target.dataset.formSwitch) {
      var next = target.getAttribute("aria-checked") !== "true";
      target.setAttribute("aria-checked", String(next));
      var hidden = target.parentElement.querySelector('input[name="' + target.dataset.formSwitch + '"]');
      if (hidden) hidden.value = String(next);
      return;
    }

    var action = target.dataset.action;
    if (action === "navigate") {
      window.location.assign(target.dataset.href);
    } else if (action === "submit-form") {
      var form = document.getElementById(target.dataset.form);
      if (form) form.requestSubmit();
    } else if (action === "submit-category") {
      target.closest("form").requestSubmit();
    } else if (action === "toggle") {
      var nextValue = target.getAttribute("aria-checked") !== "true";
      target.disabled = true;
      try {
        var payload = {};
        payload[target.dataset.field] = nextValue;
        if (target.dataset.field === "is_published" && nextValue) payload.published_at = new Date().toISOString();
        await api(target.dataset.endpoint, { method: "PATCH", body: payload });
        toast(nextValue ? "Published." : "Changes saved.");
        await render();
      } catch (error) {
        toast(error.message, true);
        target.disabled = false;
      }
    } else if (action === "delete") {
      confirmDelete(target.dataset.endpoint, target.dataset.confirm);
    } else if (action === "confirm-delete") {
      if (target.disabled) return;
      await performDelete(target.dataset.endpoint, target.dataset.afterDelete);
    } else if (action === "inquiry-filter") {
      inquiryFilter = target.dataset.filter;
      await renderInquiries();
    } else if (action === "open-inquiry") {
      await openInquiry(target.dataset.id);
    } else if (action === "close-overlay") {
      if (event.target === target || target.classList.contains("ha-close")) closeOverlay();
    } else if (action === "new-testimonial") {
      await openTestimonialForm();
    } else if (action === "edit-testimonial") {
      await openTestimonialForm(target.dataset.id);
    } else if (action === "editor-language") {
      editorLanguage = target.dataset.lang;
      document.querySelectorAll("[data-editor]").forEach(function (editor) { editor.hidden = editor.dataset.editor !== editorLanguage; });
      document.querySelectorAll('[data-action="editor-language"]').forEach(function (buttonNode) { buttonNode.classList.toggle("is-active", buttonNode.dataset.lang === editorLanguage); });
    } else if (action === "choose-cover") {
      await openMediaPicker(function (item) { setCoverValue("cover_image_url", mediaUrl(item.file)); });
    } else if (action === "clear-cover") {
      setCoverValue("cover_image_url", "");
    } else if (action === "choose-service-image") {
      await openMediaPicker(function (item) { setCoverValue("image_url", mediaUrl(item.file)); });
    } else if (action === "clear-service-image") {
      setCoverValue("image_url", "");
    } else if (action === "choose-post-cover") {
      await openMediaPicker(function (item) { setCoverValue("cover_image_url", mediaUrl(item.file)); });
    } else if (action === "clear-post-cover") {
      setCoverValue("cover_image_url", "");
    } else if (action === "add-gallery-images") {
      await openMediaPicker(function (item) {
        formGallery.push({ image_url: mediaUrl(item.file), alt: item.alt || item.name });
        refreshGallery();
      });
    } else if (action === "remove-gallery-image") {
      formGallery.splice(Number(target.dataset.index), 1);
      refreshGallery();
    } else if (action === "select-media") {
      var chosen = mediaPickerItems.find(function (item) { return item.id === Number(target.dataset.id); });
      if (chosen && mediaPickerCallback) mediaPickerCallback(chosen);
      closeOverlay();
    } else if (action === "copy-media") {
      try {
        await navigator.clipboard.writeText(target.dataset.url);
        toast("File link copied.");
      } catch (_) {
        window.prompt("Copy this link", target.dataset.url);
      }
    } else if (action === "save-media-alt") {
      var altInput = document.querySelector('[data-media-alt="' + target.dataset.id + '"]');
      try {
        await api("media/" + target.dataset.id + "/", { method: "PATCH", body: { alt: altInput.value } });
        toast("Alt text saved.");
      } catch (error) {
        toast(error.message, true);
      }
    } else if (action === "media-filter") {
      mediaFilter = target.dataset.filter;
      await renderMedia();
    } else if (action === "remove-tag") {
      target.closest(".ha-tag").remove();
    } else if (action === "save-settings") {
      var settingsForm = document.getElementById("ha-settings-form");
      if (settingsForm) settingsForm.requestSubmit();
    }
  }

  async function openInquiry(id) {
    try {
      var item = await api("inquiries/" + id + "/");
      overlayRoot.innerHTML = '<div class="ha-drawer-backdrop" data-action="close-overlay"><aside class="ha-drawer" role="dialog" aria-modal="true" aria-labelledby="ha-inquiry-title" data-modal-content><div class="ha-drawer-head"><div><h2 id="ha-inquiry-title">' + esc(item.subject) + '</h2><p class="ha-card-subtitle">' + esc(item.kind === "project" ? "Project inquiry" : "Contact message") + " · " + esc(formatDate(item.created_at)) + '</p></div><button type="button" class="ha-close" data-action="close-overlay" aria-label="Close">×</button></div>'
        + '<div class="ha-drawer-actions"><a class="ha-btn ha-btn-primary" href="mailto:' + esc(item.email) + '?subject=' + encodeURIComponent("Re: " + item.subject) + '">' + icon("article") + " Reply by email</a>" + (item.phone ? '<a class="ha-btn" target="_blank" rel="noopener" href="https://wa.me/' + esc(item.phone.replace(/[^\d]/g, "")) + '">' + icon("phone") + " WhatsApp</a>" : "") + "</div>"
        + '<div class="ha-contact-card"><strong>' + esc(item.name) + "</strong><a href=\"mailto:" + esc(item.email) + "\">" + esc(item.email) + "</a>" + (item.phone ? "<span>" + esc(item.phone) + "</span>" : "") + (item.company ? "<span>" + esc(item.company) + "</span>" : "") + (item.service ? "<span>" + icon("layers") + " " + esc(item.service) + "</span>" : "") + (item.budget ? "<span>Budget: " + esc(item.budget) + "</span>" : "") + (item.timeline ? "<span>Timeline: " + esc(item.timeline) + "</span>" : "") + "<span>Language: " + esc(item.language === "ar" ? "Arabic" : "English") + "</span></div>"
        + '<div class="ha-field" style="margin-top:22px"><span class="ha-field-label">Message</span><div class="ha-message-box">' + esc(item.message) + "</div></div>"
        + '<form data-inquiry-form data-id="' + item.id + '" style="margin-top:22px"><div class="ha-field"><label for="ha-inquiry-status">Status</label><select class="ha-select" id="ha-inquiry-status" name="status"><option value="new"' + (item.status === "new" ? " selected" : "") + '>New</option><option value="in_progress"' + (item.status === "in_progress" ? " selected" : "") + '>In progress</option><option value="completed"' + (item.status === "completed" ? " selected" : "") + '>Completed</option></select></div><div class="ha-field" style="margin-top:22px"><label for="ha-inquiry-notes">Internal notes</label><textarea class="ha-textarea" id="ha-inquiry-notes" name="notes" placeholder="Only visible to your team" style="min-height:116px">' + esc(item.notes) + '</textarea></div><button type="submit" class="ha-btn ha-btn-primary" style="margin-top:10px">Save changes</button></form>'
        + '<button type="button" class="ha-btn ha-btn-danger" style="width:100%;margin-top:22px" data-action="delete" data-endpoint="inquiries/' + item.id + '/" data-confirm="This permanently deletes the inquiry from the database."> ' + icon("trash") + " Delete inquiry</button></aside></div>";
    } catch (error) {
      toast(error.message, true);
    }
  }

  function splitLines(value) {
    return String(value || "").split(/\r?\n/).map(function (item) { return item.trim(); }).filter(Boolean);
  }

  function tagsFromForm(form, name) {
    var root = form.querySelector('[data-tag-list="' + name + '"]');
    if (!root) return [];
    return Array.from(root.querySelectorAll(".ha-tag")).map(function (tag) {
      return tag.firstChild ? tag.firstChild.textContent.trim() : "";
    }).filter(Boolean);
  }

  function formBoolean(form, name) {
    var value = new FormData(form).get(name);
    return value === "true" || value === "on";
  }

  function integerValue(form, name) {
    var number = Number(new FormData(form).get(name));
    return Number.isFinite(number) ? Math.trunc(number) : 0;
  }

  function dateTimeValue(value) {
    if (!value) return null;
    var date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }

  async function saveEntityForm(form) {
    var kind = form.dataset.entityForm;
    var data = new FormData(form);
    var oldSlug = form.dataset.slug;
    var payload;
    var endpoint;
    var method = oldSlug ? "PATCH" : "POST";
    if (kind === "project") {
      payload = {
        title_en: data.get("title_en").trim(), title_ar: data.get("title_ar").trim(),
        slug: data.get("slug").trim(), summary_en: data.get("summary_en").trim(),
        summary_ar: data.get("summary_ar").trim(), description_en: data.get("description_en").trim(),
        description_ar: data.get("description_ar").trim(), category: data.get("category"),
        technologies: tagsFromForm(form, "technologies"), features_en: splitLines(data.get("features_en")),
        features_ar: splitLines(data.get("features_ar")), client_name: data.get("client_name").trim(),
        completion_date: data.get("completion_date") || null, external_url: data.get("external_url").trim(),
        cover_image_url: data.get("cover_image_url").trim(), is_published: formBoolean(form, "is_published"),
        is_featured: formBoolean(form, "is_featured"), sort_order: integerValue(form, "sort_order"),
      };
      if (payload.is_published && !form.dataset.publishedAt) payload.published_at = new Date().toISOString();
      endpoint = oldSlug ? "projects/" + encodeURIComponent(oldSlug) + "/" : "projects/";
    } else if (kind === "service") {
      payload = {
        title_en: data.get("title_en").trim(), title_ar: data.get("title_ar").trim(),
        slug: data.get("slug").trim(), icon: data.get("icon"), image_url: data.get("image_url").trim(),
        summary_en: data.get("summary_en").trim(), summary_ar: data.get("summary_ar").trim(),
        description_en: data.get("description_en").trim(), description_ar: data.get("description_ar").trim(),
        features_en: splitLines(data.get("features_en")), features_ar: splitLines(data.get("features_ar")),
        is_visible: formBoolean(form, "is_visible"), sort_order: integerValue(form, "sort_order"),
      };
      endpoint = oldSlug ? "services/" + encodeURIComponent(oldSlug) + "/" : "services/";
    } else {
      var published = formBoolean(form, "is_published");
      payload = {
        title_en: data.get("title_en").trim(), title_ar: data.get("title_ar").trim(),
        slug: data.get("slug").trim(), excerpt_en: data.get("excerpt_en").trim(),
        excerpt_ar: data.get("excerpt_ar").trim(),
        content_en: sanitizeRichHtml(form.querySelector('[data-editor="en"]').innerHTML),
        content_ar: sanitizeRichHtml(form.querySelector('[data-editor="ar"]').innerHTML),
        cover_image_url: data.get("cover_image_url").trim(),
        category: data.get("category") ? Number(data.get("category")) : null,
        tags: tagsFromForm(form, "tags"), seo_title_en: data.get("seo_title_en").trim(),
        seo_title_ar: data.get("seo_title_ar").trim(), seo_description_en: data.get("seo_description_en").trim(),
        seo_description_ar: data.get("seo_description_ar").trim(), author_name: data.get("author_name").trim(),
        is_published: published, published_at: dateTimeValue(data.get("published_at")),
      };
      if (published && !payload.published_at) payload.published_at = new Date().toISOString();
      endpoint = oldSlug ? "blog/posts/" + encodeURIComponent(oldSlug) + "/" : "blog/posts/";
    }

    var saveButton = document.querySelector('[data-action="submit-form"]');
    if (saveButton) saveButton.disabled = true;
    try {
      var saved = await api(endpoint, { method: method, body: payload });
      if (kind === "project") {
        try {
          await syncProjectGallery(saved);
        } catch (galleryError) {
          toast("Project saved, but a gallery image could not be updated: " + galleryError.message, true);
          window.location.assign("/admin/projects");
          return;
        }
      }
      toast(oldSlug ? "Changes saved." : "Item created.");
      window.location.assign(kind === "project" ? "/admin/projects" : kind === "service" ? "/admin/services" : "/admin/blog");
    } catch (error) {
      toast(error.message, true);
      if (saveButton) saveButton.disabled = false;
    }
  }

  async function syncProjectGallery(project) {
    var current = formGallery.slice();
    var existingIds = new Set(current.filter(function (image) { return image.id; }).map(function (image) { return image.id; }));
    for (var i = 0; i < originalGallery.length; i += 1) {
      if (!existingIds.has(originalGallery[i].id)) {
        await api("project-images/" + originalGallery[i].id + "/", { method: "DELETE" });
      }
    }
    for (var j = 0; j < current.length; j += 1) {
      if (!current[j].id) {
        await api("project-images/", {
          method: "POST",
          body: { project: project.id, image_url: current[j].image_url, alt: current[j].alt || "", sort_order: j },
        });
      }
    }
    if (!project.cover_image_url && current.length) {
      await api("projects/" + encodeURIComponent(project.slug) + "/", {
        method: "PATCH",
        body: { cover_image_url: current[0].image_url },
      });
    }
  }

  async function handleSubmit(event) {
    var form = event.target;
    if (form.matches("[data-entity-form]")) {
      event.preventDefault();
      await saveEntityForm(form);
    } else if (form.matches("[data-category-create]")) {
      event.preventDefault();
      var values = new FormData(form);
      var name = String(values.get("name_en") || "").trim();
      try {
        await api("blog/categories/", {
          method: "POST",
          body: { name_en: name, name_ar: String(values.get("name_ar") || "").trim(), slug: slugify(name) },
        });
        toast("Category added.");
        await renderCategories();
      } catch (error) {
        toast(error.message, true);
      }
    } else if (form.matches("[data-category-row]")) {
      event.preventDefault();
      var data = new FormData(form);
      var oldSlug = form.dataset.slug;
      var newSlug = String(data.get("slug") || "").trim();
      try {
        await api("blog/categories/" + encodeURIComponent(oldSlug) + "/", {
          method: "PATCH",
          body: { name_en: String(data.get("name_en") || "").trim(), name_ar: String(data.get("name_ar") || "").trim(), slug: newSlug },
        });
        toast("Category saved.");
        await renderCategories();
      } catch (error) {
        toast(error.message, true);
      }
    } else if (form.matches("[data-settings-form]")) {
      event.preventDefault();
      await saveSettings(form);
    } else if (form.matches("[data-testimonial-form]")) {
      event.preventDefault();
      await saveTestimonial(form);
    } else if (form.matches("[data-inquiry-form]")) {
      event.preventDefault();
      var inquiryData = new FormData(form);
      try {
        await api("inquiries/" + form.dataset.id + "/", {
          method: "PATCH",
          body: { status: inquiryData.get("status"), notes: inquiryData.get("notes") },
        });
        toast("Inquiry updated.");
        closeOverlay();
        await renderInquiries();
      } catch (error) {
        toast(error.message, true);
      }
    }
  }

  async function saveSettings(form) {
    var data = new FormData(form);
    var social = {};
    ["linkedin", "github", "facebook", "instagram", "x", "youtube"].forEach(function (key) {
      social[key] = String(data.get("social_" + key) || "").trim();
    });
    var payload = {
      company_name_en: String(data.get("company_name_en") || "").trim(),
      company_name_ar: String(data.get("company_name_ar") || "").trim(),
      tagline_en: String(data.get("tagline_en") || "").trim(),
      tagline_ar: String(data.get("tagline_ar") || "").trim(),
      description_en: String(data.get("description_en") || "").trim(),
      description_ar: String(data.get("description_ar") || "").trim(),
      vision_en: String(data.get("vision_en") || "").trim(),
      vision_ar: String(data.get("vision_ar") || "").trim(),
      mission_en: String(data.get("mission_en") || "").trim(),
      mission_ar: String(data.get("mission_ar") || "").trim(),
      technologies: tagsFromForm(form, "technologies"),
      email: String(data.get("email") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      whatsapp: String(data.get("whatsapp") || "").trim(),
      address_en: String(data.get("address_en") || "").trim(),
      address_ar: String(data.get("address_ar") || "").trim(),
      social: social,
      logo_url: String(data.get("logo_url") || "").trim(),
      favicon_url: String(data.get("favicon_url") || "").trim(),
      og_image_url: String(data.get("og_image_url") || "").trim(),
      seo_title_en: String(data.get("seo_title_en") || "").trim(),
      seo_title_ar: String(data.get("seo_title_ar") || "").trim(),
      seo_description_en: String(data.get("seo_description_en") || "").trim(),
      seo_description_ar: String(data.get("seo_description_ar") || "").trim(),
      default_language: data.get("default_language"),
    };
    try {
      await api("settings/1/", { method: "PATCH", body: payload });
      toast("Website settings saved.");
    } catch (error) {
      toast(error.message, true);
    }
  }

  async function saveTestimonial(form) {
    var data = new FormData(form);
    var payload = {
      author_name: String(data.get("author_name") || "").trim(),
      company: String(data.get("company") || "").trim(),
      author_role_en: String(data.get("author_role_en") || "").trim(),
      author_role_ar: String(data.get("author_role_ar") || "").trim(),
      quote_en: String(data.get("quote_en") || "").trim(),
      quote_ar: String(data.get("quote_ar") || "").trim(),
      avatar_url: String(data.get("avatar_url") || "").trim(),
      is_published: formBoolean(form, "is_published"),
      sort_order: integerValue(form, "sort_order"),
    };
    try {
      if (form.dataset.id) await api("testimonials/" + form.dataset.id + "/", { method: "PATCH", body: payload });
      else await api("testimonials/", { method: "POST", body: payload });
      closeOverlay();
      toast(form.dataset.id ? "Testimonial saved." : "Testimonial added.");
      await renderTestimonials();
    } catch (error) {
      toast(error.message, true);
    }
  }

  function addTag(input) {
    var value = input.value.trim().replace(/,$/, "");
    if (!value) return;
    var root = input.closest(".ha-tag-input");
    var exists = Array.from(root.querySelectorAll(".ha-tag")).some(function (node) {
      return node.firstChild && node.firstChild.textContent.trim().toLowerCase() === value.toLowerCase();
    });
    if (exists) {
      input.value = "";
      return;
    }
    var tag = document.createElement("span");
    tag.className = "ha-tag";
    tag.appendChild(document.createTextNode(value));
    var remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.action = "remove-tag";
    remove.setAttribute("aria-label", "Remove " + value);
    remove.textContent = "×";
    tag.appendChild(remove);
    root.insertBefore(tag, input);
    input.value = "";
  }

  document.addEventListener("click", function (event) {
    handleClick(event).catch(function (error) { toast(error.message, true); });
  });
  document.addEventListener("submit", function (event) {
    handleSubmit(event).catch(function (error) { toast(error.message, true); });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && event.target.matches(".ha-tag-input input")) {
      event.preventDefault();
      addTag(event.target);
    } else if (event.key === "Escape" && overlayRoot.firstElementChild) {
      closeOverlay();
    }
  });
  document.addEventListener("input", function (event) {
    if (event.target.matches("[data-list-search]")) {
      var query = event.target.value.trim().toLowerCase();
      document.querySelectorAll(".ha-searchable").forEach(function (node) {
        node.hidden = node.dataset.search.indexOf(query) < 0;
      });
    } else if (event.target.id === "ha-media-search") {
      mediaSearch = event.target.value;
      document.querySelectorAll(".ha-media-card[data-media-id]").forEach(function (node) {
        var text = node.textContent.toLowerCase();
        node.hidden = text.indexOf(mediaSearch.toLowerCase()) < 0;
      });
    } else if (event.target.matches('[name="cover_image_url"], [name="image_url"]')) {
      var previewNode = event.target.closest(".ha-field").querySelector("[data-cover-preview]");
      if (previewNode) previewNode.innerHTML = event.target.value ? '<img src="' + esc(event.target.value) + '" alt="Image preview">' : icon("image") + "<span>No image</span>";
    }
  });
  document.addEventListener("change", function (event) {
    if (event.target.matches('[data-action="user-role"]')) {
      var select = event.target;
      var previous = select.dataset.role || select.querySelector("option[selected]")?.value || "administrator";
      select.disabled = true;
      api("/api/v1/admin/users/" + select.dataset.id + "/", { method: "PATCH", body: { role: select.value } }).then(function () {
        select.dataset.role = select.value;
        toast("User role updated.");
        select.disabled = false;
      }).catch(function (error) {
        select.value = previous;
        select.disabled = false;
        toast(error.message, true);
      });
    }
  });

  var languageButton = document.getElementById("ha-language");
  languageButton.addEventListener("click", function () {
    uiLanguage = uiLanguage === "en" ? "ar" : "en";
    localStorage.setItem("horus-admin-language", uiLanguage);
    render();
  });
  document.getElementById("ha-menu-toggle").addEventListener("click", function () {
    document.getElementById("ha-sidebar").classList.toggle("is-open");
  });
  document.querySelectorAll(".ha-nav a").forEach(function (link) {
    link.addEventListener("click", function () {
      document.getElementById("ha-sidebar").classList.remove("is-open");
    });
  });

  applyLanguage();
  render();
})();
