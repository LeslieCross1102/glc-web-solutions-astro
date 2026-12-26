#!/usr/bin/env python3
"""Compose case-study style device mock-ups for the trades carousel.

Laptop frames follow the Longshore MacBook treatment (hardware only, no browser
URL bar). Tablet frames follow the My Retreat iPad bezel. Mixed cards follow
the Waggz laptop + tablet + phone composition. Phone cards use a matching
iPhone shell.
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
MOCKUPS = ROOT / "public/glc/assets/images/trades/mockups"
OUT = MOCKUPS / "devices"
KEYS = list(json.loads((ROOT / "src/data/glc/trades/stitch-examples.json").read_text()))

CANVAS = (1120, 896)
# Matches --glc-surface-container-high, the existing GLC media well.
SURFACE = (218, 234, 250, 255)
SURFACE_RGB = SURFACE[:3]


def load_rgb(path: Path) -> Image.Image:
	return Image.open(path).convert("RGB")


def cover(im: Image.Image, size: tuple[int, int]) -> Image.Image:
	"""Fill the screen from the top. Prefer cropping the bottom over the sides."""
	tw, th = size
	src_ratio = im.width / im.height
	dst_ratio = tw / th
	if src_ratio > dst_ratio:
		# Source is wider: fit height only when the leftover side crop is tiny,
		# otherwise fit width and crop the bottom so headings stay intact.
		scale_h = th / im.height
		side_crop = (im.width * scale_h - tw) / 2
		if side_crop <= tw * 0.03:
			scale = scale_h
		else:
			scale = tw / im.width
	else:
		scale = tw / im.width
	nw, nh = max(1, round(im.width * scale)), max(1, round(im.height * scale))
	resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
	canvas = Image.new("RGB", (tw, th), SURFACE_RGB)
	left = (tw - nw) // 2
	top = 0 if nh >= th else (th - nh) // 2
	canvas.paste(resized, (left, top))
	return canvas


def rounded_mask(size: tuple[int, int], radius: int) -> Image.Image:
	mask = Image.new("L", size, 0)
	ImageDraw.Draw(mask).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=radius, fill=255)
	return mask


def paste_rounded(base: Image.Image, im: Image.Image, xy: tuple[int, int], radius: int) -> None:
	layer = im.convert("RGBA")
	layer.putalpha(rounded_mask(layer.size, radius))
	base.alpha_composite(layer, xy)


def drop_shadow(base: Image.Image, box: tuple[int, int, int, int], radius: int, blur: int = 28, opacity: int = 72) -> None:
	shadow = Image.new("RGBA", base.size, (0, 0, 0, 0))
	draw = ImageDraw.Draw(shadow)
	x0, y0, x1, y1 = box
	draw.rounded_rectangle((x0, y0 + 10, x1, y1 + 18), radius=radius, fill=(15, 35, 55, opacity))
	base.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(blur)))


def font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
	for path in (
		"/System/Library/Fonts/Supplemental/Arial.ttf",
		"/System/Library/Fonts/Helvetica.ttc",
	):
		try:
			return ImageFont.truetype(path, size=size)
		except OSError:
			continue
	return ImageFont.load_default()


def draw_macbook(screen: Image.Image, width: int) -> Image.Image:
	"""Front-on MacBook Air: black lid, thin bezel, silver chin. No browser chrome."""
	lid_w = width
	bezel = max(10, round(width * 0.018))
	chin = max(22, round(width * 0.038))
	radius = max(16, round(width * 0.028))
	screen_w = lid_w - bezel * 2
	screen_h = round(screen_w * 10 / 16)
	lid_h = bezel + screen_h + chin
	base_h = max(14, round(width * 0.028))
	base_overhang = max(18, round(width * 0.045))
	total_w = lid_w + base_overhang * 2
	total_h = lid_h + base_h
	device = Image.new("RGBA", (total_w, total_h), (0, 0, 0, 0))
	draw = ImageDraw.Draw(device)

	lid_x = base_overhang
	draw.rounded_rectangle((lid_x, 0, lid_x + lid_w - 1, lid_h - 1), radius=radius, fill=(18, 18, 20, 255))
	# Inner lip
	draw.rounded_rectangle(
		(lid_x + 2, 2, lid_x + lid_w - 3, lid_h - 3),
		radius=max(12, radius - 2),
		outline=(42, 42, 46, 255),
		width=2,
	)

	fitted = cover(screen, (screen_w, screen_h)).convert("RGBA")
	paste_rounded(device, fitted, (lid_x + bezel, bezel), max(4, radius // 4))

	# Camera
	cam_r = max(2, round(width * 0.0045))
	cx = lid_x + lid_w // 2
	cy = max(5, bezel // 2)
	draw.ellipse((cx - cam_r, cy - cam_r, cx + cam_r, cy + cam_r), fill=(8, 8, 10, 255))

	label = "MacBook Air"
	fnt = font(max(11, round(width * 0.018)))
	bbox = draw.textbbox((0, 0), label, font=fnt)
	tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
	draw.text(
		(lid_x + (lid_w - tw) / 2, bezel + screen_h + (chin - th) / 2 - 1),
		label,
		font=fnt,
		fill=(168, 170, 176, 255),
	)

	# Silver base
	base_y = lid_h - 2
	draw.rounded_rectangle(
		(0, base_y, total_w - 1, total_h - 1),
		radius=max(6, base_h // 2),
		fill=(196, 198, 202, 255),
	)
	draw.rectangle((0, base_y, total_w - 1, base_y + 3), fill=(168, 170, 176, 255))
	notch_w = max(36, round(width * 0.08))
	nx = (total_w - notch_w) // 2
	draw.rounded_rectangle(
		(nx, total_h - max(5, base_h // 3), nx + notch_w, total_h - 1),
		radius=3,
		fill=(150, 152, 158, 255),
	)
	return device


def draw_ipad(screen: Image.Image, width: int, landscape: bool = True) -> Image.Image:
	bezel = max(14, round(width * 0.028))
	radius = max(22, round(width * 0.045))
	if landscape:
		screen_w = width - bezel * 2
		screen_h = round(screen_w * 3 / 4)
	else:
		screen_h = width - bezel * 2
		screen_w = round(screen_h * 3 / 4)
		width = screen_w + bezel * 2
	height = screen_h + bezel * 2
	device = Image.new("RGBA", (width, height), (0, 0, 0, 0))
	draw = ImageDraw.Draw(device)
	draw.rounded_rectangle((0, 0, width - 1, height - 1), radius=radius, fill=(22, 22, 24, 255))
	draw.rounded_rectangle((2, 2, width - 3, height - 3), radius=radius - 2, outline=(58, 58, 62, 255), width=2)
	fitted = cover(screen, (screen_w, screen_h)).convert("RGBA")
	paste_rounded(device, fitted, (bezel, bezel), max(8, radius // 3))
	cam_r = max(3, round(width * 0.006))
	if landscape:
		cx, cy = bezel // 2, height // 2
	else:
		cx, cy = width // 2, bezel // 2
	draw.ellipse((cx - cam_r, cy - cam_r, cx + cam_r, cy + cam_r), fill=(6, 6, 8, 255))
	return device


PHONE_SCREEN_RATIO = 9 / 19.5  # width / height, modern iPhone display


def fit_phone_screen(screen: Image.Image, size: tuple[int, int]) -> Image.Image:
	"""Scale uniformly and crop from the top. Never stretch the screenshot."""
	tw, th = size
	scale = max(tw / screen.width, th / screen.height)
	nw, nh = max(1, round(screen.width * scale)), max(1, round(screen.height * scale))
	resized = screen.resize((nw, nh), Image.Resampling.LANCZOS)
	left = max(0, (nw - tw) // 2)
	top = 0
	return resized.crop((left, top, left + tw, top + th))


def draw_iphone(screen: Image.Image, height: int) -> Image.Image:
	bezel = max(10, round(height * 0.018))
	radius = max(28, round(height * 0.08))
	screen_h = height - bezel * 2
	screen_w = max(1, round(screen_h * PHONE_SCREEN_RATIO))
	width = screen_w + bezel * 2
	device = Image.new("RGBA", (width, height), (0, 0, 0, 0))
	draw = ImageDraw.Draw(device)
	draw.rounded_rectangle((0, 0, width - 1, height - 1), radius=radius, fill=(16, 16, 18, 255))
	draw.rounded_rectangle((2, 2, width - 3, height - 3), radius=radius - 2, outline=(70, 72, 78, 255), width=2)
	fitted = fit_phone_screen(screen, (screen_w, screen_h)).convert("RGBA")
	paste_rounded(device, fitted, (bezel, bezel), max(18, radius - 10))
	island_w = max(42, round(width * 0.34))
	island_h = max(12, round(height * 0.028))
	ix = (width - island_w) // 2
	iy = bezel + max(8, round(height * 0.016))
	draw.rounded_rectangle((ix, iy, ix + island_w, iy + island_h), radius=island_h // 2, fill=(6, 6, 8, 255))
	return device


def new_canvas() -> Image.Image:
	return Image.new("RGBA", CANVAS, SURFACE)


def compose_laptop(desktop: Image.Image) -> Image.Image:
	canvas = new_canvas()
	device = draw_macbook(desktop, 980)
	x = (CANVAS[0] - device.width) // 2
	y = (CANVAS[1] - device.height) // 2 + 8
	drop_shadow(canvas, (x, y, x + device.width, y + device.height), 24)
	canvas.alpha_composite(device, (x, y))
	return canvas


def compose_tablet(tablet: Image.Image) -> Image.Image:
	canvas = new_canvas()
	device = draw_ipad(tablet, 860, landscape=True)
	x = (CANVAS[0] - device.width) // 2
	y = (CANVAS[1] - device.height) // 2
	drop_shadow(canvas, (x, y, x + device.width, y + device.height), 28)
	canvas.alpha_composite(device, (x, y))
	return canvas


def compose_phone(mobile: Image.Image) -> Image.Image:
	canvas = new_canvas()
	device = draw_iphone(mobile, 820)
	x = (CANVAS[0] - device.width) // 2
	y = (CANVAS[1] - device.height) // 2
	drop_shadow(canvas, (x, y, x + device.width, y + device.height), 36)
	canvas.alpha_composite(device, (x, y))
	return canvas


def compose_mixed(desktop: Image.Image, tablet: Image.Image, mobile: Image.Image) -> Image.Image:
	canvas = new_canvas()
	ipad = draw_ipad(tablet, 520, landscape=True)
	laptop = draw_macbook(desktop, 700)
	phone = draw_iphone(mobile, 640)

	ipad_xy = (CANVAS[0] - ipad.width - 36, 48)
	laptop_xy = (28, CANVAS[1] - laptop.height - 70)
	phone_xy = (CANVAS[0] - phone.width - 48, CANVAS[1] - phone.height - 28)

	drop_shadow(canvas, (ipad_xy[0], ipad_xy[1], ipad_xy[0] + ipad.width, ipad_xy[1] + ipad.height), 24, blur=22, opacity=58)
	canvas.alpha_composite(ipad, ipad_xy)
	drop_shadow(canvas, (laptop_xy[0], laptop_xy[1], laptop_xy[0] + laptop.width, laptop_xy[1] + laptop.height), 22)
	canvas.alpha_composite(laptop, laptop_xy)
	drop_shadow(canvas, (phone_xy[0], phone_xy[1], phone_xy[0] + phone.width, phone_xy[1] + phone.height), 32, blur=20)
	canvas.alpha_composite(phone, phone_xy)
	return canvas


def save_webp(im: Image.Image, path: Path) -> None:
	path.parent.mkdir(parents=True, exist_ok=True)
	im.convert("RGB").save(path, "WEBP", quality=84, method=6)


def sources(key: str) -> tuple[Image.Image, Image.Image, Image.Image]:
	desktop = load_rgb(MOCKUPS / f"{key}-website-home.webp")
	tablet_land = MOCKUPS / f"{key}-website-home-tablet-land.webp"
	tablet = load_rgb(tablet_land if tablet_land.exists() else MOCKUPS / f"{key}-website-home.webp")
	phone_shot = MOCKUPS / f"{key}-website-home-phone.webp"
	mobile = load_rgb(phone_shot if phone_shot.exists() else MOCKUPS / f"{key}-website-home-mobile.webp")
	return desktop, tablet, mobile


def render_key(key: str, kind: str) -> Path:
	desktop, tablet, mobile = sources(key)
	if kind == "laptop":
		im = compose_laptop(desktop)
	elif kind == "tablet":
		im = compose_tablet(tablet)
	elif kind == "phone":
		im = compose_phone(mobile)
	elif kind == "mixed":
		im = compose_mixed(desktop, tablet, mobile)
	else:
		raise ValueError(kind)
	path = OUT / f"{key}-{kind}.webp"
	save_webp(im, path)
	return path


def main() -> None:
	import sys

	kinds = {
		"electricians": "mixed",
		"pubs": "phone",
		"landscapers": "tablet",
		"roofers": "laptop",
		"builders": "tablet",
		"carpenters": "phone",
		"painters": "laptop",
		"locksmiths": "phone",
		"pest-control": "tablet",
		"cleaners": "phone",
		"window-cleaners": "laptop",
		"removals": "mixed",
		"heating-engineers": "phone",
		"kitchen-fitters": "laptop",
		"bathroom-fitters": "tablet",
		"tree-surgeons": "mixed",
		"driveways": "phone",
		"solar": "tablet",
		"dentists": "phone",
		"physiotherapists": "laptop",
		"hair-salons": "tablet",
		"beauty-salons": "phone",
		"restaurants": "mixed",
		"accountants": "tablet",
		"solicitors": "phone",
		"driving-instructors": "laptop",
		"estate-agents": "tablet",
		"dog-groomers": "mixed",
	}
	only = sys.argv[1:]
	for key in KEYS:
		kind = kinds[key]
		if only and key not in only and kind not in only:
			continue
		path = render_key(key, kind)
		print(f"{key:22} {kind:7} {path.name} {path.stat().st_size}")


if __name__ == "__main__":
	main()
