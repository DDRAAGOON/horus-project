import json
from pathlib import Path

from django.core.management.base import BaseCommand
from django.utils.dateparse import parse_date, parse_datetime

from cms.models import (
    BlogCategory,
    BlogPost,
    Project,
    ProjectImage,
    Service,
    SiteSettings,
    Testimonial,
)

DEMO_CONTENT = Path(__file__).resolve().parents[2] / "fixtures" / "demo_content.json"
CATEGORY_MAP = {
    "ecommerce": Project.Category.WEB,
    "webapp": Project.Category.WEB,
    "web": Project.Category.WEB,
    "mobile": Project.Category.MOBILE,
    "software": Project.Category.SOFTWARE,
    "ai": Project.Category.AI,
    "other": Project.Category.OTHER,
}


class Command(BaseCommand):
    help = "Add editable demonstration content without overwriting existing records."

    def handle(self, *args, **options):
        with DEMO_CONTENT.open(encoding="utf-8") as fixture:
            content = json.load(fixture)

        self.seed_settings(content["settings"])
        self.seed_services(content["services"])
        categories = self.seed_categories(content["blog_categories"])
        self.seed_projects(content["projects"])
        self.seed_posts(content["posts"], categories)
        self.seed_testimonials(content["testimonials"])
        self.stdout.write(self.style.SUCCESS("Demo content is ready to edit in Django Admin."))

    def seed_settings(self, data):
        settings, _ = SiteSettings.objects.get_or_create(pk=1, defaults={"company_name_en": "HORUS"})
        for field, value in data.items():
            current_value = getattr(settings, field)
            if not current_value:
                setattr(settings, field, value)
        settings.save()

    def seed_services(self, items):
        for position, item in enumerate(items):
            fields = {
                field: item[field]
                for field in [
                    "icon", "image_url", "title_en", "title_ar", "summary_en", "summary_ar",
                    "description_en", "description_ar", "features_en", "features_ar",
                ]
                if field in item
            }
            Service.objects.get_or_create(
                slug=item["slug"],
                defaults={**fields, "is_visible": True, "sort_order": position},
            )

    def seed_categories(self, items):
        categories = {}
        for item in items:
            category, _ = BlogCategory.objects.get_or_create(
                slug=item["slug"],
                defaults={"name_en": item["name_en"], "name_ar": item.get("name_ar", "")},
            )
            categories[item["id"]] = category
        return categories

    def seed_projects(self, items):
        for position, item in enumerate(items):
            fields = {
                field: item[field]
                for field in [
                    "title_en", "title_ar", "summary_en", "summary_ar", "description_en",
                    "description_ar", "technologies", "features_en", "features_ar", "client_name",
                    "external_url", "cover_image_url", "is_featured",
                ]
                if field in item
            }
            for field in ["external_url", "cover_image_url"]:
                fields[field] = fields.get(field) or ""
            fields.update(
                category=CATEGORY_MAP.get(item.get("category"), Project.Category.OTHER),
                completion_date=parse_date(item["completion_date"]) if item.get("completion_date") else None,
                is_published=True,
                sort_order=position,
                published_at=parse_datetime("2026-01-01T00:00:00Z"),
            )
            project, created = Project.objects.get_or_create(slug=item["slug"], defaults=fields)
            if created:
                for image in item.get("project_images", []):
                    image_url = image.get("url") or image.get("image_url")
                    if image_url:
                        ProjectImage.objects.create(
                            project=project,
                            image_url=image_url,
                            alt=image.get("alt", ""),
                            sort_order=image.get("sort_order", 0),
                        )

    def seed_posts(self, items, categories):
        for item in items:
            fields = {
                field: item[field]
                for field in [
                    "title_en", "title_ar", "excerpt_en", "excerpt_ar", "content_en",
                    "content_ar", "cover_image_url", "tags", "author_name",
                ]
                if field in item
            }
            fields["cover_image_url"] = fields.get("cover_image_url") or ""
            fields.update(
                category=categories.get(item.get("category_id")),
                is_published=True,
                published_at=parse_datetime(item["published_at"]) if item.get("published_at") else None,
            )
            BlogPost.objects.get_or_create(slug=item["slug"], defaults=fields)

    def seed_testimonials(self, items):
        for position, item in enumerate(items):
            fields = {
                field: item[field]
                for field in [
                    "author_name", "author_role_en", "author_role_ar", "company",
                    "quote_en", "quote_ar", "avatar_url",
                ]
                if field in item
            }
            fields["avatar_url"] = fields.get("avatar_url") or ""
            Testimonial.objects.get_or_create(
                author_name=item["author_name"],
                company=item.get("company", ""),
                defaults={**fields, "is_published": True, "sort_order": position},
            )
