import uuid

from django.conf import settings
from django.core.validators import FileExtensionValidator, MaxValueValidator
from django.db import models


class TimestampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class SiteSettings(TimestampedModel):
    company_name_en = models.CharField(max_length=80, default="HORUS")
    company_name_ar = models.CharField(max_length=80, default="حورس")
    tagline_en = models.CharField(max_length=300, blank=True)
    tagline_ar = models.CharField(max_length=300, blank=True)
    description_en = models.TextField(blank=True)
    description_ar = models.TextField(blank=True)
    vision_en = models.TextField(blank=True)
    vision_ar = models.TextField(blank=True)
    mission_en = models.TextField(blank=True)
    mission_ar = models.TextField(blank=True)
    logo_url = models.URLField(blank=True)
    favicon_url = models.URLField(blank=True)
    og_image_url = models.URLField(blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=30, blank=True)
    whatsapp = models.CharField(max_length=30, blank=True)
    address_en = models.TextField(blank=True)
    address_ar = models.TextField(blank=True)
    social = models.JSONField(default=dict, blank=True)
    seo_title_en = models.CharField(max_length=70, blank=True)
    seo_title_ar = models.CharField(max_length=70, blank=True)
    seo_description_en = models.CharField(max_length=160, blank=True)
    seo_description_ar = models.CharField(max_length=160, blank=True)
    default_language = models.CharField(
        max_length=2,
        choices=[("en", "English"), ("ar", "Arabic")],
        default="en",
    )
    technologies = models.JSONField(default=list, blank=True)

    class Meta:
        ordering = ["id"]
        verbose_name_plural = "site settings"

    def __str__(self):
        return self.company_name_en


class Service(TimestampedModel):
    slug = models.SlugField(max_length=120, unique=True)
    icon = models.CharField(max_length=60, default="code")
    image_url = models.URLField(blank=True)
    title_en = models.CharField(max_length=160)
    title_ar = models.CharField(max_length=160, blank=True)
    summary_en = models.TextField(blank=True)
    summary_ar = models.TextField(blank=True)
    description_en = models.TextField(blank=True)
    description_ar = models.TextField(blank=True)
    features_en = models.JSONField(default=list, blank=True)
    features_ar = models.JSONField(default=list, blank=True)
    is_visible = models.BooleanField(default=True)
    sort_order = models.IntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "title_en"]

    def __str__(self):
        return self.title_en


class Project(TimestampedModel):
    class Category(models.TextChoices):
        WEB = "web", "Web"
        MOBILE = "mobile", "Mobile"
        SOFTWARE = "software", "Software"
        AI = "ai", "AI"
        OTHER = "other", "Other"

    slug = models.SlugField(max_length=120, unique=True)
    title_en = models.CharField(max_length=160)
    title_ar = models.CharField(max_length=160, blank=True)
    summary_en = models.TextField(blank=True)
    summary_ar = models.TextField(blank=True)
    description_en = models.TextField(blank=True)
    description_ar = models.TextField(blank=True)
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.WEB)
    technologies = models.JSONField(default=list, blank=True)
    features_en = models.JSONField(default=list, blank=True)
    features_ar = models.JSONField(default=list, blank=True)
    client_name = models.CharField(max_length=160, blank=True)
    completion_date = models.DateField(null=True, blank=True)
    external_url = models.URLField(blank=True)
    cover_image_url = models.URLField(blank=True)
    is_published = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False)
    sort_order = models.IntegerField(default=0)
    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["sort_order", "-completion_date"]

    def __str__(self):
        return self.title_en


class ProjectImage(models.Model):
    project = models.ForeignKey(Project, related_name="images", on_delete=models.CASCADE)
    image_url = models.URLField()
    alt = models.CharField(max_length=200, blank=True)
    sort_order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self):
        return f"{self.project.title_en} image"


class BlogCategory(models.Model):
    slug = models.SlugField(max_length=120, unique=True)
    name_en = models.CharField(max_length=80)
    name_ar = models.CharField(max_length=80, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name_en"]
        verbose_name_plural = "blog categories"

    def __str__(self):
        return self.name_en


class BlogPost(TimestampedModel):
    slug = models.SlugField(max_length=160, unique=True)
    title_en = models.CharField(max_length=200)
    title_ar = models.CharField(max_length=200, blank=True)
    excerpt_en = models.TextField(blank=True)
    excerpt_ar = models.TextField(blank=True)
    content_en = models.TextField(blank=True)
    content_ar = models.TextField(blank=True)
    cover_image_url = models.URLField(blank=True)
    category = models.ForeignKey(
        BlogCategory,
        related_name="posts",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
    )
    tags = models.JSONField(default=list, blank=True)
    seo_title_en = models.CharField(max_length=70, blank=True)
    seo_title_ar = models.CharField(max_length=70, blank=True)
    seo_description_en = models.CharField(max_length=160, blank=True)
    seo_description_ar = models.CharField(max_length=160, blank=True)
    author_name = models.CharField(max_length=120, blank=True)
    author = models.ForeignKey(
        "auth.User",
        related_name="blog_posts",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
    )
    is_published = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-published_at", "-created_at"]

    def __str__(self):
        return self.title_en


class Inquiry(TimestampedModel):
    class Kind(models.TextChoices):
        CONTACT = "contact", "Contact"
        PROJECT = "project", "Project"

    class Status(models.TextChoices):
        NEW = "new", "New"
        IN_PROGRESS = "in_progress", "In progress"
        COMPLETED = "completed", "Completed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name="inquiries",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
    )
    kind = models.CharField(max_length=10, choices=Kind.choices, default=Kind.CONTACT)
    name = models.CharField(max_length=100)
    email = models.EmailField(max_length=255)
    phone = models.CharField(max_length=30)
    company = models.CharField(max_length=120, blank=True)
    subject = models.CharField(max_length=160)
    message = models.TextField(max_length=4000)
    service = models.CharField(max_length=120, blank=True)
    budget = models.CharField(max_length=60, blank=True)
    timeline = models.CharField(max_length=60, blank=True)
    language = models.CharField(
        max_length=2,
        choices=[("en", "English"), ("ar", "Arabic")],
        default="en",
    )
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name}: {self.subject}"


class UserProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        related_name="horus_profile",
        on_delete=models.CASCADE,
    )
    google_subject = models.CharField(max_length=255, unique=True, null=True, blank=True)
    avatar_url = models.URLField(max_length=500, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.user.email or self.user.get_username()


class Testimonial(TimestampedModel):
    author_name = models.CharField(max_length=120)
    author_role_en = models.CharField(max_length=160, blank=True)
    author_role_ar = models.CharField(max_length=160, blank=True)
    company = models.CharField(max_length=160, blank=True)
    quote_en = models.TextField(blank=True)
    quote_ar = models.TextField(blank=True)
    avatar_url = models.URLField(blank=True)
    is_published = models.BooleanField(default=False)
    sort_order = models.IntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self):
        return self.author_name


def media_upload_path(instance, filename):
    return f"cms/{uuid.uuid4().hex}/{filename}"


class MediaItem(models.Model):
    name = models.CharField(max_length=200)
    file = models.FileField(
        upload_to=media_upload_path,
        validators=[FileExtensionValidator(["png", "jpg", "jpeg", "webp", "gif", "avif", "ico", "pdf"])],
    )
    mime_type = models.CharField(max_length=100, blank=True)
    size_bytes = models.PositiveBigIntegerField(default=0, validators=[MaxValueValidator(20 * 1024 * 1024)])
    folder = models.CharField(max_length=80, default="general")
    alt = models.CharField(max_length=200, blank=True)
    uploaded_by = models.ForeignKey(
        "auth.User",
        related_name="uploaded_media",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name
