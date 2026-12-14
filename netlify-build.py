#!/usr/bin/env python3
"""Build the Netlify copy of the HTAB site from this branch.

GitHub Pages serves this repo under /tabgo/, so index.html, the route shells
and the JS bundle all carry /tabgo/ paths. Netlify serves the site from the
domain root, so this script copies the site into dist/ and rewrites those
prefixes to root paths. Nothing in the branch itself is modified.

Netlify settings: build command `python3 netlify-build.py`, publish directory `dist`.
"""
import os
import re
import shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "dist")

FILES = [
    "index.html", "404.html", "privacy.html", "terms.html", "oauth-callback.html",
    "icon.png", "apple-touch-icon.png", "favicon-32.png", "favicon.ico",
    ".nojekyll", "_redirects",
]
DIRS = ["assets", "news"]


def reset():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)


def copy_files():
    for name in FILES:
        src = os.path.join(ROOT, name)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(OUT, name))
    for name in DIRS:
        src = os.path.join(ROOT, name)
        if os.path.isdir(src):
            shutil.copytree(src, os.path.join(OUT, name))


def rewrite_html(path):
    with open(path, encoding="utf-8") as fh:
        html = fh.read()
    html = html.replace('"/tabgo/', '"/').replace("'/tabgo/", "'/")
    html = html.replace("url=/tabgo/", "url=/")
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(html)


def rewrite_bundle(path):
    with open(path, encoding="utf-8") as fh:
        js = fh.read()
    # Only the backtick route table and the path matcher use /tabgo/; the
    # github.com release URLs must keep theirs.
    js = re.sub(r"`/tabgo(/?[a-z-]*)`", lambda m: "`/" + m.group(1).lstrip("/") + "`", js)
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(js)


def rewrite_tree(path):
    for name in sorted(os.listdir(path)):
        full = os.path.join(path, name)
        if os.path.isdir(full):
            rewrite_tree(full)
        elif name.endswith(".html"):
            rewrite_html(full)
        elif name.endswith(".js"):
            rewrite_bundle(full)


def main():
    reset()
    copy_files()
    rewrite_tree(OUT)
    if not os.path.exists(os.path.join(OUT, "_redirects")):
        with open(os.path.join(OUT, "_redirects"), "w", encoding="utf-8") as fh:
            fh.write("/*    /index.html   200\n")
    leftover = []
    for base, _dirs, names in os.walk(OUT):
        for name in names:
            if not name.endswith((".html", ".js", ".css")):
                continue
            full = os.path.join(base, name)
            with open(full, encoding="utf-8", errors="ignore") as fh:
                text = fh.read()
            for hit in re.findall(r'["\'`(=]/tabgo/[^"\'`)\s]{0,40}', text):
                leftover.append(full + ": " + hit)
    if leftover:
        print("ERROR: /tabgo/ paths still present:")
        for line in leftover:
            print("  " + line)
        raise SystemExit(1)
    print("built", OUT)


main()
