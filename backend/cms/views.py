import uuid

from django.conf import settings
from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.models import update_last_login
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import validate_email
from django.db import IntegrityError, transaction
from django.utils.http import url_has_allowed_host_and_scheme
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from google.auth.exceptions import GoogleAuthError
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import permissions, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import UserSummarySerializer
from .models import (
    BlogCategory,
    BlogPost,
    Inquiry,
    MediaItem,
    Project,
    ProjectImage,
    Service,
    SiteSettings,
    Testimonial,
    UserProfile,
)
from .permissions import AdminOnlyWrite, PublicReadStaffWrite
from .serializers import (
    BlogCategorySerializer,
    BlogPostSerializer,
    InquiryCreateSerializer,
    InquirySerializer,
    MediaItemSerializer,
    ProjectImageSerializer,
    ProjectSerializer,
    ServiceSerializer,
    SiteSettingsSerializer,
    TestimonialSerializer,
)

User = get_user_model()


def _new_account_username(email):
    username = email
    if len(username) > 150 or User.objects.filter(username__iexact=username).exists():
        return f"customer-{uuid.uuid4().hex}"
    return username


class PublicUserView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        if not request.user.is_authenticated:
            return Response({"authenticated": False, "is_staff": False})
        return Response(
            {
                "authenticated": True,
                "is_staff": request.user.is_staff,
                "is_superuser": request.user.is_superuser,
                "name": request.user.get_full_name() or request.user.email,
                "email": request.user.email,
                "picture": UserProfile.objects.filter(user=request.user).values_list("avatar_url", flat=True).first() or "",
            }
        )


class AdminTokenView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        if not isinstance(request.data, dict):
            return Response(
                {"detail": "A JSON object is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        email = request.data.get("email", "")
        password = request.data.get("password", "")
        if not isinstance(email, str) or not isinstance(password, str) or not email or not password:
            return Response(
                {"detail": "Email and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(email__iexact=email.strip()).first()
        username = user.get_username() if user else email.strip()
        user = authenticate(request, username=username, password=password)
        if user is None or not user.is_active or not user.is_staff:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        token, _ = Token.objects.get_or_create(user=user)
        update_last_login(None, user)
        return Response(
            {
                "token": token.key,
                "user": UserSummarySerializer(user).data,
            }
        )


def _account_redirect(request, user, requested_path):
    if isinstance(requested_path, str) and url_has_allowed_host_and_scheme(
        requested_path,
        allowed_hosts={request.get_host()},
        require_https=request.is_secure(),
    ):
        if not requested_path.startswith("/admin/") or user.is_staff:
            return requested_path
    return "/admin/" if user.is_staff else "/"


def _account_response(request, user, status_code=status.HTTP_200_OK):
    return Response(
        {
            "authenticated": True,
            "is_staff": user.is_staff,
            "name": user.get_full_name() or user.email,
            "email": user.email,
            "redirect_url": _account_redirect(request, user, request.data.get("next", "")),
        },
        status=status_code,
    )


@method_decorator([csrf_protect, ensure_csrf_cookie], name="dispatch")
class CustomerRegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        if not isinstance(request.data, dict):
            return Response(
                {"code": "invalid_input", "detail": "A JSON object is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        name = request.data.get("name", "")
        email = request.data.get("email", "")
        password = request.data.get("password", "")
        if not all(isinstance(value, str) for value in (name, email, password)):
            return Response(
                {"code": "invalid_input", "detail": "Name, email, and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        name = name.strip()
        email = email.strip().lower()
        if len(name) < 2 or len(name) > 100:
            return Response(
                {"code": "invalid_input", "detail": "Name must contain between 2 and 100 characters."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            validate_email(email)
        except DjangoValidationError:
            return Response(
                {"code": "invalid_email", "detail": "Enter a valid email address."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if User.objects.filter(email__iexact=email).exists():
            return Response(
                {"code": "email_exists", "detail": "An account with this email already exists."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        candidate = User(email=email, first_name=name)
        try:
            validate_password(password, candidate)
        except DjangoValidationError as error:
            return Response(
                {"code": "password_weak", "detail": " ".join(error.messages)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        username = _new_account_username(email)
        try:
            with transaction.atomic():
                user = User.objects.create_user(
                    username=username,
                    email=email,
                    first_name=name,
                    password=password,
                )
        except IntegrityError:
            return Response(
                {"code": "email_exists", "detail": "An account with this email already exists."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        login(request._request, user)
        return _account_response(request, user, status.HTTP_201_CREATED)


@method_decorator([csrf_protect, ensure_csrf_cookie], name="dispatch")
class CustomerLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "")
        password = request.data.get("password", "")
        if not isinstance(email, str) or not isinstance(password, str) or not email.strip() or not password:
            return Response(
                {"code": "invalid_input", "detail": "Email and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(email__iexact=email.strip()).first()
        username = user.get_username() if user else email.strip()
        authenticated_user = authenticate(request._request, username=username, password=password)
        if authenticated_user is None or not authenticated_user.is_active:
            return Response(
                {"code": "invalid_credentials", "detail": "The email or password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        login(request._request, authenticated_user)
        update_last_login(None, authenticated_user)
        return _account_response(request, authenticated_user)


@method_decorator([csrf_protect, ensure_csrf_cookie], name="dispatch")
class GoogleLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        if not settings.GOOGLE_OAUTH_CLIENT_ID:
            return Response(
                {"code": "google_not_configured", "detail": "Google sign-in is not configured."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        credential = request.data.get("credential", "")
        if not isinstance(credential, str) or not credential:
            return Response(
                {"code": "invalid_google_credential", "detail": "A Google credential is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        nonce = request.session.get("google_login_nonce", "")
        if not nonce:
            return Response(
                {"code": "google_session_expired", "detail": "Reload the sign-in page and try again."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            claims = id_token.verify_oauth2_token(
                credential,
                google_requests.Request(),
                audience=settings.GOOGLE_OAUTH_CLIENT_ID,
            )
        except (GoogleAuthError, ValueError):
            return Response(
                {"code": "invalid_google_credential", "detail": "Google could not verify this sign-in."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email = claims.get("email", "")
        subject = claims.get("sub", "")
        display_name = claims.get("name", "")
        picture = claims.get("picture", "")
        if (
            not isinstance(email, str)
            or not email
            or claims.get("email_verified") is not True
            or not isinstance(subject, str)
            or not subject
            or claims.get("nonce") != nonce
        ):
            return Response(
                {"code": "invalid_google_credential", "detail": "Google returned an incomplete or unverified account."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        email = email.strip().lower()
        try:
            validate_email(email)
        except DjangoValidationError:
            return Response(
                {"code": "invalid_google_credential", "detail": "Google returned an invalid email address."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if request.session.get("google_login_nonce") != nonce:
            return Response(
                {"code": "google_session_expired", "detail": "Reload the sign-in page and try again."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        request.session.pop("google_login_nonce", None)
        display_name = display_name.strip()[:150] if isinstance(display_name, str) else ""
        picture = picture[:500] if isinstance(picture, str) and picture.startswith("https://") else ""

        with transaction.atomic():
            linked_profile = UserProfile.objects.select_related("user").filter(google_subject=subject).first()
            user = linked_profile.user if linked_profile else User.objects.filter(email__iexact=email).first()
            if user is not None and not user.is_active:
                return Response(
                    {"code": "inactive_account", "detail": "This HORUS account is inactive."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            profile = UserProfile.objects.filter(user=user).first() if user else None
            if profile and profile.google_subject and profile.google_subject != subject:
                return Response(
                    {"code": "google_account_mismatch", "detail": "This HORUS account is linked to a different Google account."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if user is None:
                user = User.objects.create_user(
                    username=_new_account_username(email),
                    email=email,
                    first_name=display_name,
                    password=None,
                )
            elif user.email.lower() != email:
                email_in_use = User.objects.filter(email__iexact=email).exclude(pk=user.pk).exists()
                if email_in_use:
                    return Response(
                        {"code": "email_exists", "detail": "This Google email is already used by another HORUS account."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                user.email = email
                if display_name:
                    user.first_name = display_name
                user.save(update_fields=["email", "first_name"])

            if profile is None:
                profile, _ = UserProfile.objects.get_or_create(user=user)
            profile.google_subject = subject
            profile.avatar_url = picture
            profile.save(update_fields=["google_subject", "avatar_url", "updated_at"])
            if display_name and user.first_name != display_name:
                user.first_name = display_name
                user.save(update_fields=["first_name"])

        login(request._request, user)
        update_last_login(None, user)
        return _account_response(request, user)


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_staff:
            return Response(
                {"detail": "Not authorized."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return Response(UserSummarySerializer(request.user).data)


class AdminUsersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_superuser:
            return Response({"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN)
        users = User.objects.filter(is_active=True).order_by("email", "username")
        return Response(
            [
                {
                    "id": user.pk,
                    "name": user.get_full_name() or user.email or user.username,
                    "email": user.email,
                    "role": (
                        "administrator"
                        if user.is_superuser
                        else "editor"
                        if user.is_staff
                        else "customer"
                    ),
                    "is_current": user.pk == request.user.pk,
                }
                for user in users
            ]
        )


class AdminUserRoleView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, user_id):
        if not request.user.is_superuser:
            return Response({"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN)

        role = request.data.get("role") if isinstance(request.data, dict) else None
        if role not in {"administrator", "editor", "customer"}:
            return Response(
                {"role": ["Choose Administrator, Editor, or No access."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(pk=user_id, is_active=True).first()
        if user is None:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)
        if user.pk == request.user.pk and role != "administrator":
            return Response(
                {"detail": "You cannot change your own administrator role."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if (
            user.is_superuser
            and role != "administrator"
            and User.objects.filter(is_active=True, is_superuser=True).count() <= 1
        ):
            return Response(
                {"detail": "The site must keep at least one active administrator."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.is_staff = role != "customer"
        user.is_superuser = role == "administrator"
        user.save(update_fields=["is_staff", "is_superuser"])
        return Response(
            {
                "id": user.pk,
                "name": user.get_full_name() or user.email or user.username,
                "email": user.email,
                "role": role,
                "is_current": user.pk == request.user.pk,
            }
        )


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        logout(request._request)
        return Response(status=status.HTTP_204_NO_CONTENT)


class SiteSettingsViewSet(viewsets.ModelViewSet):
    serializer_class = SiteSettingsSerializer
    permission_classes = [AdminOnlyWrite]
    http_method_names = ["get", "put", "patch", "head", "options"]

    def get_queryset(self):
        return SiteSettings.objects.filter(pk=1)


class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer
    permission_classes = [PublicReadStaffWrite]
    lookup_field = "slug"

    def get_queryset(self):
        queryset = Service.objects.all()
        if not (self.request.user and self.request.user.is_staff):
            queryset = queryset.filter(is_visible=True)
        return queryset


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [PublicReadStaffWrite]
    lookup_field = "slug"

    def get_queryset(self):
        queryset = Project.objects.prefetch_related("images")
        if not (self.request.user and self.request.user.is_staff):
            queryset = queryset.filter(is_published=True)
        return queryset


class ProjectImageViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectImageSerializer
    permission_classes = [PublicReadStaffWrite]

    def get_queryset(self):
        queryset = ProjectImage.objects.select_related("project")
        if not (self.request.user and self.request.user.is_staff):
            queryset = queryset.filter(project__is_published=True)
        return queryset


class BlogCategoryViewSet(viewsets.ModelViewSet):
    queryset = BlogCategory.objects.all()
    serializer_class = BlogCategorySerializer
    permission_classes = [PublicReadStaffWrite]
    lookup_field = "slug"


class BlogPostViewSet(viewsets.ModelViewSet):
    serializer_class = BlogPostSerializer
    permission_classes = [PublicReadStaffWrite]
    lookup_field = "slug"

    def get_queryset(self):
        queryset = BlogPost.objects.select_related("category", "author")
        if not (self.request.user and self.request.user.is_staff):
            queryset = queryset.filter(is_published=True)
        return queryset

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class InquiryViewSet(viewsets.ModelViewSet):
    queryset = Inquiry.objects.all()
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return InquiryCreateSerializer
        return InquirySerializer

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(user=user)


class TestimonialViewSet(viewsets.ModelViewSet):
    serializer_class = TestimonialSerializer
    permission_classes = [PublicReadStaffWrite]

    def get_queryset(self):
        queryset = Testimonial.objects.all()
        if not (self.request.user and self.request.user.is_staff):
            queryset = queryset.filter(is_published=True)
        return queryset


class MediaItemViewSet(viewsets.ModelViewSet):
    serializer_class = MediaItemSerializer
    permission_classes = [permissions.IsAdminUser]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        return MediaItem.objects.select_related("uploaded_by")

    def perform_create(self, serializer):
        uploaded_file = self.request.FILES.get("file")
        serializer.save(
            uploaded_by=self.request.user,
            size_bytes=uploaded_file.size if uploaded_file else 0,
            mime_type=uploaded_file.content_type if uploaded_file else "",
        )


class HealthViewSet(viewsets.ViewSet):
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=["get"])
    def status(self, request):
        return Response({"status": "ok", "time": timezone.now()})
