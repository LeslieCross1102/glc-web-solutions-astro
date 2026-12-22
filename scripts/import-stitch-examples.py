#!/usr/bin/env python3
"""Import exported Stitch zips into public/glc/examples and write the trade manifest."""

from __future__ import annotations

import base64
import hashlib
import html
import io
import json
import re
import zipfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
EXPORTS = Path("/tmp/stitch-exports")
OUT = ROOT / "public/glc/examples"
MANIFEST = ROOT / "src/data/glc/trades/stitch-examples.json"

TRADES = {
    "stitch_glc_roofer_uk.zip": "roofers",
    "stitch_glc_builder_uk_website.zip": "builders",
    "stitch_glc_carpenter_uk_website.zip": "carpenters",
    "stitch_glc_painter_uk_website.zip": "painters",
    "stitch_glc_locksmith_uk_website.zip": "locksmiths",
    "stitch_glc_pest_control_website.zip": "pest-control",
    "stitch_glc_cleaner_uk_website.zip": "cleaners",
    "stitch_glc_window_cleaner_website.zip": "window-cleaners",
    "stitch_glc_removals_website_mockup.zip": "removals",
    "stitch_glc_heating_engineer_website.zip": "heating-engineers",
    "stitch_glc_kitchen_fitter_website.zip": "kitchen-fitters",
    "stitch_glc_bathroom_fitter_website.zip": "bathroom-fitters",
    "stitch_glc_tree_surgeon_uk.zip": "tree-surgeons",
    "stitch_glc_driveway_uk_website.zip": "driveways",
    "stitch_glc_solar_uk_website.zip": "solar",
    "stitch_glc_dentist_uk_website.zip": "dentists",
    "stitch_glc_physiotherapist_website_mockup.zip": "physiotherapists",
    "stitch_glc_hair_salon_website.zip": "hair-salons",
    "stitch_glc_beauty_salon_website.zip": "beauty-salons",
    "stitch_glc_restaurant_website_mockup.zip": "restaurants",
    "stitch_glc_accountant_uk_website.zip": "accountants",
    "stitch_glc_solicitor_uk_website.zip": "solicitors",
    "stitch_glc_driving_instructor_website.zip": "driving-instructors",
    "stitch_glc_estate_agent_website.zip": "estate-agents",
    "stitch_glc_dog_groomer_website.zip": "dog-groomers",
    "stitch_glc_electrician_website_mockup.zip": "electricians",
    "stitch_glc_pub_website_mockup.zip": "pubs",
    "stitch_glc_landscape_gardener_website.zip": "landscapers",
}

DATA_URI = re.compile(r"data:image/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=\s]+)")
ATTR = re.compile(r"""(?P<attr>href|src)=(?P<q>["'])(?P<val>.*?)(?P=q)""", re.I)
CSS_URL = re.compile(r"""url\((?P<q>["']?)(?P<val>[^"')]+)(?P=q)\)""")


def tokens(value: str) -> set[str]:
    spaced = re.sub(r"([a-z])([A-Z])", r"\1 \2", value)
    return {part for part in re.split(r"[^a-z0-9]+", spaced.lower()) if part and part not in {"html", "glc", "the", "and", "for", "uk"}}


def short_title(title: str) -> str:
    title = html.unescape(title).strip()
    parts = re.split(r"\s+[—|-]\s+", title, maxsplit=1)
    if len(parts) == 2 and parts[0].startswith("GLC "):
        title = parts[1].strip()
    else:
        title = parts[0].strip()
    title = re.sub(r"\s+[—|-]\s+GLC .*$", "", title).strip()
    return title or "Example page"


def classify(folder: str) -> str:
    name = folder.lower()
    if "mobile" in name and ("home" in name or name.endswith("mobile")):
        return "home-mobile"
    if "homepage" in name or name.endswith("home_desktop") or name.endswith("desktop_homepage") or "home_desktop" in name or "desktop_homepage" in name:
        return "home"
    return "inner"


def screen_id(folder: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", folder.lower()).strip("-")
    slug = re.sub(r"^glc-[a-z0-9-]+-", "", slug)
    return slug or "page"


def to_webp(raw: bytes, dest: Path) -> None:
    image = Image.open(io.BytesIO(raw))
    if image.mode not in ("RGB", "RGBA"):
        image = image.convert("RGBA" if "A" in image.getbands() else "RGB")
    if image.width > 1400:
        height = round(image.height * 1400 / image.width)
        image = image.resize((1400, height), Image.Resampling.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    image.save(dest, "WEBP", quality=72, method=4)


def main() -> None:
    if OUT.exists():
        for path in sorted(OUT.rglob("*"), reverse=True):
            if path.is_file():
                path.unlink()
            elif path.is_dir():
                path.rmdir()
    OUT.mkdir(parents=True, exist_ok=True)

    manifest: dict[str, dict] = {}
    missing = [name for name in TRADES if not (EXPORTS / name).exists()]
    if missing:
        raise SystemExit(f"Missing exports: {missing}")

    for zip_name, key in TRADES.items():
        archive = zipfile.ZipFile(EXPORTS / zip_name)
        screens: list[dict] = []
        for info in archive.infolist():
            if not info.filename.endswith("code.html"):
                continue
            folder = info.filename.split("/")[-2]
            text = archive.read(info).decode("utf-8")
            title_match = re.search(r"<title>(.*?)</title>", text, re.I | re.S)
            title = html.unescape(title_match.group(1)).strip() if title_match else folder
            kind = classify(folder)
            screens.append(
                {
                    "folder": folder,
                    "prefix": info.filename[: -len("code.html")],
                    "kind": kind,
                    "id": "home" if kind == "home" else "home-mobile" if kind == "home-mobile" else screen_id(folder),
                    "title": title,
                    "html": text,
                }
            )

        homes = [screen for screen in screens if screen["kind"] == "home"]
        mobiles = [screen for screen in screens if screen["kind"] == "home-mobile"]
        inners = [screen for screen in screens if screen["kind"] == "inner"]
        if len(homes) != 1 or len(mobiles) != 1 or len(inners) != 3:
            raise SystemExit(f"{key}: expected home, mobile and 3 inner pages, got {[s['folder'] for s in screens]}")

        # Unique inner ids
        seen: set[str] = set()
        for screen in inners:
            base = screen["id"]
            n = 2
            while screen["id"] in seen:
                screen["id"] = f"{base}-{n}"
                n += 1
            seen.add(screen["id"])

        image_names: dict[str, str] = {}

        def store_image(raw: bytes) -> str:
            digest = hashlib.sha1(raw).hexdigest()[:16]
            if digest not in image_names:
                image_names[digest] = f"{digest}.webp"
                to_webp(raw, OUT / key / "img" / image_names[digest])
            return f"img/{image_names[digest]}"

        # Map export image paths to stored webp files, per screen folder.
        folder_images: dict[str, dict[str, str]] = {}
        for screen in screens:
            mapping: dict[str, str] = {}
            prefix = screen["prefix"] + "images/"
            for info in archive.infolist():
                if info.filename.startswith(prefix) and not info.filename.endswith("/"):
                    rel = "images/" + info.filename[len(prefix) :]
                    mapping[rel] = store_image(archive.read(info))
            folder_images[screen["folder"]] = mapping

        href_targets = homes + mobiles + inners

        def resolve_href(href: str) -> str | None:
            clean = html.unescape(href).split("#", 1)[0]
            if not clean.endswith(".html"):
                return None
            needle = tokens(clean)
            best = None
            best_score = 0
            for screen in href_targets:
                hay = tokens(screen["folder"] + " " + screen["title"] + " " + screen["id"])
                score = len(needle & hay)
                if screen["kind"] == "home" and ({"home", "homepage", "desktop"} & needle):
                    score += 3
                if screen["kind"] == "home-mobile" and "mobile" in needle:
                    score += 4
                if score > best_score:
                    best = screen
                    best_score = score
            if (best is None or best_score < 1) and ({"book", "booking", "form", "quote", "survey", "enquiry", "appointment"} & needle):
                candidates = [
                    screen
                    for screen in inners
                    if {"book", "booking", "form", "quote", "survey", "enquiry", "appointment"}
                    & tokens(screen["folder"] + " " + screen["title"])
                ]
                if len(candidates) == 1:
                    best = candidates[0]
                    best_score = 1
            if best is None or best_score < 1:
                return None
            return f"/glc/examples/{key}/{best['id']}.html"

        trade_dir = OUT / key
        trade_dir.mkdir(parents=True, exist_ok=True)
        domains: set[str] = set()

        for screen in screens:
            text = screen["html"]
            domains.update(re.findall(r"[a-z0-9-]+\.co\.uk", text.lower()))

            def replace_data(match: re.Match[str]) -> str:
                raw = base64.b64decode(re.sub(r"\s+", "", match.group(2)))
                return store_image(raw)

            text = DATA_URI.sub(replace_data, text)

            def replace_attr(match: re.Match[str]) -> str:
                value = match.group("val")
                attr = match.group("attr")
                mapped = folder_images[screen["folder"]].get(html.unescape(value))
                if mapped:
                    return f'{attr}={match.group("q")}{mapped}{match.group("q")}'
                if attr.lower() == "href":
                    target = resolve_href(value)
                    if target:
                        fragment = ""
                        if "#" in html.unescape(value):
                            fragment = "#" + html.unescape(value).split("#", 1)[1]
                        return f'href={match.group("q")}{target}{fragment}{match.group("q")}'
                return match.group(0)

            text = ATTR.sub(replace_attr, text)

            def replace_css(match: re.Match[str]) -> str:
                value = html.unescape(match.group("val"))
                mapped = folder_images[screen["folder"]].get(value)
                if not mapped:
                    return match.group(0)
                quote = match.group("q") or ""
                return f"url({quote}{mapped}{quote})"

            text = CSS_URL.sub(replace_css, text)
            (trade_dir / f"{screen['id']}.html").write_text(text, encoding="utf-8")

        brand_match = re.search(r"GLC [A-Za-z][A-Za-z &]+", homes[0]["title"])
        brand = brand_match.group(0).strip() if brand_match else key
        preferred = sorted(domain for domain in domains if domain.startswith("glc") and domain not in {"example.co.uk", "domain.co.uk"})
        url = preferred[0] if preferred else f"{brand.lower().replace(' ', '')}.co.uk"
        manifest[key] = {
            "brand": brand,
            "urlLabel": url,
            "homeTitle": "Homepage",
            "pages": [
                {"id": screen["id"], "title": short_title(screen["title"])}
                for screen in inners
            ],
        }
        print(f"{key}: {url} · {', '.join(page['id'] for page in manifest[key]['pages'])} · {len(image_names)} images")

    MANIFEST.write_text(json.dumps(manifest, indent="\t") + "\n", encoding="utf-8")
    print(f"wrote {MANIFEST}")


if __name__ == "__main__":
    main()
