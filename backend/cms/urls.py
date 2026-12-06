from rest_framework.routers import DefaultRouter

from .views import (
    BlogCategoryViewSet,
    BlogPostViewSet,
    HealthViewSet,
    InquiryViewSet,
    MediaItemViewSet,
    ProjectViewSet,
    ProjectImageViewSet,
    ServiceViewSet,
    SiteSettingsViewSet,
    TestimonialViewSet,
)

router = DefaultRouter()
router.register("health", HealthViewSet, basename="health")
router.register("settings", SiteSettingsViewSet, basename="settings")
router.register("services", ServiceViewSet, basename="service")
router.register("projects", ProjectViewSet, basename="project")
router.register("project-images", ProjectImageViewSet, basename="project-image")
router.register("blog/categories", BlogCategoryViewSet, basename="blog-category")
router.register("blog/posts", BlogPostViewSet, basename="blog-post")
router.register("inquiries", InquiryViewSet, basename="inquiry")
router.register("testimonials", TestimonialViewSet, basename="testimonial")
router.register("media", MediaItemViewSet, basename="media")

urlpatterns = router.urls
