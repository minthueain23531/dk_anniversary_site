"""Check the album, rebuild its index, or export a new static site directory."""
import argparse
import json
from pathlib import Path
import re
import shutil

root = Path(__file__).resolve().parent
assets = """index.html app.js config.js style.css bootstrap.min.css Parisienne.ttf
OFL.txt ko.png nge.png together-final.png lovebirds.png lake.svg stars.svg together.svg""".split()
images = root / "images"
index = root / "photos.js"
prefix = "window.albumPhotos = "


def natural(path):
    return ([int(part) if part.isdigit() else part.casefold()
             for part in re.split(r"([0-9]+)", path.name)], path.name)


def collect():
    rows = []
    for year in sorted(images.iterdir()):
        if not re.fullmatch("[0-9]{4}", year.name) or not year.is_dir() or year.is_symlink():
            continue
        for photo in sorted(year.iterdir(), key=natural):
            if photo.is_symlink() or not photo.is_file() or photo.name.startswith("."):
                continue
            if photo.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}:
                rows.append(dict(year=year.name, file=photo.name))
    return rows


def render(rows):
    return prefix + json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + ";\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--update", action="store_true")
    modes.add_argument("--export", type=Path, metavar="NEW_DIRECTORY")
    args = parser.parse_args()
    names = {p.name for p in root.iterdir() if p.is_file() and not p.is_symlink()}
    missing = set(assets) - names
    if missing:
        parser.error("Missing assets: " + ", ".join(sorted(missing)))
    rows = collect()
    if args.update:
        index.write_bytes(render(rows).encode("utf-8"))
    elif args.export:
        out = args.export.resolve()
        out.mkdir(parents=True, exist_ok=False)
        for name in assets:
            shutil.copyfile(root / name, out / name)
        for row in rows:
            rel = Path("images", row["year"], row["file"])
            (out / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(root / rel, out / rel)
        (out / "photos.js").write_bytes(render(rows).encode("utf-8"))
    else:
        data = index.read_text(encoding="utf-8-sig").strip()
        if not data.startswith(prefix) or not data.endswith(";") or json.loads(data[len(prefix):-1]) != rows:
            parser.error("Album index differs. Run python3 album.py --update")
    print("OK: %d photos" % len(rows))


if __name__ == "__main__":
    main()
