#!/usr/bin/env python3
"""Check draft-only observation regions against the exact image review ZIP.
No image is approved, no input file is modified, no network is used.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import zipfile

PART_COUNTS = {f"appliance-{k}": 5 for k in ("dryer", "fridge", "rice-cooker", "fan", "vacuum", "washer",
                                             "microwave", "aircon", "tv", "kettle", "led-lamp", "ev")}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def validate(archive, review):
    with zipfile.ZipFile(archive) as z:
        require(len(z.namelist()) == len(set(z.namelist())), "Duplicate archive paths")
        require(z.getinfo("manifest.json").file_size <= 1_000_000, "Manifest too large")
        manifest = json.loads(z.read("manifest.json"))
        require(isinstance(manifest, list) and 1 <= len(manifest) <= 6, "Invalid manifest")
        assets = {}
        for a in manifest:
            key = a["id"]
            require(key in PART_COUNTS and key not in assets, "Unknown or duplicate appliance")
            require(a["kind"] == "cutaway" and a["review"] == "draft", "Only draft cutaways are accepted")
            require(type(a["revision"]) is int and 1 <= a["revision"] <= 999, "Invalid revision")
            path = f"assets/book/{key}-cutaway-r{a['revision']}.webp"
            require(a["path"] == "./" + path, "Invalid image path")
            require(0 < z.getinfo(path).file_size <= 1_500_000, "Invalid image size")
            image = z.read(path)
            require(len(image) == a["bytes"] and hashlib.sha256(image).hexdigest() == a["sha256"], "Image metadata mismatch")
            assets[key] = a
    require(isinstance(review, dict) and review.get("schemaVersion") == 1 and review.get("kind") == "denki-draft-region-review" and review.get("review") == "draft", "Not a draft region review")
    rows = review.get("entries")
    require(isinstance(rows, list) and len(rows) == len(assets), "Review does not cover the exact image set")
    seen = set()
    total = 0
    for row in rows:
        require(isinstance(row, dict), "Invalid row")
        key = row["id"]
        require(key in assets and key not in seen, "Unknown or duplicate review ID")
        seen.add(key)
        a = assets[key]
        require(type(row["revision"]) is int and row["revision"] == a["revision"] and row["sha256"] == a["sha256"], key + ": stale image revision or hash")
        require(isinstance(row["note"], str) and len(row["note"]) <= 4000, "Invalid note")
        regions = row["regions"]
        require(isinstance(regions, list) and len(regions) <= PART_COUNTS[key], "Too many regions")
        parts = set()
        for r in regions:
            require(isinstance(r, dict), "Invalid region")
            part = r["part"]
            require(type(part) is int and 0 <= part < PART_COUNTS[key] and part not in parts, "Invalid or duplicate part index")
            parts.add(part)
            require(all(type(r[k]) in (int, float) and math.isfinite(r[k]) and 0 <= r[k] <= 1 for k in ("x", "y")), "Invalid image coordinate")
            require(type(r["zoom"]) in (int, float) and r["zoom"] in (1.5, 2, 3), "Invalid zoom")
            total += 1
    return len(rows), total


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("review", type=Path, nargs="?", help="Exported JSON. Omit to check region-candidates.json inside the ZIP.")
    args = parser.parse_args()
    if args.review:
        require(args.review.stat().st_size <= 100_000, "Review too large")
        data = json.loads(args.review.read_text(encoding="utf-8"))
    else:
        with zipfile.ZipFile(args.archive) as z:
            require(z.getinfo("region-candidates.json").file_size <= 100_000, "Review too large")
            data = json.loads(z.read("region-candidates.json"))
    images, regions = validate(args.archive, data)
    print(f"Verified {images} draft images, {regions} candidate regions. Approval unchanged.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, zipfile.BadZipFile) as e:
        raise SystemExit(f"Validation failed: {e}")
