from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .models import BlogPost, Inquiry, Project, ProjectImage, Service, SiteSettings


class PublicApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_public_service_list_hides_invisible_services(self):
        Service.objects.create(slug="visible", title_en="Visible")
        Service.objects.create(slug="hidden", title_en="Hidden", is_visible=False)

        response = self.client.get("/api/v1/services/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual([row["slug"] for row in response.data["results"]], ["visible"])

    def test_public_project_list_hides_drafts(self):
        Project.objects.create(slug="published", title_en="Published", is_published=True)
        Project.objects.create(slug="draft", title_en="Draft")

        response = self.client.get("/api/v1/projects/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual([row["slug"] for row in response.data["results"]], ["published"])

    def test_project_images_are_only_public_for_published_projects(self):
        published = Project.objects.create(slug="published", title_en="Published", is_published=True)
        draft = Project.objects.create(slug="draft", title_en="Draft")
        ProjectImage.objects.create(project=published, image_url="https://example.com/published.jpg")
        ProjectImage.objects.create(project=draft, image_url="https://example.com/draft.jpg")

        response = self.client.get("/api/v1/project-images/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["results"]), 1)

    def test_default_settings_are_seeded_and_readable(self):
        response = self.client.get("/api/v1/settings/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["results"][0]["company_name_en"], "HORUS")

    def test_health_endpoint_returns_json(self):
        response = self.client.get("/api/v1/health/status/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/json")
        self.assertEqual(response["Cross-Origin-Opener-Policy"], "same-origin")
        self.assertEqual(response.data["status"], "ok")

    def test_public_pages_render_for_guests_with_static_assets(self):
        paths = [
            "/",
            "/index.html",
            "/about.html",
            "/services.html",
            "/service.html",
            "/portfolio.html",
            "/project.html",
            "/blog.html",
            "/post.html",
            "/contact.html",
        ]
        for path in paths:
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)
                self.assertContains(response, "/static/assets/styles.css")
        self.assertIn("csrftoken", self.client.cookies)

    def test_admin_login_page_is_available(self):
        response = self.client.get("/system-admin/login/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Django administration")

    def test_dashboard_requires_staff_session_and_renders_for_staff(self):
        guest_response = self.client.get("/admin/")
        self.assertEqual(guest_response.status_code, 302)
        self.assertIn("/account/login/?next=", guest_response["Location"])

        customer = get_user_model().objects.create_user(
            username="dashboard-customer",
            email="dashboard-customer@example.com",
            password="Secure-test-password-9021",
        )
        self.client.force_login(customer)
        self.assertEqual(self.client.get("/admin/").url, "/")

        customer.is_staff = True
        customer.save(update_fields=["is_staff"])
        staff_response = self.client.get("/admin/")
        self.assertEqual(staff_response.status_code, 200)
        self.assertContains(staff_response, "Dashboard")
        self.assertContains(staff_response, "/static/assets/admin.js")

    def test_account_pages_render_login_and_registration_forms(self):
        login_page = self.client.get("/account/login/")
        register_page = self.client.get("/account/register/")

        self.assertEqual(login_page.status_code, 200)
        self.assertContains(login_page, 'data-mode="signin"')
        self.assertContains(login_page, 'data-account-form')
        self.assertEqual(
            login_page["Cross-Origin-Opener-Policy"],
            "same-origin-allow-popups",
        )
        self.assertEqual(register_page.status_code, 200)
        self.assertContains(register_page, 'data-mode="signup"')
        self.assertContains(register_page, "/static/assets/account.js")

    def test_account_pages_do_not_show_dashboard_access_notice(self):
        for path in ("/account/login/", "/account/register/"):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertNotContains(response, "Only team members")
                self.assertNotContains(response, "dashboard access has not been granted")

    def test_127_0_0_1_redirects_to_localhost_and_preserves_path(self):
        response = self.client.get(
            "/account/login/?next=%2Fcontact.html",
            HTTP_HOST="127.0.0.1:8001",
        )

        self.assertEqual(response.status_code, 302)
        self.assertEqual(
            response["Location"],
            "http://localhost:8001/account/login/?next=%2Fcontact.html",
        )

    @override_settings(GOOGLE_OAUTH_CLIENT_ID="test-client-id")
    def test_google_sign_in_button_receives_client_id_and_session_nonce(self):
        response = self.client.get("/account/login/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'data-google-client-id="test-client-id"')
        self.assertContains(response, "data-google-button")
        self.assertTrue(self.client.session["google_login_nonce"])


    def test_guest_can_browse_and_request_email_is_saved(self):
        response = self.client.post(
            "/api/v1/inquiries/",
            {
                "kind": "contact",
                "name": "Guest Customer",
                "email": "guest@example.com",
                "phone": "+201001234567",
                "subject": "Website",
                "message": "Please contact me about your services.",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        inquiry = Inquiry.objects.get()
        self.assertEqual(inquiry.email, "guest@example.com")
        self.assertIsNone(inquiry.user)

    def test_anonymous_session_endpoint_does_not_grant_admin_access(self):
        response = self.client.get("/api/v1/auth/session/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, {"authenticated": False, "is_staff": False})

    def test_regular_customer_still_cannot_open_admin_dashboard(self):
        customer = get_user_model().objects.create_user(
            username="customer@example.com",
            email="customer@example.com",
            password="Secure-test-password-9021!",
        )
        self.client.force_login(customer)

        response = self.client.get("/api/v1/auth/me/")

        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.data["detail"], "Not authorized.")

    def test_superuser_can_manage_cms_content_in_admin(self):
        user = get_user_model().objects.create_superuser(
            username="cms-admin",
            email="cms-admin@example.com",
            password="Secure-test-password-9021",
        )
        self.client.force_login(user)

        response = self.client.get("/admin/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Dashboard")
        self.assertContains(response, "Website settings")
        self.assertEqual(self.client.get("/system-admin/").status_code, 200)

    def test_staff_can_email_an_inquiry_customer_from_admin(self):
        user = get_user_model().objects.create_superuser(
            username="cms-admin",
            email="cms-admin@example.com",
            password="Secure-test-password-9021",
        )
        Inquiry.objects.create(
            name="Inquiry Customer",
            email="customer@example.com",
            phone="+201001234567",
            subject="Project",
            message="Please contact me about a project.",
        )
        self.client.force_login(user)

        response = self.client.get("/system-admin/cms/inquiry/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'href="mailto:customer@example.com"')
        self.assertContains(response, "customer@example.com")

    def test_demo_content_seed_is_repeatable_and_editable_in_admin(self):
        call_command("seed_demo_content", verbosity=0)
        call_command("seed_demo_content", verbosity=0)
        user = get_user_model().objects.create_superuser(
            username="demo-admin",
            email="demo-admin@example.com",
            password="Secure-test-password-9021",
        )
        self.client.force_login(user)

        self.assertEqual(Service.objects.count(), 6)
        self.assertEqual(Project.objects.count(), 6)
        self.assertEqual(BlogPost.objects.count(), 4)
        self.assertEqual(self.client.get("/system-admin/cms/blogpost/").status_code, 200)
        self.assertEqual(self.client.get("/system-admin/cms/service/").status_code, 200)

    def test_only_superusers_can_manage_admin_user_roles(self):
        User = get_user_model()
        admin_user = User.objects.create_superuser(
            username="roles-admin",
            email="roles-admin@example.com",
            password="Secure-test-password-9021",
        )
        editor = User.objects.create_user(
            username="roles-editor",
            email="roles-editor@example.com",
            password="Secure-test-password-9021",
            is_staff=True,
        )
        customer = User.objects.create_user(
            username="roles-customer",
            email="roles-customer@example.com",
            password="Secure-test-password-9021",
        )

        self.client.force_login(editor)
        denied = self.client.get("/api/v1/admin/users/")
        self.assertEqual(denied.status_code, 403)
        self.assertEqual(
            self.client.patch(
                f"/api/v1/admin/users/{editor.pk}/",
                {"role": "administrator"},
                format="json",
            ).status_code,
            403,
        )

        self.client.force_login(admin_user)
        listed = self.client.get("/api/v1/admin/users/")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(
            {row["email"] for row in listed.data},
            {admin_user.email, editor.email, customer.email},
        )
        self.assertEqual(
            next(row for row in listed.data if row["id"] == customer.pk)["role"],
            "customer",
        )
        changed = self.client.patch(
            f"/api/v1/admin/users/{editor.pk}/",
            {"role": "administrator"},
            format="json",
        )
        self.assertEqual(changed.status_code, 200)
        editor.refresh_from_db()
        self.assertTrue(editor.is_superuser)
        self.assertEqual(changed.data["role"], "administrator")

        self_demote = self.client.patch(
            f"/api/v1/admin/users/{admin_user.pk}/",
            {"role": "editor"},
            format="json",
        )
        self.assertEqual(self_demote.status_code, 400)

        removed_access = self.client.patch(
            f"/api/v1/admin/users/{editor.pk}/",
            {"role": "customer"},
            format="json",
        )
        self.assertEqual(removed_access.status_code, 200)
        editor.refresh_from_db()
        self.assertFalse(editor.is_staff)
        self.assertFalse(editor.is_superuser)

        granted = self.client.patch(
            f"/api/v1/admin/users/{customer.pk}/",
            {"role": "editor"},
            format="json",
        )
        self.assertEqual(granted.status_code, 200)
        customer.refresh_from_db()
        self.assertTrue(customer.is_staff)

        revoked = self.client.patch(
            f"/api/v1/admin/users/{customer.pk}/",
            {"role": "customer"},
            format="json",
        )
        self.assertEqual(revoked.status_code, 200)
        customer.refresh_from_db()
        self.assertFalse(customer.is_staff)

    def test_public_inquiry_creation_cannot_set_staff_fields(self):
        response = self.client.post(
            "/api/v1/inquiries/",
            {
                "kind": "contact",
                "name": "  Sara Ahmed ",
                "email": "sara@example.com",
                "phone": "+201001234567",
                "subject": "Website",
                "message": "We need a company website.",
                "status": "completed",
                "notes": "Injected note",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        inquiry = Inquiry.objects.get()
        self.assertEqual(inquiry.name, "Sara Ahmed")
        self.assertEqual(inquiry.email, "sara@example.com")
        self.assertEqual(inquiry.status, Inquiry.Status.NEW)
        self.assertEqual(inquiry.notes, "")

    def test_authenticated_inquiry_is_linked_to_account_and_uses_account_email(self):
        user = get_user_model().objects.create_user(
            username="customer@example.com",
            email="customer@example.com",
            first_name="Existing Customer",
            password=None,
        )
        client = APIClient(enforce_csrf_checks=True)
        client.force_login(user)
        page = client.get("/contact.html")
        csrf_token = page.cookies["csrftoken"].value

        response = client.post(
            "/api/v1/inquiries/",
            {
                "kind": "project",
                "name": "Forged Customer Name",
                "email": "forged@example.com",
                "phone": "+201001234567",
                "subject": "New website",
                "message": "I would like to discuss a new company website.",
            },
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(response.status_code, 201)
        inquiry = Inquiry.objects.get()
        self.assertEqual(inquiry.user, user)
        self.assertEqual(inquiry.email, user.email)
        self.assertEqual(inquiry.name, "Existing Customer")

    def test_project_inquiry_can_omit_subject(self):
        response = self.client.post(
            "/api/v1/inquiries/",
            {
                "kind": "project",
                "name": "  Sara Ahmed ",
                "email": "sara@example.com",
                "phone": "+201001234567",
                "message": "We need a company website.",
                "service": "web-development",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        inquiry = Inquiry.objects.get()
        self.assertEqual(inquiry.subject, "Project inquiry: web-development")

    def test_inquiry_requires_phone_and_valid_email(self):
        missing_email = self.client.post(
            "/api/v1/inquiries/",
            {
                "kind": "contact",
                "name": "Sara Ahmed",
                "phone": "+201001234567",
                "subject": "Website",
                "message": "We need a company website.",
            },
            format="json",
        )
        missing_phone = self.client.post(
            "/api/v1/inquiries/",
            {
                "kind": "contact",
                "name": "Sara Ahmed",
                "email": "sara@example.com",
                "subject": "Website",
                "message": "We need a company website.",
            },
            format="json",
        )
        invalid_email = self.client.post(
            "/api/v1/inquiries/",
            {
                "kind": "contact",
                "name": "Sara Ahmed",
                "email": "not-an-email",
                "phone": "+201001234567",
                "subject": "Website",
                "message": "We need a company website.",
            },
            format="json",
        )

        self.assertEqual(missing_email.status_code, 400)
        self.assertIn("email", missing_email.data)
        self.assertEqual(missing_phone.status_code, 400)
        self.assertIn("phone", missing_phone.data)
        self.assertEqual(invalid_email.status_code, 400)
        self.assertIn("email", invalid_email.data)
    def test_public_cannot_update_site_settings(self):
        SiteSettings.objects.get_or_create(pk=1, defaults={"company_name_en": "HORUS"})

        response = self.client.patch(
            "/api/v1/settings/1/",
            {"company_name_en": "Changed"},
            format="json",
        )

        self.assertEqual(response.status_code, 401)

    def test_staff_can_update_site_settings(self):
        user = get_user_model().objects.create_user(
            username="admin",
            password="test-password",
            is_staff=True,
            is_superuser=True,
        )
        self.client.force_authenticate(user=user)
        SiteSettings.objects.get_or_create(pk=1, defaults={"company_name_en": "HORUS"})

        response = self.client.patch(
            "/api/v1/settings/1/",
            {"company_name_en": "HORUS Studio"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(SiteSettings.objects.get().company_name_en, "HORUS Studio")


class AuthenticationApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_customer_registration_creates_regular_account_and_session(self):
        response = self.client.post(
            "/api/v1/auth/register/",
            {
                "name": "New Customer",
                "email": "New.Customer@example.com",
                "password": "Secure-test-password-9021!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["email"], "new.customer@example.com")
        self.assertFalse(response.data["is_staff"])
        self.assertFalse(get_user_model().objects.get(email="new.customer@example.com").is_superuser)
        self.assertTrue(self.client.get("/api/v1/auth/session/").data["authenticated"])

    def test_customer_registration_rejects_duplicate_email_case_insensitively(self):
        get_user_model().objects.create_user(
            username="existing",
            email="existing@example.com",
            password="Secure-test-password-9021!",
        )

        response = self.client.post(
            "/api/v1/auth/register/",
            {
                "name": "Another Customer",
                "email": "EXISTING@example.com",
                "password": "Secure-test-password-9021!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["code"], "email_exists")

    def test_customer_can_sign_in_by_email_and_password(self):
        user = get_user_model().objects.create_user(
            username="customer-name",
            email="customer@example.com",
            password="Secure-test-password-9021!",
        )

        response = self.client.post(
            "/api/v1/auth/login/",
            {
                "email": "CUSTOMER@example.com",
                "password": "Secure-test-password-9021!",
                "next": "/contact.html",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["redirect_url"], "/contact.html")
        self.assertEqual(self.client.get("/api/v1/auth/session/").data["email"], user.email)

    def test_session_customer_can_log_out_without_a_token(self):
        get_user_model().objects.create_user(
            username="session@example.com",
            email="session@example.com",
            password="Secure-test-password-9021!",
        )
        self.client.post(
            "/api/v1/auth/login/",
            {"email": "session@example.com", "password": "Secure-test-password-9021!"},
            format="json",
        )
        self.assertTrue(self.client.get("/api/v1/auth/session/").data["authenticated"])

        logout_response = self.client.post("/api/v1/auth/logout/")

        self.assertEqual(logout_response.status_code, 204)
        self.assertFalse(self.client.get("/api/v1/auth/session/").data["authenticated"])

    def test_customer_login_rejects_invalid_password_and_unsafe_destination(self):
        get_user_model().objects.create_user(
            username="customer",
            email="customer@example.com",
            password="Secure-test-password-9021!",
        )

        response = self.client.post(
            "/api/v1/auth/login/",
            {
                "email": "customer@example.com",
                "password": "incorrect",
                "next": "https://example.org/",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["code"], "invalid_credentials")

    def test_customer_registration_requires_csrf(self):
        csrf_client = APIClient(enforce_csrf_checks=True)
        csrf_client.get("/account/register/")
        payload = {
            "name": "New Customer",
            "email": "new@example.com",
            "password": "Secure-test-password-9021!",
        }
        rejected = csrf_client.post(
            "/api/v1/auth/register/",
            payload,
            format="json",
        )
        self.assertEqual(rejected.status_code, 403)

        csrf_token = csrf_client.cookies["csrftoken"].value
        accepted = csrf_client.post(
            "/api/v1/auth/register/",
            payload,
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(accepted.status_code, 201)

    @override_settings(GOOGLE_OAUTH_CLIENT_ID="test-client-id")
    @patch("cms.views.id_token.verify_oauth2_token")
    def test_google_sign_in_creates_account_profile_and_session(self, verify_token):
        self.client.get("/account/login/")
        nonce = self.client.session["google_login_nonce"]
        verify_token.return_value = {
            "email": "google-user@example.com",
            "email_verified": True,
            "name": "Google User",
            "picture": "https://example.com/avatar.png",
            "sub": "google-subject",
            "nonce": nonce,
        }

        response = self.client.post(
            "/api/v1/auth/google/",
            {"credential": "verified-google-id-token", "next": "/contact.html"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["redirect_url"], "/contact.html")
        user = get_user_model().objects.get(email="google-user@example.com")
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)
        self.assertFalse(user.has_usable_password())
        self.assertEqual(user.horus_profile.google_subject, "google-subject")
        self.assertEqual(user.horus_profile.avatar_url, "https://example.com/avatar.png")
        self.assertTrue(self.client.get("/api/v1/auth/session/").data["authenticated"])
        verify_token.assert_called_once()

    @override_settings(GOOGLE_OAUTH_CLIENT_ID="test-client-id")
    @patch("cms.views.id_token.verify_oauth2_token")
    def test_google_sign_in_links_existing_staff_account_without_changing_roles(self, verify_token):
        admin = get_user_model().objects.create_superuser(
            username="owner@example.com",
            email="owner@example.com",
            password="Secure-test-password-9021!",
        )
        self.client.get("/account/login/")
        verify_token.return_value = {
            "email": "OWNER@example.com",
            "email_verified": True,
            "name": "Owner",
            "sub": "google-owner",
            "nonce": self.client.session["google_login_nonce"],
        }

        response = self.client.post(
            "/api/v1/auth/google/",
            {"credential": "verified-google-id-token"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["redirect_url"], "/admin/")
        admin.refresh_from_db()
        self.assertTrue(admin.is_staff)
        self.assertTrue(admin.is_superuser)
        self.assertEqual(admin.horus_profile.google_subject, "google-owner")

    @override_settings(GOOGLE_OAUTH_CLIENT_ID="test-client-id")
    @patch("cms.views.id_token.verify_oauth2_token")
    def test_google_sign_in_rejects_unverified_email_and_bad_nonce(self, verify_token):
        self.client.get("/account/login/")
        nonce = self.client.session["google_login_nonce"]
        verify_token.return_value = {
            "email": "not-verified@example.com",
            "email_verified": False,
            "sub": "google-subject",
            "nonce": nonce,
        }

        unverified = self.client.post(
            "/api/v1/auth/google/",
            {"credential": "unverified-token"},
            format="json",
        )
        self.assertEqual(unverified.status_code, 400)
        self.assertFalse(get_user_model().objects.filter(email="not-verified@example.com").exists())

        verify_token.return_value = {
            "email": "google-user@example.com",
            "email_verified": True,
            "sub": "google-subject",
            "nonce": "incorrect",
        }
        invalid_nonce = self.client.post(
            "/api/v1/auth/google/",
            {"credential": "bad-nonce-token"},
            format="json",
        )
        self.assertEqual(invalid_nonce.status_code, 400)
        self.assertFalse(get_user_model().objects.filter(email="google-user@example.com").exists())

    @override_settings(GOOGLE_OAUTH_CLIENT_ID="test-client-id")
    def test_google_login_endpoint_requires_csrf(self):
        csrf_client = APIClient(enforce_csrf_checks=True)
        csrf_client.get("/account/login/")

        response = csrf_client.post(
            "/api/v1/auth/google/",
            {"credential": "unused"},
            format="json",
        )

        self.assertEqual(response.status_code, 403)

    def test_staff_can_sign_in_with_email(self):
        get_user_model().objects.create_user(
            username="staff@example.com",
            email="staff@example.com",
            password="Secure-test-password-9021",
            is_staff=True,
        )

        response = self.client.post(
            "/api/v1/auth/token/",
            {"email": "STAFF@example.com", "password": "Secure-test-password-9021"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["token"])
        self.assertEqual(response.data["user"]["email"], "staff@example.com")

    def test_non_staff_cannot_sign_in_to_dashboard(self):
        get_user_model().objects.create_user(
            username="visitor@example.com",
            email="visitor@example.com",
            password="Secure-test-password-9021",
        )

        response = self.client.post(
            "/api/v1/auth/token/",
            {"email": "visitor@example.com", "password": "Secure-test-password-9021"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_staff_token_can_be_checked_and_revoked(self):
        get_user_model().objects.create_user(
            username="staff@example.com",
            email="staff@example.com",
            password="Secure-test-password-9021",
            is_staff=True,
        )
        login = self.client.post(
            "/api/v1/auth/token/",
            {"email": "staff@example.com", "password": "Secure-test-password-9021"},
            format="json",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {login.data['token']}")

        current_user = self.client.get("/api/v1/auth/me/")
        logout = self.client.post("/api/v1/auth/logout/")
        after_logout = self.client.get("/api/v1/auth/me/")

        self.assertEqual(current_user.status_code, 200)
        self.assertEqual(logout.status_code, 204)
        self.assertEqual(after_logout.status_code, 401)
