#!/usr/bin/env python3
"""Validate every actual Chromium print output, even if an earlier sheet fails."""
from pathlib import Path
import re
import subprocess

ROOT = Path("visual-qa")
TOPICS = ("kettle", "lamp", "ev", "heat-pump", "rgb", "home", "circuit-switch", "circuit-cell-count", "circuit-cell-connection", "lab-coil", "lab-coil-current", "lab-generator", "lab-solar", "lab-charge", "lab-energy", "board-material", "board-motor", "board-poles", "program-light", "program-temperature", "program-sound", "program-button", "program-blink")
failures = []
count = 0

def command(*args):
    return subprocess.check_output(args, text=True, encoding="utf-8")

for topic in TOPICS:
    for mode in ("student", "teacher"):
        path = ROOT / f"worksheet-{topic}-{mode}.pdf"
        try:
            assert path.is_file(), f"missing {path}"
            info = command("pdfinfo", str(path))
            pages = int(re.search(r"^Pages:\s+(\d+)", info, re.M)[1])
            for suffix, flags in (("color", []), ("gray", ["-gray"])):
                prefix = ROOT / f"worksheet-{topic}-{mode}-{suffix}"
                # Preserve proof images for every page, including unexpected overflow pages.
                if pages == 1:
                    subprocess.run(["pdftoppm", "-r", "150", "-png", "-singlefile", *flags, str(path), str(prefix)], check=True)
                    assert prefix.with_suffix(".png").stat().st_size > 0, prefix
                else:
                    subprocess.run(["pdftoppm", "-r", "150", "-png", *flags, str(path), str(prefix)], check=True)
            assert pages == 1, f"expected 1 A4 page, got {pages}"
            size = re.search(r"^Page size:\s+([\d.]+)\s+x\s+([\d.]+)\s+pts", info, re.M)
            assert size and abs(float(size[1])-595.28)<2 and abs(float(size[2])-841.89)<2, "unexpected page size"
            body = re.sub(r"\s+", "", command("pdftotext", "-layout", str(path), "-"))
            if mode == "student":
                assert "自分の予想" in body and "実験結果" in body and "考察" in body, "missing writing sections"
                assert "教師用解答" not in body and "指導のポイント" not in body, "teacher answer leaked"
                assert "危険な操作はしない" in body, "missing safety footer"
            else:
                assert "教師用解答" in body and "指導のポイント" in body and "考察の例" in body and "つまずきのヒント" in body, "missing teacher explanation"
                assert "自分の予想" not in body, "learner page leaked"
                if topic in ("kettle", "lamp", "ev", "home"):
                    scale = "共通の目盛り" if topic in ("ev", "home") else "項目別の目盛り"
                    assert body.count(scale) == 2, "both chart scales must appear on teacher print"
                elif topic == "heat-pump":
                    assert "熱を集める場所" in body, "ambiguous heat source label"
                elif topic.startswith("circuit-"):
                    assert "明るさの目安" in body and "同じ0始まりの目盛り" in body, "missing circuit model explanation"
                elif topic.startswith("lab-"):
                    assert "同じ0始まりの目盛り" in body and "実験モデルの値" in body, "missing lab chart or caveat"
                elif topic.startswith("board-"):
                    assert "実験モデルの値と観察結果" in body, "missing board observation caveat"
                elif topic.startswith("program-"):
                    assert "仮想micro:bit" in body and "実機の動作は別途確認" in body, "missing programming model caveat"
            count += 1
            print(f"OK {path.name}: single A4, content isolation, color/grayscale rasterization")
        except (AssertionError, OSError, subprocess.CalledProcessError, TypeError, ValueError) as exc:
            failures.append(f"{path.name}: {exc}")
for failure in failures:
    print("FAIL", failure)
expected = len(TOPICS) * 2
assert not failures and count == expected, f"{len(failures)} failed, {count}/{expected} passed"
print(f"{expected} PDFs and {expected * 2} raster previews checked; human visual inspection and physical printing remain separate.")


# Packet pages must match the existing single-sheet proofs in order and content.
PACKET_ORDER = ("circuit-switch", "board-material", "circuit-cell-count", "circuit-cell-connection", "board-motor", "lab-coil", "lab-coil-current", "board-poles", "lab-generator", "lab-solar", "lab-charge", "lab-energy", "program-light", "program-temperature", "program-sound", "program-button", "program-blink", "kettle", "lamp", "ev", "heat-pump", "rgb", "home")
for mode in ("student", "teacher"):
    path = ROOT / f"worksheet-packet-{mode}.pdf"
    info = command("pdfinfo", str(path))
    pages = int(re.search(r"^Pages:\s+(\d+)", info, re.M)[1])
    assert pages == len(PACKET_ORDER), f"{path.name}: expected {len(PACKET_ORDER)} pages, got {pages}"
    for i, topic in enumerate(PACKET_ORDER, 1):
        page = command("pdftotext", "-f", str(i), "-l", str(i), "-layout", str(path), "-")
        single = command("pdftotext", "-layout", str(ROOT / f"worksheet-{topic}-{mode}.pdf"), "-")
        assert re.sub(r"\s+", "", page) == re.sub(r"\s+", "", single), f"{path.name} page {i}: wrong content or order ({topic})"
        page_info = command("pdfinfo", "-f", str(i), "-l", str(i), str(path))
        size = re.search(r"^Page\s+\d+\s+size:\s+([\d.]+)\s+x\s+([\d.]+)\s+pts", page_info, re.M) or re.search(r"^Page size:\s+([\d.]+)\s+x\s+([\d.]+)\s+pts", page_info, re.M)
        assert size and abs(float(size[1])-595.28)<2 and abs(float(size[2])-841.89)<2, f"{path.name} page {i}: not A4"
    print(f"OK {path.name}: {pages} A4 pages, exact single-sheet content and curriculum order")

# One A4 teacher guide per curriculum group; all teaching stages and safety notes must survive print.
for group in ("g3", "g4", "g5", "g6", "code", "advanced"):
    path = ROOT / f"teacher-guide-{group}.pdf"
    info = command("pdfinfo", str(path))
    pages = int(re.search(r"^Pages:\s+(\d+)", info, re.M)[1])
    assert pages == 1, f"{path.name}: expected a single page, got {pages}"
    size = re.search(r"^Page size:\s+([\d.]+)\s+x\s+([\d.]+)\s+pts", info, re.M)
    assert size and abs(float(size[1])-595.28)<2 and abs(float(size[2])-841.89)<2, f"{path.name}: not A4"
    body = re.sub(r"\s+", "", command("pdftotext", "-layout", str(path), "-"))
    for word in ("45分の授業例", "ねらい", "準備するもの", "中心となる教材", "問題をつかむ", "予想する", "実験・観察", "結果を考察", "ふり返る", "見取り・評価の観点", "つまずきへの支援", "安全上の注意", "関連ワークシート", "全テーマを1時間で扱うものではありません"):
        assert word in body, f"{path.name}: missing {word}"
    for word in ("この授業ガイドをA4印刷", "この単元の教材を追加して一括印刷へ"):
        assert word not in body, f"{path.name}: screen-only control leaked"
    for suffix, flags in (("color", []), ("gray", ["-gray"])):
        prefix = ROOT / f"teacher-guide-{group}-{suffix}"
        subprocess.run(["pdftoppm", "-r", "150", "-png", "-singlefile", *flags, str(path), str(prefix)], check=True)
        assert prefix.with_suffix(".png").stat().st_size > 0, prefix
    print(f"OK {path.name}: single A4 teacher guide, teaching stages, safety, print-only content")


# Teacher observation guides: each is one A4 page; packet text and order must match.
observation_packet = ROOT / "observation-guide-packet.pdf"
packet_info = command("pdfinfo", str(observation_packet))
assert int(re.search(r"^Pages:\s+(\d+)", packet_info, re.M)[1]) == len(PACKET_ORDER), "wrong observation packet page count"
for i, topic in enumerate(PACKET_ORDER, 1):
    path = ROOT / f"observation-guide-{topic}.pdf"
    info = command("pdfinfo", str(path))
    assert int(re.search(r"^Pages:\s+(\d+)", info, re.M)[1]) == 1, f"{path.name}: not one page"
    for pdf, extra in ((path, []), (observation_packet, ["-f", str(i), "-l", str(i)])):
        size_info = command("pdfinfo", *extra, str(pdf))
        size = re.search(r"^Page(?:\s+\d+)?\s+size:\s+([\d.]+)\s+x\s+([\d.]+)\s+pts", size_info, re.M)
        assert size and abs(float(size[1])-595.28)<2 and abs(float(size[2])-841.89)<2, f"{pdf.name}: not A4"
    individual = re.sub(r"\s+", "", command("pdftotext", "-layout", str(path), "-"))
    page = re.sub(r"\s+", "", command("pdftotext", "-f", str(i), "-l", str(i), "-layout", str(observation_packet), "-"))
    assert page == individual, f"observation packet page {i}: content mismatch ({topic})"
    for word in ("実物とデジタルをつなぐ観察ガイド", "準備・観察の条件", "同じにする条件", "変える条件", "デジタルで比較", "結果を比べて考察", "見取り・評価", "安全・配慮", "実物の指定条件や実測値ではありません"):
        assert word in individual, f"{path.name}: missing {word}"
    for word in ("この観察ガイドをA4印刷", "対応するデジタル実験", "ワークシートを開く", "教師用解答・解説"):
        assert word not in individual, f"{path.name}: mixed or screen-only content"
    print(f"OK {path.name}: single A4, observation packet content and order")
print("23 individual teacher observation PDFs and 23 packet pages verified")
