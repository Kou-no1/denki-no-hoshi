#!/usr/bin/env python3
"""Regression tests for the review validator. All assets/approvals are synthetic."""
import base64
import hashlib
import json
import pathlib
import subprocess
import sys
import tempfile
import unittest
import zipfile

TOOL = pathlib.Path(__file__).with_name("validate-book-review.py")
# A 1200x600 solid-color lossless WebP, solely for format/metadata tests.
WEBP = base64.b64decode("UklGRkAAAABXRUJQVlA4TDQAAAAvr8SVAAfQ9qY3vv8BAEX6/58i+p/63//+97///e9///vf//73v//973//+9///ve//0cH")

def fixture(id="qa-draft", **overrides):
    return dict(id=id, kind="cutaway", revision=1, path=f"./assets/book/{id}-cutaway-r1.webp",
                width=1200, height=600, bytes=len(WEBP), sha256=hashlib.sha256(WEBP).hexdigest(),
                creator="GPT Images", review="draft", alt="Synthetic QA fixture",
                scope="Format test only, not a teaching image", reference="https://example.invalid/",
                **overrides)

class ValidatorTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = pathlib.Path(self.tmp.name)

    def pack(self, rows, include_images=True):
        p = self.root / "test.zip"
        with zipfile.ZipFile(p, "w") as z:
            z.writestr("manifest.json", json.dumps(rows))
            if include_images:
                paths = {f"assets/book/{m['id']}-cutaway-r1.webp" for m in rows}
                for path in paths:
                    z.writestr(path, WEBP)
        return p

    def invoke(self, p, *args, ok=True):
        r = subprocess.run([sys.executable, str(TOOL), str(p), *map(str, args)],
                           capture_output=True, text=True)
        self.assertEqual(r.returncode == 0, ok, r.stdout + r.stderr)
        return r

    def test_readonly_draft_and_no_staging(self):
        p = self.pack([fixture()])
        self.assertIn("approved=0; draft=1", self.invoke(p).stdout)
        dest = self.root / "stage"
        self.invoke(p, "--prepare", dest, ok=False)
        self.assertFalse(dest.exists())

    def test_mixed_fixture_and_no_overwrite(self):
        approved = dict(fixture("qa-approved"), review="approved", reviewedAt="2026-12-09",
                        regions=[dict(part=0, x=.5, y=.5, zoom=2)])
        p = self.pack([fixture(), approved])
        dest = self.root / "stage"
        self.invoke(p, "--prepare", dest)
        self.assertEqual(json.loads((dest / "reviewedBookAssetFiles.json").read_text()), [approved["path"]])
        self.assertEqual((dest / approved["path"]).read_bytes(), WEBP)
        self.assertFalse((dest / fixture()["path"]).exists())
        self.invoke(p, "--prepare", dest, ok=False)
        self.assertEqual((dest / approved["path"]).read_bytes(), WEBP)

    def test_invalid_metadata(self):
        patches = [
            dict(sha256="0"*64), dict(bytes=1), dict(width=1300),
            dict(path="../../escape.webp"), dict(review="ready"),
            dict(review="approved", reviewedAt="2026-02-30"),
            dict(regions=[dict(part=0, x=1.1, y=.5, zoom=3)]),
            dict(regions=[dict(part=0, x=.5, y=.5, zoom=2), dict(part=0, x=.8, y=.8, zoom=3)]),
            dict(regions=[dict(part=True, x=.5, y=.5, zoom=2)]),
            dict(creator="unknown"),
        ]
        dest = self.root / "stage"
        for patch in patches:
            with self.subTest(patch=patch):
                self.invoke(self.pack([dict(fixture(), **patch)]), "--prepare", dest, ok=False)
                self.assertFalse(dest.exists())

    def test_duplicate_and_missing(self):
        self.invoke(self.pack([fixture(), fixture()]), ok=False)
        self.invoke(self.pack([fixture()], include_images=False), ok=False)

if __name__ == "__main__":
    unittest.main(verbosity=2)
