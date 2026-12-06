"""Check relative Markdown links and image paths, including case on Windows."""
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
LINK = re.compile(r"\[[^\]\n]*\]\(([^)\n\s]+)\)")
SKIP = {"node_modules", ".git", "test-results", "__pycache__"}


def documents(folder):
    for entry in folder.iterdir():
        if entry.name in SKIP:
            continue
        if entry.is_dir():
            yield from documents(entry)
        elif entry.suffix == ".md":
            yield entry


def exact_path(folder, relative):
    current = folder
    for part in Path(relative).as_posix().split("/"):
        if part in ("", "."):
            continue
        if part == "..":
            current = current.parent
        elif current.is_dir() and part in {entry.name for entry in current.iterdir()}:
            current = current / part
        else:
            return False
    return current.exists()


def main():
    errors = []
    for doc in sorted(documents(ROOT)):
        for line_num, line in enumerate(doc.read_text(encoding="utf-8").splitlines(), 1):
            for target in LINK.findall(line):
                link = urlsplit(target)
                if link.scheme or link.netloc or not link.path:
                    continue
                if not exact_path(doc.parent, unquote(link.path)):
                    errors.append(f"{doc.relative_to(ROOT)}:{line_num}: {target}")
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print("Relative Markdown links and image paths resolve with matching case.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
