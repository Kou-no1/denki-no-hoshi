#!/usr/bin/env python3
"""Validate a review ZIP and prepare approved image registration files.
Read-only by default. Never changes the repository or approves draft images.
Python 3.9+ standard library only.
"""
import argparse
import datetime
import hashlib
import json
import re
import struct
import zipfile
from pathlib import Path

LIMIT = 20_000_000
KINDS = {"exterior", "detail", "cutaway"}

def require(condition, message):
    if not condition:
        raise ValueError(message)

def webp_size(data):
    require(len(data) >= 30 and data[:4] == b"RIFF" and data[8:12] == b"WEBP", "Not a WebP")
    require(struct.unpack_from("<I", data, 4)[0] + 8 == len(data), "Wrong RIFF size")
    pos = 12
    while pos + 8 <= len(data):
        kind = data[pos:pos+4]
        n = struct.unpack_from("<I", data, pos+4)[0]
        start = pos + 8
        require(start + n <= len(data), "Truncated WebP chunk")
        b = data[start:start+n]
        if kind == b"VP8X" and n >= 10:
            return (1 + int.from_bytes(b[4:7], "little"), 1 + int.from_bytes(b[7:10], "little"))
        if kind == b"VP8L" and n >= 5 and b[0] == 0x2f:
            bits = int.from_bytes(b[1:5], "little")
            return ((bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1)
        if kind == b"VP8 " and n >= 10 and b[3:6] == b"\x9d\x01\x2a":
            return (int.from_bytes(b[6:8], "little") & 0x3fff, int.from_bytes(b[8:10], "little") & 0x3fff)
        pos = start + n + (n % 2)
    raise ValueError("Cannot identify WebP dimensions")

def exact_int(n):
    return type(n) is int

def validate_asset(m, z, names, active):
    require(isinstance(m, dict), "Invalid manifest entry")
    id, kind, rev = m.get("id"), m.get("kind"), m.get("revision")
    require(isinstance(id, str) and re.fullmatch(r"[a-z][a-z0-9-]*", id), "Bad ID")
    require(isinstance(kind, str) and kind in KINDS, id + ": bad kind")
    require(exact_int(rev) and 1 <= rev <= 999, id + ": bad revision")
    path = f"assets/book/{id}-{kind}-r{rev}.webp"
    require(m.get("path") == "./" + path, id + ": bad path")
    require((id, kind) not in active, id + ": duplicate topic/kind")
    active.add((id, kind))
    require(path in names, path + ": missing")
    info = z.getinfo(path)
    require(0 < info.file_size <= 1_500_000, path + ": size exceeds limit")
    require(exact_int(m.get("bytes")) and info.file_size == m["bytes"], path + ": wrong byte size")
    b = z.read(path)
    require(hashlib.sha256(b).hexdigest() == m.get("sha256"), path + ": wrong SHA-256")
    w,h = webp_size(b)
    require(exact_int(m.get("width")) and exact_int(m.get("height")) and (w,h)==(m["width"],m["height"]), path + ": wrong dimensions")
    require(min(w,h)>=600 and 1200<=max(w,h)<=4096, path + ": outside resolution contract")
    require(m.get("creator")=="GPT Images", id + ": bad creator")
    require(m.get("review") in {"draft","approved"}, id + ": bad review status")
    for k in ("alt","scope","reference"):
        require(isinstance(m.get(k),str) and m[k].strip() and len(m[k])<=1200, id + ": missing " + k)
    require(m["reference"].startswith("https://"), id + ": reference must use https")
    if m["review"]=="approved":
        date=m.get("reviewedAt")
        require(isinstance(date,str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}",date), id + ": missing reviewedAt")
        datetime.date.fromisoformat(date)
    if "regions" in m:
        rs=m["regions"]
        require(kind in {"cutaway","detail"} and isinstance(rs,list) and len(rs)<=20, id + ": bad regions")
        parts=set()
        for r in rs:
            require(isinstance(r,dict) and exact_int(r.get("part")) and 0<=r["part"]<=99 and r["part"] not in parts, id + ": invalid part region")
            parts.add(r["part"])
            require(all(type(r.get(k)) in (int,float) and 0<=r[k]<=1 for k in ("x","y")), id + ": bad coordinates")
            require(type(r.get("zoom")) in (int,float) and r["zoom"] in (1.5,2,3), id + ": bad zoom")
    return path,b

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("zip",type=Path)
    ap.add_argument("--prepare",type=Path,help="Create a new staging directory with approved assets only; never edits the repo")
    args=ap.parse_args()
    with zipfile.ZipFile(args.zip) as z:
        all_names=z.namelist()
        names=set(all_names)
        require(len(names)==len(all_names),"Duplicate ZIP names")
        require("manifest.json" in names and z.getinfo("manifest.json").file_size<=1_000_000,"Missing/oversized manifest")
        manifest=json.loads(z.read("manifest.json"))
        require(isinstance(manifest,list) and 1<=len(manifest)<=100,"Invalid manifest size")
        active=set(); rows=[]; total=0
        for m in manifest:
            path,b=validate_asset(m,z,names,active)
            total+=len(b);rows.append((m,path,b))
        require(total<=LIMIT,"Image budget exceeded")
    approved=[r for r in rows if r[0]["review"]=="approved"]
    print(f"Verified {len(rows)} images, {total:,} bytes; approved={len(approved)}; draft={len(rows)-len(approved)}")
    for m,_,_ in rows:
        print(m["id"],m["kind"],m["revision"],m["review"])
    if args.prepare is not None:
        require(approved,"No approved images; nothing staged")
        require(not args.prepare.exists(),"Staging directory must not exist")
        args.prepare.mkdir(parents=True)
        for m,path,b in approved:
            dst=args.prepare/path
            dst.parent.mkdir(parents=True,exist_ok=True)
            dst.write_bytes(b)
        (args.prepare/"reviewedBookAssets.json").write_text(json.dumps([m for m,_,_ in approved],ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        (args.prepare/"reviewedBookAssetFiles.json").write_text(json.dumps([m["path"] for m,_,_ in approved],indent=2)+"\n",encoding="utf-8")
        print("Prepared approved assets; verify topic IDs/part mapping and merge explicitly, then run Node/PWA/Chromium tests.")
if __name__=="__main__":
    try:
        main()
    except (OSError,ValueError,KeyError,TypeError,zipfile.BadZipFile) as e:
        raise SystemExit(f"Validation failed: {e}")
