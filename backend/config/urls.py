import secrets

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from django.views.decorators.csrf import ensure_csrf_cookie
from django.shortcuts import render

from cms.views import (
    AdminTokenView,
    AdminUserRoleView,
    AdminUsersView,
    CustomerLoginView,
    CustomerRegisterView,
    CurrentUserView,
    GoogleLoginView,
    LogoutView,
    PublicUserView,
)
from cms.web_views import (
    account_login,
    account_logout,
    account_profile,
    account_register,
    admin_dashboard,
)


def public_page(template_name):
    @ensure_csrf_cookie
    def view(request):
        nonce = secrets.token_urlsafe(32) if settings.GOOGLE_OAUTH_CLIENT_ID else ""
        if nonce:
            request.session["google_login_nonce"] = nonce
        return render(
            request,
            template_name,
            {"google_client_id": settings.GOOGLE_OAUTH_CLIENT_ID, "google_nonce": nonce},
        )

    return view


urlpatterns = [
    path("admin/", admin_dashboard, name="admin-dashboard"),
    path("admin/<path:path>", admin_dashboard, name="admin-dashboard-section"),
    path("system-admin/", admin.site.urls),
    path("api/v1/admin/users/", AdminUsersView.as_view(), name="api-admin-users"),
    path("api/v1/admin/users/<int:user_id>/", AdminUserRoleView.as_view(), name="api-admin-user-role"),
    path("api/v1/auth/token/", AdminTokenView.as_view(), name="api-token-auth"),
    path("api/v1/auth/register/", CustomerRegisterView.as_view(), name="api-register"),
    path("api/v1/auth/login/", CustomerLoginView.as_view(), name="api-login"),
    path("api/v1/auth/google/", GoogleLoginView.as_view(), name="api-google-login"),
    path("api/v1/auth/me/", CurrentUserView.as_view(), name="api-current-user"),
    path("api/v1/auth/session/", PublicUserView.as_view(), name="api-session-user"),
    path("api/v1/auth/logout/", LogoutView.as_view(), name="api-logout"),
    path("api/v1/", include("cms.urls")),
    path("account/login/", account_login, name="account-login"),
    path("account/register/", account_register, name="account-register"),
    path("account/logout/", account_logout, name="account-logout"),
    path("account/", account_profile, name="account-profile"),
    path("", public_page("index.html"), name="home"),
    path("index.html", public_page("index.html")),
    path("about.html", public_page("about.html")),
    path("services.html", public_page("services.html")),
    path("service.html", public_page("service.html")),
    path("portfolio.html", public_page("portfolio.html")),
    path("project.html", public_page("project.html")),
    path("blog.html", public_page("blog.html")),
    path("post.html", public_page("post.html")),
    path("contact.html", public_page("contact.html")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
