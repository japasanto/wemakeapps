#!/usr/bin/env python3
"""Add content hashes to local CSS and JavaScript URLs in HTML files."""

from __future__ import annotations

import hashlib
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
ASSET_URL = re.compile(
    r'(?P<prefix>(?:href|src)=["\'])(?P<path>assets/(?:css|js)/[^?"\']+)'
    r'(?:\?v=[^"\']*)?(?P<suffix>["\'])'
)


def versioned_url(match: re.Match[str]) -> str:
    relative_path = match.group("path")
    asset_path = ROOT / relative_path
    if not asset_path.is_file():
        raise FileNotFoundError(f"Referenced asset does not exist: {relative_path}")

    digest = hashlib.sha256(asset_path.read_bytes()).hexdigest()[:12]
    return f'{match.group("prefix")}{relative_path}?v={digest}{match.group("suffix")}'


def main() -> int:
    changed = []
    for html_path in sorted(ROOT.glob("*.html")):
        original = html_path.read_text(encoding="utf-8")
        updated = ASSET_URL.sub(versioned_url, original)
        if updated != original:
            html_path.write_text(updated, encoding="utf-8")
            changed.append(html_path.name)

    if changed:
        print("Updated asset versions in: " + ", ".join(changed))
    else:
        print("Asset versions are already up to date.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
