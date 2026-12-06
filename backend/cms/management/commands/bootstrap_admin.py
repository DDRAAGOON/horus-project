from getpass import getpass

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError

OWNER_EMAIL = "khkhalz222@gmail.com"


class Command(BaseCommand):
    help = "Create or promote the HORUS owner account for Django Admin."

    def add_arguments(self, parser):
        parser.add_argument("--email", default=OWNER_EMAIL)

    def handle(self, *args, **options):
        email = options["email"].strip().lower()
        if email != OWNER_EMAIL:
            raise CommandError(f"This setup command is restricted to {OWNER_EMAIL}.")

        password = getpass("Choose a password for the admin account: ")
        confirmation = getpass("Confirm the password: ")
        if not password or password != confirmation:
            raise CommandError("The password is empty or the two entries do not match.")

        User = get_user_model()
        user = User.objects.filter(email__iexact=email).first()
        try:
            validate_password(password, user)
        except ValidationError as error:
            raise CommandError(str(error)) from error
        if user is None:
            name = input("Admin display name: ").strip() or email
            user = User(username=email, email=email, first_name=name)
        user.username = email
        user.email = email
        user.is_active = True
        user.is_staff = True
        user.is_superuser = True
        user.set_password(password)
        user.save()
        self.stdout.write(self.style.SUCCESS(f"Admin access is ready for {email}."))
