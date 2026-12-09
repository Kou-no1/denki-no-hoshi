#!/usr/bin/env python3
"""Regression checks for draft-only region review. Synthetic byte fixture, not a science image."""
import copy
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import zipfile

TOOL = Path(__file__).with_name("validate-region-review.py")
DATA = b"synthetic fixture for checksum validation"
SHA = hashlib.sha256(DATA).hexdigest()
ID = "appliance-washer"
PATH = f"assets/book/{ID}-cutaway-r1.webp"

def fixture():
    manifest = [{"id": ID, "kind": "cutaway", "review": "draft", "revision": 1,
                 "path": "./" + PATH, "bytes": len(DATA), "sha256": SHA}]
    review = {"schemaVersion": 1, "kind": "denki-draft-region-review", "review": "draft",
              "entries": [{"id": ID, "revision": 1, "sha256": SHA, "note": "",
                           "regions": [{"part": 0, "x": .4, "y": .5, "zoom": 2}]}]}
    return manifest, review

class RegionTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
    def run_case(self, mutate=None, ok=True, external=False):
        manifest, review = fixture()
        if mutate:
            mutate(manifest, review)
        zpath = self.root / "review.zip"
        with zipfile.ZipFile(zpath, "w") as z:
            z.writestr("manifest.json", json.dumps(manifest))
            z.writestr("region-candidates.json", json.dumps(review))
            z.writestr(PATH, DATA)
        before = zpath.read_bytes()
        cmd = [sys.executable, str(TOOL), str(zpath)]
        if external:
            rpath = self.root / "external.json"
            rpath.write_text(json.dumps(review), encoding="utf-8")
            cmd.append(str(rpath))
        result = subprocess.run(cmd, capture_output=True, text=True)
        self.assertEqual(result.returncode == 0, ok, result.stdout + result.stderr)
        self.assertEqual(zpath.read_bytes(), before)
        if ok:
            self.assertIn("Approval unchanged", result.stdout)
        else:
            self.assertIn("Validation failed", result.stderr)
    def test_valid_embedded_and_external(self):
        self.run_case()
        self.run_case(external=True)
    def test_stale_revision_and_hash(self):
        for key, value in [("revision", 2), ("sha256", "0"*64)]:
            with self.subTest(key=key):
                self.run_case(lambda m,r: r["entries"][0].update({key:value}), ok=False)
    def test_no_approval_escalation(self):
        self.run_case(lambda m,r: r.update(review="approved"), ok=False)
        self.run_case(lambda m,r: m[0].update(review="approved"), ok=False)
    def test_bounds_and_types(self):
        for key,value in [("part",5),("part",True),("x",-1),("y",float("nan")),("zoom",4)]:
            with self.subTest(key=key,value=value):
                self.run_case(lambda m,r: r["entries"][0]["regions"][0].update({key:value}), ok=False)
    def test_duplicates_unknown_and_note(self):
        self.run_case(lambda m,r: r["entries"][0]["regions"].append(copy.deepcopy(r["entries"][0]["regions"][0])), ok=False)
        self.run_case(lambda m,r: r["entries"][0].update(id="unknown"), ok=False)
        self.run_case(lambda m,r: r["entries"][0].update(note="x"*4001), ok=False)
        self.run_case(lambda m,r: m[0].update(path="./../../invalid.webp"), ok=False)
        self.run_case(lambda m,r: m[0].update(sha256="0"*64), ok=False)

if __name__ == "__main__":
    unittest.main(verbosity=2)
