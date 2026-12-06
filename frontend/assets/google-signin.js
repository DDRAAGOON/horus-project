(function (global) {
  "use strict";

  var scriptPromise;

  function loadIdentityServices() {
    if (global.google && global.google.accounts && global.google.accounts.id) {
      return Promise.resolve(global.google.accounts.id);
    }
    if (!scriptPromise) {
      scriptPromise = new Promise(function (resolve, reject) {
        var script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.onload = function () {
          if (global.google && global.google.accounts && global.google.accounts.id) {
            resolve(global.google.accounts.id);
          } else {
            reject(new Error("Google Identity Services did not initialize."));
          }
        };
        script.onerror = function () {
          reject(new Error("Google Identity Services could not be loaded."));
        };
        document.head.appendChild(script);
      });
    }
    return scriptPromise;
  }

  function csrfToken() {
    var match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : "";
  }

  function renderButton(container, options) {
    return loadIdentityServices().then(function (identity) {
      identity.initialize({
        client_id: options.clientId,
        nonce: options.nonce,
        callback: function (response) {
          if (!response || !response.credential) {
            options.onError("invalid_google_credential");
            return;
          }
          options.onCredential(response.credential);
        },
      });
      identity.renderButton(container, {
        theme: "filled_black",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        logo_alignment: "left",
        width: Math.min(400, Math.max(220, container.parentElement.clientWidth)),
      });
    }).catch(function () {
      options.onError("google_unavailable");
    });
  }

  function signIn(credential, next) {
    return global.fetch("/api/v1/auth/google/", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": csrfToken(),
      },
      body: JSON.stringify({ credential: credential, next: next || "" }),
    }).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) {
          var error = new Error(data.detail || "Google sign-in failed.");
          error.code = data.code || "google_failed";
          throw error;
        }
        return data;
      });
    });
  }

  global.HorusGoogleSignIn = {
    renderButton: renderButton,
    signIn: signIn,
  };
})(window);
