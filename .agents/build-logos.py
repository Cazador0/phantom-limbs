#!/usr/bin/env python3
"""Generate Deep Studio website logos, OG share card, and icon derivatives from approved Brand Asset Library masters."""

import argparse
import os
from pathlib import Path
import shutil
import struct
import sys
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG_OUT = ROOT / "assets/img"
ICONS_OUT = IMG_OUT / "icons"
DEFAULT_SRC = Path(os.environ.get("PHANTOM_LIMBS_LIBRARY_DIR", "/home/antigravity/PHANTOM LIMBS — Brand Asset Library"))

RADIAL_INK_RGB = (27, 21, 33, 255)  # #1B1521

MASTER_2218 = Path("01 — Logos & Brand Marks/02 — Primary Full-Color Logos/PL_Logo_PrimaryDeepStudio_FullColor_2218px_v01.png")
WEB_1109_PNG = Path("04 — Marketing Templates/Website Graphics/PL_WebLogo_PrimaryDeepStudio_FullColor_1109px_v01.png")
WEB_1109_WEBP = Path("04 — Marketing Templates/Website Graphics/PL_WebLogo_PrimaryDeepStudio_FullColor_1109px_v01.webp")
WEB_640_WEBP = Path("04 — Marketing Templates/Website Graphics/PL_WebLogo_PrimaryDeepStudio_FullColor_640px_v01.webp")
WEB_240_WEBP = Path("04 — Marketing Templates/Website Graphics/PL_WebLogo_PrimaryDeepStudio_FullColor_240px_v01.webp")
OG_JPG = Path("04 — Marketing Templates/Website Graphics/PL_Graphic_WebsiteOG_PrimaryDeepStudio_1200x630_v01.jpg")
SOCIAL_PROFILE_1080 = Path("01 — Logos & Brand Marks/07 — Social Media Profile Logos/PL_Logo_SocialProfile_PrimaryDeepStudioOnRadialInk_1080x1080_v01.png")
FAVICON_MULTI_ICO = Path("01 — Logos & Brand Marks/06 — Monograms & Brand Icons/PL_Icon_Favicon_InkWarmWhite_Multi_v01.ico")
FAVICON_32_PNG = Path("01 — Logos & Brand Marks/06 — Monograms & Brand Icons/PL_Icon_Favicon_InkWarmWhite_32x32_v01.png")


def require_file(path: Path) -> Path:
    if not path.is_file():
        sys.exit(f"Missing source asset: {path}")
    return path


def load_exact_rgba(path: Path, expected_size: tuple[int, int]) -> Image.Image:
    require_file(path)
    with Image.open(path) as raw:
        if raw.size != expected_size:
            sys.exit(f"{path.name} is {raw.size[0]}x{raw.size[1]}; expected {expected_size[0]}x{expected_size[1]}")
        return raw.convert("RGBA")


def clamp_lanczos_ringing(im: Image.Image) -> Image.Image:
    """Zero nearly invisible alpha<=5 Lanczos ringing pixels and return metadata-free RGBA image."""
    rgba = im.convert("RGBA")
    raw = bytearray(rgba.tobytes())
    for i in range(0, len(raw), 4):
        if raw[i + 3] <= 5:
            raw[i] = 0
            raw[i + 1] = 0
            raw[i + 2] = 0
            raw[i + 3] = 0
    return Image.frombytes("RGBA", rgba.size, bytes(raw))


def count_bright_fringe(im: Image.Image) -> int:
    """Count bright white semi-transparent halo pixels (0 < a < 180 and R,G,B > 180)."""
    rgba = im.convert("RGBA")
    raw = rgba.tobytes()
    return sum(
        1
        for i in range(0, len(raw), 4)
        if 0 < raw[i + 3] < 180 and raw[i] > 180 and raw[i + 1] > 180 and raw[i + 2] > 180
    )


def flatten_on_radial_ink(im: Image.Image, size: tuple[int, int]) -> Image.Image:
    """Composite onto Radial Ink (#1B1521), convert to opaque RGB (no metadata), and Lanczos resize."""
    rgba = im.convert("RGBA")
    bg = Image.new("RGBA", rgba.size, RADIAL_INK_RGB)
    composited = Image.alpha_composite(bg, rgba).convert("RGB")
    resized = composited.resize(size, resample=Image.Resampling.LANCZOS)
    clean = Image.new("RGB", size)
    clean.paste(resized)
    return clean


def verify_ico_sizes(path: Path, required: list[tuple[int, int]]) -> list[tuple[int, int]]:
    data = require_file(path).read_bytes()
    if len(data) < 6:
        sys.exit(f"{path.name}: ICO header too short")
    reserved, ico_type, count = struct.unpack("<HHH", data[:6])
    if reserved != 0 or ico_type != 1 or count < 1 or len(data) < 6 + count * 16:
        sys.exit(f"{path.name}: invalid ICO header (reserved={reserved}, type={ico_type}, count={count})")
    found: list[tuple[int, int]] = []
    for idx in range(count):
        off = 6 + idx * 16
        w_byte, h_byte = data[off], data[off + 1]
        bytes_in_res, img_offset = struct.unpack("<II", data[off + 8 : off + 16])
        if bytes_in_res <= 0 or img_offset + bytes_in_res > len(data):
            sys.exit(f"{path.name}: corrupt ICO directory entry {idx}")
        found.append((w_byte or 256, h_byte or 256))
    for req in required:
        if req not in found:
            sys.exit(f"{path.name}: missing ICO size {req[0]}x{req[1]} (found {found})")
    return found


def report(out_path: Path, note: str) -> None:
    print(f"Built {out_path.relative_to(ROOT)} ({out_path.stat().st_size:,} B) — {note}")


def build(src_dir: Path, lossless_webp: bool = False, ink_warm_white_favicons: bool = False) -> None:
    if not src_dir.is_dir():
        sys.exit(f"Brand Asset Library directory not found: {src_dir}")

    IMG_OUT.mkdir(parents=True, exist_ok=True)
    ICONS_OUT.mkdir(parents=True, exist_ok=True)

    master_2218 = load_exact_rgba(src_dir / MASTER_2218, (2218, 1520))
    web_1109 = load_exact_rgba(src_dir / WEB_1109_PNG, (1109, 760))
    social_1080 = load_exact_rgba(src_dir / SOCIAL_PROFILE_1080, (1080, 1080))

    # 1. assets/img/logo.png (1109x760 RGBA PNG, clean EXIF/metadata stripped, 0 white fringe)
    clean_1109 = clamp_lanczos_ringing(web_1109)
    fringe_1109 = count_bright_fringe(clean_1109)
    if fringe_1109 != 0:
        sys.exit(f"Unexpected bright white fringe on logo.png: {fringe_1109}")
    logo_png_out = IMG_OUT / "logo.png"
    clean_1109.save(logo_png_out, format="PNG", optimize=True)
    report(logo_png_out, f"1109x760 RGBA PNG (fringe={fringe_1109})")

    # 2-4. assets/img/logo-{1109,640,240}.webp
    if lossless_webp:
        for src_rel, out_name in [
            (WEB_1109_WEBP, "logo-1109.webp"),
            (WEB_640_WEBP, "logo-640.webp"),
            (WEB_240_WEBP, "logo-240.webp"),
        ]:
            src_file = require_file(src_dir / src_rel)
            out_file = IMG_OUT / out_name
            shutil.copyfile(src_file, out_file)
            report(out_file, f"verbatim lossless WebP copy from {src_rel.name}")
    else:
        webp_1109_out = IMG_OUT / "logo-1109.webp"
        clean_1109.save(webp_1109_out, format="WEBP", quality=90, alpha_quality=100, method=6)
        report(webp_1109_out, "1109x760 VP8X WebP (q=90, alpha_q=100, fringe=0)")

        for target_size, out_name in [((640, 439), "logo-640.webp"), ((240, 164), "logo-240.webp")]:
            scaled = clamp_lanczos_ringing(master_2218.resize(target_size, resample=Image.Resampling.LANCZOS))
            fringe = count_bright_fringe(scaled)
            if fringe != 0:
                sys.exit(f"Unexpected bright white fringe on {out_name}: {fringe}")
            out_file = IMG_OUT / out_name
            scaled.save(out_file, format="WEBP", quality=90, alpha_quality=100, method=6)
            report(out_file, f"{target_size[0]}x{target_size[1]} VP8X WebP (q=90, alpha_q=100, fringe={fringe})")

    # 5. assets/img/og.jpg (1200x630 RGB JPEG verbatim copy)
    og_src = require_file(src_dir / OG_JPG)
    with Image.open(og_src) as og_im:
        if og_im.size != (1200, 630) or og_im.mode != "RGB":
            sys.exit(f"{og_src.name} is {og_im.size} {og_im.mode}; expected 1200x630 RGB")
    og_out = IMG_OUT / "og.jpg"
    shutil.copyfile(og_src, og_out)
    report(og_out, "1200x630 RGB JPEG verbatim copy")

    # 6-8. Home-screen & PWA badge icons (apple-touch-icon, icon-192, icon-512)
    for target_size, out_name in [
        ((180, 180), "apple-touch-icon.png"),
        ((192, 192), "icon-192.png"),
        ((512, 512), "icon-512.png"),
    ]:
        icon_rgb = flatten_on_radial_ink(social_1080, target_size)
        out_file = ICONS_OUT / out_name
        icon_rgb.save(out_file, format="PNG", optimize=True)
        report(out_file, f"{target_size[0]}x{target_size[1]} RGB PNG on #1B1521")

    # 9. assets/img/icons/icon.png (192x192 RGBA transparent icon: 192x132 centered at y=30)
    icon_fg = clamp_lanczos_ringing(master_2218.resize((192, 132), resample=Image.Resampling.LANCZOS))
    icon_canvas = Image.new("RGBA", (192, 192), (0, 0, 0, 0))
    icon_canvas.paste(icon_fg, (0, 30))
    icon_fringe = count_bright_fringe(icon_canvas)
    if icon_fringe > 10:
        sys.exit(f"Bright white fringe on icon.png exceeded threshold: {icon_fringe} > 10")
    icon_192_out = ICONS_OUT / "icon.png"
    icon_canvas.save(icon_192_out, format="PNG", optimize=True)
    report(icon_192_out, f"192x192 RGBA PNG (192x132 centered y=30, fringe={icon_fringe})")

    # 10-11. Browser tab favicons (favicon.ico & favicon-32.png)
    favicon_ico_out = ROOT / "favicon.ico"
    favicon_32_out = ICONS_OUT / "favicon-32.png"
    if ink_warm_white_favicons:
        ico_src = src_dir / FAVICON_MULTI_ICO
        sizes = verify_ico_sizes(ico_src, [(16, 16), (32, 32), (48, 48)])
        shutil.copyfile(ico_src, favicon_ico_out)
        report(favicon_ico_out, f"InkWarmWhite multi-ICO {sizes} verbatim copy")

        fav32_src = require_file(src_dir / FAVICON_32_PNG)
        with Image.open(fav32_src) as f32_im:
            if f32_im.size != (32, 32):
                sys.exit(f"{fav32_src.name} is {f32_im.size}; expected 32x32")
        shutil.copyfile(fav32_src, favicon_32_out)
        report(favicon_32_out, "32x32 InkWarmWhite PNG verbatim copy")
    else:
        fav_32 = clamp_lanczos_ringing(master_2218.resize((32, 22), resample=Image.Resampling.LANCZOS))
        c32 = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        c32.paste(fav_32, (0, 5))
        fav32_fringe = count_bright_fringe(c32)
        if fav32_fringe > 10:
            sys.exit(f"Bright white fringe on favicon-32.png exceeded threshold: {fav32_fringe} > 10")
        c32.save(favicon_32_out, format="PNG", optimize=True)
        report(favicon_32_out, f"32x32 RGBA full-color Deep Studio PNG (fringe={fav32_fringe})")

        # Save largest frame first with explicit sizes= so Pillow encodes all 3 ICO entries.
        frames_desc = []
        for s in (48, 32, 16):
            h = round(s * 1520 / 2218)
            y_off = (s - h) // 2
            fg = clamp_lanczos_ringing(master_2218.resize((s, h), resample=Image.Resampling.LANCZOS))
            fr = Image.new("RGBA", (s, s), (0, 0, 0, 0))
            fr.paste(fg, (0, y_off))
            frames_desc.append(fr)
        frames_desc[0].save(
            favicon_ico_out,
            format="ICO",
            append_images=frames_desc[1:],
            sizes=[(16, 16), (32, 32), (48, 48)],
        )
        ico_sizes = verify_ico_sizes(favicon_ico_out, [(16, 16), (32, 32), (48, 48)])
        report(favicon_ico_out, f"multi-ICO {ico_sizes} full-color Deep Studio")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--src", type=Path, default=DEFAULT_SRC, help="Path to PHANTOM LIMBS — Brand Asset Library")
    parser.add_argument("--lossless-webp", action="store_true", help="Copy lossless VP8L WebPs from Brand Asset Library instead of VP8X q=90")
    parser.add_argument("--ink-warm-white-favicons", action="store_true", help="Use monochrome InkWarmWhite favicons instead of full-color PrimaryDeepStudio transparent favicons")
    args = parser.parse_args()
    build(args.src.expanduser().resolve(), lossless_webp=args.lossless_webp, ink_warm_white_favicons=args.ink_warm_white_favicons)


if __name__ == "__main__":
    main()
