#!/usr/bin/env python3
"""Fold src/clawd.css into t3-clawd.json.

    python3 scripts/build.py            # update t3-clawd.json
    python3 scripts/build.py --install  # ...and copy it into T3 Code's themes folder

Colors and light/dark variants live in t3-clawd.json and are left as they are;
only the "css" field is rewritten. No dependencies beyond Python 3.8+.
"""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "clawd.css"
THEME = ROOT / "t3-clawd.json"
CSS_LIMIT = 100_000
THEMES_DIR = Path(os.environ.get("T3_THEMES_DIR", Path.home() / ".t3" / "userdata" / "themes"))


def minify(css: str) -> str:
    """Drop comments and spare whitespace. Quoted strings are copied as they are."""
    out, i, n = [], 0, len(css)
    pending_space = False
    while i < n:
        c = css[i]
        if c in "\"'":
            j = i + 1
            while j < n and css[j] != c:
                j += 2 if css[j] == "\\" else 1
            if pending_space and out and out[-1] not in "{};,>(:":
                out.append(" ")
            pending_space = False
            out.append(css[i : j + 1])
            i = j + 1
            continue
        if css.startswith("/*", i):
            end = css.find("*/", i + 2)
            i = n if end < 0 else end + 2
            pending_space = True
            continue
        if c.isspace():
            pending_space = True
            i += 1
            continue
        if pending_space and out:
            prev = out[-1][-1]
            # keep a space only where it can matter (descendant combinators,
            # value lists, calc operands)
            if prev not in "{};,>(" and c not in "{};,>)!" and not (prev == ":" and out[-1] == ":"):
                out.append(" ")
        pending_space = False
        if c == "}" and out and out[-1] == ";":
            out.pop()
        out.append(c)
        i += 1
    s = "".join(out)
    # "prop: value" -> "prop:value" inside declarations is safe here because
    # selectors in this file never put a space after a colon.
    return s.replace(": ", ":").strip()


def main() -> int:
    css = minify(SRC.read_text(encoding="utf-8"))
    if len(css) > CSS_LIMIT:
        print(f"CSS is {len(css):,} chars; T3 Code allows {CSS_LIMIT:,}.", file=sys.stderr)
        return 1
    if css.count("{") != css.count("}"):
        print("Unbalanced braces in src/clawd.css.", file=sys.stderr)
        return 1

    theme = json.loads(THEME.read_text(encoding="utf-8"))
    theme["css"] = css
    text = json.dumps(theme, indent=2, ensure_ascii=False) + "\n"
    THEME.write_text(text, encoding="utf-8")
    print(f"t3-clawd.json: css {len(css):,} / {CSS_LIMIT:,} chars")

    if "--install" in sys.argv:
        THEMES_DIR.mkdir(parents=True, exist_ok=True)
        dest = THEMES_DIR / "t3-clawd.json"
        dest.write_text(text, encoding="utf-8")
        print(f"installed: {dest}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
