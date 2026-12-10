#!/usr/bin/env python3
"""Validate actual Chromium print output. Rasterize every page in color and grayscale."""
from pathlib import Path
import re
import subprocess

ROOT = Path("visual-qa")
TOPICS = ("kettle", "lamp", "ev", "heat-pump", "rgb", "home")


def command(*args):
    return subprocess.check_output(args, text=True, encoding="utf-8")


for topic in TOPICS:
    for mode in ("student", "teacher"):
        path = ROOT / f"worksheet-{topic}-{mode}.pdf"
        assert path.is_file(), path
        info = command("pdfinfo", str(path))
        pages = int(re.search(r"^Pages:\s+(\d+)", info, re.M)[1])
        assert pages == 1, f"{path}: expected 1 A4 page, got {pages}"
        size = re.search(r"^Page size:\s+([\d.]+)\s+x\s+([\d.]+)\s+pts", info, re.M)
        assert size and abs(float(size[1])-595.28)<2 and abs(float(size[2])-841.89)<2, path
        body = re.sub(r"\s+", "", command("pdftotext", "-layout", str(path), "-"))
        if mode == "student":
            assert "自分の予想" in body and "実験結果" in body and "考察" in body, f"{path}: missing writing sections"
            assert "教師用解答" not in body and "指導のポイント" not in body, f"{path}: teacher answer leaked"
        else:
            assert "教師用解答" in body and "指導のポイント" in body and "考察の例" in body, f"{path}: missing teacher explanation"
            assert "自分の予想" not in body, f"{path}: learner page leaked"
        for suffix, flags in (("color", []), ("gray", ["-gray"])):
            prefix = ROOT / f"worksheet-{topic}-{mode}-{suffix}"
            subprocess.run(["pdftoppm", "-r", "150", "-png", "-singlefile", *flags, str(path), str(prefix)], check=True)
            assert prefix.with_suffix(".png").stat().st_size > 0, prefix
        print(f"OK {path.name}: single A4, content isolation, color/grayscale rasterization")
print("12 PDFs and 24 raster previews checked; human visual inspection and physical printing remain separate.")
