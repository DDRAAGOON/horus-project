import secrets
from urllib.parse import urlencode

from django.conf import settings
from django.contrib.auth import logout
from django.shortcuts import redirect, render
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_GET, require_POST
from django.views.decorators.csrf import ensure_csrf_cookie


@require_GET
@ensure_csrf_cookie
def account_login(request):
    next_url = request.GET.get("next", "")
    if request.user.is_authenticated:
        if next_url and url_has_allowed_host_and_scheme(
            next_url,
            allowed_hosts={request.get_host()},
            require_https=request.is_secure(),
        ) and (not next_url.startswith("/admin/") or request.user.is_staff):
            return redirect(next_url)
        return redirect("/admin/" if request.user.is_staff else "home")
    return render(request, "account.html", _account_context(request, "signin", next_url))


@require_GET
@ensure_csrf_cookie
def account_register(request):
    if request.user.is_authenticated:
        return redirect("/admin/" if request.user.is_staff else "home")
    next_url = request.GET.get("next", "")
    return render(request, "account.html", _account_context(request, "signup", next_url))


def _account_context(request, mode, next_url):
    nonce = secrets.token_urlsafe(32) if settings.GOOGLE_OAUTH_CLIENT_ID else ""
    if nonce:
        request.session["google_login_nonce"] = nonce
    return {
        "mode": mode,
        "next_url": _safe_next(request, next_url),
        "google_client_id": settings.GOOGLE_OAUTH_CLIENT_ID,
        "google_nonce": nonce,
    }


def _safe_next(request, next_url):
    if next_url and url_has_allowed_host_and_scheme(
        next_url,
        allowed_hosts={request.get_host()},
        require_https=request.is_secure(),
    ):
        return next_url
    return ""


@require_POST
def account_logout(request):
    logout(request)
    return redirect("home")


def account_profile(request):
    if request.user.is_authenticated and request.user.is_staff:
        return redirect("/admin/")
    return redirect("home")


@require_GET
@ensure_csrf_cookie
def admin_dashboard(request, path=""):
    if not request.user.is_authenticated:
        query = urlencode({"next": request.get_full_path()})
        return redirect(f"/account/login/?{query}")
    if not request.user.is_staff:
        return redirect("home")

    return render(
        request,
        "admin.html",
        {
            "admin_name": request.user.get_full_name() or request.user.email or request.user.username,
            "admin_email": request.user.email,
            "admin_user_id": request.user.pk,
            "admin_is_superuser": request.user.is_superuser,
        },
    )
