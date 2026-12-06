"""Package the playable portfolio as static files in a new or empty directory."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
from shutil import copy2

ROOT = Path(__file__).resolve().parents[1]


class GalleryLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.entries = []

    def handle_starttag(self, tag, attrs):
        href = dict(attrs).get("href", "")
        if tag == "a" and href.startswith("projects/") and href.endswith("/index.html"):
            self.entries.append(Path(href))


def build(target):
    if target.exists() and (not target.is_dir() or any(target.iterdir())):
        raise ValueError("Choose a new or empty destination directory.")
    parser = GalleryLinks()
    parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
    if not parser.entries or len(set(parser.entries)) != len(parser.entries):
        raise ValueError("Missing or repeated playable entry in the gallery.")
    files = {Path("index.html")}
    for path in (ROOT / "assets").rglob("*"):
        if path.is_file() and path.suffix in {".js", ".css", ".webp"}:
            files.add(path.relative_to(ROOT))
    for entry in parser.entries:
        parent = (ROOT / entry).parent
        for path in parent.iterdir():
            if path.is_file() and path.suffix in {".html", ".js", ".css", ".webp", ".png", ".svg"}:
                files.add(path.relative_to(ROOT))
    fonts = ROOT / "projects/alibi-pod-lupou/public/fonts"
    files.update(p.relative_to(ROOT) for p in fonts.iterdir() if p.suffix == ".woff2" or p.name == "LICENSE")
    for item in sorted(files):
        destination = target / item
        destination.parent.mkdir(exist_ok=True, parents=True)
        copy2(ROOT / item, destination)
    (target / ".nojekyll").touch()
    print(f"Packaged {len(parser.entries)} browser projects into {target}")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("destination", type=Path)
    try:
        build(cli.parse_args().destination.resolve())
    except (OSError, ValueError) as error:
        cli.exit(1, f"Gallery build failed: {error}\n")
