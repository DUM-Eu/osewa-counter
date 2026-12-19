#!/usr/bin/env python3
"""Generate the 1200x630 OGP image with a real Japanese font."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "ogp.png"

SANS = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
SANS_BOLD = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
SERIF_BOLD = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size, index=0)


def main() -> None:
    width, height = 1200, 630
    image = Image.new("RGB", (width, height), "#f4efe6")
    draw = ImageDraw.Draw(image)

    draw.rectangle((0, 0, 18, height), fill="#8d2f2a")
    draw.rounded_rectangle((56, 48, 1144, 582), radius=28, fill="#fffdf9", outline="#e3d8c8", width=2)

    eyebrow = font(SANS_BOLD, 28)
    title = font(SERIF_BOLD, 54)
    subtitle = font(SANS, 26)
    meta = font(SANS, 22)

    draw.text((96, 88), "生涯お世話計算機", font=eyebrow, fill="#8d2f2a")

    y = 148
    title_lines = [
        "あなたは一体何回",
        "「いつもお世話になっております。」",
        "を送るのだろうか。",
    ]
    for line in title_lines:
        draw.text((96, y), line, font=title, fill="#1d1914")
        y += 72

    y += 16
    subtitle_lines = [
        "人生で送信するビジネス挨拶の回数・文字数・失われる時間を可視化する",
        "「生涯お世話計算機」",
    ]
    for line in subtitle_lines:
        draw.text((96, y), line, font=subtitle, fill="#6d645a")
        y += 40

    draw.line((96, 500, 1104, 500), fill="#e3d8c8", width=2)
    draw.text((96, 522), "dum-eu.github.io/osewa-counter", font=meta, fill="#6d645a")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    image.save(OUT, "PNG", optimize=True)
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
