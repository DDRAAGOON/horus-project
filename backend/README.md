# Django backend

The Django project serves the HORUS public HTML pages, JSON API, administration
site, and uploaded media. The active database is the SQLite file at
`../قواعد البيانات/horus.sqlite3`.

From this directory, install dependencies, configure `.env` from
`.env.example`, apply migrations, and create the first administrator:

```sh
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_demo_content
python manage.py bootstrap_admin
python app.py
```

The website is available at `http://127.0.0.1:8000/` and Django Admin at
`http://127.0.0.1:8000/admin/`. `app.py` starts the development server on the
first free port (starting at 8000) and prints the URL it chose. `bootstrap_admin` asks you to choose the
password for `khkhalz222@gmail.com`; it can safely promote an existing account
with that email and can only be run from the local command line.

The demo seed creates bilingual sample services, projects, articles and
testimonials. It only fills missing rows and blank settings, so running it
again will not overwrite edits. Superusers can edit or delete the demo records
from Django Admin.

## API

- `GET /api/v1/health/status/`
- `GET /api/v1/settings/`
- `GET /api/v1/services/` and `/api/v1/services/<slug>/`
- `GET /api/v1/projects/` and `/api/v1/projects/<slug>/`
- `GET /api/v1/project-images/`
- `GET /api/v1/blog/categories/`
- `GET /api/v1/blog/posts/` and `/api/v1/blog/posts/<slug>/`
- `GET /api/v1/testimonials/`
- `POST /api/v1/inquiries/`
- `POST /api/v1/auth/token/` and `/api/v1/auth/logout/`

Public API responses exclude hidden services and unpublished projects, posts,
and testimonials. Public pages are available without signing in. Staff users
manage content and enquiries through Django Admin or authenticated API
requests; only superusers can change global site settings. Inquiry submissions
require a valid email address and phone number, which are saved with the
request. If the visitor is signed in, the inquiry is also linked to that
account. Visitors may optionally sign in with Google Identity Services or
create an account/sign in with their email and password. Google ID tokens are
verified server-side against `GOOGLE_OAUTH_CLIENT_ID`; configure the exact
website origin in the Google OAuth client. The application does not need a
Google client secret or Supabase.

Run validation with `python manage.py check` and `python manage.py test cms`.
See the parent [`README.md`](../README.md) for the full application setup and
deployment notes.
