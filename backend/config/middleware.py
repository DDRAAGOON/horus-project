from urllib.parse import urlsplit

from django.http import HttpResponseRedirect


class GooglePopupCompatibilityMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        is_html = response.get("Content-Type", "").startswith("text/html")
        is_site_page = not request.path.startswith(("/admin/", "/api/"))
        if is_html and is_site_page:
            response["Cross-Origin-Opener-Policy"] = "same-origin-allow-popups"
        return response


class LocalhostCanonicalizationMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.method in {"GET", "HEAD"}:
            host = request.get_host()
            parsed_host = urlsplit(f"//{host}")
            if parsed_host.hostname == "127.0.0.1":
                port = parsed_host.port
                canonical_host = f"localhost:{port}" if port else "localhost"
                scheme = "https" if request.is_secure() else "http"
                return HttpResponseRedirect(
                    f"{scheme}://{canonical_host}{request.get_full_path()}"
                )

        return self.get_response(request)
