#!/usr/bin/env python3
"""Generate the 1200x630 OGP image with a real Japanese sans-serif font."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "ogp.png"

FONT_CANDIDATES_BOLD = [
    "/tmp/osewa-fonts/MPLUSRounded1c-ExtraBold.ttf",
    "/usr/share/fonts/truetype/mplus/MPLUSRounded1c-ExtraBold.ttf",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf",
]
FONT_CANDIDATES_REGULAR = [
    "/tmp/osewa-fonts/MPLUSRounded1c-Bold.ttf",
    "/usr/share/fonts/truetype/mplus/MPLUSRounded1c-Bold.ttf",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf",
]


def first_existing(paths: list[str]) -> str:
    for path in paths:
        if Path(path).exists():
            return path
    raise FileNotFoundError("No Japanese sans-serif font found for OGP generation")


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, size, index=0)
    except OSError:
        return ImageFont.truetype(path, size)


def lerp(a: int, b: int, t: float) -> int:
    return int(a + (b - a) * t)


def mix(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    return (lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t))


def paint_background(image: Image.Image) -> None:
    width, height = image.size
    pixels = image.load()
    top_left = (186, 220, 255)
    top_right = (232, 204, 255)
    bottom_left = (255, 236, 214)
    bottom_right = (214, 232, 255)
    for y in range(height):
        ty = y / (height - 1)
        left = mix(top_left, bottom_left, ty)
        right = mix(top_right, bottom_right, ty)
        for x in range(width):
            tx = x / (width - 1)
            pixels[x, y] = mix(left, right, tx)


def rounded_shadow(
    base: Image.Image,
    box: tuple[int, int, int, int],
    radius: int,
    color: tuple[int, int, int, int],
    blur: int,
    offset: tuple[int, int],
) -> None:
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    x0, y0, x1, y1 = box
    dx, dy = offset
    draw.rounded_rectangle((x0 + dx, y0 + dy, x1 + dx, y1 + dy), radius=radius, fill=color)
    overlay = overlay.filter(ImageFilter.GaussianBlur(blur))
    base.alpha_composite(overlay)


def main() -> None:
    width, height = 1200, 630
    image = Image.new("RGB", (width, height), "#eef4ff")
    paint_background(image)
    canvas = image.convert("RGBA")

    rounded_shadow(canvas, (54, 42, 1146, 588), 36, (79, 70, 229, 55), 22, (0, 14))

    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle((54, 42, 1146, 588), radius=36, fill="#ffffff")

    bold_path = first_existing(FONT_CANDIDATES_BOLD)
    regular_path = first_existing(FONT_CANDIDATES_REGULAR)
    badge_font = font(bold_path, 28)
    title_font = font(bold_path, 52)
    subtitle_font = font(regular_path, 24)
    meta_font = font(regular_path, 22)
    chip_font = font(bold_path, 22)

    badge = "生涯お世話計算機"
    badge_bbox = draw.textbbox((0, 0), badge, font=badge_font)
    badge_w = badge_bbox[2] - badge_bbox[0]
    badge_h = badge_bbox[3] - badge_bbox[1]
    badge_x, badge_y = 96, 78
    pad_x, pad_y = 18, 10
    draw.rounded_rectangle(
        (
            badge_x,
            badge_y,
            badge_x + badge_w + pad_x * 2,
            badge_y + badge_h + pad_y * 2 + 4,
        ),
        radius=999,
        fill="#4f46e5",
    )
    draw.text((badge_x + pad_x, badge_y + pad_y - 2), badge, font=badge_font, fill="#ffffff")

    y = 156
    title_lines = [
        ("あなたは一体何回", "#1b2140"),
        ("「いつもお世話になっております。」", "#4f46e5"),
        ("を送るのだろうか。", "#1b2140"),
    ]
    for line, color in title_lines:
        draw.text((96, y), line, font=title_font, fill=color)
        y += 70

    y += 8
    subtitle_lines = [
        "人生で送信するビジネス挨拶の回数・文字数・失われる時間を可視化する",
        "「生涯お世話計算機」",
    ]
    for line in subtitle_lines:
        draw.text((96, y), line, font=subtitle_font, fill="#5d6788")
        y += 36

    chips = [
        (96, "#eef2ff", "#4338ca", "回数"),
        (214, "#ecfeff", "#0e7490", "文字数"),
        (356, "#fff7ed", "#c2410c", "時間"),
        (474, "#f5f3ff", "#6d28d9", "診断"),
    ]
    chip_y = 478
    for x, bg, fg, label in chips:
        bbox = draw.textbbox((0, 0), label, font=chip_font)
        w = bbox[2] - bbox[0]
        draw.rounded_rectangle((x, chip_y, x + w + 36, chip_y + 42), radius=999, fill=bg)
        draw.text((x + 18, chip_y + 8), label, font=chip_font, fill=fg)

    draw.text((760, 488), "dum-eu.github.io/osewa-counter", font=meta_font, fill="#5d6788")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(OUT, "PNG", optimize=True)
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
