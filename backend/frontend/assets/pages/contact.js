/* Contact page — mirrors src/routes/contact.tsx. Reads ?type= and ?service=. */
(function () {
  "use strict";

  var INPUT_BASE =
    "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";
  var TEXTAREA_BASE =
    "flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";
  var LABEL_CLASS =
    "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-sm text-foreground";
  var TABS_LIST =
    "inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground mb-8 h-12 w-full justify-start bg-surface p-1 sm:w-auto";
  var TABS_TRIGGER =
    "inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow h-10 px-5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground";
  var TABS_CONTENT =
    "mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  var TRIGGER_CLASS =
    "flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring h-12";
  var CONTENT_CLASS =
    "absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-md border bg-popover text-popover-foreground shadow-md";
  var ITEM_CLASS =
    "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none hover:bg-accent hover:text-accent-foreground";

  var CHEVRON =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 opacity-50" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>';

  var BUDGETS = ["budget.1", "budget.2", "budget.3", "budget.4", "budget.5"];
  var TIMELINES = ["timeline.1", "timeline.2", "timeline.3", "timeline.4"];

  function field(kind, key, label, opts) {
    opts = opts || {};
    var attrs = "";
    if (opts.type) attrs += ' type="' + opts.type + '"';
    if (opts.autoComplete) attrs += ' autocomplete="' + opts.autoComplete + '"';
    if (opts.dir) attrs += ' dir="' + opts.dir + '"';
    if (opts.required) attrs += " required";
    if (opts.value) attrs += ' value="' + Horus.esc(opts.value) + '"';
    if (opts.readOnly) attrs += " readonly";
    return (
      "<div>" +
      '<label for="' +
      kind +
      "-" +
      key +
      '" class="' +
      LABEL_CLASS +
      '">' +
      Horus.esc(label) +
      "</label>" +
      '<input id="' +
      kind +
      "-" +
      key +
      '" data-field="' +
      key +
      '" class="' +
      INPUT_BASE +
      ' h-12"' +
      attrs +
      " />" +
      '<p data-error-for="' +
      key +
      '" class="mt-1.5 text-sm text-destructive"></p>' +
      "</div>"
    );
  }

  function selectField(label, ariaLabel, name, value, options, placeholder) {
    var selected = null;
    var items = options
      .map(function (opt) {
        var isSel = opt.value === value;
        if (isSel) selected = opt;
        return (
          '<div role="option" data-option="' +
          Horus.esc(opt.value) +
          '" data-label="' +
          Horus.esc(opt.label) +
          '" class="' +
          ITEM_CLASS +
          '">' +
          '<span data-check class="absolute right-2 flex h-3.5 w-3.5 items-center justify-center' +
          (isSel ? "" : " hidden") +
          '">' +
          Horus.icon("check", "h-4 w-4") +
          "</span>" +
          "<span>" +
          Horus.esc(opt.label) +
          "</span></div>"
        );
      })
      .join("");

    var labelText = selected ? selected.label : placeholder;

    return (
      "<div>" +
      '<label class="' +
      LABEL_CLASS +
      '">' +
      Horus.esc(label) +
      "</label>" +
      '<div class="relative" data-select data-name="' +
      name +
      '" data-value="' +
      Horus.esc(value || "") +
      '">' +
      '<button type="button" data-select-trigger aria-label="' +
      Horus.esc(ariaLabel) +
      '" class="' +
      TRIGGER_CLASS +
      (selected ? "" : " text-muted-foreground") +
      '">' +
      '<span class="line-clamp-1" data-select-label>' +
      Horus.esc(labelText) +
      "</span>" +
      CHEVRON +
      "</button>" +
      '<div data-select-content data-state="closed" class="' +
      CONTENT_CLASS +
      ' hidden"><div class="p-1">' +
      items +
      "</div></div></div></div>"
    );
  }

  function formHTML(kind, defaultService) {
    var t = Horus.t;
    var isProject = kind === "project";
    var account = Horus.user() || {};
    var useAccountDetails = account.authenticated === true;
    var html = '<form data-inquiry data-kind="' + kind + '" novalidate class="space-y-5">';

    html += '<div class="grid gap-5 sm:grid-cols-2">';
    html += field(kind, "name", t("contact.name"), {
      autoComplete: "name",
      value: account.name || "",
      readOnly: useAccountDetails,
    });
    html += field(kind, "email", t("contact.email"), {
      type: "email",
      autoComplete: "email",
      dir: "ltr",
      required: true,
      value: account.email || "",
      readOnly: useAccountDetails,
    });
    html += field(kind, "phone", t("contact.phoneRequired"), { type: "tel", autoComplete: "tel", dir: "ltr", required: true });
    html += isProject
      ? field(kind, "company", t("contact.company"), { autoComplete: "organization" })
      : field(kind, "subject", t("contact.subject"));
    html += "</div>";

    if (isProject) {
      var serviceOptions = Horus.data.services.map(function (service) {
        return { value: service.slug, label: Horus.pick(service, "title") };
      });
      var budgetOptions = BUDGETS.map(function (key) {
        return { value: t(key), label: t(key) };
      });
      var timelineOptions = TIMELINES.map(function (key) {
        return { value: t(key), label: t(key) };
      });

      html += '<div class="grid gap-5 sm:grid-cols-3">';
      html += selectField(t("contact.service"), t("contact.service"), "service", defaultService || "", serviceOptions, t("contact.servicePlaceholder"));
      html += selectField(t("contact.budget"), t("contact.budget"), "budget", "", budgetOptions, t("contact.select"));
      html += selectField(t("contact.timeline"), t("contact.timeline"), "timeline", "", timelineOptions, t("contact.select"));
      html += "</div>";
    }

    html +=
      "<div>" +
      '<label for="' +
      kind +
      '-message" class="' +
      LABEL_CLASS +
      '">' +
      Horus.esc(isProject ? t("contact.projectMessage") : t("contact.message")) +
      "</label>" +
      '<textarea id="' +
      kind +
      '-message" data-field="message" rows="6" maxlength="4000" class="' +
      TEXTAREA_BASE +
      '"></textarea>' +
      '<p data-error-for="message" class="mt-1.5 text-sm text-destructive"></p>' +
      "</div>";

    html +=
      '<p data-submit-error role="alert" class="text-sm text-destructive"></p>' +
      '<button type="submit" class="' +
      Horus.btnClass("hero", "lg", "w-full sm:w-auto") +
      '">' +
      Horus.esc(isProject ? t("contact.sendProject") : t("contact.send")) +
      "</button>";

    html += "</form>";
    return html;
  }

  function asideHTML() {
    var t = Horus.t;
    var pick = Horus.pick;
    var esc = Horus.esc;
    var icon = Horus.icon;
    var settings = Horus.data.settings;
    var address = pick(settings, "address");
    var whatsapp = settings.whatsapp ? String(settings.whatsapp).replace(/[^\d]/g, "") : "";
    var socialHTML = Horus.socialLinksHTML(settings.social);
    var rows = "";

    if (settings.email) {
      rows +=
        '<a href="mailto:' +
        esc(settings.email) +
        '" class="flex items-start gap-4 text-muted-foreground hover:text-foreground">' +
        icon("mail", "mt-0.5 h-5 w-5 text-gold") +
        '<span><span class="block text-xs uppercase tracking-widest text-gold">' +
        esc(t("contact.email")) +
        "</span>" +
        esc(settings.email) +
        "</span></a>";
    }
    if (settings.phone) {
      rows +=
        '<a href="tel:' +
        esc(String(settings.phone).replace(/\s/g, "")) +
        '" class="flex items-start gap-4 text-muted-foreground hover:text-foreground">' +
        icon("phone", "mt-0.5 h-5 w-5 text-gold") +
        '<span dir="ltr">' +
        esc(settings.phone) +
        "</span></a>";
    }
    if (whatsapp) {
      rows +=
        '<a href="https://wa.me/' +
        esc(whatsapp) +
        '" target="_blank" rel="noopener noreferrer" class="flex items-start gap-4 text-muted-foreground hover:text-foreground">' +
        icon("message-circle", "mt-0.5 h-5 w-5 text-gold") +
        "<span>WhatsApp</span></a>";
    }
    if (address) {
      rows +=
        '<div class="flex items-start gap-4 text-muted-foreground">' +
        icon("map-pin", "mt-0.5 h-5 w-5 text-gold") +
        '<span><span class="block text-xs uppercase tracking-widest text-gold">' +
        esc(t("contact.address")) +
        "</span>" +
        esc(address) +
        "</span></div>";
    }
    if (socialHTML) {
      rows +=
        '<div class="border-t border-border pt-6"><p class="mb-4 text-sm font-semibold text-foreground">' +
        esc(t("contact.follow")) +
        "</p>" +
        socialHTML +
        "</div>";
    }
    if (!rows) {
      rows =
        '<p class="text-sm leading-relaxed text-muted-foreground">' +
        esc(t("contact.subtitle")) +
        "</p>";
    }

    return (
      '<aside class="lg:col-span-4"><div class="card-lux space-y-7 p-8">' +
      '<h2 class="text-lg font-semibold text-foreground">' +
      esc(t("contact.infoTitle")) +
      "</h2>" +
      rows +
      "</div></aside>"
    );
  }

  window.HORUS_PAGE = function () {
    var t = Horus.t;
    var esc = Horus.esc;
    var type = Horus.getQuery("type") === "project" ? "project" : "contact";
    var service = Horus.getQuery("service") || "";

    var tabs =
      '<div data-tabs><div role="tablist" class="' +
      TABS_LIST +
      '">' +
      '<button type="button" role="tab" data-tab="contact" data-state="' +
      (type === "contact" ? "active" : "inactive") +
      '" class="' +
      TABS_TRIGGER +
      '">' +
      esc(t("contact.tabContact")) +
      "</button>" +
      '<button type="button" role="tab" data-tab="project" data-state="' +
      (type === "project" ? "active" : "inactive") +
      '" class="' +
      TABS_TRIGGER +
      '">' +
      esc(t("contact.tabProject")) +
      "</button></div>" +
      '<div role="tabpanel" data-panel="contact" data-state="' +
      (type === "contact" ? "active" : "inactive") +
      '" class="' +
      TABS_CONTENT +
      '"' +
      (type === "contact" ? "" : " hidden") +
      ">" +
      formHTML("contact", "") +
      "</div>" +
      '<div role="tabpanel" data-panel="project" data-state="' +
      (type === "project" ? "active" : "inactive") +
      '" class="' +
      TABS_CONTENT +
      '"' +
      (type === "project" ? "" : " hidden") +
      ">" +
      formHTML("project", service) +
      "</div></div>";

    return (
      Horus.pageHero({ eyebrow: t("contact.eyebrow"), title: t("contact.title"), subtitle: t("contact.subtitle") }) +
      '<section class="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-12">' +
      '<div class="lg:col-span-8">' +
      tabs +
      "</div>" +
      asideHTML() +
      "</section>"
    );
  };

  window.HORUS_AFTER = function () {
    bindTabs();
    bindSelects();
    bindForms();
  };

  function bindTabs() {
    document.querySelectorAll("[data-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var value = tab.getAttribute("data-tab");
        Horus.setQuery({ type: value === "project" ? "project" : null });
        document.querySelectorAll("[data-tab]").forEach(function (other) {
          other.setAttribute("data-state", other === tab ? "active" : "inactive");
        });
        document.querySelectorAll("[data-panel]").forEach(function (panel) {
          var active = panel.getAttribute("data-panel") === value;
          panel.setAttribute("data-state", active ? "active" : "inactive");
          if (active) panel.removeAttribute("hidden");
          else panel.setAttribute("hidden", "");
        });
      });
    });
  }

  function closeSelects() {
    document.querySelectorAll("[data-select-content]").forEach(function (content) {
      content.setAttribute("data-state", "closed");
      content.classList.add("hidden");
    });
  }

  var docClickBound = false;

  function bindSelects() {
    document.querySelectorAll("[data-select]").forEach(function (select) {
      var trigger = select.querySelector("[data-select-trigger]");
      var content = select.querySelector("[data-select-content]");
      var label = select.querySelector("[data-select-label]");

      trigger.addEventListener("click", function (event) {
        event.stopPropagation();
        var isOpen = content.getAttribute("data-state") === "open";
        closeSelects();
        if (!isOpen) {
          content.setAttribute("data-state", "open");
          content.classList.remove("hidden");
        }
      });

      select.querySelectorAll("[data-option]").forEach(function (option) {
        option.addEventListener("click", function (event) {
          event.stopPropagation();
          var value = option.getAttribute("data-option");
          select.setAttribute("data-value", value);
          label.textContent = option.getAttribute("data-label");
          trigger.classList.remove("text-muted-foreground");
          select.querySelectorAll("[data-check]").forEach(function (check) {
            check.classList.toggle("hidden", check.parentNode !== option);
          });
          closeSelects();
        });
      });
    });
    if (!docClickBound) {
      document.addEventListener("click", closeSelects);
      docClickBound = true;
    }
  }

  function collectForm(form) {
    var values = {};
    form.querySelectorAll("[data-field]").forEach(function (input) {
      values[input.getAttribute("data-field")] = input.value;
    });
    form.querySelectorAll("[data-select]").forEach(function (select) {
      values[select.getAttribute("data-name")] = select.getAttribute("data-value") || "";
    });
    return values;
  }

  function validate(values, kind) {
    var errors = {};
    var name = (values.name || "").trim();
    if (name.length < 2) errors.name = "v.nameMin";
    else if (name.length > 100) errors.name = "v.nameMax";

    var email = (values.email || "").trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "v.email";

    var phone = (values.phone || "").trim();
    if (!phone || phone.length < 6 || !/^[+()\-\s0-9]{6,30}$/.test(phone)) errors.phone = "v.phoneRequired";

    if (kind === "contact" && (values.subject || "").trim().length < 2) errors.subject = "v.subjectMin";

    var message = (values.message || "").trim();
    if (message.length < 10) errors.message = "v.messageMin";
    else if (message.length > 4000) errors.message = "v.messageMax";

    return errors;
  }

  function csrfToken() {
    var match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : "";
  }

  function bindForms() {
    document.querySelectorAll("[data-inquiry]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var kind = form.getAttribute("data-kind");
        var t = Horus.t;
        var values = collectForm(form);
        var errors = validate(values, kind);

        form.querySelectorAll("[data-error-for]").forEach(function (node) {
          node.textContent = "";
        });
        form.querySelectorAll("[data-field]").forEach(function (input) {
          input.removeAttribute("aria-invalid");
        });

        var keys = Object.keys(errors);
        if (keys.length) {
          keys.forEach(function (key) {
            var node = form.querySelector('[data-error-for="' + key + '"]');
            if (node) node.textContent = t(errors[key]);
            var input = form.querySelector('[data-field="' + key + '"]');
            if (input) input.setAttribute("aria-invalid", "true");
          });
          return;
        }

        var button = form.querySelector('[type="submit"]');
        var errorMessage = form.querySelector("[data-submit-error]");
        if (button) {
          button.disabled = true;
          button.textContent = t("contact.sending");
        }
        if (errorMessage) errorMessage.textContent = "";

        var payload = {
          kind: kind,
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          company: (values.company || "").trim(),
          subject: (values.subject || "").trim(),
          message: values.message.trim(),
          service: values.service || "",
          budget: values.budget || "",
          timeline: values.timeline || "",
          language: Horus.lang(),
        };

        fetch("/api/v1/inquiries/", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "X-CSRFToken": csrfToken(),
          },
          body: JSON.stringify(payload),
        })
          .then(function (response) {
            if (!response.ok) throw new Error("Inquiry API returned status " + response.status);
            var panel = document.createElement("div");
            panel.className = "flex flex-col items-center gap-5 rounded-2xl border border-hairline bg-surface p-10 text-center";
            panel.setAttribute("role", "status");
            panel.innerHTML =
              Horus.icon("check-circle-2", "h-12 w-12 text-gold") +
              '<p class="max-w-md text-lg text-foreground">' +
              Horus.esc(t("contact.success")) +
              "</p>" +
              Horus.btn(Horus.esc(t("contact.another")), { variant: "outline", attrs: " data-reset" });
            form.parentNode.replaceChild(panel, form);
            panel.querySelector("[data-reset]").addEventListener("click", function () {
              Horus.render();
            });
          })
          .catch(function (error) {
            console.error("Could not submit the HORUS inquiry.", error);
            if (errorMessage) errorMessage.textContent = t("contact.failed");
            if (button) {
              button.disabled = false;
              button.textContent = kind === "project" ? t("contact.sendProject") : t("contact.send");
            }
        });
      });
    });
  }

  Horus.init();
})();
