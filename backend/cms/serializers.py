import re

from django.contrib.auth import get_user_model
from rest_framework import serializers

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
)

User = get_user_model()


class UserSummarySerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "username", "email", "name", "is_staff", "is_superuser"]

    def get_name(self, user):
        return user.get_full_name() or user.email or user.username


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = "__all__"


class ProjectImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectImage
        fields = "__all__"


class ProjectSerializer(serializers.ModelSerializer):
    images = ProjectImageSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = "__all__"


class BlogCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogCategory
        fields = "__all__"


class BlogPostSerializer(serializers.ModelSerializer):
    category_detail = BlogCategorySerializer(source="category", read_only=True)

    class Meta:
        model = BlogPost
        fields = "__all__"
        read_only_fields = ["author"]


class InquiryCreateSerializer(serializers.ModelSerializer):
    subject = serializers.CharField(required=False, allow_blank=True, max_length=160)
    phone = serializers.CharField(required=True, allow_blank=False, max_length=30)

    class Meta:
        model = Inquiry
        fields = [
            "id",
            "kind",
            "name",
            "email",
            "phone",
            "company",
            "subject",
            "message",
            "service",
            "budget",
            "timeline",
            "language",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Name must contain at least 2 characters.")
        return value

    def validate_subject(self, value):
        value = value.strip()
        if value and len(value) < 2:
            raise serializers.ValidationError("Subject must contain at least 2 characters.")
        return value

    def validate_message(self, value):
        value = value.strip()
        if len(value) < 10:
            raise serializers.ValidationError("Message must contain at least 10 characters.")
        return value

    def validate_phone(self, value):
        value = value.strip()
        if not re.fullmatch(r"[+()\-\s0-9]{6,30}", value):
            raise serializers.ValidationError("A valid phone number is required.")
        return value

    def validate(self, attrs):
        user = self.context["request"].user
        if user.is_authenticated:
            attrs["name"] = (user.get_full_name() or user.email)[:100]
            attrs["email"] = user.email
        if attrs.get("kind") == Inquiry.Kind.PROJECT and not attrs.get("subject"):
            service = attrs.get("service", "").strip()
            attrs["subject"] = f"Project inquiry: {service}" if service else "Project inquiry"
        elif attrs.get("kind") == Inquiry.Kind.CONTACT and not attrs.get("subject"):
            raise serializers.ValidationError({"subject": "A subject is required for contact messages."})
        return attrs


class InquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = Inquiry
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]


class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = "__all__"


class MediaItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MediaItem
        fields = "__all__"
        read_only_fields = ["id", "size_bytes", "mime_type", "uploaded_by", "created_at"]

    def validate_file(self, file):
        if file.size > 20 * 1024 * 1024:
            raise serializers.ValidationError("Files must be 20 MB or smaller.")
        return file
