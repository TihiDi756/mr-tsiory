#!/usr/bin/env python3
"""Prepare and validate the static site in ./public for Netlify deployment.
Usage: python3 build.py
"""
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(ROOT, "public")
SRC_IMAGES = os.path.join(ROOT, "images")
DEST_IMAGES = os.path.join(PUBLIC_DIR, "images")

REQUIRED_FILES = [
    "index.html",
    "style.css",
    "site.js",
    "404.html",
    "a-propos/index.html",
    "services/index.html",
    "secteurs/index.html",
    "methode/index.html",
    "solutions/index.html",
    "tarifs/index.html",
    "engagements/index.html",
    "faq/index.html",
    "contact/index.html",
    "diagnostic/index.html",
    "merci/index.html",
    "mentions-legales/index.html",
    "confidentialite/index.html",
    "cookies/index.html",
    "conditions-generales/index.html",
    "images/hero.webp",
    "images/fondateur.webp",
    "images/FP360img.webp",
]


def sync_images() -> None:
    if not os.path.isdir(SRC_IMAGES):
        return
    os.makedirs(DEST_IMAGES, exist_ok=True)
    for entry in os.listdir(SRC_IMAGES):
        src_path = os.path.join(SRC_IMAGES, entry)
        dest_path = os.path.join(DEST_IMAGES, entry)
        if os.path.isfile(src_path):
            shutil.copy2(src_path, dest_path)


def validate_public() -> None:
    missing = [
        rel for rel in REQUIRED_FILES
        if not os.path.isfile(os.path.join(PUBLIC_DIR, rel))
    ]
    if missing:
        print("Missing required files in public/:", ", ".join(missing), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    os.makedirs(PUBLIC_DIR, exist_ok=True)
    sync_images()
    validate_public()
    print("Build OK: public/ is ready.")
