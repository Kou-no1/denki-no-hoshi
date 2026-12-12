#!/usr/bin/env python3
"""Build and verify a deterministic, allowlisted distribution. No deploy or network."""
import argparse
import hashlib
import json
import re
import struct
import subprocess
import zipfile
from html.parser import HTMLParser
from pathlib import Path

SCRIPTS = (
    "circuit.js", "lessons.js", "experiments.js", "learning-nav.js",
    "visual-kit.js", "comparison-lab.js", "electricity-book.js",
    "invention-lab.js", "inquiry-lab.js", "inquiry-ui.js",
    "research-lab.js", "classroom-lab.js", "release-ui.js",
    "content-finder.js", "backup.js", "app.js", "pwa.js",
)
STYLES = ("style.css", "inquiry.css")
ICONS = ("assets/icon-192.png", "assets/icon-512.png")
ILLUSTRATION = "assets/course-illustrations.png"
STATIC = ("index.html", "manifest.webmanifest", "favicon.svg", *ICONS)
ALLOWLIST = tuple(sorted((*SCRIPTS, *STYLES, *STATIC, ILLUSTRATION, "sw.js")))
MAX_TOTAL = 4 * 1024 * 1024
MAX_ZIP = 3 * 1024 * 1024


def require(ok, message):
    if not ok:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def text_file(files, name):
    return files[name].decode("utf-8")


class Entry(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.links = []
        self.main = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "script":
            require(a.get("src") and "defer" in a and "async" not in a,
                    "entry scripts must be explicit local deferred scripts")
            self.scripts.append(a["src"])
        elif tag == "link":
            self.links.append((a.get("rel"), a.get("href")))
        elif tag == "main" and a.get("id") == "app":
            self.main += 1
        require(tag not in ("iframe", "object", "embed", "base"),
                "unexpected embedded or base element in entry")


def png_size(data):
    require(data[:8] == b"\x89PNG\r\n\x1a\n" and data[12:16] == b"IHDR",
            "expected PNG header")
    return struct.unpack(">II", data[16:24])


def inspect(files):
    require(set(files) == set(ALLOWLIST), "unexpected/missing distribution file")
    require(all(isinstance(v, bytes) and v for v in files.values()), "empty file")
    require(sum(map(len, files.values())) <= MAX_TOTAL, "release exceeds 4 MiB")
    sw = text_file(files, "sw.js")
    m = re.search(r'^const VERSION="([0-9]+\.[0-9]+\.[0-9]+(?:-rc\.[0-9]+)?)";$', sw, re.M)
    require(m, "version not found")
    version = m.group(1)
    ver = lambda p: "./" + p + "?v=" + version
    html = text_file(files, "index.html")
    parser = Entry()
    parser.feed(html)
    require(parser.main == 1 and "v" + version in html, "entry version/main mismatch")
    require(parser.scripts == [ver(p) for p in SCRIPTS], "script order/version mismatch")
    require(sorted(parser.links) == sorted([
        ("icon", "./favicon.svg"), ("manifest", "./manifest.webmanifest"),
        ("apple-touch-icon", "./assets/icon-192.png"),
        *[("stylesheet", ver(p)) for p in STYLES],
    ]), "entry links/version mismatch")
    manifest = json.loads(text_file(files, "manifest.webmanifest"))
    require(all(manifest.get(k) == "./" for k in ("id", "start_url", "scope")),
            "manifest must be relocatable")
    require(manifest.get("display") == "standalone" and manifest.get("lang") == "ja",
            "manifest display/language mismatch")
    require([(x.get("src"), x.get("sizes"), x.get("type")) for x in manifest["icons"]] ==
            [("./assets/icon-192.png", "192x192", "image/png"),
             ("./assets/icon-512.png", "512x512", "image/png")], "manifest icons mismatch")
    for name, size in zip(ICONS, (192, 512)):
        require(png_size(files[name]) == (size, size), "icon dimensions: " + name)
    require(png_size(files[ILLUSTRATION]) == (1774, 887), "atlas dimensions mismatch")
    visual = text_file(files, "visual-kit.js")
    require('const source="' + ver(ILLUSTRATION) + '"' in visual, "atlas version mismatch")
    # This release has no formally approved dedicated book artwork. A later approved
    # addition must explicitly extend the release policy and tests, not silently ship.
    require(re.search(r'const reviewedBookAssetFiles=\[\];', sw), "reviewed assets need release-policy review")
    require(re.search(r'const reviewedBookAssets=\[\];', visual), "reviewed artwork needs release-policy review")
    block = re.search(r"const files=\[\s*([\s\S]*?)\n\];", sw)
    require(block, "precache list not found")
    lines = [x.strip().rstrip(",") for x in block.group(1).splitlines() if x.strip()]
    require(lines[-1] == "...reviewedBookAssetFiles", "precache contract changed")
    urls = [json.loads(x) for x in lines[:-1]]
    expected = {"./" + p for p in STATIC} | {ver(p) for p in (*SCRIPTS, *STYLES, ILLUSTRATION)}
    require(len(urls) == len(expected) and set(urls) == expected, "precache coverage/version mismatch")
    return version, sorted(urls)


def collect(root):
    files = {}
    for name in ALLOWLIST:
        p = root / name
        require(p.is_file() and not p.is_symlink() and p.resolve().is_relative_to(root.resolve()),
                "missing or unsafe source: " + name)
        files[name] = p.read_bytes()
    return files


def inventory(files):
    return [{"path": p, "bytes": len(files[p]), "sha256": sha(files[p])} for p in sorted(files)]


def build(root, out, commit):
    require(re.fullmatch(r"[0-9a-f]{40}", commit), "source commit must be an exact SHA")
    files = collect(root)
    version, urls = inspect(files)
    out.mkdir(parents=True, exist_ok=True)
    archive = out / ("denki-no-hoshi-" + version + "-web.zip")
    manifest_path = out / "release-manifest.json"
    require(not archive.exists() and not manifest_path.exists(), "output exists; use a new output folder")
    with zipfile.ZipFile(archive, "x", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in sorted(files.items()):
            info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, data, compresslevel=9)
    require(archive.stat().st_size <= MAX_ZIP, "compressed release exceeds 3 MiB")
    manifest = {
        "schemaVersion": 1, "appId": "denki-no-hoshi", "version": version,
        "sourceCommit": commit, "status": "candidate-not-deployed",
        "archive": {"name": archive.name, "bytes": archive.stat().st_size, "sha256": sha(archive.read_bytes())},
        "fileCount": len(files), "totalBytes": sum(map(len, files.values())),
        "precacheCount": len(urls), "precacheURLs": urls, "files": inventory(files),
        "dedicatedApprovedArtwork": 0,
    }
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    verify(out)
    print(json.dumps({k: manifest[k] for k in ("version", "sourceCommit", "fileCount", "totalBytes", "precacheCount", "archive")}, ensure_ascii=False))
    return manifest


def verify(out, extract=None):
    m = json.loads((out / "release-manifest.json").read_text(encoding="utf-8"))
    require(m.get("schemaVersion") == 1 and m.get("appId") == "denki-no-hoshi" and
            m.get("status") == "candidate-not-deployed" and re.fullmatch(r"[0-9a-f]{40}", m.get("sourceCommit", "")),
            "manifest metadata mismatch")
    version = m["version"]
    require(re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:-rc\.[0-9]+)?", version), "invalid version")
    name = "denki-no-hoshi-" + version + "-web.zip"
    require(m["archive"]["name"] == name, "archive name mismatch")
    archive = out / name
    require(archive.stat().st_size <= MAX_ZIP, "zip budget exceeded")
    require(m["archive"]["bytes"] == archive.stat().st_size and m["archive"]["sha256"] == sha(archive.read_bytes()), "archive digest mismatch")
    with zipfile.ZipFile(archive) as z:
        infos = z.infolist()
        names = [x.filename for x in infos]
        require(len(names) == len(ALLOWLIST) and set(names) == set(ALLOWLIST), "unexpected or duplicate ZIP member")
        require(all(not x.is_dir() and 0 < x.file_size <= MAX_TOTAL and ((x.external_attr >> 16) & 0o170000) == 0o100000 for x in infos), "unsafe ZIP member")
        require(sum(x.file_size for x in infos) <= MAX_TOTAL, "uncompressed ZIP budget exceeded")
        require(z.testzip() is None, "ZIP integrity failure")
        files = {p: z.read(p) for p in names}
    found, urls = inspect(files)
    require(found == version and m["fileCount"] == len(files) and m["totalBytes"] == sum(map(len, files.values())) and
            m["precacheCount"] == len(urls) and m["precacheURLs"] == urls and m["dedicatedApprovedArtwork"] == 0 and
            m["files"] == inventory(files), "file manifest mismatch")
    if extract is not None:
        require(not extract.exists(), "extraction destination already exists")
        extract.mkdir(parents=True)
        for p, data in files.items():
            dest = extract / p
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
    return m


def main():
    p = argparse.ArgumentParser()
    p.add_argument("mode", choices=("build", "verify"))
    p.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--extract", type=Path)
    a = p.parse_args()
    if a.mode == "build":
        require(a.extract is None, "build does not extract")
        commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=a.root, text=True).strip()
        # Do not label changed runtime files as an unchanged source commit.
        dirty = subprocess.check_output(["git", "status", "--porcelain", "--", *ALLOWLIST], cwd=a.root, text=True)
        require(not dirty.strip(), "runtime source is not a clean checkout")
        build(a.root, a.out, commit)
    else:
        m = verify(a.out, a.extract)
        print("OK: verified", m["version"], m["fileCount"], "files; no deployment performed")


if __name__ == "__main__":
    main()
