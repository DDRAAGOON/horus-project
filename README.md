# HORUS website

This folder is the integrated HORUS application. It contains the public
bilingual website, the Django REST API and admin, and the active SQLite
database. The public pages are based on the supplied `44` HTML version, which
mirrors the routes and design from `22`. `مجلد جديد` was used only as a visual
reference; none of its application code or database is used here.

## Requirements

- Python 3.12 or newer
- SQLite (included with Python)

## Run locally

From this directory:

```sh
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_demo_content
python manage.py bootstrap_admin
python app.py
```

Open `http://127.0.0.1:8000/` for the public website or
`http://127.0.0.1:8000/admin/` to manage content. `app.py` picks the first
free port automatically (starting at 8000), so if the default port is busy it
prints and uses the next available one. `bootstrap_admin` prompts
you to set the password for `khkhalz222@gmail.com`. Seeded sample services,
projects, blog posts and testimonials can be edited or deleted from Django
Admin; subsequent seed runs do not overwrite existing edits. The SQLite
database is `قواعد البيانات/horus.sqlite3`.

The local `.env.example` enables Django's development server to serve frontend
assets and uploaded media. Replace its secret key before deployment, set
`DJANGO_DEBUG=False`, configure production static/media hosting and HTTPS, and
restrict `DJANGO_ALLOWED_HOSTS`.

### Visitor access and customer requests

Visitors can browse all public pages without signing in or creating an account.
The first visit offers an optional sign-in/create-account dialog, matching the
reference project's flow; visitors can dismiss it and keep browsing. Visitors
can continue with Google or use a HORUS email-and-password account. Google
Identity Services ID tokens are verified by Django; no Google client secret or
Supabase dependency is used. The existing SQLite database stores accounts and
Google profile links. When a visitor submits a service or contact request, a
valid email address and phone number are required and saved with the request.
Requests submitted by a signed-in account are also linked to it; existing users
and requests are retained.

The local `backend/.env` uses `GOOGLE_OAUTH_CLIENT_ID`. The Google OAuth client
must allow the exact website origin in **Authorized JavaScript origins**; the
local origin is `http://127.0.0.1:8000`.

## Content and API

The database was copied from the existing project and retains its current
records. The demo content from `44/assets/data.js` was not imported. Public
pages load settings, services, projects, blog categories/posts and testimonials
from `/api/v1/`; enquiries submitted from the contact page are stored in the
same database. Manage website content and incoming enquiries in Django Admin.

The existing API is documented in `backend/README.md`. Run its checks with:

```sh
cd backend
python manage.py check
python manage.py test cms
```

## Source folders

- `frontend/` — public HTML pages, styles, images and browser code
- `backend/` — Django project, CMS API, admin and migrations
- `قواعد البيانات/horus.sqlite3` — active application database
