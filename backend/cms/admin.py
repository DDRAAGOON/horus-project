from django.contrib import admin
from django.utils.html import format_html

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


class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    extra = 0


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    fieldsets = [
        ("Company", {"fields": ["company_name_en", "company_name_ar", "default_language"]}),
        ("Bilingual content", {"fields": [
            "tagline_en", "tagline_ar", "description_en", "description_ar",
            "vision_en", "vision_ar", "mission_en", "mission_ar",
        ]}),
        ("Contact", {"fields": [
            "email", "phone", "whatsapp", "address_en", "address_ar",
        ]}),
        ("Brand and search", {"fields": [
            "logo_url", "favicon_url", "og_image_url",
            "seo_title_en", "seo_title_ar", "seo_description_en", "seo_description_ar",
        ]}),
        ("Social and technology", {"fields": ["social", "technologies"]}),
    ]
    readonly_fields = ["created_at", "updated_at"]
    list_display = ["company_name_en", "default_language", "updated_at"]

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists() and super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ["title_en", "slug", "is_visible", "sort_order"]
    list_filter = ["is_visible"]
    search_fields = ["title_en", "title_ar", "slug"]
    prepopulated_fields = {"slug": ["title_en"]}
    ordering = ["sort_order", "title_en"]


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ["title_en", "category", "is_published", "is_featured", "completion_date"]
    list_filter = ["category", "is_published", "is_featured"]
    search_fields = ["title_en", "title_ar", "client_name", "slug"]
    prepopulated_fields = {"slug": ["title_en"]}
    inlines = [ProjectImageInline]


@admin.register(BlogCategory)
class BlogCategoryAdmin(admin.ModelAdmin):
    list_display = ["name_en", "name_ar", "slug"]
    search_fields = ["name_en", "name_ar", "slug"]
    prepopulated_fields = {"slug": ["name_en"]}


@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = ["title_en", "category", "is_published", "published_at"]
    list_filter = ["is_published", "category"]
    search_fields = ["title_en", "title_ar", "slug", "author_name"]
    prepopulated_fields = {"slug": ["title_en"]}
    autocomplete_fields = ["category"]


@admin.register(Inquiry)
class InquiryAdmin(admin.ModelAdmin):
    list_display = ["name", "contact_email", "user", "subject", "kind", "status", "created_at"]
    list_filter = ["kind", "status", "language"]
    search_fields = ["name", "email", "company", "subject", "message"]
    readonly_fields = ["created_at", "updated_at", "user", "contact_email"]
    date_hierarchy = "created_at"

    @admin.display(description="Customer email")
    def contact_email(self, obj):
        return format_html('<a href="mailto:{}">{}</a>', obj.email, obj.email)


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "google_subject", "updated_at"]
    search_fields = ["user__email", "user__first_name", "google_subject"]
    readonly_fields = ["google_subject", "avatar_url", "updated_at"]


@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):
    list_display = ["author_name", "company", "is_published", "sort_order"]
    list_filter = ["is_published"]
    search_fields = ["author_name", "company", "quote_en", "quote_ar"]


@admin.register(MediaItem)
class MediaItemAdmin(admin.ModelAdmin):
    list_display = ["name", "folder", "mime_type", "size_bytes", "created_at"]
    list_filter = ["folder", "mime_type"]
    search_fields = ["name", "alt", "folder"]
    readonly_fields = ["mime_type", "size_bytes", "uploaded_by", "created_at"]
