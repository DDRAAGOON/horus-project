(function () {
  "use strict";

  var body = document.body;
  var I = window.HorusI18n;
  var lang = I.readStoredLang() || (document.cookie.match(/(?:^|;\s*)horus_lang=(en|ar)(?:;|$)/) || [])[1] || "en";
  var mode = body.getAttribute("data-mode") === "signup" ? "signup" : "signin";
  var form = document.querySelector("[data-account-form]");
  var nameField = document.querySelector("[data-name-field]");
  var password = document.getElementById("account-password");
  var error = document.querySelector("[data-account-error]");
  var submit = document.querySelector("[data-auth-submit]");
  var next = body.getAttribute("data-next") || "";
  var googleClientId = body.getAttribute("data-google-client-id") || "";
  var googleNonce = body.getAttribute("data-google-nonce") || "";

  function t(key) {
    return I.translate(lang, key);
  }

  function csrfToken() {
    var match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : "";
  }

  function paint() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (element) {
      element.textContent = t(element.getAttribute("data-i18n"));
    });
    document.querySelector('[data-action="toggle-lang"]').textContent = lang === "en" ? "العربية" : "English";
    document.querySelector("[data-auth-title]").textContent = t("auth.title." + mode);
    document.querySelector("[data-auth-subtitle]").textContent = mode === "signup" ? t("auth.subSignup") : t("auth.sub");
    nameField.hidden = mode !== "signup";
    password.autocomplete = mode === "signup" ? "new-password" : "current-password";
    submit.textContent = mode === "signup" ? t("auth.title.signup") : t("auth.title.signin");
    document.querySelector("[data-auth-switch-text]").textContent =
      mode === "signup" ? t("auth.hasAccount") : t("auth.noAccount");
    document.querySelector('[data-action="switch-mode"]').textContent =
      mode === "signup" ? t("auth.title.signin") : t("auth.createOne");
  }

  function showError(message) {
    error.textContent = message;
    error.classList.remove("hidden");
  }

  function clearError() {
    error.textContent = "";
    error.classList.add("hidden");
  }

  function googleError(code) {
    var errorKey = {
      google_not_configured: "auth.googleUnavailable",
      google_unavailable: "auth.googleUnavailable",
      google_session_expired: "auth.googleReload",
      invalid_google_credential: "auth.googleFailed",
      email_exists: "auth.emailExists",
      google_account_mismatch: "auth.googleAccountMismatch",
      inactive_account: "auth.googleFailed",
    }[code];
    return t(errorKey || "auth.requestFailed");
  }

  function setupGoogleButton() {
    if (!googleClientId || !googleNonce) return;
    var container = document.querySelector("[data-google-button]");
    if (!container) return;
    if (!window.HorusGoogleSignIn) {
      showError(t("auth.googleUnavailable"));
      return;
    }
    window.HorusGoogleSignIn.renderButton(container, {
      clientId: googleClientId,
      nonce: googleNonce,
      onCredential: function (credential) {
        clearError();
        window.HorusGoogleSignIn.signIn(credential, next).then(function (result) {
          window.location.assign(result.redirect_url || "/");
        }).catch(function (requestError) {
          showError(googleError(requestError.code));
        });
      },
      onError: function (code) {
        showError(googleError(code));
      },
    });
  }

  function setMode(nextMode) {
    mode = nextMode;
    clearError();
    paint();
    history.replaceState(null, "", "/account/" + (mode === "signup" ? "register/" : "login/") + (next ? "?next=" + encodeURIComponent(next) : ""));
  }

  document.querySelector('[data-action="toggle-lang"]').addEventListener("click", function () {
    lang = lang === "en" ? "ar" : "en";
    I.writeStoredLang(lang);
    paint();
  });
  document.querySelector('[data-action="switch-mode"]').addEventListener("click", function () {
    setMode(mode === "signup" ? "signin" : "signup");
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearError();

    var values = new FormData(form);
    var email = String(values.get("email") || "").trim();
    var name = String(values.get("name") || "").trim();
    var secret = String(values.get("password") || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError(t("auth.invalidEmail"));
      return;
    }
    if (secret.length < 8) {
      showError(t("auth.shortPassword"));
      return;
    }
    if (mode === "signup" && name.length < 2) {
      showError(t("auth.invalidName"));
      return;
    }

    submit.disabled = true;
    submit.textContent = t("auth.working");
    try {
      var response = await fetch(mode === "signup" ? "/api/v1/auth/register/" : "/api/v1/auth/login/", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken(),
        },
        body: JSON.stringify({ name: name, email: email, password: secret, next: next }),
      });
      var result = await response.json();
      if (!response.ok) {
        var errorKey = {
          email_exists: "auth.emailExists",
          invalid_credentials: "auth.invalidCredentials",
          invalid_email: "auth.invalidEmail",
          invalid_input: mode === "signup" ? "auth.invalidName" : "auth.invalidCredentials",
          password_weak: "auth.passwordWeak",
        }[result.code];
        throw new Error(errorKey ? t(errorKey) : t("auth.requestFailed"));
      }
      window.location.assign(result.redirect_url || "/");
    } catch (requestError) {
      showError(requestError instanceof Error ? requestError.message : t("auth.requestFailed"));
    } finally {
      submit.disabled = false;
      submit.textContent = mode === "signup" ? t("auth.title.signup") : t("auth.title.signin");
    }
  });

  paint();
  setupGoogleButton();
})();
