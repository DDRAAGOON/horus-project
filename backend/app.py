#!/usr/bin/env python
"""Start the HORUS development server on the first available port.

Usage:
    python app.py                # tries 8000, then 8001, 8002, ...
    python app.py 9000           # start searching from 9000
    HORUS_PORT=9000 python app.py
"""
import os
import socket
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

HOST = os.environ.get("HORUS_HOST", "127.0.0.1")
DEFAULT_PORT = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("HORUS_PORT", "8000"))
MAX_ATTEMPTS = 50


def find_free_port(host, start, attempts=MAX_ATTEMPTS):
    for port in range(start, start + attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
            probe.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                probe.bind((host, port))
            except OSError:
                continue
        return port
    raise SystemExit(f"Could not find a free port between {start} and {start + attempts - 1}.")


def main():
    # The auto-reloader re-runs this script; reuse the port it already picked.
    if os.environ.get("RUN_MAIN") == "true" and os.environ.get("HORUS_SELECTED_PORT"):
        port = int(os.environ["HORUS_SELECTED_PORT"])
    else:
        port = find_free_port(HOST, DEFAULT_PORT)
        os.environ["HORUS_SELECTED_PORT"] = str(port)
        print(f"\nHORUS is starting on http://{HOST}:{port}/\n")

    from django.core.management import execute_from_command_line

    execute_from_command_line(["manage.py", "runserver", f"{HOST}:{port}"])


if __name__ == "__main__":
    main()
